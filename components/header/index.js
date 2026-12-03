import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import {
  XIcon,
  MenuIcon,
  UserRound,
  LogOutIcon,
  ArrowLeftRightIcon,
  FolderKanbanIcon,
} from "lucide-react";

import ButtonsMenu from "components/ui/buttons-menu";
import ProjectsModal from "components/ui/project/projects-modal";

import { useAuth } from "../../auth/auth-context";
import { useMenu } from "hooks/menu-context";
import { useProject } from "hooks/use-project";

import logo from "../../assets/imagens/logo_icon.png";

export default function Header({ title }) {
  const titleDefault = title ? "Rastreio de produtos" : "";
  const currentRoute = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    activeProject,
    projects,
    status,
    error,
    selectProject,
    clearProject,
    loadProjects,
  } = useProject();
  const { itens: itensDefault } = useMenu();

  const rendeType = {
    button: "header",
  };

  const itens = useMemo(() => {
    const hasProject = Boolean(activeProject?.id);
    const projectDefaults = itensDefault.defaults.reduce((acc, group) => {
      const item = group.item.filter((i) => !(hasProject && i.key === "valid"));
      if (item.length) acc.push({ ...group, item });
      return acc;
    }, []);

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
          ],
        },
        ...projectDefaults,
      ],
    };
  }, [itensDefault, activeProject?.id]);

  function openProjects() {
    loadProjects();
    setIsModalOpen(true);
  }

  async function handlerLogout(e) {
    e.preventDefault();
    clearProject();
    await signOut();
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  return (
    <header className="flex flex-col w-full h-36 shadow-blue-600/50 shadow-md lg:overflow-hidden inset-0 z-10 relative lg:fixed">
      <div
        className="flex flex-row bg-red-200 w-full h-full px-6 lg:px-44
       flex flex-row justify-between items-center bg-zinc-300 lg:overflow-hidden"
      >
        <div className="flex flex-col w-full h-full justify-center gap-1">
          <div className="flex flex-row items-base h-8">
            <div className="w-[64px] h-8">
              <Image src={logo} alt="Logo alvenius" priority />
            </div>
            {title && (
              <h2 className="font-semibold text-md sm:text-2xl py-4 uppercase">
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
          <div className="flex flex-row w-fit right-0 items-end justify-end lg:justify-center lg:items-center">
            <div className="flex flex-col items-center justify-end -mr-2 lg:-mr-18">
              <button
                className={`p-4 text-4xl flex flex-col text-right w-full lg:hidden ${open ? "hidden transition-all duration-200" : ""}`}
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
                className={`p-4 text-4xl flex flex-col text-right w-full  lg:hidden ${!open ? "hidden transition-all duration-200" : ""}`}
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
                className={`flex flex-col lg:flex-row w-full lg:gap-4 gap-2 py-8 lg:justify-center justify-end items-center`}
              >
                <div className="order-2 lg:order-1 w-full lg:w-fit flex flex-col lg:flex-row h-full items-center justify-center px-4">
                  {currentRoute !== "/" && (
                    <div className="w-full lg:w-fit flex flex-col lg:flex-row gap-2 lg:gap-4 justify-center items-center">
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
                            <div className="lg:hidden order-2 flex flex-col border-2 border-blue-950 w-full" />
                          </div>
                        ));
                      })}
                    </div>
                  )}
                </div>
                {activeProject?.id && (
                  <div className="order-1 lg:order-2 w-full lg:w-fit flex flex-row items-center justify-center gap-2 px-4">
                    <FolderKanbanIcon
                      className="size-5 text-blue-600"
                      aria-hidden="true"
                    />
                    <strong className="text-sm font-semibold text-stone-900">
                      {activeProject.id}
                    </strong>
                    <button
                      type="button"
                      aria-label="Trocar projeto"
                      title="Trocar projeto"
                      onClick={openProjects}
                      className="flex min-h-11 flex-row items-center gap-1 rounded-md px-3 text-sm text-blue-700 hover:bg-stone-100 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <ArrowLeftRightIcon
                        className="size-4"
                        aria-hidden="true"
                      />
                      Trocar
                    </button>
                  </div>
                )}
                <div className="order-1 lg:order-2 w-full inline-flex justify-center items-center px-4 py-4 sm:px-0 gap-4 sm:gap-2">
                  <div className="hidden lg:block border-l-2 border-blue-950 w-12 h-7" />
                  <UserRound className="w-auto" size={32} />
                  <p className="text-lg text-left w-full lg:text-xs lowercase first-letter:uppercase">
                    <span className="font-semibold"> Bem vindo, </span>
                    <span className="lowercase first-letter:uppercase">
                      {user?.username}
                    </span>
                  </p>
                </div>
                <div className="lg:hidden order-1 flex flex-col border-2 border-blue-950 w-[92%]" />
                <div className="hidden lg:block lg:order-2 border-l-2 border-blue-950 w-1 h-7" />

                <div className="order-3 lg:order-3 w-full flex flex-col lg:w-1/2 lg:items-end py-4 lg:pr-2 lg:px-0 px-4">
                  <button
                    className="w-full sx:mr-0 sx:w-1/6 m-0 p-0 text-md text-red-600 font-semibold hover:underline underline-offset-2 hover:text-red-400 justify-center items-center flex flex-row gap-2 lg:border-none border-2 border-blue-950 py-2"
                    type="button"
                    onClick={handlerLogout}
                  >
                    <span>
                      <LogOutIcon className="size-8" aria-hidden="true" />
                    </span>
                    Sair
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </div>
      <ProjectsModal
        isOpen={isModalOpen}
        status={status}
        projects={projects}
        activeProject={activeProject}
        error={error}
        onSelect={selectProject}
        onClose={() => setIsModalOpen(false)}
      />
    </header>
  );
}
