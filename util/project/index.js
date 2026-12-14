// import { ValidationError } from "infra/errors";  // Motivo: só usado por assertProjectActive (comentado).

const PROJECT_ID_PATTERN = /^[A-Za-z0-9._-]{1,30}$/;

export function isValidProjectId(id) {
  return typeof id === "string" && PROJECT_ID_PATTERN.test(id);
}

// Motivo: filtro agora é feito no Protheus (ADR 011); modal usa util/project/filter-projects.
// export function normalizeProject(raw) {
//   const source = raw ?? {};
//
//   return {
//     id: source.ID ?? "",
//     numero: source.NUMERO ?? "",
//     status: source.STATUS ?? "",
//     codigo: source.CODIGO ?? "",
//     nome: source.NOME ?? "",
//     cliente: source.CLIENTE ?? "",
//     dtInicio: source.DTINIC ?? "",
//     dtPrevisao: source.DTPREV ?? "",
//     descricao: source.DESCRI ?? "",
//     qtdSpool: source.QTDSPOOL ?? 0,
//     qtdSpoolOk: source.QTDSPOOLOK ?? 0,
//   };
// }

// Motivo: filtro agora é feito no Protheus (ADR 011); modal usa util/project/filter-projects.
// export function isSameProject(a, b) {
//   return Boolean(a?.id) && Boolean(b?.id) && a.id === b.id;
// }

// Motivo: filtro agora é feito no Protheus (ADR 011); modal usa util/project/filter-projects.
// export function assertProjectActive(project) {
//   if (!project?.id) {
//     throw new ValidationError({
//       message: "Projeto ativo não informado.",
//       action: "Selecione um projeto e tente novamente.",
//     });
//   }
// }

// Motivo: filtro agora é feito no Protheus (ADR 011); modal usa util/project/filter-projects.
// export function filterByProject(items, projectId) {
//   if (!Array.isArray(items) || !projectId) return [];
//
//   return items.filter((item) => item?.project?.id === projectId);
// }

// Motivo: filtro agora é feito no Protheus (ADR 011); modal usa util/project/filter-projects.
// export function countersByProject(items, projectId) {
//   const projectItems = filterByProject(items, projectId);
//   const completed = projectItems.filter((item) => Boolean(item.dateEnd)).length;
//
//   return {
//     inTransit: projectItems.length - completed,
//     completed,
//     total: projectItems.length,
//   };
// }
