import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { XIcon, MenuIcon, UserRound, LogOutIcon } from "lucide-react";

import ButtonsMenu from "components/ui/buttons-menu";

import {
  runWithTempMobileDelay,
  TEMP_MOBILE_CLICK_DELAY_MS,
} from "components/ui/buttons-menu/menu-parts";
import { useAuth } from "../../auth/auth-context";
import { useMenu } from "hooks/menu-context";
import { useProject } from "hooks/use-project";

import logo from "../../assets/imagens/logo_icon.png";

// Itens do menu já oferecidos pela própria tela, ocultos por rota
// (mobile: removidos; desktop: invisíveis para preservar o espaço do nav).
const MENU_KEYS_HIDDEN_BY_ROUTE = {
  "/processes": [
    "register",
    "component",
    "spool",
    "boilermaking",
    "coating",
    "painting",
    "valid",
    "transfer",
  ],
};

function HeaderDivider({ className = "" }) {
  return (
    <div
      className={`shrink-0 border-l-2 border-blue-950/50 w-1 h-7 ${className}`}
      aria-hidden="true"
    />
  );
}

export default function Header() {
  const titleDefault = "Rastreio de produtos";
  const currentRoute = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { clearProject, activeProject } = useProject();
  const hiddenKeys = MENU_KEYS_HIDDEN_BY_ROUTE[currentRoute] ?? [];
  const isHome = currentRoute === "/";
  const showNav = currentRoute !== "/" || Boolean(activeProject?.id);
  const { itens: itensDefault } = useMenu();

  const rendeType = {
    button: "header",
  };

  const itens = useMemo(() => {
    return {
      ...itensDefault,
      defaults: [
        {
          classCss: "justify-center",
          item: [
            {
              name: "Início",
              href: "/",
              target: "",
              key: "inicio",
              text: "Home e menu da aplicação",
              icon: "HomeIcon",
            },
            {
              name: "Processos",
              href: "/processes",
              target: "",
              key: "processos",
              text: "Lista de processos do projeto",
              icon: "LayoutGridIcon",
            },
          ],
        },
        ...itensDefault.defaults,
      ],
    };
  }, [itensDefault]);

  async function handlerLogout(e) {
    e.preventDefault();
    clearProject();
    await signOut();
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [currentRoute]);

  function handleDrawerClick(e) {
    if (!open || !e.target.closest("a[href], button")) return;

    // TEMP: acompanha o delay de teste do mobile (ver runWithTempMobileDelay)
    setTimeout(() => setOpen(false), TEMP_MOBILE_CLICK_DELAY_MS);
  }

  return (
    <header
      className={`flex flex-col w-full h-36 shadow-blue-600/50 shadow-md lg:overflow-hidden inset-0 ${open ? "z-50" : "z-10"} relative lg:fixed`}
    >
      <div
        className={`relative z-50 flex flex-row w-full h-full gap-2 sm:gap-4 lg:gap-2 xl:gap-4 2xl:gap-0 px-4 sm:px-6 lg:px-3 xl:px-10 2xl:px-[max(4rem,calc((100%-96rem)/2))]
       ${user ? "justify-between lg:justify-center" : "justify-start"} items-center bg-zinc-300 lg:overflow-hidden`}
      >
        <div className="relative z-[60] flex flex-col min-w-16 flex-1 lg:flex-none shrink-0 h-full justify-center items-start">
          <div className="relative flex flex-row items-center h-11 min-w-0">
            <div className="relative flex w-[64px] h-11 shrink-0 items-center">
              <Image
                src={logo}
                alt="Logo alvenius"
                priority
                className="h-auto w-full max-h-11 object-contain"
              />
              <div className="absolute left-0 top-full mt-0.5 z-[70] pl-4">
                <p className="text-sm leading-none whitespace-nowrap text-stone-400">
                  <small>{process.env.NEXT_PUBLIC_APP_VERSION}</small>
                </p>
              </div>
            </div>
            <h2
              aria-hidden={isHome || !user ? "true" : undefined}
              className={`${!user ? "hidden" : isHome ? "max-lg:hidden invisible" : ""} min-w-0 truncate whitespace-nowrap font-semibold text-sm min-[400px]:text-base sm:text-2xl leading-8 py-0 uppercase lg:max-2xl:hidden`}
            >
              {titleDefault}
            </h2>
            <HeaderDivider
              className={`${user ? "hidden 2xl:block" : "hidden"} ml-10 mr-4 ${user && showNav && !isHome ? "" : "invisible"}`}
            />
          </div>
        </div>

        {user && (
          <div className="flex flex-row w-fit shrink-0 lg:flex-initial lg:shrink lg:min-w-0 lg:overflow-hidden right-0 items-center justify-end lg:items-center">
            <div className="relative z-[60] flex flex-col items-center justify-end lg:hidden">
              <button
                className={`flex size-11 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden ${open ? "hidden transition-all duration-200" : ""}`}
                onClick={() => setOpen(true)}
                type="button"
                aria-label="Abrir menu"
                aria-expanded={open}
                aria-controls="header-drawer"
              >
                <MenuIcon
                  className="text-blue-950/50"
                  size={32}
                  aria-hidden="true"
                />
              </button>
              <button
                className={`flex size-11 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden ${!open ? "hidden transition-all duration-200" : ""}`}
                onClick={() => setOpen(false)}
                type="button"
                aria-label="Fechar menu"
                aria-expanded={open}
                aria-controls="header-drawer"
              >
                <XIcon
                  className="text-red-400/50"
                  size={32}
                  aria-hidden="true"
                />
              </button>
            </div>
            <div
              id="header-drawer"
              onClick={handleDrawerClick}
              className={`mt-40 lg:mt-0 fixed lg:relative inset-0 z-40 bg-zinc-300/95 text-zinc-900 transform transition-all 
              duration-300 ease-in-out h-[100vh] lg:h-full w-full lg:static lg:translate-x-0 lg:opacity-100 lg:bg-transparent 
              lg:pointer-events-auto overflow-y-auto max-h-dvh min-h-0 lg:max-h-none lg:overflow-hidden pb-44 lg:pb-0 ${
                open
                  ? "translate-x-0 opacity-100"
                  : "translate-x-full opacity-0 pointer-events-none"
              }
            `}
            >
              <nav
                className={`flex flex-col lg:flex-row w-full lg:gap-2 xl:gap-3 gap-2 py-8 lg:py-0 lg:flex-nowrap lg:justify-center justify-end items-center`}
              >
                <div className="order-2 lg:order-1 w-full lg:w-fit lg:min-w-0 flex flex-col lg:flex-row h-full items-center justify-center px-4 lg:pr-0 lg:pl-6 xl:pl-4 2xl:pl-6 2xl:pr-4">
                  <div
                    className={`w-full lg:w-fit flex flex-col lg:flex-row gap-0 lg:gap-3 xl:gap-5 justify-center items-center ${showNav ? "" : "max-lg:hidden lg:invisible lg:pointer-events-none"}`}
                    aria-hidden={showNav ? undefined : "true"}
                    inert={showNav ? undefined : ""}
                  >
                    {itens?.defaults?.map((list) => {
                      return list?.item?.map((i) => (
                        <div
                          key={i.key.concat(i.name)}
                          className={`${i?.key === "site-alvenius" && "lg:hidden"} 
                                w-full lg:w-fit flex flex-col lg:flex-row justify-center items-center
                                ${hiddenKeys.includes(i?.key) ? "max-lg:hidden lg:invisible lg:pointer-events-none" : ""}
                                `}
                          aria-hidden={
                            hiddenKeys.includes(i?.key) ? "true" : undefined
                          }
                          inert={hiddenKeys.includes(i?.key) ? "" : undefined}
                        >
                          <ButtonsMenu
                            item={i}
                            renderType={rendeType[i.type]}
                          />
                          <div className="lg:hidden order-2 flex flex-col border-2 border-blue-950/50 w-full" />
                        </div>
                      ));
                    })}
                  </div>
                </div>
                <div className="order-1 lg:order-2 w-full lg:w-auto lg:shrink-0 flex flex-row justify-center items-center px-4 py-4 lg:px-0 lg:pr-1 xl:pr-0 gap-4 sm:gap-2 lg:gap-3">
                  <HeaderDivider
                    className={`hidden lg:block ${showNav ? "" : "lg:invisible"}`}
                  />
                  <UserRound
                    className="w-auto shrink-0"
                    size={32}
                    aria-hidden="true"
                  />
                  <p className="block lg:flex min-w-0 lg:flex-col lg:items-start text-lg text-left leading-tight w-full lg:w-16 xl:w-20 lg:shrink-0 lg:whitespace-nowrap lg:text-xs">
                    <span className="inline lg:block max-w-full truncate font-semibold lg:max-2xl:hidden">
                      Bem vindo,
                    </span>{" "}
                    <span
                      title={user?.username}
                      className="inline lg:block truncate lowercase first-letter:uppercase max-w-full"
                    >
                      {user?.username}
                    </span>
                  </p>
                </div>
                <div className="lg:hidden order-1 flex flex-col border-2 border-blue-950/50 w-[calc(100%-2rem)]" />
                <HeaderDivider className="hidden lg:block lg:order-2" />

                <div className="order-3 lg:order-3 w-full flex flex-col lg:w-auto lg:items-end py-4 lg:py-0 lg:pr-2 lg:px-0 px-4">
                  <button
                    className="w-full lg:w-auto m-0 p-0 text-md lg:text-sm text-red-600 font-semibold hover:underline underline-offset-2 hover:text-red-400 justify-center items-center flex flex-row gap-2 lg:border-none border-2 border-blue-950/50 py-2 lg:min-h-11 lg:focus-visible:outline-none lg:focus-visible:ring-2 lg:focus-visible:ring-blue-600"
                    type="button"
                    onClick={(e) => runWithTempMobileDelay(e, handlerLogout)}
                  >
                    <span>
                      <LogOutIcon
                        className="size-8 lg:size-5"
                        aria-hidden="true"
                      />
                    </span>
                    Sair
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
