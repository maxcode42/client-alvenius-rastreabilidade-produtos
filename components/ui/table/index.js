import { QrCodeIcon } from "lucide-react";

const TH =
  "sticky z-10 h-10 bg-stone-200 px-1 sm:px-2 py-0 align-middle text-center text-xs font-bold uppercase tracking-normal sm:tracking-wider text-stone-600";

export default function Table({ items }) {
  return (
    <table className="text-sm w-full min-w-full h-full border-separate border-spacing-0 border border-stone-200 bg-white rounded-lg">
      <thead>
        <tr>
          <th
            colSpan={4}
            className={`${TH} top-0 border-b-[.1rem] border-stone-100`}
          >
            Componentes
          </th>
        </tr>
        <tr>
          <th colSpan={2} className={`${TH} top-10`}>
            Itens
          </th>
          <th className={`${TH} top-10 !text-left`}>Descrição</th>
          <th className={`${TH} top-10`}>QTD.</th>
        </tr>
      </thead>
      <tbody className="[&>tr>td]:border-b [&>tr>td]:border-stone-200 [&>tr:last-child>td]:border-b-0">
        {(!items || items.length === 0) && (
          <tr className="h-full">
            <td colSpan={4} className="h-full px-2 py-6 align-middle">
              <p className="flex h-full min-h-24 flex-col items-center justify-center gap-2 text-center text-sm text-stone-600">
                <QrCodeIcon
                  className="size-8 text-stone-500"
                  aria-hidden="true"
                />
                Nenhum componente lido. Leia o QRCode para adicionar.
              </p>
            </td>
          </tr>
        )}
        {items?.map((item, index) => (
          <tr
            key={item?.codigo + index}
            className="hover:bg-stone-50 transition odd:bg-white"
          >
            <td className="px-1 py-1 max-w-4 text-xs sm:text-sm md:text-base text-center text-stone-800">
              {index + 1}
            </td>
            <td className="min-w-14 break-words tracking-wider px-1 py-1 text-xs sm:text-sm md:text-base text-stone-800">
              <small className="flex flex-col justify-center">
                <span className="flex flex-row flex-wrap gap-x-1 items-center">
                  <strong>Código:</strong> {item?.codigo}
                </span>
                <span className="flex flex-row flex-wrap gap-x-1 items-center">
                  <strong>Fornecedor:</strong> {item?.fornecedor}
                </span>
                <span className="flex flex-row flex-wrap gap-x-1 items-center">
                  <strong>Corrida:</strong> {item?.fluxo}
                </span>
              </small>
            </td>
            <td className="break-words tracking-wider px-1 py-1 text-xs sm:text-sm md:text-base text-stone-800">
              <span>{item?.descricao}</span>
            </td>
            {item?.quantidade && (
              <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-center text-stone-800">
                {String(item?.quantidade).replace(".", ",")}
              </td>
            )}
          </tr>
        ))}
      </tbody>
      <tfoot className={items?.length === 0 ? "hidden" : ""}>
        <tr>
          <td className="sticky bottom-0 z-10 bg-stone-200 px-2 py-3 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
            {items?.length || 0}
          </td>
          <td
            colSpan={4}
            className="sticky bottom-0 z-10 bg-stone-200 px-2 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600"
          >
            TOTAL ITENS
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
