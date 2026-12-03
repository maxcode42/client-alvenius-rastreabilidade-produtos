export default function TextSpool({ spool }) {
  return (
    <section className="flex flex-col gap-1">
      <p className="text-md sm:text-lg break-all font-bold">SPOOL</p>
      <dl className="grid max-w-xs grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1 text-xs">
        <dt className="font-semibold">Código :</dt>
        <dd className="m-0 break-words">{spool?.codigo}</dd>
        <dt className="font-semibold">Descrição :</dt>
        <dd className="m-0 break-words line-clamp-2">
          {spool?.descricao || spool?.description}
        </dd>
      </dl>
    </section>
  );
}
