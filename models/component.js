import responseProtheus from "adapters/api-protheus/response";
import apiProtheus from "infra/provider/api-protheus";
import { assertValidProjectId } from "models/transfer/project-scope";

import { normalizeAlphanumeric } from "../util/formatters/text";

async function findOnByCode(tokenProtheus, code, projectId) {
  assertValidProjectId(projectId);

  const formatCode = normalizeAlphanumeric(code);

  const response = await apiProtheus.execute.component.find({
    tokenProtheus,
    params: formatCode,
    projectId,
  });

  return await responseProtheus.execute.parseComponent(response);
}

const component = {
  findOnByCode,
};

export default component;
