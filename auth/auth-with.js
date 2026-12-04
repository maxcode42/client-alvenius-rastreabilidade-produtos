import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "./auth-context";

export default function withAuth(Page) {
  return function ProtectedPage(props) {
    const { user, loading, sessionExpired, redirectToLogin } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (loading || sessionExpired) return;

      if (process.env.NEXT_PUBLIC_APP_ENVIRONMENT?.toLowerCase() === "true") {
        router.replace("/maintenance");
        return;
      }

      if (!user) {
        if (redirectToLogin) redirectToLogin();
        else if (router.pathname !== "/login") router.replace("/login");
      }
    }, [loading, sessionExpired, user, router, redirectToLogin]);

    if (loading || !user) {
      return null;
    }

    return <Page {...props} />;
  };
}
