"use client";
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
} from "react";

const AlertContext = createContext(null);

const noop = () => {};

export function AlertProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("info");
  const [action, setAction] = useState(() => noop);
  const [actionClose, setActionClose] = useState(() => noop);
  const [content, setContent] = useState(null);

  const showAlert = useCallback(
    ({
      title: newTitle = "Informação",
      message: newMessage = "",
      type: newType = "info",
      action: newAction = noop,
      actionClose: newActionClose = noop,
      content: newContent = null,
    } = {}) => {
      setTitle(newTitle);
      setMessage(newMessage);
      setType(newType);
      setAction(() => newAction || noop);
      setActionClose(() => newActionClose || noop);
      setContent(newContent);

      setIsOpen(true);
    },
    [],
  );

  const closeAlert = useCallback(() => {
    setIsOpen(false);
    setContent(null);
    setAction(() => noop);
    setActionClose(() => noop);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      setIsOpen,
      title,
      setTitle,
      message,
      setMessage,
      type,
      setType,
      action,
      setAction,
      actionClose,
      setActionClose,
      content,
      setContent,
      showAlert,
      closeAlert,
    }),
    [
      isOpen,
      title,
      message,
      type,
      action,
      actionClose,
      content,
      showAlert,
      closeAlert,
    ],
  );

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    throw new Error("useAlert must be used inside AlertProvider");
  }
  return ctx;
}
