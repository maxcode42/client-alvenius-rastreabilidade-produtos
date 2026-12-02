import { Trash2Icon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Button from "components/ui/button";

export default function QRCodeItemsTable({
  title,
  items = [],
  indexHeaderLabel = "Item",
  showDescription = false,
  getRowKey = (item, index) => String(item?.codigo ?? item).concat(index),
  getCode = (item) => item?.codigo ?? item,
  getDescription = (item) => item?.descricao,
  onRemoveItem,
  indexHeaderClassName,
  indexCellClassName,
  actionCellClassName,
  deleteButtonClassName,
  deleteIconClassName,
}) {
  return (
    <div className="flex flex-col py-4 mb-4">
      <p className="text-md sm:text-lg break-all font-bold">{title}</p>
      <div className="flex flex-col">
        <table className="text-sm w-full min-w-full border border-zinc-200 bg-white rounded-lg">
          <thead>
            <tr className="bg-stone-200">
              <th
                className={twMerge(
                  "px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600",
                  indexHeaderClassName,
                )}
              >
                {indexHeaderLabel}
              </th>
              <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
                Código
              </th>
              {showDescription && (
                <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
                  Descrição
                </th>
              )}
              <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {items?.map((item, index) => (
              <tr
                key={getRowKey(item, index)}
                className="hover:bg-zinc-50 transition odd:bg-white"
              >
                <td
                  className={twMerge(
                    "px-1 py-1 text-xs sm:text-sm md:text-base text-center text-zinc-800",
                    indexCellClassName,
                  )}
                >
                  {index + 1}
                </td>
                <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800">
                  {getCode(item)}
                </td>
                {showDescription && (
                  <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800">
                    {getDescription(item)}
                  </td>
                )}
                <td
                  className={twMerge(
                    "px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800",
                    actionCellClassName,
                  )}
                >
                  <Button
                    type="button"
                    onClick={(e) => onRemoveItem(e, item, index)}
                    className={twMerge(
                      "bg-transparent px-4 py-1 w-4 h-full flex flex-col items-center justify-center",
                      deleteButtonClassName,
                    )}
                  >
                    <Trash2Icon
                      className={twMerge(
                        "size-4 text-red-600/50",
                        deleteIconClassName,
                      )}
                    />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
