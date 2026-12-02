import { useEffect } from "react";

import QRCodeTransferBase from "../qr-code-transfer-base";

import { useQRCode } from "hooks/qr-code-context";

export default function QRCodeTransferComponent({
  data,
  setData,
  suppliers,
  types = "spool",
}) {
  const { itens } = useQRCode();

  function removeItem(e, index) {
    e.preventDefault();
    setData((prev) => ({
      ...prev,
      itens: prev.itens.filter((_, i) => i !== index),
    }));
  }

  useEffect(() => {
    if (!itens || itens.length === 0) return;

    setData((prev) => ({
      ...prev,
      itens: [...(prev?.itens || []), itens[itens.length - 1]?.codigo],
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens]);

  return (
    <QRCodeTransferBase
      data={data}
      setData={setData}
      suppliers={suppliers}
      types={types}
      listTitle={types}
      items={data?.itens}
      onRemoveItem={removeItem}
    />
  );
}
