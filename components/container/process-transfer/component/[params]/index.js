import { useCallback } from "react";

import ProcessTransferListLayout from "components/container/process-transfer/shared/list-layout";

import { useProcessTransferList } from "hooks/use-process-transfer-list";

import { useProject } from "hooks/use-project";

import api from "infra/provider/api-web";

export default function ProcessTransferComponentFlow({
  title = "",
  info = "",
  route,
}) {
  const { activeProject } = useProject();
  const fetchFn = useCallback(
    (projectId) => api.execute.transfer.component.read({ projectId }),
    [],
  );

  const filterFn = useCallback((item, searchText) => {
    const code = item?.code;
    return code.includes(searchText?.toUpperCase());
  }, []);

  const {
    itens,
    itensFiltered,
    searchText,
    setSearchText,
    loading,
    status,
    counters,
    quantities,
    total,
  } = useProcessTransferList({ route, fetchFn, filterFn });

  return (
    <ProcessTransferListLayout
      title={title}
      info={info}
      subTitle="Transferência"
      createHref={`/transfer/component/create`}
      searchText={searchText}
      setSearchText={setSearchText}
      loading={loading}
      itens={itens}
      itensFiltered={itensFiltered}
      status={status}
      types="component"
      project={activeProject}
      counters={counters}
      quantities={quantities}
      total={total}
    />
  );
}
