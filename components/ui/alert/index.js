import { usePathname } from "next/navigation";
import { useAlert } from "hooks/alert-context";
import * as Icons from "lucide-react";
import { twMerge } from "tailwind-merge";

import { AlertPanel } from "./base/panel";
import { AlertHeader } from "./base/header";
import AlertBody from "./base/body";
import AlertFooter from "./base/footer";
import ButtonAlertForm from "./buttons/button-form";
import ButtonAlertClose from "./buttons/button-close";
import ButtonAlertConfirm from "./buttons/button-confirm";

export default function AlertCustom({
  title: titleProp,
  type: typeProp,
  action: actionProp,
  actionClose: actionCloseProp,
  children,
}) {
  const {
    isOpen,
    closeAlert,
    title: titleState,
    message,
    type: typeState,
    action: actionState,
    actionClose: actionCloseState,
    content,
  } = useAlert();

  const pathname = usePathname();
  const compact = pathname?.startsWith("/transfer") ?? false;

  const title = titleProp ?? titleState;
  const type = typeProp ?? typeState;
  const action = actionProp ?? actionState;
  const actionClose = actionCloseProp ?? actionCloseState;

  const alertButtonTypes = {
    success: <ButtonAlertClose actionClose={handlerActionAlertClose} />,
    alert: <ButtonAlertClose actionClose={handlerActionAlertClose} />,
    error: (
      <ButtonAlertClose actionClose={handlerActionAlertClose} variant="error" />
    ),
    info: <ButtonAlertClose actionClose={handlerActionAlertClose} />,
    form: (
      <ButtonAlertForm
        action={handlerActionAlert}
        actionClose={handlerActionAlertClose}
      />
    ),
    confirm: (
      <ButtonAlertConfirm
        action={handlerActionAlert}
        actionClose={handlerActionAlertClose}
      />
    ),
  };

  const alertAttributes = {
    info: {
      class_name: ``,
      icon: "InfoIcon",
    },
    form: {
      icon: "",
      class_name: `text-blue-600/50`,
    },
    confirm: {
      class_name: `text-red-600/50`,
      icon: "CircleQuestionMarkIcon",
    },
    success: {
      class_name: `text-green-600/50`,
      icon: "CircleCheckIcon",
    },
    alert: {
      class_name: `text-yellow-600/50`,
      icon: "TriangleAlertIcon",
    },
    error: {
      class_name: `text-red-600/50`,
      icon: "CircleXIcon",
    },
  };

  const buttonFooter = alertButtonTypes[type || "info"];
  const attribute = alertAttributes[type];
  const Icon = Icons[attribute?.icon];

  function handlerActionAlert(e) {
    e.preventDefault();

    if (action) {
      action(e);
    }

    closeAlert();
  }

  function handlerActionAlertClose(e) {
    e?.preventDefault?.();

    if (actionClose) {
      actionClose(e);
    }

    closeAlert();
  }

  return (
    <AlertPanel openAlert={isOpen} compact={compact}>
      <AlertHeader
        title={title}
        setOpenAlert={handlerActionAlertClose}
        compact={compact}
      >
        {Icon && (
          <Icon
            size={64}
            className={twMerge(
              `text-blue-950/50`,
              isOpen ? "animate-alertElastic" : "animate-pulse",
              attribute.class_name,
            )}
          />
        )}
      </AlertHeader>

      <AlertBody message={message} compact={compact}>
        {content || children}
      </AlertBody>

      <AlertFooter compact={compact}>{buttonFooter}</AlertFooter>
    </AlertPanel>
  );
}
