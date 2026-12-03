import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { XIcon, MenuIcon, UserRound, LogOutIcon } from "lucide-react";

import ButtonsMenu from "components/ui/buttons-menu";

import { useAuth } from "../../auth/auth-context";
import { useMenu } from "hooks/menu-context";
import { useProject } from "hooks/use-project";

import logo from "../../assets/imagens/logo_icon.png";

export default function Header({ title }) {
  const titleDefault = title ? "Rastreio de produtos" : "";
  const currentRoute = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { clearProject } = useProject();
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

  return (
    <header
      className={`flex flex-col w-full h-36 shadow-blue-600/50 shadow-md lg:overflow-hidden inset-0 ${open ? "z-50" : "z-10"} relative lg:fixed`}
    >
      <div
        className="relative z-50 flex flex-row w-full h-full px-4 sm:px-6 lg:px-6 xl:px-10 2xl:px-16
       justify-between items-center bg-zinc-300 lg:overflow-hidden"
      >
        <div className="relative z-[60] flex flex-col min-w-0 flex-1 lg:flex-none lg:shrink-0 h-full justify-center gap-1">
          <div className="flex flex-row items-center h-8 min-w-0">
            <div className="w-[64px] h-8 shrink-0">
              <Image src={logo} alt="Logo alvenius" priority />
            </div>
            {title && (
              <h2 className="min-w-0 truncate whitespace-nowrap font-semibold text-sm min-[400px]:text-base sm:text-2xl py-4 uppercase lg:max-2xl:hidden">
                {titleDefault}
              </h2>
            )}
          </div>
          <div className="w-32 h-8 w-[64px] px-4">
            <p className="text-sm text-stone-400">
              <small>{process.env.NEXT_PUBLIC_APP_VERSION}</small>
            </p>
          </div>
        </div>

        {user && (
          <div className="flex flex-row w-fit shrink-0 lg:flex-1 lg:min-w-0 lg:overflow-hidden right-0 items-center justify-end lg:items-center">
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
              className={`pt-36 lg:pt-0 fixed lg:relative inset-0 z-40 bg-zinc-300 text-zinc-900 transform transition-all 
              duration-300 ease-in-out h-dvh lg:h-full w-full lg:static lg:translate-x-0 lg:opacity-100 lg:bg-transparent 
              lg:pointer-events-auto overflow-y-auto max-h-dvh min-h-0 lg:max-h-none lg:overflow-hidden pb-28 lg:pb-0 ${
                open
                  ? "translate-x-0 opacity-100"
                  : "translate-x-full opacity-0 pointer-events-none"
              }
            `}
            >
              <nav
                className={`flex flex-col lg:flex-row w-full lg:gap-2 xl:gap-3 gap-2 py-4 lg:py-0 lg:flex-nowrap lg:justify-end justify-start items-center`}
              >
                <div className="order-2 lg:order-1 w-full lg:w-fit lg:min-w-0 flex flex-col lg:flex-row h-full items-center justify-center px-4">
                  {currentRoute !== "/" && (
                    <div className="w-full lg:w-fit flex flex-col lg:flex-row gap-2 lg:gap-2 xl:gap-3 justify-center items-center">
                      {itens?.defaults?.map((list) => {
                        return list?.item?.map((i) => (
                          <div
                            key={i.key.concat(i.name)}
                            className={`${i?.key === "site-alvenius" && "lg:hidden"} 
                                w-full lg:w-fit flex flex-col lg:flex-row justify-center items-center
                                `}
                          >
                            <ButtonsMenu
                              item={i}
                              renderType={rendeType[i.type]}
                            />
                            <div className="lg:hidden order-2 flex flex-col border-2 border-[#7188a4] w-full" />
                          </div>
                        ));
                      })}
                    </div>
                  )}
                </div>
                <div className="order-1 lg:order-2 w-full lg:w-auto lg:shrink-0 inline-flex justify-center items-center px-4 py-4 lg:px-0 gap-4 sm:gap-2">
                  {currentRoute !== "/" && (
                    <div className="hidden lg:block border-l-2 border-[#7188a4] w-1 h-7 mr-2" />
                  )}
                  <UserRound
                    className="w-auto shrink-0"
                    size={32}
                    aria-hidden="true"
                  />
                  <p className="text-lg text-left w-full lg:w-auto lg:whitespace-nowrap lg:text-xs lowercase first-letter:uppercase">
                    <span className="font-semibold lg:max-2xl:hidden">
                      {" "}
                      Bem vindo,{" "}
                    </span>
                    <span className="lowercase first-letter:uppercase">
                      {user?.username}
                    </span>
                  </p>
                </div>
                <div className="lg:hidden order-1 flex flex-col border-2 border-[#7188a4] w-[calc(100%-2rem)]" />
                <div className="hidden lg:block lg:order-2 border-l-2 border-[#7188a4] w-1 h-7" />

                <div className="order-3 lg:order-3 w-full flex flex-col lg:w-auto lg:items-end py-4 lg:py-0 lg:pr-2 lg:px-0 px-4">
                  <button
                    className="w-full lg:w-auto m-0 p-0 text-md lg:text-sm text-red-600 font-semibold hover:underline underline-offset-2 hover:text-red-400 justify-center items-center flex flex-row gap-2 lg:border-none border-2 border-[#7188a4] py-2 min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    type="button"
                    onClick={handlerLogout}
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
