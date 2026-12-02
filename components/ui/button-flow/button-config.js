import { PROCESS_STATUS } from "types/process-status";

export const TEXT_AREA_CHARACTERS_MIN = 15;

export function getButtonAttributes({
  item,
  buttonDisabled,
  displayButtonsOnCard,
  data,
}) {
  return {
    RE: {
      name: "Reservar",
      title: "Reservar processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.sucata !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.reservado,
      class_name: `disabled:text-amber-100/50 bg-amber-500 text-amber-100 
                  hover:bg-amber-800 hover:text-amber-100 hover:shadow-amber-600`,
      icon: "PackageCheck",
    },
    EX: {
      name: "Iniciar",
      title: "Incia processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.reservado !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.executando,
      class_name: `disabled:text-amber-100/50 bg-amber-500 text-amber-100 
                  hover:bg-amber-800 hover:text-amber-100 hover:shadow-amber-600`,
      icon: "PlayIcon",
    },
    PU: {
      name: "Pausar",
      title: "Pausar processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.executando !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.pausado,
      class_name: `disabled:text-orange-100/50 bg-orange-500 text-orange-100
                   hover:bg-orange-800 hover:text-orange-100 hover:shadow-orange-400`,
      icon: "PauseIcon",
    },
    CO: {
      name: "Continuar",
      title: "Continuar processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.pausado !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.continua,
      class_name: `disabled:text-orange-100/50 bg-orange-500 text-orange-100
                   hover:bg-orange-800 hover:text-orange-100 hover:shadow-orange-600`,
      icon: "StepForwardIcon",
    },
    FI: {
      name: "Finalizar",
      title: "Finaliza processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.executando !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.finalizado,
      class_name: `disabled:text-green-100/50 bg-green-600 text-green-100
                   hover:bg-green-800 hover:text-green-100 hover:shadow-green-500`,
      icon: "CheckCircleIcon",
    },
    RO: {
      name: "Aprova CQ",
      title: "Avaliar qualidade produto",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.finalizado !== item?.status_acronym ||
        (!displayButtonsOnCard &&
          data?.qualityText?.length < TEXT_AREA_CHARACTERS_MIN),
      process_next: PROCESS_STATUS.acronym.romaneio,
      class_name: `disabled:text-sky-100/50 bg-sky-600 text-sky-100
                   hover:bg-sky-800 hover:text-sky-100 hover:shadow-sky-500
                  ${data?.accordance && !data?.reversible ? "" : "hidden"}
                  `,
      icon: "CheckCheckIcon",
    },
    RV: {
      name: "Reverter",
      title: "Retornar inicio do processo",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.finalizado !== item?.status_acronym ||
        data?.qualityText?.length < TEXT_AREA_CHARACTERS_MIN,
      process_next: PROCESS_STATUS.acronym.reverte,
      class_name: `disabled:text-lime-100/50 bg-lime-500 text-lime-100
                   hover:bg-lime-800 hover:text-lime-100 hover:shadow-lime-600
                  ${!data?.accordance && data?.reversible ? "" : "hidden"}
                  `,
      icon: "Repeat2Icon",
    },
    SU: {
      name: "Sucata",
      title: "Descarte do produto",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.finalizado !== item?.status_acronym ||
        data?.qualityText?.length < TEXT_AREA_CHARACTERS_MIN,
      process_next: PROCESS_STATUS.acronym.sucata,
      class_name: `disabled:text-red-100/50 bg-red-500 text-red-100 
                  hover:bg-red-800 hover:text-red-100 hover:shadow-red-600
                  ${!data?.accordance && !data?.reversible ? "" : "hidden"}
                  `,
      icon: "RefreshCwOffIcon",
    },
  };
}
