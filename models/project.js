import responseProtheus from "adapters/api-protheus/response";
import apiProtheus from "infra/provider/api-protheus";

async function findAll(tokenProtheus) {
  const response = await apiProtheus.execute.project.list({ tokenProtheus });
  const data = await responseProtheus.execute.parseProject(response);

  return { data, total: data.length };
}

const project = {
  findAll,
};

export default project;
