import responseProtheus from "adapters/api-protheus/response";
import { NotFoundError, ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import {
  countersByProject,
  filterByProject,
  isValidProjectId,
} from "util/project";

function assertValidProjectId(id) {
  if (!isValidProjectId(id)) {
    throw new ValidationError({
      message: "Identificador de projeto inválido.",
      action:
        "Informe um id com até 30 caracteres usando letras, números, ponto, hífen ou sublinhado.",
    });
  }
}

async function findAll(tokenProtheus) {
  const response = await apiProtheus.execute.project.list({ tokenProtheus });
  const data = await responseProtheus.execute.parseProject(response);

  return { data, total: data.length };
}

async function findOneById(tokenProtheus, id) {
  assertValidProjectId(id);

  const response = await apiProtheus.execute.project.find({
    tokenProtheus,
    params: id,
  });
  const data = await responseProtheus.execute.parseProject(response);

  if (data.length === 0) {
    throw new NotFoundError({
      message: "Projeto não encontrado.",
      action: "Verifique se o projeto informado está correto.",
    });
  }

  return { data };
}

async function findItems(tokenProtheus, id) {
  assertValidProjectId(id);

  const response = await apiProtheus.execute.project.items({
    tokenProtheus,
    params: id,
  });
  const items = await responseProtheus.execute.parseProjectItems(response);
  const data = filterByProject(items, id);

  return { data, counters: countersByProject(data, id) };
}

const project = {
  findAll,
  findOneById,
  findItems,
};

export default project;
