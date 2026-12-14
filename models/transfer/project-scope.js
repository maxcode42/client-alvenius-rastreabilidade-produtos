import responseProtheus from "adapters/api-protheus/response";
import { InternalServerError, ValidationError } from "infra/errors";
import { isValidProjectId } from "util/project";

export function assertValidProjectId(projectId) {
  if (!isValidProjectId(projectId)) {
    throw new ValidationError({
      message: "Projeto ativo não informado ou inválido.",
      action: "Selecione um projeto válido e tente novamente.",
    });
  }
}

export function assertResponseProject(project, projectId) {
  if (project?.id && project.id !== projectId) {
    throw new InternalServerError({
      cause: new Error(
        `PROTHEUS API => projeto retornado (${project.id}) diverge do solicitado (${projectId}).`,
      ),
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

export function buildTransferResult(parsed, projectId) {
  const project = parsed?.project ?? null;
  assertResponseProject(project, projectId);

  const results = parsed?.results ?? [];
  const statusList = parsed?.status_list ?? [];

  return {
    project,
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
