import { twMerge } from "tailwind-merge";

// Região rolável que ocupa o espaço restante do pai flex-col (flex-1 min-h-0).
export default function ScrollArea({ children, className, ...props }) {
  return (
    <div
      {...props}
      className={twMerge(
        "w-full flex-1 min-h-0 overflow-y-auto px-1 pt-1 pb-4 [scrollbar-width:thin] [scrollbar-color:theme(colors.stone.400)_transparent]",
        className,
      )}
    >
      {children}
    </div>
  );
}
