# SPEC — Vínculo de Projeto (layout)

Fonte da verdade = **código** (`components/`, `pages/`, `hooks/`, `types/`, `pages/styles/globals.css`, `tailwind.config.js`). Este documento descreve o que está implementado. Tokens: `tokens.json`; preview: `index.html` + `styles.css` (as media queries respondem à largura da **janela**: redimensione o navegador; os botões de largura só limitam o quadro). Breakpoints Tailwind padrão: base 360, `sm` 640, `md` 768, `lg` 1024, `2xl` 1536.

## Escopo
Login → seleção de projeto (Home) → Processos → listas/cadastro/transferência filtrados pelo **projeto ativo**. O projeto ativo vive em `sessionStorage` (`rastreabilidade:active-project`) e é enviado à API (`projectId`) em listas, contadores, cadastro e gravação de transferência.

## Rotas e guard
- Exigem projeto ativo (`PROJECT_ROUTES`): `/register`, `/transfer`, `/boilermaking`, `/coating`, `/painting`, `/processes`. Sem projeto → redireciona para `/`.
- `/validates-qrcode` e `/` não exigem.

## Home (`/`)
- Grid de cards (1 col <lg; 2 col lg): **Listar projetos** (`Button`, ícone `List size-8`, descrição "Listar e selecionar o projeto / consultar spools e componentes"), **Validar QRCode** (panel) e **IR PARA SITE ALVENIUS** (`lg:col-span-2`).
- Com projeto: `ProjectBanner` com **Trocar** (abre ProjectsModal). Sem projeto: faixa `role="status"` (borda esq. blue-600, fundo branco) "Nenhum projeto selecionado. Clique em "Listar projetos" para selecionar." O modal **não** abre sozinho.
- Selecionar um projeto (`navigateOnSelect`) fecha o modal e navega para `/processes`.

## Processos (`/processes`)
Badge "Processos"; `ProjectBanner` + **Trocar** (abre o modal na própria tela, sem navegar); cards = itens do `useMenu` exceto `site-alvenius` (Cadastro, Caldeiraria, Revestimento, Pintura, Validar QRCode, Transferência; Componente/Spool são `hidden`). Cards `link` → `ButtonPanel`; `button` → `Button` (Transferência abre o modal de tipo/processo). 1 col <lg; 2 col lg (último ímpar ocupa 2).

## Header (`components/header`)
- Altura `h-36` (144px), `bg-zinc-300`, sombra `shadow-blue-600/50`; `lg:fixed`. Logo + título + (usuário logado) hambúrguer / nav.
- **Título** "RASTREIO DE PRODUTOS": `text-sm` → `min-[400px]:text-base` → `sm:text-2xl`, `uppercase`, 1 linha truncada; invisível na Home; oculto de lg a <2xl; divisória ≥2xl.
- **Projeto ativo não aparece no header.**
- **<1024px**: botão hambúrguer (`MenuIcon` 32px, `text-blue-950/50`, alvo 44px) alterna com X (`text-red-400/50`). Drawer `#header-drawer`: `fixed inset-0 z-40`, `mt-40`, **`bg-zinc-300/95`**, `translate-x-full opacity-0` → `translate-x-0 opacity-100` (300ms), rolável, `pb-44`. Conteúdo: itens do menu (ícone + nome + divisória `border-2 border-blue-950/50`), usuário ("Bem vindo, {username}") e **Sair** (`text-red-600`, borda 2px `blue-950/50`, ícone 32px). Clique no drawer fecha o menu.
- **≥1024px**: drawer vira inline (`lg:static`, transparente): nav horizontal + divisória + usuário (`text-xs`) + Sair (`text-sm`, sem borda, ícone 20px).
- **Itens**: "Início" (`/`) e "Processos" (`/processes`) + itens do `useMenu` (site Alvenius só <lg). Sem projeto na Home o nav fica oculto/inerte (`showNav`). Em `/processes` os links já oferecidos pela tela ficam ocultos (invisíveis em ≥lg para preservar espaço; removidos em <lg).
- **Badge da página** (`Body`): `h2` `bg-stone-50`, sombra azul, `lg:fixed lg:top-[9.5rem]`; título troca com `badge-title-fall` (400ms) / `badge-title-rise` (800ms), sem reduced-motion.

## Efeitos desktop do header (`useNavEffects`)
Só em `(min-width:1024px) and (prefers-reduced-motion:no-preference)`; fora disso nenhuma classe, atraso, fantasma ou layout shift (cruzar o breakpoint encerra os efeitos).
- Links **novos** entram em cascata saltando da linha azul (`nav-reveal`, 1400ms, `--nav-i*160ms + base`; base 800ms na 1ª exibição, 250ms depois). Links já exibidos na sessão ficam estáticos.
- Links que saem viram "fantasmas" (`nav-ghost`) que afundam (800ms, 110ms entre links, direita→esquerda).
- Título sai da badge ao entrar em tela interna (`title-fly` 3200ms) e retorna à badge ao sair (`title-exit` 1600ms; cobertura 2000ms); a divisória entra/sai em 500ms (some antes do título).
- Efeitos aguardam modais fechados (`useModalOpen`).

## ProjectsModal (`ui/project/projects-modal` + `ModalShell`)
- Overlay `fixed inset-0 bg-stone-900/60 p-4`; painel `h-[calc(100dvh-2rem)] max-w-md rounded-sm border bg-white p-4 shadow-xl`; `role="dialog"`; Esc fecha; foco no painel; scroll do body travado.
- Título "Selecione o projeto" (`text-lg semibold`, borda inferior). X 44px no canto.
- Toolbar fixa: **"Total de projetos"** (badge azul, 6 dígitos; "—" se indisponível) + **Buscar projeto** (código, projeto, cliente ou data; desabilitada se não carregou) + separador.
- Corpo rola (`overflow-y-auto`). Rodapé `border-t` com **só Fechar** (primary, ícone `XCircle`).
- Card (`ProjectCard`, `role="option"`) seleciona e fecha. Conteúdo: índice 6 dígitos, status (pill), "Selecionado" (se ativo), Código, Projeto, Cliente, Início/Previsão, Descrição (2 linhas), "x / y (p%)" + barra `bg-blue-600`. Hover `shadow-blue-600/50 bg-stone-50`; foco `ring-blue-600`; selecionado: `border-blue-600 bg-blue-50`, sem hover, `aria-disabled`, não clicável.
- **Estados**: carregando — "Carregando projetos…" / "Consultando o Protheus." (`LoadingPanel`); erro — `role="alert"` red-100 + "Tentar novamente"; sem resultado — "Nenhum projeto encontrado"; **vazio** — ícone `FolderX`, "Nenhum projeto cadastrado." / "Procure o responsável pelo cadastro."

## ProjectBanner / ProjectTag / Contadores
- **ProjectBanner**: `min-h-14`, `border-l-4 border-blue-600 bg-blue-50`, rótulo `FolderKanban` + "Projeto ativo", ID (`font-bold`, nunca truncado) · nome (`truncate`, `title`). **Trocar** (`ArrowLeftRight size-4`, `min-h-11`, secondary) só se houver `onChangeProject` (Home e Processos). `compact` (max-w-md, borda blue-200) no leitor de QR. Sem projeto: não renderiza.
- **ProjectTag** (`Badge`): pill blue-100/blue-900, `text-xs`, ícone `FolderKanban`, `max-w-full sm:max-w-[20rem]`; ID completo + "·" + nome truncado. Aparece nos cards de transferência.
- **ProjectCounters**: 3 colunas — Em Trânsito (ponto amber-400), Concluído (green-500), Total (blue-600); valor 6 dígitos `text-lg semibold`; rótulo `text-[11px] sm:text-xs` sem quebra.

## Transferência (`process-transfer/shared`)
- **Lista**: badge "Transferência"; `ProjectBanner` (sem Trocar) + `ProjectCounters`; busca + **Criar Nova Transferência** (`Link`, primary, `min-h-16`, ícone `PlusCircle size-6` acima <sm e ao lado ≥sm); separador; cards; painel "Status" (quantidades, oculto se vazio). Tudo filtrado por `projectId`.
- **Card** (`CardItemTransfer`): índice · status ("Em trânsito" `RE` / "Finalizado" `FI") · ProjectTag em linha própria · Código · datas · fornecedores · códigos expansíveis · stepper de 5 etapas (ver "Status stepper").

## Status stepper (`card-item-transfer/transfer-status-stepper.js`)
- Rótulo "Status:" em `<small><strong>` (`text-xs sm:text-sm md:text-base`, `px-2 py-2`, alinhado à esquerda) acima da barra (`px-2 pb-2`).
- Barra `flex w-full items-center`; 5 pílulas `flex-1 basis-0 min-w-0 h-6` (24px), `overflow-hidden`, texto centralizado, `font-medium leading-none whitespace-nowrap tracking-[-0.03em] capitalize`, tamanho `text-[clamp(5px,1.6vw,9px)]`.
- Forma: `rounded-[16px/12px]`. **1ª**: `rounded-l-none pl-2 pr-1.5` (borda esquerda reta). **2ª–5ª**: `-ml-4` (sobrepõe 16px a anterior), `pl-[18px] pr-1.5` e máscara `radial-gradient(ellipse 18px 14px at 0 50%, transparent 97%, #000 100%)` que cria o entalhe côncavo encaixando na pílula anterior.
- Empilhamento: `z-50, z-40, z-30, z-20, z-10` (1ª por cima).
- Estados (só 2 no código; não há "ativo" separado): **concluído** = status do item contém a sigla → cor `styleColorStatus` (`SC` orange-400/orange-950, `PV` teal-400/teal-950, `RO` sky-500/sky-950, `NF` lime-400/lime-950, `EM` stone-300/stone-700); **pendente** = `bg-stone-200 text-stone-500`. Rótulos vêm da API (`status_list`), em ordem; exibidos capitalizados (ex.: Sc, Pv, Romaneio, Nf, Em trânsito).
- **Criação**: `ProjectBanner` + tabela de itens + `ProcessActionBar` sticky (`min-h-16`): **Ler QRCode** (primary) | **Limpar** (`bg-red-600`, abre alerta de confirmação) | **Gravar** (`bg-green-700`; spinner ao salvar). <640px ícone acima do texto; ≥640 ao lado; ícones `size-6`; desabilitado = `stone-200`/`stone-400` com ícone/texto a 30%. Sem projeto ativo, gravar → alerta 400.

## Estados vazios
| Contexto | Texto |
|---|---|
| Projetos (vazio) | "Nenhum projeto cadastrado." / "Procure o responsável pelo cadastro." |
| Projetos (busca) | "Nenhum projeto encontrado" |
| Transferências, com projeto | "Nenhuma transferência neste projeto." (`ArchiveX`) |
| Transferências, sem projeto | "Nenhum registro cadastrado ou encontrado no sistema!" |
| Tabela de criação | "Nenhum item lido. Leia o QRCode para adicionar {título}." |
| Home sem projeto | "Nenhum projeto selecionado. Clique em "Listar projetos" para selecionar." |

## Leitor de QRCode (`ui/qr-code`, `ModalShell tone="dark"`)
- Painel `bg-neutral-800`, título "Leitor de QRCode" (branco), X `stone-200`.
- Corpo: `ProjectBanner compact` (`role="status"`) → câmera (`aspect-square max-w-md bg-white rounded-md p-2`, 4 cantos `border-blue-500`, linha de varredura `animate-scan`, parada em reduced-motion) → rodapé "Último QRCode lido:" (bloco branco, `break-all`).
- Estados da câmera: "Solicitando acesso à câmera…" (`role=status`); erro (`role=alert`, `CameraOff` vermelho + mensagem + "Tentar novamente") para HTTPS exigido, sem suporte, permissão negada, câmera não encontrada, câmera em uso, genérico.
- Rodapé: **Fechar** (secondary, `w-full`) ou Fechar + ação (`w-1/2` cada).

## Botões (`ui/button`)
Base: `w-full min-h-12 px-4 py-2 rounded-sm border-2 border-transparent text-base font-semibold flex gap-2 justify-center items-center transition-colors`, foco `ring-2 ring-blue-600 ring-offset-2`, desabilitado `bg-stone-200 text-stone-500`.
| Variante | Classes | Uso |
|---|---|---|
| primary | `bg-blue-700 text-white hover:bg-blue-800` | Fechar do modal, Ler QRCode, Criar Nova Transferência |
| secondary | `bg-gray-200 text-gray-900 hover:bg-gray-300` | Trocar, Cancelar, Fechar do leitor |
| secondary-dark | `bg-gray-600 text-white hover:bg-gray-700` | (variante escura) |
| card | `min-h-28 p-3 flex-col border-blue-950/50 bg-white uppercase text-lg` (+ descrição `text-xs sm:text-sm`) | Home/Processos |
| danger | `bg-red-600 text-white hover:bg-red-700` | Limpar |
| success | `bg-green-700 text-white hover:bg-green-800` | Gravar |

## Cores de status (`styleColorStatus`)
`RE` amber-400 · `EX` teal-400 · `PU` orange-400 · `FI` green-500 · `RV` lime-400 · `SU` red-400 · `RO` sky-500 · `SC` orange-400 · `PV` teal-400 · `NF` lime-400 · `EM` stone-300 · padrão stone-400 (textos `*-950`).

## Cards (`CardBase`)
`li transition border-2 border-stone-200 shadow-lg shadow-stone-200 rounded-lg px-2 py-2 overflow-hidden hover:shadow-md hover:shadow-blue-600/50 hover:bg-stone-50`. Cabeçalho: índice (`bg-stone-300/50 rounded-full`, 6 dígitos) + status.

## Mapa → componentes
| Layout | Componente |
|---|---|
| Banner | `ui/project/project-banner` |
| Tag | `ui/project/project-tag` + `project-identity` |
| Card de projeto | `ui/project/project-card` |
| Modal de projetos | `ui/project/projects-modal` + `ui/modal/modal-shell` |
| Contadores | `ui/project/project-counters` |
| Home / Processos | `pages/index.js`, `pages/processes/index.js` |
| Header / efeitos | `components/header`, `hooks/use-nav-effects`, `globals.css` |
| Badge de página | `components/body` |
| Transferência | `container/process-transfer/shared/{list,create}-layout`, `ui/card/card-item-transfer` |
| Barra de ações | `ui/process-action-bar` |
| Leitor QR | `ui/qr-code/*` |
