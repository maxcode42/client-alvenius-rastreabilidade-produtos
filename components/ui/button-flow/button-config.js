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
      class_name: "bg-amber-700 text-white hover:bg-amber-800",
      icon: "PackageCheck",
    },
    EX: {
      name: "Iniciar",
      title: "Incia processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.reservado !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.executando,
      class_name: "bg-amber-700 text-white hover:bg-amber-800",
      icon: "PlayIcon",
    },
    PU: {
      name: "Pausar",
      title: "Pausar processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.executando !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.pausado,
      class_name: "bg-orange-700 text-white hover:bg-orange-800",
      icon: "PauseIcon",
    },
    CO: {
      name: "Continuar",
      title: "Continuar processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.pausado !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.continua,
      class_name: "bg-orange-700 text-white hover:bg-orange-800",
      icon: "StepForwardIcon",
    },
    FI: {
      name: "Finalizar",
      title: "Finaliza processo produção",
      disabled:
        buttonDisabled ||
        PROCESS_STATUS.acronym.executando !== item?.status_acronym,
      process_next: PROCESS_STATUS.acronym.finalizado,
      class_name: "bg-green-700 text-white hover:bg-green-800",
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
      class_name: `bg-sky-700 text-white hover:bg-sky-800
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
      class_name: `bg-lime-700 text-white hover:bg-lime-800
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
      class_name: `bg-red-600 text-white hover:bg-red-700
                  ${!data?.accordance && !data?.reversible ? "" : "hidden"}
                  `,
      icon: "RefreshCwOffIcon",
    },
  };
}
