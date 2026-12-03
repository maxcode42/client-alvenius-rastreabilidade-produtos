import * as Icons from "lucide-react";
import Button from "components/ui/button";
import {
  getAlertButtonClasses,
  getAlertButtonLabel,
  getAlertButtonIcon,
} from "../button-variants";

export default function ButtonAlertForm({ action, actionClose }) {
  const confirmVariant = "confirm";
  const cancelVariant = "cancel";

  const ConfirmIcon = Icons[getAlertButtonIcon(confirmVariant)];
  const CancelIcon = Icons[getAlertButtonIcon(cancelVariant)];

  return (
    <div className="w-full h-full flex flex-row gap-4 py-4">
      <Button
        onClick={(e) => action(e)}
        className={`w-full ${getAlertButtonClasses(confirmVariant)}`}
      >
        {ConfirmIcon && <ConfirmIcon className="size-5" aria-hidden="true" />}
        {getAlertButtonLabel(confirmVariant)}
      </Button>
      <Button
        onClick={(e) => actionClose(e)}
        className={`w-full ${getAlertButtonClasses(cancelVariant)}`}
      >
        {CancelIcon && <CancelIcon className="size-5" aria-hidden="true" />}
        {getAlertButtonLabel(cancelVariant)}
      </Button>
    </div>
  );
}
