import Link from "next/link";
import { ArchiveXIcon, PlusCircleIcon } from "lucide-react";

import LayoutPage from "components/layout-page";
import HeaderPageButtons from "components/header-page-buttons";
import Loading from "components/ui/loading";
import Separator from "components/ui/separator";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectCounters from "components/ui/project/project-counters";
import QuantitiesPanel from "components/ui/quantities-panel";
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
  quantities = null,
  total = 0,
}) {
  return (
    <LayoutPage title={true} subTitle={subTitle} fit>
      <PanelDefault fit>
        <HeaderPageTitle title={title} text={info} />

        <div className="w-full flex flex-col gap-2">
          <ProjectBanner project={project} />
          {project?.id && <ProjectCounters counters={counters} />}
        </div>

        <HeaderPageButtons
          searchText={searchText}
          setSearchText={setSearchText}
        >
          <Link
            alt="criar transfêrencia"
            href={createHref}
            className="w-full min-h-16 px-1 py-2 rounded-sm border-2 border-transparent font-semibold text-center flex flex-col gap-1.5 justify-center items-center transition-colors bg-blue-700 text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 text-xs sm:flex-row sm:gap-2 sm:text-base"
            title="Criar transferência"
          >
            <PlusCircleIcon className="size-6 shrink-0" aria-hidden="true" />
            <span className="leading-tight">Criar Nova Transferência</span>
          </Link>
        </HeaderPageButtons>

        <Separator />

        <PanelPrimary fit className="border-none">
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
            >
              <QuantitiesPanel
                title="Status"
                items={quantities}
                total={total}
                hideWhenEmpty
              />
            </CardItemsTransfer>
          )}
        </PanelPrimary>
      </PanelDefault>
    </LayoutPage>
  );
}
