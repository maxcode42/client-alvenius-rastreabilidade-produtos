import Link from "next/link";
import { usePathname } from "next/navigation";

import ButtonPanel from "components/ui/button-panel";
import Button from "components/ui/button";

import { useMenu } from "hooks/menu-context";

import {
  getButtonState,
  getNavItemClassName,
  LoadingSpinner,
  MenuIcon,
  NavItemLabel,
  IconTransition,
} from "./menu-parts";

export default function ButtonsMenu({ item, renderType }) {
  const currentRoute = usePathname();
  const fnMenu = useMenu();

  function handleButton(e, key) {
    fnMenu.setLoading(true);

    const action = {
      spool: () => {
        e.preventDefault();
        setTimeout(() => {
          fnMenu.setOpenModalMenuTypes(false);
          fnMenu.setOpenModalMenuProcesses(true);
        }, 60);
      },
      transfer: () => {
        e.preventDefault();
        setTimeout(() => {
          fnMenu.setOpenModalMenuTypes(true);
        }, 60);
      },
      default: () => {
        fnMenu.setOpenModalMenuTypes(false);
        fnMenu.setOpenModalMenuProcesses(false);
      },
    };

    const ex = action[key] ?? action["default"];
    fnMenu.setCurrentButton(key);
    ex();

    fnMenu.setLoading(false);
  }

  const props = { ...fnMenu, currentRoute, handleButton };

  const elementType = {
    button: <ButtonMenuCustom item={item} props={props} />,
    header: <ButtonMenuHeader item={item} props={props} />,
    panel: <ButtonMenuPanel item={item} props={props} />,
    link: <LinkCustom item={item} props={props} />,
  };

  return elementType[renderType ?? "link"];
}

function ButtonMenuCustom({ item, props }) {
  const { isActive, disabledClass } = getButtonState(item, props);

  return (
    <Button
      key={item?.key}
      title={item?.text}
      disabled={isActive}
      onClick={(e) => props.handleButton(e, item?.key)}
      className={`
        flex flex-col w-full h-auto min-h-28 py-4 px-2 rounded-sm text-lg text-center
        gap-2 justify-center items-center text-blue-950 font-semibold uppercase
        border-blue-950/50 border-2 bg-stone-100-700
        hover:bg-blue-800 hover:text-blue-100 hover:shadow-blue-600/50 hover:shadow-md
        transition mt-0
        ${disabledClass}`}
    >
      {isActive ? (
        <LoadingSpinner />
      ) : (
        <span className="flex flex-col justify-center items-center">
          <span className="text-sm">
            <MenuIcon name={item?.icon} />
          </span>
        </span>
      )}
      {item?.name}
      <p className="text-xs sm:text-sm normal-case font-normal">{item?.text}</p>
    </Button>
  );
}

function ButtonMenuPanel({ item, props }) {
  const { isActive, disabledClass } = getButtonState(item, props);

  return (
    <ButtonPanel
      key={item?.key}
      href={item?.href}
      text={item?.text}
      title={item?.text}
      target={item?.target}
      disabled={isActive}
      onClick={(e) => props.handleButton(e, item?.key)}
      className={`h-auto min-h-28 px-2 ${disabledClass}`}
    >
      {isActive ? (
        <LoadingSpinner />
      ) : !item?.next ? (
        <span>
          <span className="flex flex-col justify-center items-center">
            <span className="text-sm">
              <MenuIcon name={item?.icon} />
            </span>
          </span>
          {item?.name}
        </span>
      ) : (
        <IconTransition from={item} to={item?.next} />
      )}
    </ButtonPanel>
  );
}

function ButtonMenuHeader({ item, props }) {
  return (
    <Button
      onClick={(e) => props.handleButton(e, item?.key)}
      className={getNavItemClassName(item, props.currentRoute)}
    >
      <NavItemLabel item={item} />
    </Button>
  );
}

function LinkCustom({ item, props }) {
  return (
    <Link
      href={item?.href}
      target={item?.target}
      className={`${getNavItemClassName(item, props.currentRoute)} truncate`}
    >
      <NavItemLabel item={item} />
    </Link>
  );
}
