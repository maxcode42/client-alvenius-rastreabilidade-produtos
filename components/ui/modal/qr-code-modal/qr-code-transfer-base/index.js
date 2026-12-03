import QRCodeBase from "../qr-code-base";
import QRCodeItemsTable from "../qr-code-items-table";
import Separator from "components/ui/separator";
import QRCodeRadioQuestion from "components/ui/qr-code/qr-code-radio-question";

import { useQRCodeScanner } from "hooks/use-qr-code-scanner";
import { INTERNAL_SUPPLIER, isInternalSupplier } from "types/internal-supplier";

export default function QRCodeTransferBase({
  data,
  setData,
  suppliers,
  types = "spool",
  listTitle = "Spools",
  items = [],
  onRemoveItem,
}) {
  const { isOpen, isPaused, lastResult, handleScan, handleClose } =
    useQRCodeScanner({ enableProductTypePrompt: false });

  return (
    <QRCodeBase
      isOpen={isOpen}
      paused={isPaused}
      onScan={handleScan}
      onClose={handleClose}
      lastResult={lastResult}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-center">
            Ler QRCode do <span className="capitalize">{types}</span>.
          </h2>
          <p className="text-sm font-semibold">1 - Selecione realizador.</p>
          <p className="text-sm font-semibold">2 - Selecione o fornecedor.</p>
          <p className="text-sm font-semibold ">
            3 - Ler o QRCode do <span className="capitalize">{types}</span> para
            serviço.
          </p>
        </div>

        <Separator className="my-0" />

        <div className="flex flex-col gap-3">
          <QRCodeRadioQuestion
            question="Serviço realizado por?"
            className="py-0"
            labelClassName="gap-2"
            options={[
              {
                label: "Alvenius",
                id: "third-false",
                name: "third",
                value: true,
                checked: data?.third,
                onChange: () =>
                  setData({
                    ...data,
                    third: true,
                    supplier_origin: INTERNAL_SUPPLIER,
                  }),
                className: "px-0 py-0 border-none",
              },
              {
                label: "Terceiro",
                id: "third-true",
                name: "third",
                value: false,
                checked: !data?.third,
                onChange: () =>
                  setData({
                    ...data,
                    third: false,
                    supplier_origin: isInternalSupplier(data?.supplier_origin)
                      ? null
                      : data?.supplier_origin,
                  }),
                className: "px-0 py-0 border-none",
              },
            ]}
          />

          <Separator className="my-0 via-stone-300/50" />

          <section className="w-full flex flex-col gap-1">
            <label className={data?.third ? "disabled text-stone-400" : ""}>
              Origem Terceiro:
            </label>
            <select
              className={`py-4
            rounded-sm text-lg 
            bg-transparent px-3 py-4 outline-none 
            border-2 border-stone-300/50 placeholder:text-gray-400 
            focus:border-blue-600/50 focus:ring-0 focus:ring-blue-200 
            focus:shadow-md focus:shadow-blue-300/50 w-full
             ${data?.third ? "disabled text-stone-400" : ""}
            `}
              value={data?.supplier_origin?.code ?? ""}
              onChange={(e) =>
                setData({
                  ...data,
                  supplier_origin: suppliers?.origin?.find(
                    (f) => f.code === e.target.value,
                  ),
                })
              }
              disabled={data?.third}
            >
              <option value="">Selecione...</option>
              {data?.third && (
                <option value={INTERNAL_SUPPLIER.code}>
                  {INTERNAL_SUPPLIER.code} - {INTERNAL_SUPPLIER.store} -{" "}
                  {INTERNAL_SUPPLIER.name}
                </option>
              )}
              {suppliers?.origin?.map((item) => (
                <option
                  className="max-w-xs truncate"
                  value={item?.code}
                  key={item?.code}
                >
                  {item?.code} - {item?.store} -{" "}
                  {item?.name?.trimStart().trimEnd()}
                </option>
              ))}
            </select>
          </section>

          <section className="w-full flex flex-col gap-1">
            <label>Destino Fornecedor:</label>
            <select
              className="py-4
            rounded-sm text-lg 
            bg-transparent px-3 py-4 outline-none 
            border-2 border-stone-300/50 placeholder:text-gray-400 
            focus:border-blue-600/50 focus:ring-0 focus:ring-blue-200 
            focus:shadow-md focus:shadow-blue-300/50 w-full"
              value={data?.supplier_destination?.code ?? ""}
              onChange={(e) =>
                setData({
                  ...data,
                  supplier_destination: suppliers?.destination?.find(
                    (f) => f.code === e.target.value,
                  ),
                })
              }
            >
              <option value="">Selecione...</option>
              {suppliers?.destination?.map((item) => (
                <option
                  className="max-w-xs truncate"
                  value={item?.code}
                  key={item?.code}
                >
                  {item?.code} - {item?.store} -{" "}
                  {item?.name?.trimStart().trimEnd()}
                </option>
              ))}
            </select>
          </section>

          <Separator className="my-0 via-stone-300/50" />

          <QRCodeItemsTable
            title={<span className="capitalize">{listTitle}</span>}
            items={items}
            indexHeaderLabel="Itens"
            showDescription={false}
            getRowKey={(item, index) => String(item).concat(index)}
            getCode={(item) => item}
            onRemoveItem={(e, _item, index) => onRemoveItem(e, index)}
            indexHeaderClassName="max-w-8"
            indexCellClassName="max-w-8"
            actionCellClassName="max-w-6"
            deleteButtonClassName="hover:bg-transparent border-none hover:shadow-none focus:none"
            deleteIconClassName="hover:text-red-800"
            className="py-0 mb-0"
          />
        </div>
      </div>
    </QRCodeBase>
  );
}
