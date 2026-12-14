import { PROCESS_STATUS } from "types/process-status";
import { PROCESS_FLOW } from "types/process-flow";

import { normalizeAlphanumeric } from "../../../util/formatters/text";

function parseProjectRef(raw) {
  if (!raw) return null;

  const isText = typeof raw === "string";
  const id = String((isText ? raw : raw?.id) ?? "").trim();

  if (!id) return null;

  return { id, name: isText ? "" : String(raw?.nome ?? "").trim() };
}

function parseProjectHeader(raw) {
  const id = String(raw?.COD ?? "").trim();

  if (!id) return null;

  return { id, name: String(raw?.nome ?? "").trim() };
}

function resolveItemProject(projectCode, header) {
  const id = String(projectCode ?? "").trim() || header?.id || "";

  if (!id) return null;

  return { id, name: header?.id === id ? header.name : "" };
}

const TRANSFER_STATUS_DESCRIPTION = {
  SC: "(solicitação de compra)",
  PV: "(pedido de venda)",
  RO: "(romaneio de saída)",
  NF: "(nota fiscal)",
  EM: "(transferência concluída)",
};

function buildTransferQuantities(statusList = [], results = []) {
  const quantities = statusList.map((status) => ({
    status_acronym: status.acronym,
    name: status.text,
    description: TRANSFER_STATUS_DESCRIPTION[status.acronym] ?? "",
    quantity: 0,
  }));

  for (const item of results) {
    const current = item?.status?.[item.status.length - 1];
    const entry = quantities.find((q) => q.status_acronym === current);

    if (entry) entry.quantity++;
  }

  return quantities;
}

const execute = {
  parseProjectRef,
  parseProjectHeader,
  resolveItemProject,
  buildTransferQuantities,
  parseProject: async (data) => {
    const objects = data?.objects ?? [];

    return objects.map((item) => {
      const total = Number(item?.QTDSPOOL) || 0;
      const done = Number(item?.QTDSPOOLOK) || 0;

      return {
        id: String(item?.ID ?? "").trim(),
        number: item?.NUMERO?.trim() ?? "",
        status: item?.STATUS?.trim() ?? "",
        code: item?.CODIGO?.trim() ?? "",
        name: item?.NOME?.trim() ?? "",
        client: item?.CLIENTE?.trim() ?? "",
        dateStart: item?.DTINIC?.trim() ?? "",
        dateForecast: item?.DTPREV?.trim() ?? "",
        description: item?.DESCRI?.trim() ?? "",
        spools: {
          total,
          done,
          percent: total > 0 ? Math.round((done / total) * 100) : 0,
        },
      };
    });
  },
  parseProjectItems: async (data) => {
    const objects = data?.objects ?? [];

    return objects.map((item) => ({
      code: item?.CODIGO?.trim() ?? "",
      description: item?.DESCRI?.trim() ?? "",
      dateStart: item?.DTINI?.trim() ?? "",
      dateEnd: item?.DTFIM?.trim() ?? "",
      project: parseProjectRef(item?.PROJETO),
    }));
  },
  parse: async (data) => {
    //DEV HISTORY
    /*
    const historyItemsFilter = [
      "SP041500426020",
      "SP041500343002",
      "SP041500232006",
    ];
    const history = [
      {
        date: "20260801",
        process: "CA",
        status: "SU",
      },
      {
        date: "20260805",
        process: "CA",
        status: "SU",
      },
      {
        date: "20260810",
        process: "RR",
        status: "SU",
      },
    ];
    */
    //END HISTORY

    const objects = data?.objects ?? [];
    const projectHeader = parseProjectHeader(data?.PROJECT);

    const results = objects.reduce(
      (acc, item) => {
        if (acc.quantities.length === 0) {
          for (const key in PROCESS_STATUS.acronym) {
            const status = PROCESS_STATUS.acronym[key];

            acc.quantities.push({
              status_acronym: status,
              name: PROCESS_STATUS.name[status],
              description: PROCESS_STATUS.description[key],
              quantity: 0,
            });
          }
        }

        const formattedItem = {
          sequence: item?.SEQ ?? "",
          codigo: normalizeAlphanumeric(item?.COD?.trim()) ?? "",
          status: PROCESS_STATUS.name[item?.STATUS?.trim()] ?? "",
          status_acronym: item?.STATUS?.trim() ?? "",
          dateStart: item?.DTINIC?.trim() ?? "",
          timeStart: item?.HRINIC?.trim() ?? "",
          dateEnd: item?.DTSAID?.trim() ?? "",
          timeEnd: item?.HRSAID?.trim() ?? "",
          user: item?.USER?.trim() ?? "",
          process: PROCESS_FLOW.name[item?.PROCES?.trim()] ?? "",
          process_acronym: item?.PROCES?.trim() ?? "",
          description: item?.DESCRI ?? "",
          project: resolveItemProject(item?.PROJECTCOD, projectHeader),
          history: item?.HISTORICO
            ? item?.HISTORICO.map((h) => {
                return {
                  date: h?.date ?? "000000",
                  time: item?.HRSAID ?? "",
                  process: h?.process ?? "",
                  status: h?.status ?? "",
                };
              })
            : [],
          // history: historyItemsFilter.includes(
          //   normalizeAlphanumeric(item?.COD?.trim()),
          // )
          //   ? history
          //   : [],
        };

        acc.data.push(formattedItem);
        acc.total++;

        const status = formattedItem.status_acronym;

        if (status) {
          for (let i = 0; i < acc.quantities.length; i++) {
            if (acc.quantities[i].status_acronym === status) {
              acc.quantities[i].quantity++;
              break;
            }
          }
        }

        return acc;
      },
      {
        data: [],
        quantities: [],
        total: 0,
      },
    );

    return { ...results, project: projectHeader };
  },
  parseSupplier: async (data) => {
    const results =
      data?.objects?.map((item) => {
        const formattedItem = {
          code: item.CODIGO,
          store: item.LOJA,
          name: item.NOME,
          boolikings: item.CALDERARIA,
          coating: item.REVESTIMENTO,
          painting: item.PINTURA,
        };
        return formattedItem;
      }) || [];

    // console.log("API PARSED");
    // console.log(results);

    return results;
  },
  parseTransfer: async (data) => {
    // console.log(">>API PROTHEUS TRANSFER PARSE OBJECTS");

    //console.log(data);
    if (!data) {
      return {
        status_list: [],
        results: [],
        project: null,
      };
    }

    const projectHeader = parseProjectHeader(data?.PROJECT);
    // const statusActive = ["SC", "AP", "AN", "NT"];

    // function getRandomProgressive() {
    //   if (!statusActive?.length) return [];

    //   const index = Math.floor(Math.random() * statusActive.length);

    //   const results = statusActive.slice(0, index + 1);

    //   return results;
    // }

    function formatStatus(item, item_list) {
      // const status = item?.map((i) => {
      //   return {
      //     acronym: i?.SIGLA,
      //     status_text: i?.STATUS,
      //   };
      // });

      // return status;
      // const status = item?.map((i) => {
      //   return i?.SIGLA;
      // });
      const status = [];

      for (const i of item_list) {
        status.push(i.acronym);

        if (i.acronym === item) {
          break;
        }
      }

      return status;
    }

    // function formatStatusRandom(item) {
    //   // const status = item?.map((i) => {
    //   //   return {
    //   //     acronym: i?.SIGLA,
    //   //     status_text: i?.STATUS,
    //   //   };
    //   // });

    //   // return status;
    //   const results = item?.map((i) => i?.acronym);

    //   return results;
    // }

    function formatObjectStatusList(item) {
      // const status = [
      //   {
      //     acronym: item?.SIGLA1,
      //     text: item?.STATUS1,
      //   },
      //   {
      //     acronym: item?.SIGLA2,
      //     text: item?.STATUS2,
      //   },
      //   {
      //     acronym: item?.SIGLA3,
      //     text: item?.STATUS3,
      //   },
      //   {
      //     acronym: item?.SIGLA4,
      //     text: item?.STATUS4,
      //   },
      //   {
      //     acronym: item?.SIGLA5,
      //     text: item?.STATUS5,
      //   },
      // ];

      const results = item
        .sort((a, b) => a.ORDEM - b.ORDEM)
        .map((i) => ({
          acronym: i?.SIGLA,
          order: i.ORDEM,
          text: i?.STATUS,
        }));

      return results;
    }

    // function getRandomProgressive(statusActive) {
    //   // console.log(statusActive);

    //   if (!statusActive?.length) return [];

    //   const index = Math.floor(Math.random() * statusActive.length);

    //   const results = statusActive.slice(0, index + 1);

    //   return results;
    // }

    const status_list = formatObjectStatusList(data?.STATUS_LIST ?? []);

    const results =
      data?.objects?.map((item) => {
        const formattedItem = {
          code: item.CODIGO,
          //codes: item.ITENS,
          supplier: {
            origin: {
              code:
                item?.COD_FORNEC1?.trim().length > 0
                  ? item?.COD_FORNEC1?.trim()
                  : "--------",
              name:
                item?.NOME_FORNEC1?.trim().length > 0
                  ? item?.NOME_FORNEC1?.trim() //.concat(" TESTE NOME MUITO GRANDE")
                  : "----------",
              store:
                item?.LOJA_FORNEC1?.trim().length > 0
                  ? item?.LOJA_FORNEC1?.trim()
                  : "----",
            },
            destination: {
              code:
                item?.COD_FORNEC2?.trim().length > 0
                  ? item?.COD_FORNEC2?.trim()
                  : "--------",
              name:
                item?.NOME_FORNEC2?.trim().length > 0
                  ? item?.NOME_FORNEC2?.trim()
                  : "----------",
              store:
                item?.LOJA_FORNEC2?.trim().length > 0
                  ? item?.LOJA_FORNEC2?.trim()
                  : "----",
            },
          },
          codes: item?.SPOOLS.map((item) => item.replace(/ /g, "")),
          number_sc: item.NUM_SC,
          order: item.PEDIDO,
          romaneio: item.ROMANEIO,
          revision: item.REVISAO,
          aet: item.AET,
          process: item.PROCESSO,
          dateStart: item?.DTINI?.trim() ?? "",
          timeStart: item?.HRINI?.trim() ?? "",
          dateEnd: item?.DTFIM?.trim() ?? "",
          timeEnd: item?.HRFIM?.trim() ?? "",
          project: resolveItemProject(item?.PROJECTCOD, projectHeader),
          status: formatStatus(item.SIGLA, status_list),
          //status: getRandomProgressive(formatStatusRandom(status_list)), //formatStatus
          //status: formatStatusRandom(item.STATUS), //formatStatus(item.STATUS), //getRandomProgressive(), //"Aguardando SC",
        };
        return formattedItem;
      }) || [];

    return { status_list, results, project: projectHeader };
  },
};

const responseProtheus = {
  execute,
};

export default responseProtheus;
