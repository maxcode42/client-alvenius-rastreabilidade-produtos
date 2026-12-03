import { SearchIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export default function Search({
  text,
  action,
  id = "search-input",
  type = "text",
  label = "Buscar por código, status ou data",
  placeholder = "Buscar",
  disabled,
  className,
  inputClassName,
}) {
  return (
    <div className={twMerge("relative w-full h-14 mt-2", className)}>
      <SearchIcon
        className="absolute left-1 top-4 flex h-6 w-8 items-center justify-center p-0 m-0 size-5 text-stone-500"
        aria-hidden="true"
      />

      <input
        type={type}
        id={id}
        aria-label={label}
        value={text}
        disabled={disabled}
        onChange={(e) => action(e.target.value)}
        className={twMerge(
          "w-full h-14 pl-9 pr-4 text-sm bg-transparent outline-none focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-400/50 shadow-md shadow-blue-300/50 border-2 border-stone-300/50 rounded-md",
          inputClassName,
        )}
        placeholder={placeholder}
      />
    </div>
  );
}
