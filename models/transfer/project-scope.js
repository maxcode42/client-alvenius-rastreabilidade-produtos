import { ValidationError } from "infra/errors";
import {
  countersByProject,
  filterByProject,
  isValidProjectId,
} from "util/project";

export function assertValidProjectId(projectId) {
  if (!isValidProjectId(projectId)) {
    throw new ValidationError({
      message: "Projeto ativo não informado ou inválido.",
      action: "Selecione um projeto válido e tente novamente.",
    });
  }
}

export function scopeToProject(parsed, projectId) {
  const results = filterByProject(parsed?.results, projectId);

  return {
    status_list: parsed?.status_list ?? [],
    results,
    counters: countersByProject(results, projectId),
  };
}
