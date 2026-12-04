"use client";

import useSWR from "swr";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { STATUS_CODE } from "types/status-code";
import { AUTH_EVENTS, dispatchUnauthorized } from "./auth-events";

import { useAlert } from "hooks/alert-context";

import api from "infra/provider/api-web";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const currentRoute = usePathname();
  const { showAlert } = useAlert();
  const router = useRouter();

  const [refreshInterval, setRefreshInterval] = useState(0);
  const [hasAuthenticated, setHasAuthenticated] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const hasAuthenticatedRef = useRef(false);
  const sessionExpiredRef = useRef(false);
  const redirectingToLoginRef = useRef(false);
  const signingOutRef = useRef(false);

  useEffect(() => {
    if (currentRoute === "/login") {
      redirectingToLoginRef.current = false;
    }
  }, [currentRoute]);

  const redirectToLogin = useCallback(() => {
    if (currentRoute === "/login" || redirectingToLoginRef.current) {
      return;
    }
    redirectingToLoginRef.current = true;
    router.replace("/login");
  }, [currentRoute, router]);

  const fetchUser = useCallback(async () => {
    const result = await api?.execute?.user?.read({ silent: true });

    if (
      !result ||
      result.authenticated === false ||
      result.status_code === STATUS_CODE.UNAUTHORIZED
    ) {
      if (hasAuthenticatedRef.current && !signingOutRef.current) {
        dispatchUnauthorized();
      }
      return null;
    }

    if (result.id) {
      hasAuthenticatedRef.current = true;
    }

    return result;
  }, []);

  const pagesPublic = useMemo(() => ["/login", "/status"], []);

  const shouldFetch = !pagesPublic.includes(currentRoute); //&& refreshInterval > 0;

  const { data, error, isLoading, mutate } = useSWR(
    shouldFetch ? "/user" : null,
    fetchUser,
    {
      refreshInterval: refreshInterval || 0,
      revalidateOnFocus: true,
      shouldRetryOnError: false,
    },
  );

  const user = data?.id ? { id: data.id, username: data.username } : null;
  const loading = shouldFetch ? isLoading : false;

  useEffect(() => {
    if (data?.id) {
      hasAuthenticatedRef.current = true;
      setHasAuthenticated(true);
      sessionExpiredRef.current = false;
      setSessionExpired(false);
    }
  }, [data?.id]);

  function getRefreshInterval(expiresAt) {
    if (!expiresAt) return 0;

    const expirationTime = new Date(expiresAt).getTime();
    const now = Date.now();

    const diff = expirationTime - now;

    return diff > 0 ? diff : 0;
  }

  async function signIn({ username, password }) {
    const result = await api.execute.session.create({
      data: { username, password },
    });

    // if (result?.status_code === STATUS_CODE.SERVER_ERROR) {
    if (
      result?.status_code !== STATUS_CODE.SERVICE_UNAVAILABLE &&
      result?.status_code !== STATUS_CODE.UNAUTHORIZED &&
      result?.status_code !== STATUS_CODE.CREATE &&
      !result?.token &&
      !result?.expires_at
    ) {
      showAlert({
        title: "Informação",
        message:
          [result?.action, result?.message].filter(Boolean).join(" ") ||
          "Não foi possível concluir o login. Tente novamente.",
        type: "info",
      });
      return result;
    }

    if (result?.expires_at) {
      const interval = getRefreshInterval(result?.expires_at);

      setRefreshInterval(interval);
      hasAuthenticatedRef.current = true;
      sessionExpiredRef.current = false;
      setSessionExpired(false);
      redirectingToLoginRef.current = false;
      setHasAuthenticated(true);

      await mutate(
        {
          id: result.id,
          username: result.username,
        },
        false,
      );

      router.replace("/");
    }

    return result;
  }

  async function clearLogout() {
    setRefreshInterval(0);
    hasAuthenticatedRef.current = false;
    setHasAuthenticated(false);
    sessionExpiredRef.current = false;
    setSessionExpired(false);
    await mutate(null, false);

    redirectToLogin();
  }

  async function signOut() {
    signingOutRef.current = true;
    try {
      await api.execute.session.delete({ silent: true });
      await clearLogout();
    } finally {
      signingOutRef.current = false;
    }
  }

  useEffect(() => {
    function handleUnauthorized() {
      if (
        signingOutRef.current ||
        sessionExpiredRef.current ||
        currentRoute === "/login"
      ) {
        return;
      }

      const wasAuthenticated = hasAuthenticated || hasAuthenticatedRef.current;

      if ((!shouldFetch && !wasAuthenticated) || !wasAuthenticated) {
        return;
      }

      sessionExpiredRef.current = true;
      setSessionExpired(true);
      setRefreshInterval(0);

      showAlert({
        title: "Informação",
        message: "Sessão expirou.\nFaça login novamente.",
        type: "info",
        actionClose: () => {
          clearLogout();
        },
      });
      //}
    }

    function handleServiceUnavailable(event) {
      const actionMessage = event?.detail?.action;
      const detailMessage = event?.detail?.message;

      const message =
        actionMessage || detailMessage
          ? `${actionMessage ? actionMessage + " " : ""}${detailMessage || ""}`
          : "Não foi possível conectar ao servidor Protheus. Entre em contato com suporte.";

      showAlert({
        title: "Servidor indisponível",
        message,
        type: "alert",
      });
    }

    window.addEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    window.addEventListener(
      AUTH_EVENTS.SERVICE_UNAVAILABLE,
      handleServiceUnavailable,
    );

    return () => {
      window.removeEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
      window.removeEventListener(
        AUTH_EVENTS.SERVICE_UNAVAILABLE,
        handleServiceUnavailable,
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, shouldFetch, hasAuthenticated, currentRoute]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionExpired,
        signIn,
        signOut,
        redirectToLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}
