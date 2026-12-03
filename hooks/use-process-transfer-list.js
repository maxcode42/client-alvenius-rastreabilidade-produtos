import { useCallback, useEffect, useState } from "react";
import { useQRCode } from "hooks/qr-code-context";
import { useProject } from "hooks/use-project";

export function useProcessTransferList({ route, fetchFn, filterFn }) {
  const { currentSpool } = useQRCode();
  const { activeProject } = useProject();
  const projectId = activeProject?.id;

  const [itensFiltered, setItensFiltered] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [itens, setItens] = useState(null);
  const [counters, setCounters] = useState(null);
  const [quantities, setQuantities] = useState(null);
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(async () => {
    const response = await fetchFn(projectId);

    setItens(response?.results ?? []);
    setStatus(response?.status_list ?? []);
    setCounters(response?.counters ?? null);
    setQuantities(response?.quantities ?? null);
    setTotal(response?.total ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleSearch = useCallback(
    async (e) => {
      try {
        if (e) {
          e.preventDefault();
        }

        if (
          ((!itens || !itens?.length || itens?.length === 0) &&
            !currentSpool) ||
          (searchText.length > 0 && searchText.length < 3)
        ) {
          return;
        }

        if (!itensFiltered) {
          setItensFiltered(itens);
          return;
        }

        const filtered = itens?.filter((item) => filterFn(item, searchText));

        setItensFiltered(filtered);
      } catch (error) {
        console.log(`ERROR: Controller ${route}, list in filter items."`);
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itens, searchText],
  );

  useEffect(() => {
    if (!projectId) return;

    setItens(null);
    setItensFiltered(null);
    setCounters(null);
    setQuantities(null);
    setTotal(0);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, projectId]);

  useEffect(() => {
    const time = setTimeout(() => {
      handleSearch(null);
    }, 1_000);

    return () => clearTimeout(time);
  }, [searchText, handleSearch]);

  return {
    itens,
    itensFiltered,
    searchText,
    setSearchText,
    loading,
    status,
    counters,
    quantities,
    total,
  };
}
