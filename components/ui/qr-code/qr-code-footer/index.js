export default function QRCodeFooter({ lastResult = null }) {
  return (
    <section className="flex flex-col py-4 bg-white w-full max-w-md p-4 rounded-md">
      <p className="text-sm font-semibold">Último QRCode lido:</p>
      <p className="mt-2 text-xs break-all text-gray-700 w-full flex flex-row justify-center item-center">
        {lastResult ?? (
          <span className="animate-pulse mt-2 px-4 py-2 rounded-md w-fit">
            Aguardando leitura...
          </span>
        )}
      </p>
    </section>
  );
}
