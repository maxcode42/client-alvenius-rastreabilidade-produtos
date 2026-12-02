function SupplierLine({ label, supplier }) {
  return (
    <p className="w-full flex flex-row text-left px-2 gap-1 text-xs sm:text-sm md:text-base">
      <small className="flex flex-row gap-1">
        <strong>{label}</strong>
        <span className="max-w-8 min-w-8">{supplier?.code}</span>
        {" - "}
        <span className="max-w-4 min-w-4 text-center">{supplier?.store}</span>
        {" - "}
        <span className="truncate w-fit max-w-[60%]">{supplier?.name}</span>
      </small>
    </p>
  );
}

export default function TransferSuppliers({ supplier }) {
  return (
    <div className="w-full flex flex-col py-1">
      <p className="w-full text-left px-2 text-xs sm:text-sm md:text-base">
        <small>
          <strong>Fornecedor: </strong>
        </small>
      </p>

      <SupplierLine label="Origem:" supplier={supplier?.origin} />
      <SupplierLine label="Destino: " supplier={supplier?.destination} />
    </div>
  );
}
