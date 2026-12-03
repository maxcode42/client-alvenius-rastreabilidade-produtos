import { formatToPtBR } from "util/formatters/date";

export function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function searchableText(project) {
  return normalizeSearchText(
    [
      project?.id,
      project?.code,
      project?.name,
      project?.client,
      project?.dateStart,
      formatToPtBR(project?.dateStart),
      project?.dateForecast,
      formatToPtBR(project?.dateForecast),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export function filterProjects(projects = [], query = "") {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return projects;

  return projects.filter((project) => {
    const text = searchableText(project);
    return tokens.every((token) => text.includes(token));
  });
}
