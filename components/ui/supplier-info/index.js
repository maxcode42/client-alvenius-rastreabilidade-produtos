import InfoCard from "components/ui/info-card";

function Item({ label, value, className = "" }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-[11px] min-[480px]:text-xs leading-4 font-semibold uppercase tracking-wide text-stone-500">
        {label}
      </dt>
      <dd
        className="m-0 truncate text-xs min-[480px]:text-sm font-bold text-stone-900"
        title={value}
      >
        {value || <span className="font-normal text-stone-500">—</span>}
      </dd>
    </div>
  );
}

export default function SupplierInfo({ title, supplier, className }) {
  const filled = Boolean(supplier?.code);

  return (
    <InfoCard
      aria-label={title}
      status={filled ? "filled" : "empty"}
      filledLabel="Selecionado"
      className={`h-auto min-h-28 md:h-auto md:min-h-[120px] ${className ?? ""}`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 pt-5 min-[480px]:pt-4">
        <p className="m-0 text-sm min-[480px]:text-base font-bold text-stone-900">
          {title}
        </p>
        {filled ? (
          <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-1">
            <Item label="Código" value={supplier?.code} />
            <Item label="Loja" value={supplier?.store} />
            <Item label="Nome" value={supplier?.name} className="col-span-2" />
          </dl>
        ) : (
          <p className="m-0 text-sm leading-5 text-stone-600">
            Aguardando selecionar os dados
          </p>
        )}
      </div>
    </InfoCard>
  );
}
