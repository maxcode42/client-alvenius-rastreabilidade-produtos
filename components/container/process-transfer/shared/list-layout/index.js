import Link from "next/link";
import { ArchiveXIcon, PlusCircleIcon } from "lucide-react";

import LayoutPage from "components/layout-page";
import Search from "components/ui/search";
import Loading from "components/ui/loading";
import Separator from "components/ui/separator";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectCounters from "components/ui/project/project-counters";
import CardItemsTransfer from "components/ui/card/card-items-transfer";

export default function ProcessTransferListLayout({
  title = "",
  info = "",
  subTitle,
  createHref,
  searchText,
  setSearchText,
  loading,
  itens,
  itensFiltered,
  status,
  types,
  project = null,
  counters = null,
}) {
  return (
    <LayoutPage title={true} subTitle={subTitle} fit>
      <PanelDefault fit>
        <HeaderPageTitle title={title} text={info} />

        {project?.id && (
          <div className="flex w-full flex-col gap-2 pb-2">
            <ProjectBanner project={project} />
            <ProjectCounters counters={counters} />
          </div>
        )}

        <section className="w-full flex gap-4 flex-col xl:flex-row xl:justify-end xl:items-center">
          <div className="w-full min-w-[12rem] xl:flex-1">
            <Search text={searchText} action={setSearchText} />
          </div>

          <Link
            alt="criar transfêrencia"
            href={createHref}
            className="inline-flex min-h-12 w-full shrink-0 xl:w-auto items-center justify-center gap-2 whitespace-nowrap rounded-sm border-2 border-transparent bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 md:text-base"
            title="Criar transferência"
          >
            <PlusCircleIcon className="size-5" aria-hidden="true" />
            Criar Nova Transferência
          </Link>
        </section>

        <Separator />

        <PanelPrimary className={`border-none`}>
          {(loading || !itens) && <Loading />}

          {((!loading && itens?.length === 0) ||
            itensFiltered?.length === 0) && (
            <div
              className={`w-full h-full flex flex-col min-h-72 flex-1 px-2 py-8 gap-8 border-blue-300/50 border-2 rounded-md text-center
                            opacity-0
                            translate-y-4
                            animate-scaleInCenter
                            [animation-delay:${120}ms]
                            animation-fill-mode:forwards
                          `}
            >
              <div
                className={`flex flex-col justify-center items-center
                              opacity-0
                            translate-y-4
                            animate-scaleInCenter
                            [animation-delay:${600}ms]
                            animation-fill-mode:forwards
                          `}
              >
                <i className="border-[.1rem] border-blue-400/50 rounded-full p-6 shadow-lg bg-stone-100 shadow-blue-300/50">
                  <ArchiveXIcon className="size-8 text-blue-950/50 " />
                </i>
              </div>
              <p className="font-semibold text-blue-950/50 px-4">
                {project?.id
                  ? "Nenhuma transferência neste projeto."
                  : "Nenhum registro cadastrado ou encontrado no sistema!"}
              </p>
            </div>
          )}

          {!loading && (
            <CardItemsTransfer
              items={itensFiltered}
              status={status}
              types={types}
            />
          )}
        </PanelPrimary>
      </PanelDefault>
    </LayoutPage>
  );
}
