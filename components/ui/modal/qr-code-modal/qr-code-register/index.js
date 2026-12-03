import { useCallback, useEffect, useRef, useState } from "react";
import { RulerDimensionLineIcon } from "lucide-react";

import QRCodeBase from "../qr-code-base";
import QRCodeItemsTable from "../qr-code-items-table";
import Input from "components/ui/input";
import Separator from "components/ui/separator";
import TextSpool from "components/ui/text-spool";

import { isValidAmount } from "util/regex/amount";
import { handleChangeAmount } from "util/formatters/amount";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";
import { useQRCodeScanner } from "hooks/use-qr-code-scanner";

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

export default function QRCodeRegister({ project = null }) {
  const {
    setPendingItem,
    setScannerLocked,
    pendingItem,
    setItens,
    itens,
    spool,
  } = useQRCode();

  const { showAlert } = useAlert();
  const { isOpen, isPaused, lastResult, handleScan, handleClose } =
    useQRCodeScanner();

  const amountRef = useRef({ value: 1.0, message: "" });
  const pendingItemRef = useRef(null);

  useEffect(() => {
    pendingItemRef.current = pendingItem;
  }, [pendingItem]);

  const resetAmountForm = () => {
    setPendingItem(null);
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
    if (!pendingItem) return;

    fnOpenAmountForm();
  }, [pendingItem, fnOpenAmountForm]);

  return (
    <QRCodeBase
      project={project}
      isOpen={isOpen}
      paused={isPaused}
      onScan={handleScan}
      onClose={handleClose}
      lastResult={lastResult}
    >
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

          <QRCodeItemsTable
            title="Componentes"
            items={itens}
            indexHeaderLabel="Item"
            showDescription={true}
            getRowKey={(item, index) => item?.codigo + index}
            getCode={(item) => item?.codigo}
            getDescription={(item) => item?.descricao}
            onRemoveItem={(e, item) =>
              removeItem(e, item?.codigo + itens.indexOf(item))
            }
          />
        </div>
      )}
    </QRCodeBase>
  );
}
