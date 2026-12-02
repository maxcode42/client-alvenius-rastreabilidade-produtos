import { useEffect } from "react";

import QRCodeTransferBase from "../qr-code-transfer-base";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

export default function QRCodeTransfer({ data, setData, suppliers }) {
  const { setCurrentSpool, setScannerLocked, setSpool, spool } = useQRCode();
  const { showAlert } = useAlert();

  function removeItem(e, index) {
    e.preventDefault();
    setData((prev) => ({
      ...prev,
      spools: prev.spools.filter((_, i) => i !== index),
    }));
  }

  useEffect(() => {
    if (!spool) return;

    if (data?.spools?.includes(spool.codigo)) {
      showAlert({
        title: "Informação",
        message:
          "SPOOL já está na lista de transfêrencia, escanei outro SPOOL!",
        type: "info",
        actionClose: () => setScannerLocked(false),
      });
      setCurrentSpool(null);
      setSpool(null);
      return;
    }

    setData((prev) => ({
      ...prev,
      spools: [...(prev?.spools || []), spool?.codigo],
    }));
    setCurrentSpool(null);
    setSpool(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spool]);

  return (
    <QRCodeTransferBase
      data={data}
      setData={setData}
      suppliers={suppliers}
      types="spool"
      listTitle="Spools"
      items={data?.spools}
      onRemoveItem={removeItem}
    />
  );
}
