![Alvenius - Rastreio de Produtos](./assets/imagens/previews/preview-mobile-hero-v11.png)

# Alvenius - Rastreio de Produtos e Gerenciamento

##### Data: 01/02/2026

##### Developer: Josuel A. Lopes

<br/>

##### About

---

Aplicação web para rastreio de produtos industriais, gerenciamento e cadastro de Spool por projeto (Alvenius Tubos e Conexões), abrangendo cadastro, caldeiraria, revestimento, pintura, transferência para fornecedores e validação de QR Code, integrada ao ERP Protheus com interface mobile-first.

- ReactJS
- Next.js 14
- Node.js 26 LTS (lts/lithium)
- Tailwind CSS
- Lucide Icons
- PostgreSQL 16
- Prettier & ESLint
- Docker
- GitHub Actions CI/CD
- Jest

<br/>

#### Projeto: `Rastreio de Produtos`

---

<br/>

#### 📋 Sumário

---

- [📋 Sumário](#-sumário)
- [📂 Arquitetura e diretórios](#-arquitetura-e-diretórios)
- [📦 Pacotes](#-pacotes)
- [🧰 Dependências](#-dependências)
- [♻️ Variáveis de Ambiente](#-variáveis-de-ambiente)
- [🔒 CORS (APIs)](#-cors-apis)
- [🔥 Como executar](#-como-executar)
- [📑 Padronização](#-padronização)
- [🧪 Testes](#-testes)
- [🎭 Simulados do mock Protheus](#-simulados-do-mock-protheus)
- [⚙️ CI/CD](#-CI/CD)
- [🚀 Build](#-build)
- [🔖 Version](#-version)
- [📜 Licença](#-licença)

<br/>

#### 📂 Arquitetura e diretórios

---

- MVC (Model View Controller)

```txt
  📦 root
  ┣ 📂 pages
  ┃ ┣ 📂 api
  ┃ ┃ ┗ 📂 v1
  ┃ ┣ 📂 login
  ┃ ┣ 📂 register
  ┃ ┣ 📂 boilermaking
  ┃ ┣ 📂 coating
  ┃ ┣ 📂 painting
  ┃ ┣ 📂 transfer
  ┃ ┣ 📂 validates-qrcode
  ┃ ┗ 📂 maintenance
  ┣ 📂 models
  ┣ 📂 adapters
  ┣ 📂 auth
  ┣ 📂 components
  ┣ 📂 hooks
  ┣ 📂 infra
  ┃ ┣ 📜 database.js
  ┃ ┣ 📜 controller.js
  ┃ ┣ 📜 compose.yaml
  ┃ ┣ 📂 migrations
  ┃ ┣ 📂 provider
  ┃ ┗ 📂 scripts
  ┣ 📂 libs
  ┣ 📂 types
  ┣ 📂 util
  ┗ 📂 tests
    ┣ 📂 unit
    ┣ 📂 integration
    ┗ 📂 mocks

```

#### 📦 Pacotes

---

- Versão do node

  - `lts/lithium` (`v26.13.1`)

- Padronização do código

  - Configurações
    - `.github/workflows/linting.yaml`
    - `.github/workflows/test.yaml`
    - `.husky/commit-msg`
    - `infra/compose.yaml`
    - `commitlint.config.js`
    - `.prettierignore`
    - `.eslintrc.json`
    - `jest.config.js`
    - `jest.setup.js`
    - `jest.node-pg-migrate-transform.js`
    - `.editorconfig`
    - `jsconfig.json`
    - `.gitignore`
    - `.nvmrc`

- [npm](https://docs.npmjs.com/cli/v10/commands/npm) - npm is the package manager for the Node JavaScript platform. It puts modules in place so that node can find them, and manages dependency conflicts intelligently.

- [Node.js](https://nodejs.org/en): v26 LTS (lithium) - Node.js® is a free, open-source, cross-platform JavaScript runtime environment that lets developers create servers, web apps, command line tools and scripts.

- [Next.js](https://nextjs.org/) - Used by some of the world's largest companies, Next.js enables you to create high-quality web applications with the power of React components.

- [React](https://react.dev/) - The library for web and native user interfaces

- [ESLint](https://eslint.org/) - Static code analysis to help find problems within a codebase

- [Prettier](https://prettier.io/) - An opinionated code formatter

- [Commitlint](https://github.com/conventional-changelog/commitlint#readme) - Lint commit messages

- [Commitizen](https://github.com/commitizen/cz-cli#readme) - The commitizen command line utility

- [Husky](https://github.com/typicode/husky#readme) - Git hooks made easy 🐶 woof!

- [Docker](https://hub.docker.com/_/postgres) - Docker Hub is the world's easiest way to create, manage, and deliver your team's container applications.

- [Jest](https://jestjs.io/) - Jest is a delightful JavaScript Testing Framework with a focus on simplicity.

- [CI/CD](https://github.com/features/actions) - GitHub Actions makes it easy to automate all your software workflows, now with world-class CI/CD. Build, test, and deploy your code right from GitHub. Make code reviews, branch management, and issue triaging work the way you want.

<br/>

- Atualização de pacotes

```bash
npm audit
npm outdated
npx npm-check-updates -i
```

<br/>

#### 🧰 Dependências

---

- Docker
  - Docker Compose
    - Criar e inicializar

```bash
docker compose -f infra/compose.yaml up -d
docker ps
```

ou

```bash
npm run services:up
```

- Parar ou excluir

```bash
docker compose -f infra/compose.yaml down
docker ps -a
```

ou

```bash
npm run services:down
```

- Banco Dados

  - Postgres (DBMS - Banco Dados relacional)

    - node-pg-migrate@^9.0.0 (Migrations)

    - pg (Query/Consultas)

```bash
npm run migrations:create
npm run migrations:up
```

> **Atenção (banco de dados vazio / bootstrap):** As rotas `GET` e `POST /api/v1/migrations` exigem sessão autenticada via cookie. Quando o banco de dados ainda estiver vazio (sem as tabelas `users` e `sessions`), execute as migrations iniciais diretamente via CLI (`npm run migrations:up` em desenvolvimento ou `node-pg-migrate` no deploy/container) antes de acessar a API HTTP.

<br/>

#### ♻️ Variáveis de Ambiente

---

- Certifique-se de ter configurado os arquivos `.env.development` e `.env.test` na raiz do projeto baseados no arquivo `.env.example`, com as variáveis de ambiente necessárias para execução do projeto.

  ```bash
  cp .env.example .env.development
  ```

- Caso você não tenha acesso aos valores, solicite ao responsável pelo projeto.

<br/>

#### 🔒 CORS (APIs)

---

- **Como funciona**:

  - O `middleware.js` (`matcher: ["/api/:path*"]`) intercepta todas as requisições para `/api/*` e utiliza `infra/cors.js` para validar o header `Origin` contra a variável `CORS_ALLOWED_ORIGINS` (origens separadas por vírgula, sem `*`).
  - Requisições preflight `OPTIONS` são respondidas diretamente com status `204` (`No Content`).
  - Para origens autorizadas, são adicionados os headers:
    - `Access-Control-Allow-Origin` (origem exata da requisição)
    - `Access-Control-Allow-Methods` (`GET,POST,PUT,PATCH,DELETE,OPTIONS`)
    - `Access-Control-Allow-Headers` (`Content-Type, Authorization, X-Requested-With`)
    - `Access-Control-Allow-Credentials: true`
    - `Vary: Origin`
  - Para origens não autorizadas (quando o header `Origin` está presente e não consta em `CORS_ALLOWED_ORIGINS`), a requisição é rejeitada com status `403` (`Forbidden`), omitindo `Access-Control-Allow-Origin` e mantendo apenas `Vary: Origin`. Requisições sem header `Origin` seguem normalmente.

- **Ajustes para deploy em produção**:

  - Configurar `CORS_ALLOWED_ORIGINS` nas variáveis de ambiente de produção (`.env.production`, container ou provedor de hospedagem) com as URLs exatas em `https://`, separadas por vírgula e sem barra final:

  ```env
  CORS_ALLOWED_ORIGINS=https://app.seudominio.com.br,https://admin.seudominio.com.br
  ```

  - Caso o frontend e a API sejam hospedados em domínios distintos (cross-site com envio de cookies/credenciais), ajustar `sameSite: "none"` (mantendo `secure: true` em HTTPS) nos métodos `setSessionCookie` e `clearSessionCookie` em `infra/controller.js`.

<br/>

#### 🔥 Como executar

---

- Realize o clone ou baixe o projeto localmente.
  - Instalar ou atualizar os pacotes e dependências

```bash
npm install
```

- Para executar o projeto em modo de desenvolvimento.

```bash
npm run dev
```

- Para executar o projeto em modo de desenvolvimento com o servidor mock do Protheus (porta `4001`).

```bash
npm run dev:test
```

<br/>

#### 📑 Padronização

---

- Estilização do código com `Prettier`
  - Analisar e verificar

```bash
npm run lint:prettier:check
```

- Corrigir e ajustar

```bash
npm run lint:prettier:fix
```

- Qualidade do código `ESLint`

```bash
npm run lint:eslint:check
```

- Qualidade do commit `Commitlint`

```bash
npx commitlint
```

- Qualidade do commit com Hooks `Husky` e `Commitizen`

```bash
git add -A
npm run commit
```

<br/>

#### 🧪 Testes

---

- Teste Automatizados / Teste Integração

  - TDD (Test Driven Development)

    - Teste Runner (Jest)

  - Para executar o projeto em modo de test.

```bash
npm test
```

ou

```bash
npm run test
```

ou

```bash
npm run test:watch
```

ou

```bash
npm run test:report
```

<br/>

#### 🎭 Simulados do mock Protheus

---

- Suba o ambiente (postgres, mocks, migrations e `next dev`) com `npm run dev:test`.
- Mocks nas portas `4001` e `4002`. O login de teste usa as variáveis `USERNAME_TEST` e `PASSWORD_TEST` de `.env.development`.

```bash
npm run dev:test
```

- Spool rotativo: com `MOCK_ROTATING_SPOOL=true` (flag no `infra/compose.yaml`), cada `GET /wsrastreio/lista` acrescenta o spool `SP-0415-00345-003` com o STATUS seguinte do ciclo `RE → EX → PU → CO → FI → RV → SU → RO`.

```bash
curl localhost:4001/__mock/rotating-spool
curl -X POST localhost:4001/__mock/rotating-spool/reset
```

- Projeto vazio: `PRJ-VAZIO` ("Projeto Vazio") não tem itens; as listas vêm vazias, mas com `STATUS_LIST`.
- Nenhum projeto cadastrado: suba com `MOCK_NO_PROJECTS=true` e recrie os mocks, ou alterne em runtime nos dois mocks.

```bash
MOCK_NO_PROJECTS=true docker compose -f infra/compose.yaml up -d --force-recreate protheus-mock-1 protheus-mock-2

curl -X POST localhost:4001/__mock/no-projects -H 'Content-Type: application/json' -d '{"enabled":true}'
curl -X POST localhost:4002/__mock/no-projects -H 'Content-Type: application/json' -d '{"enabled":true}'
curl localhost:4001/__mock/no-projects
```

- Use `{"enabled":false}` para voltar ao normal. Depois de alternar, recarregue (F5) ou limpe o projeto ativo no `sessionStorage`.

<br/>

#### ⚙️ CI/CD

---

- Github Actions (workflow) fluxo de continuous integrations e continuous deploy
  - O fluxo é realizado a cada pull request realizado para branch definida no projeto.

```txt
|-Workflow (Testes Automatizados)
| |-Event: "Pull Request"
| | |-Job: "Jest"
| | | |-Runner: "Ubuntu" (lts/lithium)
| | | | |-Step: "Instalar dependências"
| | | | |-Step: "Rodar bateria de testes"

```

- Actions
  - Jest Ubuntu (`.github/workflows/test.yaml`)
  - Prettier, ESLint e Commitlint (`.github/workflows/linting.yaml`)

<br/>

#### 🚀 Build

---

Para gerar o build do projeto deve-se abrir no `Visual Code` gerando os arquivos e build da aplicação

```bash
npm run build
```

<br/>

#### 🔖 Version

---

- A versão é centralizada em `package.json` e automaticamente injetada como `NEXT_PUBLIC_APP_VERSION` via `next.config.js` para toda a aplicação.

- Padronização da estrutura de versionamento

  - Semantic Versioning:

  - `patch`: Ajustes, melhorias e correções que não alteram as funcionalidades e comportamento.

  - `minor`: Alterações nas funcionalidades, mas que são compatíveis entre versões e mantendo a total compatibilidade de funcionalidades e comportamento.

  - `major`: Novas funcionalidades ou alterações que modifica o comportamento, e que podem não ser mais compatíveis com versões anteriores.

  - Exemplo:

```txt
[  ]. [  ].[  ]

major.minor.patch

1.3.6
```

<br/>

#### 📜 Licença

---

Este repositório e projeto possui licença `MIT license`, para maiores informações:

- [License Project](https://github.com/maxcode42/client-alvenius-rastreabilidade-produtos?tab=MIT-1-ov-file#readme)

- [GitHub Licenses](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#:~:text=You%27re%20under%20no%20obligation%20to%20choose%20a%20license.%20However%2C%20without%20a%20license%2C%20the%20default%20copyright%20laws%20apply%2C%20meaning%20that%20you%20retain%20all%20rights%20to%20your%20source%20code%20and%20no%20one%20may%20reproduce%2C%20distribute%2C%20or%20create%20derivative%20works%20from%20your%20work.).
