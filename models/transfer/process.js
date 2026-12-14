import responseProtheus from "adapters/api-protheus/response";
import apiProtheus from "infra/provider/api-protheus";

import { assertValidProjectId, buildTransferResult } from "./project-scope";

async function runInsertAPIProtheus(data) {
  const results = await apiProtheus.execute.transfer.process.create(data);

  return results;
}

async function findAll(tokenProtheus, params, projectId) {
  assertValidProjectId(projectId);

  const response = await apiProtheus.execute.transfer.process.read({
    tokenProtheus,
    params,
    projectId,
  });

  const parsed = await responseProtheus.execute.parseTransfer(response);

  return buildTransferResult(parsed, projectId);
}

async function create(tokenProtheus, transferInputValues, params) {
  assertValidProjectId(transferInputValues?.projectId);

  const dataObject = {
    spools: transferInputValues.spools,
    fornecedor: {
      origem: String(transferInputValues?.supplier_origin),
      destino: String(transferInputValues?.supplier_destination),
    },
    processo: String(transferInputValues?.process),
    aet: String(transferInputValues?.third),
  };

  const response = await runInsertAPIProtheus({
    data: dataObject,
    tokenProtheus,
    params,
    projectId: transferInputValues.projectId,
  });

  return responseProtheus.execute.parseEnvelope(response);
}

const transfer = {
  findAll,
  create,
};

export default transfer;
