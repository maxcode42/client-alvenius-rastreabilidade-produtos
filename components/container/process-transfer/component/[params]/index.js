import { useCallback, useMemo } from "react";

import ProcessTransferListLayout from "components/container/process-transfer/shared/list-layout";

import { PROCESS_FLOW } from "types/process-flow";
import { useProcessTransferList } from "hooks/use-process-transfer-list";

import api from "infra/provider/api-web";

export default function ProcessTransferComponentFlow({
  title = "",
  info = "",
  route,
}) {
  const params = "boilermaking";

  const routeAcronym = useMemo(() => {
    return PROCESS_FLOW.route[params].acronym;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const routeName = PROCESS_FLOW.name[routeAcronym];

  const fetchFn = useCallback(
    () => api.execute[`${"transfer"}`].component.read(),
    [],
  );

  const filterFn = useCallback((item, searchText) => {
    const code = item?.code;
    return code.includes(searchText?.toUpperCase());
  }, []);

  const { itens, itensFiltered, searchText, setSearchText, loading, status } =
    useProcessTransferList({ route, fetchFn, filterFn });

  return (
    <ProcessTransferListLayout
      title={title}
      info={info}
      subTitle={routeName}
      createHref={`/transfer/component/create`}
      searchText={searchText}
      setSearchText={setSearchText}
      loading={loading}
      itens={itens}
      itensFiltered={itensFiltered}
      status={status}
      types="component"
    />
  );
}
