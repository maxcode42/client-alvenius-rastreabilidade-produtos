import { CircleQuestionMarkIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Input from "components/ui/input";

export default function QRCodeRadioQuestion({
  question,
  options = [],
  className,
  labelClassName,
}) {
  return (
    <div
      className={twMerge("flex flex-col justify-center gap-1 py-4", className)}
    >
      <label
        className={twMerge(
          "w-full flex flex-row item-center gap-1",
          labelClassName,
        )}
      >
        <CircleQuestionMarkIcon
          className="text-stone-400 mr-2 mt-0.5"
          size={18}
        />
        {question}
      </label>
      <div className="flex flex-row justify-around">
        {options.map((option, index) => (
          <Input
            key={`${option.id || option.name}-${index}`}
            type="radio"
            {...option}
          />
        ))}
      </div>
    </div>
  );
}
