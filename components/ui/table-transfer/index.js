import { QrCodeIcon } from "lucide-react";

import { formatCodeDefault } from "util/formatters/code";

const TH =
  "sticky z-10 h-10 bg-stone-200 px-1 sm:px-2 py-0 align-middle text-center text-xs font-bold uppercase tracking-normal sm:tracking-wider text-stone-600";

export default function TableTransfer({ items, title = "Spools" }) {
  return (
    <table className="text-sm w-full min-w-full table-fixed h-full border-separate border-spacing-0 border border-stone-200 bg-white rounded-lg">
      <colgroup>
        <col className="w-14" />
        <col />
        <col className="w-16" />
      </colgroup>
      <thead>
        <tr>
          <th
            colSpan={3}
            className={`${TH} top-0 border-b-[.1rem] border-stone-100`}
          >
            {title}
          </th>
        </tr>
        <tr>
          <th className={`${TH} top-10`}>Itens</th>
          <th className={`${TH} top-10 !text-left !px-2`}>Códigos</th>
          <th className={`${TH} top-10`}>QTD.</th>
        </tr>
      </thead>
      <tbody className="[&>tr>td]:border-b [&>tr>td]:border-stone-200 [&>tr:last-child>td]:border-b-0 [&>tr:nth-last-child(2)>td]:border-b-0">
        {(!items || items.length === 0) && (
          <tr className="h-full">
            <td colSpan={3} className="h-full px-2 py-6 align-middle">
              <p className="flex h-full min-h-24 flex-col items-center justify-center gap-2 text-center text-sm text-stone-600">
                <QrCodeIcon
                  className="size-8 text-stone-500"
                  aria-hidden="true"
                />
                {`Nenhum item lido. Leia o QRCode para adicionar ${title.toLowerCase()}.`}
              </p>
            </td>
          </tr>
        )}
        {items?.map((item, index) => (
          <tr
            key={`${item}-${index}`}
            className="h-11 hover:bg-stone-50 transition odd:bg-white"
          >
            <td className="px-1 py-1 max-w-4 text-xs sm:text-sm md:text-base text-center text-stone-800">
              {index + 1}
            </td>
            <td className="min-w-14 whitespace-nowrap px-2 py-1 text-left text-sm font-medium tabular-nums tracking-normal text-stone-800 md:text-base">
              {formatCodeDefault(item) ?? item}
            </td>
            <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-center text-stone-800">
              1
            </td>
          </tr>
        ))}
        {items?.length > 0 && (
          <tr aria-hidden="true" className="h-full">
            <td colSpan={3} className="h-full p-0 !border-b-0" />
          </tr>
        )}
      </tbody>
      <tfoot className={items?.length === 0 || !items ? "hidden" : ""}>
        <tr>
          <td className="sticky bottom-0 z-10 bg-stone-200 px-2 py-3 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
            {items?.length || 0}
          </td>
          <td
            colSpan={2}
            className="sticky bottom-0 z-10 bg-stone-200 px-2 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600"
          >
            TOTAL ITENS
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
