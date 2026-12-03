import * as Icons from "lucide-react";
import Button from "components/ui/button";
import {
  getAlertButtonClasses,
  getAlertButtonLabel,
  getAlertButtonIcon,
} from "../button-variants";

export default function ButtonAlertClose({ actionClose, variant = "close" }) {
  const IconComponent = Icons[getAlertButtonIcon(variant)];

  return (
    <div className="w-full h-full flex flex-row gap-4 py-4">
      <Button
        onClick={(e) => actionClose(e)}
        className={`w-full ${getAlertButtonClasses(variant)}`}
      >
        {IconComponent && (
          <IconComponent className="size-5" aria-hidden="true" />
        )}
        {getAlertButtonLabel(variant)}
      </Button>
    </div>
  );
}
