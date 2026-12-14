import responseProtheus from "adapters/api-protheus/response";
import { InternalServerError, ValidationError } from "infra/errors";
import { isValidProjectId } from "util/project";

export function assertValidProjectId(projectId) {
  if (
    projectId === undefined ||
    projectId === null ||
    String(projectId).trim() === ""
  ) {
    throw new ValidationError({
      message: "Projeto ativo não informado",
      action: "Selecione um projeto e tente novamente.",
    });
  }

  if (!isValidProjectId(projectId)) {
    throw new ValidationError({
      message: "Identificador de projeto inválido.",
      action:
        "Informe um id com até 30 caracteres usando letras, números, ponto, hífen ou sublinhado.",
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
