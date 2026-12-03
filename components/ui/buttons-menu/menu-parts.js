import {
  HomeIcon,
  LayoutGridIcon,
  PackagePlusIcon,
  ComponentIcon,
  PackageOpenIcon,
  PaintBucketIcon,
  SprayCanIcon,
  PaintRollerIcon,
  QrCodeIcon,
  TruckIcon,
  GlobeIcon,
  ReceiptIcon,
  MoveRightIcon,
  ChevronRightIcon,
} from "lucide-react";

const Icons = {
  HomeIcon,
  LayoutGridIcon,
  PackagePlusIcon,
  ComponentIcon,
  PackageOpenIcon,
  PaintBucketIcon,
  SprayCanIcon,
  PaintRollerIcon,
  QrCodeIcon,
  TruckIcon,
  GlobeIcon,
  ReceiptIcon,
  MoveRightIcon,
  ChevronRightIcon,
};

export function getButtonState(item, props) {
  const isActive = item?.key === props.currentButton && props.loading;
  return {
    isActive,
    disabledClass: isActive
      ? "opacity-50 pointer-events-none cursor-not-allowed"
      : "",
  };
}

// TEMP: delay de teste (ms) para o efeito de toque ficar perceptível no mobile.
// Remover esta constante e o helper `runWithTempMobileDelay` (e seus usos) após o teste.
export const TEMP_MOBILE_CLICK_DELAY_MS = 600;

// TEMP: no mobile (<1024px) adia a ação do clique; no desktop executa direto.
export function runWithTempMobileDelay(e, action) {
  const isMobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 1023px)").matches;
  if (!isMobile || e?.metaKey || e?.ctrlKey || e?.shiftKey) {
    return action(e);
  }
  e?.preventDefault?.();
  setTimeout(() => action(e), TEMP_MOBILE_CLICK_DELAY_MS);
}

const NAV_TOUCH_MOBILE =
  "max-lg:hover:bg-transparent max-lg:focus-visible:outline-none max-lg:active:bg-white/50 max-lg:focus-visible:bg-white/50";

export function getNavItemClassName(item, currentRoute) {
  const minW = Math.min(Math.ceil((item?.name?.length ?? 0) * 1.25), 20);
  const maxW = Math.min(Math.ceil((item?.name?.length ?? 0) * 1.5), 34);

  const activeOrHover =
    currentRoute === item?.href
      ? "pointer-events-none opacity-40 cursor-not-allowed lg:border-b-zinc-500 font-extrabold lg:inline-block"
      : `${NAV_TOUCH_MOBILE} font-normal lg:hover:text-zinc-500 cursor-pointer lg:hover:bg-transparent lg:hover:shadow-none`;

  return `
    ${activeOrHover}
    border-0 min-h-0 w-full lg:w-fit flex flex-row items-center justify-between lg:justify-center px-4 lg:px-0 pt-3
    lg:pt-0 pb-4 lg:pb-0 lg:min-w-[${minW}ch] lg:max-w-[${maxW}ch] shrink-0
    text-center text-lg lg:text-xs xl:text-sm bg-transparent text-stone-900 m-0
    lg:inline-block lg:border-y-4 lg:border-transparent transition-all duration-300 ease-in-out
    relative origin-center lg:hover:z-10 lg:hover:scale-[1.2] lg:hover:[text-shadow:0_0_.6px_currentColor] lg:hover:border-b-zinc-500
  `;
}

export function LoadingSpinner({ className = "w-6 h-6" }) {
  return (
    <div className="flex flex-row w-full h-16 justify-center items-center gap-2">
      <span
        className={`${className} border-2 border-stone-100 border-t-transparent rounded-full animate-spin`}
      />
    </div>
  );
}

export function MenuIcon({ name, className = "size-8" }) {
  const Icon = Icons[name];
  if (!Icon) return null;
  return <Icon className={className} />;
}

export function NavItemLabel({ item }) {
  return (
    <>
      <span className="flex flex-row gap-2 items-center justify-center">
        <span className="lg:hidden">
          <MenuIcon name={item?.icon} className="w-auto" />
        </span>
        <span className="uppercase text-center">{item?.name}</span>
      </span>
      <span className="lg:hidden">
        <MenuIcon name="ChevronRightIcon" className="size-6 text-blue-950/50" />
      </span>
    </>
  );
}

export function IconTransition({ from, to }) {
  return (
    <div className="flex flex-row justify-center items-center w-full px-2">
      <div className="flex flex-col items-center min-w-24 max-w-24">
        <span className="flex flex-col justify-center items-center">
          <MenuIcon name={from?.icon} />
        </span>
        <span className="text-sm">{from?.name}</span>
      </div>
      <div className="flex flex-col items-center min-w-24 max-w-24">
        <span className="flex flex-col justify-center items-center">
          <MenuIcon name="MoveRightIcon" />
        </span>
      </div>
      <div className="flex flex-col items-center min-w-24 max-w-24">
        <span className="flex flex-col justify-center items-center">
          <MenuIcon name={to?.icon} />
        </span>
        <span className="text-sm">{to?.name}</span>
      </div>
    </div>
  );
}
