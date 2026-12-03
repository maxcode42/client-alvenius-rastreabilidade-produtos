import Button from "components/ui/button";

export default function CardItemsButton({ item, action, children }) {
  async function execute(e, item) {
    action(e, item);
  }

  return (
    <Button
      type="button"
      title={`Ler QRCode produto código ${item?.codigo}`}
      onClick={(e) => execute(e, item)}
      className={`disabled:cursor-not-allowed disabled:shadow-none text-stone-800
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600
        w-full min-w-full rounded-md flex flex-col items-start justify-center 
        px-2 py-2 bg-transparent hover:text-stone-800
        hover:bg-transparent hover:shadow-none
      `}
    >
      {children}
    </Button>
  );
}
