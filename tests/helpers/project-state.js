/* Estado padrão do hook useProject para testes sem ProjectProvider */
export function buildProjectState(overrides = {}) {
  return {
    activeProject: null,
    projects: [],
    status: "idle",
    error: null,
    selectProject: jest.fn(),
    clearProject: jest.fn(),
    loadProjects: jest.fn(),
    ...overrides,
  };
}
