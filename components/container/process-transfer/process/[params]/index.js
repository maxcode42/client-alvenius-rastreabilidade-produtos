import { useRouter } from "next/router";
import { useCallback, useMemo } from "react";

import ProcessTransferListLayout from "components/container/process-transfer/shared/list-layout";

import { formatToPtBR } from "util/formatters/date";
import { formatSpoolTransferTitle } from "util/formatters/transfer";
import { PROCESS_FLOW } from "types/process-flow";
import { useProcessTransferList } from "hooks/use-process-transfer-list";

import { useProject } from "hooks/use-project";

import api from "infra/provider/api-web";

export default function ProcessTransferFlow({ title = "", info = "", route }) {
  const router = useRouter();
  const { activeProject } = useProject();
  const { params } = router.query;

  const routeAcronym = useMemo(() => {
    if (!router.isReady) return;
    console.log(params);
    return PROCESS_FLOW.route[params].acronym;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const fetchFn = useCallback(
    (projectId) => api.execute[route].process.read(routeAcronym, projectId),
    [route, routeAcronym],
  );

  const filterFn = useCallback((item, searchText) => {
    const status = item?.status;
    const code = item?.code;
    const codeFormat = item?.codes;
    const dateStart = formatToPtBR(item?.dateStart);
    const dateEnd = formatToPtBR(item?.dateEnd);

    return (
      code.includes(searchText?.toUpperCase()) ||
      codeFormat.includes(searchText?.toUpperCase()) ||
      status.includes(searchText?.toLowerCase()) ||
      dateStart?.includes(searchText) ||
      dateEnd?.includes(searchText)
    );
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
      title={formatSpoolTransferTitle(params, title)}
      info={info}
      subTitle="Transferência"
      createHref={`/transfer/process/${params}/create`}
      searchText={searchText}
      setSearchText={setSearchText}
      loading={loading}
      itens={itens}
      itensFiltered={itensFiltered}
      status={status}
      types="process"
      project={activeProject}
      counters={counters}
      quantities={quantities}
      total={total}
    />
  );
}
