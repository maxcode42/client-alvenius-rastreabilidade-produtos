import responseProtheus from "adapters/api-protheus/response";
import apiProtheus from "infra/provider/api-protheus";
import { assertValidProjectId } from "models/transfer/project-scope";

import { normalizeAlphanumeric } from "../util/formatters/text";

async function findAll(tokenProtheus, projectId) {
  assertValidProjectId(projectId);

  const response = await apiProtheus.execute.painting.read({
    tokenProtheus,
    projectId,
  });

  const results = await responseProtheus.execute.parse(response);

  return results;
}

async function findOnByCode(tokenProtheus, code, projectId) {
  assertValidProjectId(projectId);

  const formatCode = normalizeAlphanumeric(code);

  const response = await apiProtheus.execute.painting.find({
    tokenProtheus,
    params: formatCode,
    projectId,
  });

  const item = Array.isArray(response?.OBJECTS) ? response.OBJECTS[0] : null;

  const results = await responseProtheus.execute.parse({
    PROJECT: response?.PROJECT,
    OBJECTS: item ? [item] : [],
  });

  return results;
}

async function create(inputValues, tokenProtheus) {
  const { projectId, ...data } = inputValues ?? {};
  assertValidProjectId(projectId);

  const response = await apiProtheus.execute.painting.create({
    data,
    tokenProtheus,
    projectId,
  });

  return responseProtheus.execute.parseEnvelope(response);
}

const painting = {
  findOnByCode,
  findAll,
  create,
};

export default painting;
