import { useCallback, useEffect, useRef, useState } from "react";
import { Trash2Icon, RulerDimensionLineIcon } from "lucide-react";

import QRCodeBase from "../qr-code-base";
import Input from "components/ui/input";
import Button from "components/ui/button";
import Separator from "components/ui/separator";
import TextSpool from "components/ui/text-spool";

import { isValidAmount } from "util/regex/amount";
import { handleChangeAmount } from "util/formatters/amount";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

function AmountFormContent({ amountRef }) {
  const [localAmount, setLocalAmount] = useState(amountRef.current.value);
  const [localMessage, setLocalMessage] = useState(amountRef.current.message);

  function handleChange(e) {
    const value = handleChangeAmount(e);

    setLocalAmount(value);
    amountRef.current.value = value;

    const nextMessage =
      !isValidAmount(value) || !value
        ? "Formato inválido. Máximo Ex: 12,000"
        : "";

    setLocalMessage(nextMessage);
    amountRef.current.message = nextMessage;
  }

  return (
    <form className="flex flex-col w-full p-4 gap-8 justify-center border-blue-950/50 border-2 rounded-sm">
      <section className="flex flex-col w-full items-center gap-4">
        <p className="text-sm">Digite o comprimento do componente.</p>
      </section>
      <section className="flex flex-col w-full gap-4">
        <div className="flex flex-col">
          <Input
            id="qtd"
            type="text"
            value={localAmount}
            placeholder="00,000"
            label="Medida do tubo em metros:"
            onChange={handleChange}
          >
            <RulerDimensionLineIcon className="text-stone-400 mr-2" size={18} />
          </Input>
          <span
            className={`py-1 h-7 min-h-7 text-sm text-red-500 transition-all ${localMessage.length > 0 ? "" : "hidden translate-y-9"}`}
          >
            {"* "}
            {localMessage}
          </span>
        </div>
      </section>
    </form>
  );
}

export default function QRCodeRegister() {
  const {
    setPendingItem,
    setScannerLocked,
    pendingItem,
    setItens,
    itens,
    spool,
  } = useQRCode();

  const { showAlert } = useAlert();

  const amountRef = useRef({ value: 1.0, message: "" });
  const processingRef = useRef(false);
  const pendingItemRef = useRef(null);

  useEffect(() => {
    pendingItemRef.current = pendingItem;
  }, [pendingItem]);

  const resetAmountForm = () => {
    setPendingItem(null);
    processingRef.current = false;
    setScannerLocked(false);
  };

  const handleConfirmAmount = (e) => {
    e.preventDefault();

    const currentItem = pendingItemRef.current;

    if (!currentItem) return;

    const currentAmount = amountRef.current.value;

    if (!currentAmount || !isValidAmount(currentAmount)) {
      return;
    }

    setItens((prev) => [
      ...prev,
      { ...currentItem, quantidade: currentAmount },
    ]);

    resetAmountForm();
  };

  const handleCancelAmount = (e) => {
    e.preventDefault();
    resetAmountForm();
  };

  function removeItem(e, codigo) {
    e.preventDefault();
    setItens((prev) =>
      prev.filter((item, index) => item.codigo + index !== codigo),
    );
  }

  const fnOpenAmountForm = useCallback(() => {
    processingRef.current = true;
    amountRef.current = { value: 1.0, message: "" };

    showAlert({
      title: "Quantidade componente",
      type: "form",
      action: handleConfirmAmount,
      actionClose: handleCancelAmount,
      content: <AmountFormContent amountRef={amountRef} />,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!spool) return;
    // }, [spool, currentSpool]);
  }, [spool]);

  useEffect(() => {
    if (!pendingItem) return;

    fnOpenAmountForm();
  }, [pendingItem, fnOpenAmountForm]);

  return (
    <QRCodeBase>
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-center">
          Ler o QRCode do Spool e Componentes.
        </h2>
        <p className="text-sm font-semibold">1 - Ler o QRCode do Spool.</p>
        <p className="text-sm font-semibold">
          2 - Ler o QRCode dos componentes.
        </p>
      </div>

      <Separator />

      {spool && (
        <div className="flex flex-col py-5">
          <TextSpool spool={spool} />

          <div className="flex flex-col py-4 mb-4">
            <p className="text-md sm:text-lg break-all font-bold">
              Componentes
            </p>
            <div className="flex flex-col ">
              <table className="text-sm w-full min-w-full border border-zinc-200 bg-white rounded-lg">
                <thead>
                  <tr className="bg-stone-200">
                    <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
                      Item
                    </th>
                    <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
                      Código
                    </th>
                    <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600">
                      Descrição
                    </th>
                    <th className="px-1 py-1 text-center text-xs font-bold uppercase tracking-wider text-stone-600"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {itens?.map((item, index) => (
                    <tr
                      key={item?.codigo + index}
                      className="hover:bg-zinc-50 transition odd:bg-white"
                    >
                      <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-center text-zinc-800">
                        {index + 1}
                      </td>
                      <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800">
                        {item?.codigo}
                      </td>
                      <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800">
                        {item?.descricao}
                      </td>
                      <td className="px-1 py-1 text-xs sm:text-sm md:text-base text-zinc-800">
                        <Button
                          type="button"
                          onClick={(e) => removeItem(e, item?.codigo + index)}
                          className="bg-transparent px-4 py-1 w-4 h-full flex flex-col items-center justify-center"
                        >
                          <Trash2Icon className="size-4 text-red-600/50" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </QRCodeBase>
  );
}
