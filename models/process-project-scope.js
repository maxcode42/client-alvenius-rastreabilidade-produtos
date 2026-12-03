import responseProtheus from "adapters/api-protheus/response";
import { assertValidProjectId } from "models/transfer/project-scope";

function belongsToProject(item, projectId) {
  return (
    responseProtheus.execute.parseProjectRef(item?.PROJETO)?.id === projectId
  );
}

export async function parseProcessList(response, projectId) {
  if (projectId === undefined || projectId === null) {
    return await responseProtheus.execute.parse(response);
  }

  assertValidProjectId(projectId);

  const objects = (response?.objects ?? []).filter((item) =>
    belongsToProject(item, projectId),
  );

  return await responseProtheus.execute.parse({ ...response, objects });
}
