import { twMerge } from "tailwind-merge";

import Body from "components/body";
import Header from "components/header";

export default function LayoutPage({
  title,
  subTitle,
  fit = false,
  children,
  ...props
}) {
  return (
    <div
      className={twMerge(
        `w-full bg-stone-100 ${fit ? "h-dvh flex flex-col overflow-hidden" : "h-full"}`,
        props.className,
      )}
    >
      <Header title={title} />
      <Body title={subTitle} fit={fit}>
        {children}
      </Body>
    </div>
  );
}
