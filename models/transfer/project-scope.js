import responseProtheus from "adapters/api-protheus/response";
import { ValidationError } from "infra/errors";
import { filterByProject, isValidProjectId } from "util/project";

export function assertValidProjectId(projectId) {
  if (!isValidProjectId(projectId)) {
    throw new ValidationError({
      message: "Projeto ativo não informado ou inválido.",
      action: "Selecione um projeto válido e tente novamente.",
    });
  }
}

function countTransfers(results, statusList) {
  const steps = statusList.length;
  const completed = results.filter(
    (item) => steps > 0 && item?.status?.length === steps,
  ).length;

  return {
    inTransit: results.length - completed,
    completed,
    total: results.length,
  };
}

export function scopeToProject(parsed, projectId) {
  const results = filterByProject(parsed?.results, projectId);
  const statusList = parsed?.status_list ?? [];

  return {
    status_list: statusList,
    results,
    quantities: responseProtheus.execute.buildTransferQuantities(
      statusList,
      results,
    ),
    total: results.length,
    counters: countTransfers(results, statusList),
  };
}
