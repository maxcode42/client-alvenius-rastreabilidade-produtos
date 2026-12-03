import Separator from "components/ui/separator";

// Título compartilhado das telas de cards (Home, Processes) + separador.
export default function PagePrompt({
  children = "Clique no que deseja fazer",
}) {
  return (
    <>
      <div className="w-full shrink-0">
        <h3 className="text-2xl text-center font-semibold py-4">{children}</h3>
      </div>
      <Separator />
    </>
  );
}
