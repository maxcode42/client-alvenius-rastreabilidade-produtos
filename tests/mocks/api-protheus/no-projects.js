/*
 * Modo "nenhum projeto cadastrado" (preview manual).
 * Ativação: env MOCK_NO_PROJECTS=true (no compose, como MOCK_ROTATING_SPOOL) ou,
 * em runtime e sem recriar containers:
 *   POST /__mock/no-projects  {"enabled": true|false}
 *   GET  /__mock/no-projects  -> {"enabled": boolean}
 * Ligado: wsrastreio/project responde { objects: [] }; find/items de projeto
 * respondem como projeto inexistente; listas por projeto (caldeiraria,
 * revestimento, pintura, transferência) respondem vazias.
 * Desligado: comportamento normal (inclui PRJ-VAZIO). O override de runtime
 * vale até reiniciar o mock; sem override vale a env.
 */
let override = null;

function enabled() {
  if (override !== null) return override;

  return process.env.MOCK_NO_PROJECTS === "true";
}

function setEnabled(value) {
  override = value === true || value === "true";

  return enabled();
}

function snapshot() {
  return { enabled: enabled() };
}

/* Remove o vínculo de projeto dos itens: o filtro por projeto não encontra nada */
function stripProjects(objects = []) {
  return objects.map((item) => {
    const copy = { ...item };

    delete copy.PROJETO;

    return copy;
  });
}

module.exports = { enabled, setEnabled, snapshot, stripProjects };
