import { useMemo, useState } from "react";

import { styleColorStatus } from "types/styles-color-status";

import { formatCodeDefault } from "util/formatters/code";
import ProjectTag from "components/ui/project/project-tag";
import CardItemsHeader from "../card-items-header";
import TransferSuppliers from "./transfer-suppliers";
import CardItemsDate from "../card-items-date";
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

  const colorOf = (acronym, fallback) =>
    styleColorStatus(acronym) !== styleColorStatus()
      ? styleColorStatus(acronym)
      : styleColorStatus(fallback);

  const statusList = useMemo(
    () => [
      {
        text: status[0].text,
        style: `z-50`,
        color: colorOf(status[0].acronym, "SC"),
        acronym: status[0].acronym,
      },
      {
        text: status[1].text,
        style: `z-40`,
        color: colorOf(status[1].acronym, "PV"),
        acronym: status[1].acronym,
      },
      {
        text: status[2].text,
        style: `z-30`,
        color: colorOf(status[2].acronym, "RO"),
        acronym: status[2].acronym,
      },
      {
        text: status[3].text,
        style: `z-20`,
        color: colorOf(status[3].acronym, "NF"),
        acronym: status[3].acronym,
      },
      {
        text: status[4].text,
        style: `z-10`,
        color: colorOf(status[4].acronym, "EM"),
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

  const isFinished = item.status.length === status.length;

  return (
    <div className="w-full border-2 border-transparent px-2 py-2">
      <CardItemsHeader
        index={index}
        text=""
        status={isFinished ? "Finalizado" : "Em trânsito"}
        acronym={isFinished ? "FI" : "RE"}
        className="flex-wrap"
        middleClassName="order-last basis-full pt-1"
        middle={
          item?.project?.id ? <ProjectTag project={item.project} /> : null
        }
      />

      <div className="flex flex-col w-full justify-center">
        <p className="w-full text-left px-2 py-2 text-xs sm:text-sm md:text-base">
          <strong>Código: </strong>
          {formatCodeDefault(item?.code) || item?.code}
        </p>

        <CardItemsDate item={item} />

        <TransferSuppliers supplier={item?.supplier} />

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
