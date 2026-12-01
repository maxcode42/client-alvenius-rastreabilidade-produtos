const { createTransformer } = require("next/dist/build/swc/jest-transformer");

/**
 * `node-pg-migrate@9` é publicado apenas como ESM (dist/bundle/index.js) e
 * referencia `import.meta.dirname` (usado somente pelo comando `create`,
 * nunca pelas operações `up`/`dryRun` que o projeto executa em runtime ou
 * em testes). O parser do Jest/SWC rejeita `import.meta` fora de um módulo
 * ES real, então o arquivo inteiro falha ao ser compilado antes mesmo de
 * `import.meta.dirname` ser efetivamente executado.
 *
 * Este transform faz uma substituição textual segura de `import.meta.dirname`
 * por `__dirname` (disponível no wrapper CommonJS do Jest após o SWC
 * converter os `import`/`export` do pacote) antes de delegar a transpilação
 * padrão do `next/jest` para SWC.
 */
const swcTransformer = createTransformer();

module.exports = {
  process(sourceText, sourcePath, options) {
    const patchedSource = sourceText.replace(
      /import\.meta\.dirname/g,
      "__dirname",
    );

    return swcTransformer.process(patchedSource, sourcePath, options);
  },
};
