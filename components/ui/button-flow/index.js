import { Fragment, useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { twMerge } from "tailwind-merge";

import Button from "components/ui/button";
import { PROCESS_STATUS } from "types/process-status";
import { useQRCode } from "hooks/qr-code-context";

import { getButtonAttributes } from "./button-config";

export default function ButtonFlow({
  item,
  action,
  displayButtonsOnCard,
  ...props
}) {
  const { currentSpool, spool, data } = useQRCode();
  const [buttonDisabled, setButtonDisabled] = useState(
    displayButtonsOnCard ? !displayButtonsOnCard : !spool,
  );

  const buttonsDisplay = displayButtonsOnCard
    ? PROCESS_STATUS?.acronym_next_card[item.status_acronym]
    : PROCESS_STATUS?.acronym_next[currentSpool?.status_acronym];

  async function execute(e, item, status) {
    await action(e, item, status);
  }

  const buttonAttribute = getButtonAttributes({
    item,
    buttonDisabled,
    displayButtonsOnCard,
    data,
  });

  useEffect(() => {
    if (!displayButtonsOnCard) {
      setButtonDisabled(!spool);
    }
  }, [spool, item, displayButtonsOnCard]);

  return (
    <Fragment>
      {buttonsDisplay?.map((acronym, index) => {
        const attribute = buttonAttribute[acronym];
        const Icon = Icons[attribute?.icon];

        return (
          <Button
            type="button"
            key={attribute?.name.concat(index)}
            title={attribute?.title}
            disabled={attribute?.disabled}
            onClick={(e) => execute(e, item, attribute?.process_next)}
            className={twMerge(
              "w-1/2 min-w-20 gap-2 truncate text-sm md:text-base",
              attribute?.class_name,
              props.className,
            )}
          >
            {Icon && (
              <Icon
                className={displayButtonsOnCard ? "size-4" : "size-5"}
                aria-hidden="true"
              />
            )}

            <span className="truncate">
              {attribute?.name}
            </span>
          </Button>
        );
      })}
    </Fragment>
  );
}
