import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { normalizeAlphanumeric } from "util/formatters/text";
import { formatCodeDefault } from "util/formatters/code";
import { formatToPtBR } from "util/formatters/date";

import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";
import { useProject } from "hooks/use-project";

import api from "infra/provider/api-web";

export function useProcessFlow({ route }) {
  const {
    setQrCodeReadingType,
    setCheckCodeExists,
    setCurrentProcess,
    setScannerLocked,
    setCurrentSpool,
    setOpenQRCode,
    currentSpool,
    setNewStatus,
    setOnClose,
    openQRCode,
    setAction,
    newStatus,
    setResult,
    setSpool,
    setData,
    data,
  } = useQRCode();

  const { setIsOpen: setOpenAlert } = useAlert();
  const { activeProject, hydrated } = useProject();
  const projectId = activeProject?.id;
  const lastProjectId = useRef(projectId);
  // Ref evita closure obsoleta em findOnByCode (registrado via setAction com deps []).
  const projectIdRef = useRef(projectId);
  projectIdRef.current = projectId;

  const [itensFiltered, setItensFiltered] = useState(null);
  const [quantities, setQuantities] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [itens, setItens] = useState(null);
  const currentRoute = usePathname();

  const routeAcronym = PROCESS_FLOW.route[route].acronym;
  const routeName = PROCESS_FLOW.name[routeAcronym];

  function openModalQRCode(e) {
    e.preventDefault();

    setResult(null);
    setOpenQRCode(true);
    setOpenAlert(false);
    setCurrentSpool(null);
    setCheckCodeExists(true);
    setScannerLocked(false);
    setCurrentProcess(currentRoute.replace("/", ""));
  }

  function resetDataDefault() {
    setCheckCodeExists(false);
    setItensFiltered(null);
    setCurrentSpool(null);
    setNewStatus(null);
    setResult(null);
    setItens(null);
    setSpool(null);
    setData({
      accordance: true,
      reversible: false,
      qualityText: "",
    });
  }

  async function findOnByCode({ code }) {
    const results = await api.execute[route].find({
      params: code,
      projectId: projectIdRef.current,
    });

    return results?.data?.[0] ?? {};
  }

  async function handlerData() {
    if (!currentSpool) return;

    const objectData = {
      codigo: normalizeAlphanumeric(currentSpool?.codigo),
      processo: PROCESS_FLOW.route[route].acronym,
      conformidade: data?.accordance ? "S" : "N",
      reversivel: data?.reversible ? "S" : "N",
      disposicao_qualidade: data?.qualityText ?? "",
      status:
        data?.reversible === true && PROCESS_FLOW.acronym.romaneio === newStatus
          ? PROCESS_FLOW.acronym.reversible
          : newStatus,
    };

    await api.execute[route].create({
      data: objectData,
      projectId: projectIdRef.current,
    });

    resetDataDefault();
  }

  const fetchData = useCallback(async () => {
    const results = await api.execute[route].read({ projectId });

    setItens(results?.data ?? []);
    setQuantities({
      items: results?.quantities ?? [],
      total: results?.total ?? 0,
    });
  }, [route, projectId]);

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

        const filtered = itens?.filter((item) => {
          const status = item?.status;
          const code = item?.codigo;
          const codeFormat = formatCodeDefault(item?.codigo);
          const dateStart = formatToPtBR(item?.dateStart);
          const dateEnd = formatToPtBR(item?.dateEnd);

          const itemFiltered =
            code.includes(searchText?.toUpperCase()) ||
            codeFormat.includes(searchText?.toUpperCase()) ||
            status.includes(searchText?.toLowerCase()) ||
            dateStart?.includes(searchText) ||
            dateEnd?.includes(searchText);

          return itemFiltered;
        });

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

  const assignDefaultStandards = useCallback(() => {
    setQrCodeReadingType([QRCODE_TYPES.spool]);
    setOnClose(() => {
      return () => {
        setOpenQRCode(false), setScannerLocked(true), resetDataDefault();
      };
    });

    setAction(() => findOnByCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lastProjectId.current === projectId) return;

    lastProjectId.current = projectId;
    setLoading(true);
    setItensFiltered(null);
    setItens(null);
  }, [projectId]);

  useEffect(() => {
    if (!hydrated || itens?.length >= 0) return;

    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens, hydrated]);

  useEffect(() => {
    const time = setTimeout(() => {
      handleSearch(null);
    }, 1_000);

    return () => clearTimeout(time);
  }, [searchText, handleSearch]);

  useEffect(() => {
    if (!newStatus) return;

    setLoading(true);
    handlerData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newStatus]);

  useEffect(() => {
    assignDefaultStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  return {
    routeName,
    searchText,
    setSearchText,
    loading,
    itens,
    itensFiltered,
    quantities,
    openQRCode,
    openModalQRCode,
  };
}
