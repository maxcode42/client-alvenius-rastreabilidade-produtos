function SupplierLine({ label, supplier }) {
  return (
    <p className="w-full min-w-0 flex flex-row text-left px-2 gap-1 text-xs sm:text-sm md:text-base">
      <small className="flex min-w-0 flex-row gap-1">
        <strong>{label}</strong>
        <span className="shrink-0">{supplier?.code}</span>
        {" - "}
        <span className="shrink-0 text-center">{supplier?.store}</span>
        {" - "}
        <span className="min-w-0 truncate" title={supplier?.name}>
          {supplier?.name}
        </span>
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
