import { useMemo, useState } from "react";

import { styleColorStatus } from "types/styles-color-status";

import ProjectTag from "components/ui/project/project-tag";
import TransferHeader from "./transfer-header";
import TransferSuppliers from "./transfer-suppliers";
import TransferDates from "./transfer-dates";
import TransferExpandableCodes from "./transfer-expandable-codes";
import TransferStatusStepper from "./transfer-status-stepper";

export default function CardItemTransfer({
  item,
  index,
  status,
  types = "process",
  children,
}) {
  const [expandItemIndex, setExpandItemIndex] = useState(null);

  const statusList = useMemo(
    () => [
      {
        text: status[0].text,
        style: `z-50 ml-1 md:pl-1`,
        color: styleColorStatus("PU"),
        acronym: status[0].acronym,
      },
      {
        text: status[1].text,
        style: `z-40 pl-5`,
        color: styleColorStatus("EX"),
        acronym: status[1].acronym,
      },
      {
        text: status[2].text,
        style: `z-30 pl-5`,
        color: styleColorStatus("RO"),
        acronym: status[2].acronym,
      },
      {
        text: status[3].text,
        style: `z-20 pl-5`,
        color: styleColorStatus("RV"),
        acronym: status[3].acronym,
      },
      {
        text: status[4].text,
        style: `z-10 pl-5`,
        color: styleColorStatus("FI"),
        acronym: status[4].acronym,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!item || item?.codes?.length === 0) return null;

  function onExpandDetails(e, targetIndex) {
    e.preventDefault();

    setExpandItemIndex((prev) =>
      String(prev) === String(targetIndex) ? null : targetIndex,
    );
  }

  return (
    <div className="w-full">
      <TransferHeader
        index={index}
        itemStatusLength={item.status.length}
        statusLength={status.length}
      />

      <div className="flex flex-col w-full justify-center">
        <p className="w-full text-left px-2 py-1 text-xs sm:text-sm md:text-base">
          <strong>Código: </strong>
          {item?.code}
        </p>

        {item?.project?.id && (
          <div className="w-full px-2 pb-1 text-left">
            <ProjectTag project={item.project} />
          </div>
        )}

        <TransferSuppliers supplier={item?.supplier} />

        <TransferDates item={item} />

        <TransferExpandableCodes
          item={item}
          index={index}
          types={types}
          expandItemIndex={expandItemIndex}
          onExpandDetails={onExpandDetails}
        />

        <TransferStatusStepper
          statusList={statusList}
          itemStatus={item?.status}
        />
      </div>

      {children}
    </div>
  );
}
