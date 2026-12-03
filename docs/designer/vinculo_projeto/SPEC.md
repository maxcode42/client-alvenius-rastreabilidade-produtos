# SPEC — Vínculo de Projeto (PRJ-01 · JOB-20261202-001)

Layout final = layout atual do app (stone/Tailwind, cards, badges arredondados). Prints = só referência de comportamento. **Mobile-first e responsivo**: base 360 (360x740), `md` 768, `lg` 1024 (breakpoints padrão do Tailwind; `tailwind.config.js` não customiza `screens`). Tokens: `tokens.json`; estilos: `styles.css`; preview: `index.html`.

## Escopo desta etapa (projetos, itens e transferências)
**Decisão mais recente (prevalece sobre qualquer texto abaixo):** a aplicação lista projetos (API Protheus) e itens do projeto, e **as TRANSFERÊNCIAS de componentes e spool ENTRAM nesta implementação, vinculadas ao projeto ativo** (selecionado no início). Escrita nesta etapa: **cadastro existente** (envia o ID do projeto ativo) e **transferências** (criar/listar); sem tela nova de vínculo.

**Dentro do escopo (preview):** login → seleção de projeto (ProjectsModal: **card clicável seleciona e fecha; somente botão Fechar, sem Confirmar/Cancelar**) → faixa "Projeto ativo" + "Trocar projeto" → listas/contadores de itens **já filtrados pelo projeto ativo** (itens de outro projeto NÃO são exibidos; dados do backend/Protheus) (5) → **contadores de transferência Em Trânsito / Concluído / Total (5b)** → **lista de transferências clicável, com ProjectTag e faixa "Projeto ativo" (6a), incl. vazio** → **criação de transferência (6b) = página ATUAL, só acrescentando a faixa "Projeto ativo"** (verificado no código: `components/container/process-transfer/{process,component}/[params]/create/index.js` → `shared/create-layout` → `ui/process-action-bar`; hook `hooks/use-process-transfer-create.js`): não é modal de seleção; itens entram por leitura de QR (`QRCodeTransfer`); barra de ações **[Ler QR | Limpar | Gravar]** (`h-16 flex gap-2`); **não há Confirmar/Cancelar na página** — só o alerta "Questão" (AlertCustom `confirm`, `button-variants.js`) ao tocar em Limpar → cadastro existente com faixa/tag informativa (9e) e erro 400 sem projeto ativo (9f) → estados vazio, carregando, API/503, 404, 400 (9, 9b–9d, 10c) → **item não transferível ao ler QR (10f): reutilizar o alerta EXISTENTE da aplicação** (regras atuais, ex.: item não está em status de romaneio). Todo item/transferência exibe a ProjectTag.

**Decisão final:** sem 409, sem alerta/toast novo "outro projeto", sem transferência entre projetos, sem aviso "spool sem projeto". O frontend **reutiliza o alerta atual** para item não transferível; nenhum layout/texto novo.

**Futuro (fora de escopo):** etapas (caldeiraria, revestimento, pintura) e mover/vincular item existente fora da transferência.

## Futuro / descartado (histórico mantido; NÃO implementar)
- **Descartado (decisão final):** ProjectBlockedAlert (aviso + card `aria-disabled` + toast, R3/409), spool sem projeto (R2), alertas 10a/10e, toast "outro projeto", ProjectTags "outro projeto"/"sem projeto", requisitos L4/L5, ProjectsModal com Confirmar/Cancelar. No `index.html` estão preservados só como comentário HTML (`DESCARTADO`).
- **Futuro:** etapas (caldeiraria/revestimento/pintura) e mover/vincular item existente fora da transferência.
- Seções abaixo que citarem 409, toast, tag âmbar ou Confirmar/Cancelar no ProjectsModal são histórico; vale esta seção e a de escopo.

## Anatomia
- **Transferência (no escopo)**: lista = `li > button` clicável (padrão card-items-transfer) com índice, status (Em Trânsito/Concluído), qtd de itens, ProjectTag e data (`CalendarDays`); vazio com `Truck`. Criação = **página atual** (`create-layout` + `process-action-bar`; itens por QR; ações Ler QR/Limpar/Gravar) + faixa "Projeto ativo"; Confirmar/Cancelar só no alerta "Questão" do Limpar (`hooks/use-process-transfer-create.js`). Sem modal de seleção nem botões novos. Contadores Em Trânsito/Concluído/Total filtrados pelo projeto ativo.

- **ProjectBanner** ("Projeto ativo"): faixa com borda esquerda blue-600. Estrutura em 3 linhas: (1) rótulo `FolderKanban` + "Projeto ativo"; (2) **ID** `font-semibold whitespace-nowrap` (nunca truncado); (3) **nome** `truncate` + `title`. Home inclui botão "Trocar projeto": no mobile (<md) ícone `ArrowLeftRight` + texto curto "Trocar" (`aria-label`/`title` "Trocar projeto", alvo ≥44px); a partir de md, texto completo e ID + nome na mesma linha ("ID · nome"). Em etapa/lista, sem botão.
- **ProjectTag**: pill (12px, semibold, max 160px). O **ID completo sempre aparece**; só o NOME acrescentado ao ID é truncado com ellipsis + `title`. Variantes: normal (azul-100/azul-900), outro projeto (âmbar + `TriangleAlert`), sem projeto (stone, borda tracejada).
- **ProjectCard**: índice (000001), status pill, número, código, cliente, início, previsão, descrição (2 linhas), contador "x / y (%)" + barra de progresso.
- **ProjectsModal**: padrão `components/ui/modal/menu-select`. Comportamento (final): **card clicável seleciona o projeto e fecha** (`role="listbox"`/`option`, outline blue-600 no atual); **apenas botão Fechar** (1 botão, `w-full`) e X; **sem Confirmar/Cancelar**. Lista vazia: Fechar.
- **Card de spool** (clicável, **sem botão**): `<li>` com `<button type="button" title="Ler QRCode produto código …">` ocupando o card inteiro (padrão `card-items` + `card-items-button`): índice, status, código, ProjectTag, avisos inline.
- **Contadores**: etapa = ponto de cor do status + `qty` 6 dígitos; transferência = **Em Trânsito / Concluído / Total** (rótulos do domínio; Total com `qty` blue-600, padrão `quantities-itens`).
- **ProjectBlockedAlert**: aviso âmbar inline no card + card desabilitado (`aria-disabled`) + toast ao clicar. Sem botão no card.
- **Empty state**: caixa tracejada, título + orientação.

## Estados
| Componente | Estados |
|---|---|
| ProjectTag | normal, longo/truncado, sem projeto, outro projeto |
| ProjectBanner | etapa/lista, home (com "Trocar projeto") |
| ProjectCard | padrão, selecionado |
| ProjectsModal | com lista, vazio |
| Spool card (clicável) | **normal**: `li` `transition border-2 border-stone-200 shadow-stone-200 shadow-lg rounded-lg px-2 py-2 overflow-hidden bg-white hover:shadow-blue-600/50 hover:shadow-md hover:bg-stone-50`; botão interno `w-full min-h-11 rounded-md flex flex-col items-start justify-center px-2 py-2 bg-transparent` (cursor pointer, foco = outline padrão do navegador/`focus-visible`, sem estado active próprio no app). **bloqueado** (outro projeto): `bg-stone-300/50 shadow-none text-stone-800` (mesmo visual do card "encerrado" do app), `aria-disabled="true"` no botão (não `disabled`, para o clique ainda mostrar o toast), `cursor-not-allowed`, **sem hover**. **sem projeto**: igual ao normal + aviso inline; clique permitido |
| ProjectCard (option do modal) | padrão, hover (`hover:shadow-blue-600/50 hover:bg-stone-50`), foco (`focus-visible`), selecionado (`aria-selected="true"`, outline blue-600); `tabindex=0`, Enter/Espaço selecionam; ≥44px |
| Toast | oculto, visível (auto-fecha 5s, fechável) |

## Mapa layout → regras OFICIAIS do domínio
Fonte única: `docs/architecture/project-link-domain.md` (R1–R6). Numeração do domínio.

| Regra | Elementos do layout |
|---|---|
| **R1** cadastro exige projeto ativo (senão 400) | ProjectBanner visível no cadastro; 400 sem projeto ativo cai no guard de R5 (sem tela própria). |
| **R2** spool/componente em no máx. um projeto; sem projeto = "Spool sem projeto vinculado" | Card de spool com uma ProjectTag; variante "Sem projeto" + aviso âmbar "Spool sem projeto vinculado" (seção 8). Só aviso: não bloqueia leitura; o domínio não prevê bloqueio da ação (card clicável). |
| **R3** etapa/transferência só item do projeto ativo; outro = 409; cliente: aviso + toast + ação desabilitada | Seção 7: tag âmbar, aviso âmbar inline, card desabilitado (`aria-disabled`), clique no card mostra o toast no topo. |
| **R4** listas e contadores filtrados pelo projeto ativo | Contadores de etapa e de transferência, nota "somente projeto ativo", empty state, ProjectBanner nas listas. |
| **R5** projeto ativo só na sessão; sem projeto ativo → seleção | ProjectBanner (home com "Trocar projeto"); ProjectsModal/ProjectCard como seleção, incl. vazio. |
| **R6** ID `PRJ-AAAA-NNNN`, até 30 chars `[A-Za-z0-9._-]` | ID no formato oficial (ex.: `PRJ-2026-0042`) em tag, banner, card e modal; truncamento (L2). Erro 400 de ID inválido fora do layout. |

## Requisitos de layout (L)
- **L1** Todo spool exibe ProjectTag.
- **L2** IDs de projeto (R6, ≤30 chars) aparecem COMPLETOS em tags, chips e faixa (`break-all`, `max-w-full` só se excederem); ellipsis + `title` apenas para nomes/descrições.
- **L3** "Projeto ativo" visível em etapa/lista e home; só a home tem "Trocar projeto".
- **L4** Spool de outro projeto sempre com tag âmbar distinta das demais.
- **L5** Toast não bloqueia a tela e some em 5s; o card bloqueado permanece visível e responde ao clique com o toast.

## Mapa → componentes de produção
| Layout | Componente |
|---|---|
| `.ptag` | `ProjectTag` |
| `.banner` | `ProjectBanner` |
| `.card` (projeto) + `.progress` | `ProjectCard` |
| `.modal` | `ProjectsModal` |
| `.spool` / `.spool-btn` | cards de spool existentes (`card-items`, `card-items-button`) + ProjectTag |
| `.alert` + `.spool.is-disabled[aria-disabled]` | `ProjectBlockedAlert` (aviso + card desabilitado + toast) |
| `.toast` | novo componente de toast (topo) |
| `.counters` | reutiliza `QuantitiesItens`; `.card` spool reutiliza cards existentes |

Status: `styleColorStatus(acronym)` (types/styles-color-status).

## Botões de alertas/modais (estrutura reproduzida do app; **cores e altura substituídas pela seção "Cores, proporção e hierarquia (v2)"**)
Fonte: `components/ui/alert/{index.js,base/*,buttons/*}` (AlertCustom), `components/ui/button.js`, `components/ui/modal/menu-select`. Mesma regra em 360 / md / lg (painel `max-w-md` centrado em todos; sem variação por breakpoint).

| | 1 botão (success/alert/error/info; lista vazia) | 2 botões (confirm/form; ProjectsModal com lista) |
|---|---|---|
| Rodapé | `<section class="w-full px-4 py-4 border-t-2">` | idem |
| Wrapper dos botões | `w-full h-full flex flex-row gap-4 py-4` | `w-full h-full flex flex-row justify-between gap-4 py-4` |
| Botão | `Button` + `w-full flex flex-row justify-center items-center gap-2 text-sm px-3 py-1 rounded-md text-stone-100 h-16 transition-colors` (herda de `Button`: `mt-2`, `hover:shadow-md hover:shadow-blue-600/50`, `disabled:bg-stone-300`) | mesmas classes, trocando `w-full` por **`flex-1`** (larguras proporcionais, mesmo gap); `h-16` (64px, ≥44) |
| Cores | Fechar `bg-red-600 hover:bg-red-700` | Confirmar (esquerda) `bg-blue-600 hover:bg-blue-700`; Cancelar (direita) `bg-amber-600 hover:bg-amber-700` |
| Ícone | `XCircleIcon className="size-4"` + "Fechar" | `CheckCircle2Icon` + "Confirmar"; `XCircleIcon` + "Cancelar" |
| Painel / header / body | `max-w-md w-full bg-stone-100 border-2 rounded-md p-4`; X `size 32 text-red-600/50`; título `text-2xl`; ícone 64px (alert `text-yellow-600/50`, confirm `text-red-600/50`); body `px-4 py-16 text-lg` | idem |

Notas: (a) o `ProjectsModal` usa o rodapé do AlertCustom (variants) e não o de `menu-select`, que tem `Fechar` com `hover:bg-blue-800` herdado de `Button` — divergência existente no app, não replicada. (b) `border-950/50` do código atual não é classe Tailwind válida: a borda renderiza cinza padrão (`#e5e7eb`); o preview a reproduz. (c) No preview, 1 botão em 10a, 2 botões em 10b e 4/4b. Ordem dos botões: ação primária à esquerda.

## Texto dos alertas — melhorias para o frontend
**O frontend DEVE ajustar também o componente existente** (`components/ui/alert/*`, `AlertCustom`) conforme abaixo — não só o novo ProjectBlockedAlert/ProjectsModal. Esta seção **substitui** as linhas "header/body" (título `text-2xl`, ícone 64px, body `py-16 text-lg`) da tabela de botões; os botões permanecem como estão. Preview: seções 10a–10e do `index.html`.

**Alinhamento (decisão):** título e mensagem **centralizados**. Justificativa: o app já centraliza ícone e título; o painel é estreito (`max-w-md`) com mensagens de 1–3 linhas e botões simétricos; alinhamento à esquerda sob ícone/título centrados era a inconsistência do print. Texto longo continua centralizado, mas com `text-pretty` e rolagem interna.

| Elemento | ANTES (app atual) | DEPOIS (proposto) |
|---|---|---|
| Botão X (`AlertHeader`) | linha própria `flex justify-end` (+32px de altura), `text-red-600/50` | `absolute top-1 right-1`, área ≥44px (`size-11 flex items-center justify-center`), `text-red-600`; painel ganha `relative` |
| Header `section` | `px-4 py-4 border-b-2` (divisória) `gap-4` | `px-9 pt-1 pb-2 gap-2`, **sem divisória** |
| Ícone | `size={64}`, cores `/50` (baixo contraste) | `size={48}`; `text-yellow-700` (alert), `text-red-600` (error), `text-green-700` (success), `text-blue-700` (confirm; antes `text-red-600/50`) |
| Título `h3` | `text-2xl` (24px), sem limite | `text-xl font-semibold text-stone-900 text-center text-balance leading-7 line-clamp-2 break-words` (máx. 2 linhas) |
| Painel `AlertPanel` | `max-w-md ... p-4`, altura livre | + `relative max-h-[min(calc(100dvh-2rem),34rem)] flex flex-col` |
| Body `AlertBody` | `w-full px-4 py-16`, `<p class="text-lg whitespace-pre-line truncate">` (corta texto, espaço vazio) | `flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-2 pb-4 md:px-6 md:pb-6 text-center`; interno `mx-auto max-w-prose break-words`; **sem `truncate`** |
| Mensagem principal | bloco único `text-lg` | `p.a-main`: `text-base md:text-lg font-medium text-stone-900 leading-snug text-balance` |
| Detalhe | misturado na mesma linha | `p.a-detail mt-2`: `text-sm md:text-[15px] text-stone-600 leading-relaxed text-pretty` (stone-600 sobre stone-100 ≈ 7:1, AA) |
| Dados dinâmicos (ID/nome do projeto, código) | texto comum | chip: `inline-block max-w-full rounded-full bg-blue-100 text-blue-900 px-2 text-[13px] font-semibold break-all` (outro projeto: `bg-amber-100 text-amber-900`) |
| Footer `AlertFooter` | `w-full px-4 py-4 border-t-2` | `shrink-0 px-4 py-0 border-t border-stone-200`; wrapper de botões mantém `py-4`; **sempre visível** (só o body rola) |
| Breakpoints | igual em todos | md+: body `px-6 pb-6`, principal `text-lg`, detalhe 15px; painel segue `max-w-md` |

**Mudanças necessárias no componente existente**
1. `AlertHeader`: X absoluto; remover `border-b-2`; título com `line-clamp-2`; ícone 48px.
2. `AlertBody`: remover `py-16`, `text-lg`, `truncate`; aceitar `message` (principal) + `detail` (secundário) + `children`; aplicar scroll interno e `max-w-prose`.
3. `AlertPanel`: `relative`, `max-h`, `flex flex-col`; `alertAttributes`: cores sólidas acima (e `confirm` azul).
4. `AlertFooter`: `shrink-0`, borda `border-stone-200` (a atual `border-950/50` é inválida).
5. `hooks/alert-context`: opcionalmente expor `detail` e formatador de chip para IDs; manter compatibilidade com `message` simples.
6. Mensagens existentes continuam funcionando (renderizam como `a-main`); migrar gradualmente para principal + detalhe.

**Padrões de redação**
- **Título** (≤ 40 caracteres, 1 linha ideal; máx. 2): o fato ou a pergunta — "Spool de outro projeto", "Trocar projeto ativo?".
- **Mensagem principal** (1 frase, ≤ 90 caracteres): o que aconteceu/vai acontecer, com o dado dinâmico em chip.
- **Detalhe** (opcional, ≤ 2 frases): contexto e **ação clara** ("Troque o projeto ativo para continuar."). Dados em linhas curtas ("Projeto ativo: …").
- **Sem redundância**: a frase principal NÃO repete o título. Ex.: título "Spool de outro projeto" → principal "Não é possível movimentar este spool." → detalhe "Troque o projeto ativo para continuar." Redações do preview: 10a, 10b ("Trocar projeto ativo?" / "Você passará a trabalhar em outro projeto."), 10c, 10d ("Projeto ativo alterado" / "Você já pode ler spools deste projeto."), 10e ("Esta transferência não pode ser concluída agora.").
- **Chips/chave-valor**: no mobile (<md) rótulo acima do valor (coluna); a partir de md, rótulo à esquerda e valor à direita. Chip de ID: 12px, `max-w-full break-all` (completo); só chips de NOME usam `truncate` + `title`.
- **Corpo com rolagem**: indicação por sombras/gradiente no topo e fim (`background-attachment: local/scroll`, ver `.a-body`); título longo (2 linhas, `line-clamp-2`) leva `title` com o texto completo.
- Tom direto, verbo no imperativo para ação; sem jargão técnico (nada de "409"); botões com verbo explícito (Confirmar/Cancelar/Fechar).
- Tipos: `alert` (amarelo, 1 botão), `error` (vermelho, 1 botão), `success` (verde, 1 botão), `confirm` (azul, 2 botões; título em forma de pergunta).

## Cores, proporção e hierarquia (v2) — **prevalece sobre as duas seções acima onde divergir**
Paleta = a do app (stone, blue-600/700/950, red, amber, green; status via `styleColorStatus`, inalterado). Sem cores novas. Ajustes de proporção/tom para visual profissional.

| Elemento | ANTES | DEPOIS (v2) |
|---|---|---|
| Painel | `bg-stone-100 border-2` (borda inválida), sem sombra | `bg-white border border-stone-200 rounded-lg shadow-xl p-4` |
| Backdrop | `bg-blue-950/50` | `bg-stone-900/50` |
| Título | `text-2xl` (24px) / v1: `text-xl` com balanceamento | `text-lg` (18px) mobile, `md:text-xl`; `font-semibold text-stone-900`; **sem** `text-balance`; `line-clamp-2`; padding horizontal `px-8` |
| Ícone | 64px solto, `text-*/50` | círculo `size-12` (md `size-14`) `rounded-full`, glifo 24px (md 28px): alert `bg-amber-100 text-amber-700`; error `bg-red-100 text-red-600`; success `bg-green-100 text-green-700`; confirm/info `bg-blue-100 text-blue-600` |
| X do topo | `text-red-600/50` | `text-stone-500 hover:text-stone-700`, área 44px, `focus-visible:ring-2 ring-blue-600` |
| Mensagem | bloco único centralizado, chips inline | principal `text-base text-stone-900` (md `text-lg`); dados em **bloco chave-valor** `dl`: container `rounded-lg border border-stone-200 bg-stone-50 px-3`, linhas `flex justify-between gap-3 py-2 border-t border-stone-200`, rótulo `text-xs uppercase tracking-wide text-stone-500`, valor em chip; detalhe `text-sm text-stone-600 leading-relaxed mt-3` |
| Chip (ID, código) | `text-[13px]` quebrava em várias linhas | `inline-block max-w-full truncate rounded-full border px-2 text-xs leading-5 font-semibold` + `title` com o valor completo; normal `bg-blue-100 text-blue-900 border-blue-200`; outro projeto `bg-amber-100 text-amber-900 border-amber-300` |
| Divisória do rodapé | `border-t-2` inválida | `border-t border-stone-200` |
| Botão primário (confirmar/fechar de aviso, sucesso, info) | Confirmar `bg-blue-600`; Fechar `bg-red-600` | `bg-blue-600 hover:bg-blue-700 text-white` |
| Botão secundário (Cancelar) | `bg-amber-600` cheio | outline: `bg-white border border-stone-300 text-stone-700 hover:bg-stone-100` |
| Botão perigo | Fechar sempre vermelho | `bg-red-600 hover:bg-red-700 text-white` **só para erro ou ação destrutiva** |
| Botão (dimensões) | `h-16 text-sm mt-2`, `border-0` | `h-12` (48px, ≥44) `text-sm font-semibold rounded-md border border-transparent`, sem `mt-2`; wrapper `flex gap-3 pt-4`; 2 botões `flex-1` |
| Foco | padrão do navegador | `focus-visible:outline-2 outline-offset-2 outline-blue-600` (ring blue-600) |
| Desabilitado | `disabled:bg-stone-300` (texto claro) | `disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed` |
| ProjectTag | normal `blue-100/900`; outro `amber-100/#92400e`; sem projeto `stone-200` | + `border` sutil: normal `border-blue-200`; outro `bg-amber-100 text-amber-900 border-amber-300`; sem projeto `bg-stone-100 text-stone-600 border-dashed border-stone-300`; altura `leading-5` |
| Aviso inline | `amber-50`, borda amber-400 | `bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 text-amber-900`, ícone `text-amber-600`, `rounded-md` |
| Toast | borda red-400, texto vermelho escuro | `bg-white border border-stone-200 border-l-4 border-l-red-400 rounded-lg shadow-lg`, título `text-stone-900`, texto `text-stone-600`, ícone `text-red-600` |
| Faixa de projeto ativo | fundo stone, sombra forte | `bg-stone-200/50 border-l-4 border-blue-600 rounded-md shadow-sm`; rótulo `text-stone-500`; nome `font-semibold text-stone-900`; "Trocar projeto" outline `border-blue-600 text-blue-700 hover:bg-blue-50` |

**Hierarquia de botões (regra)**
1. Uma só ação primária por diálogo, sempre `blue-600`. Em 2 botões: primária à esquerda, secundária (outline stone) à direita.
2. `red-600` apenas para erro (Fechar do alerta de erro) ou ação destrutiva; aviso/sucesso/info fecham com primário azul.
3. Contraste de texto ≥ 4,5:1 (branco sobre blue-600 5,2:1; red-600 4,8:1; stone-700 sobre branco 9,7:1); glifos ≥ 3:1.

**O que o frontend deve ajustar**
- `components/ui/alert/buttons/button-variants.js`: `confirm`/`ok` e `close` → `bg-blue-600 hover:bg-blue-700`; `cancel` → outline stone; nova variante `danger` (red); `ALERT_BUTTON_BASE_CLASS` → `h-12 font-semibold border border-transparent rounded-md` e `focus-visible` ring blue-600; remover `px-3 py-1 mt-2` herdado.
- `components/ui/button.js` (`Button`): `disabled:bg-stone-200 disabled:text-stone-500`; foco visível; sem `mt-2` em uso de alerta (override).
- `button-close`: usar `danger` somente quando `type === "error"`; demais tipos usam primário; `alertAttributes`: círculo tonal + glifo (ver tabela), `error` mantém vermelho.
- `AlertPanel`/`AlertHeader`/`AlertBody`/`AlertFooter`: classes da tabela (painel branco, backdrop stone-900/50, título `text-lg md:text-xl`, X stone-500, kv, chips, divisória stone-200).
- `menu-select` (modais): mesmas classes de painel, X e rodapé.
- Tags/aviso/toast/faixa: classes da tabela (preview: `ProjectTag`, `.alert`, `.toast`, `.banner`).
- Tokens em `tokens.json` (`color`, `alertTone`, `alertText`).

## Responsividade (mobile-first)
Base = mobile (sem larguras fixas; `width:100%` + `max-width`). Em produção use `md:`/`lg:` (viewport); no preview, `@container` no frame com os mesmos limites (768/1024). Padrão do app: cards `w-full lg:w-1/2`, `flex-col lg:flex-row`, modal `max-w-md`.

| Elemento | 360 (base) | 768 (md) | 1024 (lg) |
|---|---|---|---|
| Conteúdo (`.app`) | 100%, padding 12 | padding 24 | max 64rem centrado, padding 32 |
| ProjectBanner | 3 linhas (rótulo / ID / nome truncável); "Trocar" ícone+texto curto, ≥44 | padding 16, "ID · nome" em 1 linha, botão "Trocar projeto" (texto completo) | igual md |
| ProjectsModal | `w-full`, máx. `max-w-md` (28rem), altura máx. 85vh, lista rola; 1 coluna | `max-w-md` centrado | `max-w-md` centrado |
| Grid de ProjectCards (no modal) | 1 col | 1 col (modal `max-w-md`; 2 col não se aplica) | 1 col |
| ProjectCard (avulso) | `kv` 2 col (rótulo/valor), descrição 2 linhas | `kv` 4 col, descrição 3 linhas | igual md |
| Contadores | largura total | máx. 36rem | máx. 36rem |
| Cards de spool | 1 col (card inteiro clicável) | 1 col | 2 col (`lg:w-1/2`), gap 16 |
| Toast | topo, `w-full`, sticky | topo centrado, 20–28rem | topo, alinhado à direita, máx. 28rem |
| ProjectTag | máx. 160px | máx. 240px | máx. 320px |
| Alvos de toque | botões, "Trocar projeto", X, fechar toast, opções do modal: **≥44px** de altura (e largura mínima 44 nos ícones) | idem | idem |
| Truncamento | tag, nome do banner e ID do card: 1 linha com ellipsis + `title`; descrição: line-clamp 2 (3 em md+) | idem | idem |

## Como abrir o preview
- Direto: abrir `index.html` (fluido: acompanha a janela; redimensione ou use o modo responsivo do DevTools em 360x740, 768 e 1024).
- Barra "Largura" no topo (opcional, só do preview): Fluido / 360 / 768 / 1024 fixa a largura do frame; também via URL `index.html?w=360`, `?w=768`, `?w=1024`.

## Ícones (Lucide) — lucide-react 0.563.0 (todos os nomes abaixo confirmados em `node_modules/lucide-react`)
Regras: SVG inline (`<XxxIcon className="size-4" aria-hidden="true" />`), `gap-2` (`gap-1.5` em rótulos/chips), centralizado (`inline-flex items-center`), `stroke-width` padrão 2. Tamanhos: 14px (`size-3.5`) rótulos/chips; 16px (`size-4`) texto sm/botões; 20–24px (`size-5`/`size-6`) títulos/alertas; 40px (`size-10`, `strokeWidth={1.5}`) empty state. Botões mantêm altura ≥44px. Nomes com sufixo `Icon` seguem o padrão do app (`import { FolderKanbanIcon } from "lucide-react"`); os alias sem sufixo também existem.

| Elemento | Ícone (import) | Tam. | Cor | Origem |
|---|---|---|---|---|
| Rótulo "Projeto ativo" (faixa) | `FolderKanbanIcon` | 14 | blue-600 | novo |
| Botão "Trocar projeto" | `ArrowLeftRightIcon` antes do texto; mobile: texto curto "Trocar" | 16 | herda (blue-700) | novo |
| ProjectTag normal | `FolderIcon` | 14 | herda do chip (blue-900) | novo |
| ProjectTag outro projeto | `TriangleAlertIcon` | 14 | herda (amber-900) | já usado (alert) |
| ProjectTag sem projeto | `FolderXIcon` | 14 | herda (stone-600) | novo |
| ProjectCard — nº/ID | `HashIcon` | 16 | stone-500 | novo |
| ProjectCard — código | `FileTextIcon` | 14 | stone-500 | novo |
| ProjectCard — cliente | `Building2Icon` | 14 | stone-500 | novo |
| ProjectCard — início/previsão | `CalendarDaysIcon` | 14 | stone-400 | **já usado** (card-items-date, transfer-dates) |
| ProjectCard — spools/progresso | `LayersIcon` | 14 | stone-500 | novo |
| Status | ponto de cor `styleColorStatus` (mantém); ícone opcional: nenhum | — | — | — |
| Contador por etapa | ponto de cor do status (mantém, igual ao app) | — | — | app |
| Contador transferência — Em Trânsito | `TruckIcon` | 14 | stone-600 | **já usado** (menu-itens) |
| Contador transferência — Concluído | `CircleCheckIcon` (ou `CheckCircle2Icon`) | 14 | green-600 | **já usado** (alert) |
| Contador transferência — Total | `SigmaIcon` | 14 | stone-600 | novo |
| Card de spool — nº | `QrCodeIcon` | 14 | stone-400 | **já usado** (qr-code-trigger-button) |
| Card de spool — local/etapa | `FactoryIcon` (se exibido) | 14 | stone-400 | **já usado** (sub-menus) |
| ProjectsModal — fechar (topo) | `XIcon` | 32 | stone-500 | **já usado** (alert header) |
| ProjectsModal — vazio | `FolderSearchIcon` | 40 | stone-400 | novo |
| Botão Confirmar | `CheckCircle2Icon` | 16 | branco | **já usado** (button-variants) |
| Botão Cancelar/Fechar | `XCircleIcon` | 16 | herda | **já usado** (button-variants) |
| (alternativa Confirmar/Cancelar) | `CheckIcon` / `XIcon` | 16 | herda | só se pedido |
| Alerta aviso/confirmação/erro/sucesso/info | `TriangleAlertIcon` / `CircleQuestionMarkIcon` / `CircleXIcon` / `CircleCheckIcon` / `InfoIcon` | 24 (círculo 48) | amber-700 / blue-600 / red-600 / green-700 / blue-600 | **já usado** (alert/index.js) |
| Toast | `TriangleAlertIcon` + `XIcon` (fechar) | 16 | red-600 / stone-500 | já usado |
| Aviso inline (bloqueio / sem projeto) | `TriangleAlertIcon` | 16 | amber-600 | já usado |
| Empty state lista | `ScanLineIcon` (alt.: `QrCodeIcon`, `PackageOpenIcon` já usado em menu-itens) | 40 | stone-400 | novo |

Observações: (a) `CircleHelp` foi renomeado para `CircleQuestionMark` nesta versão — usar `CircleQuestionMarkIcon` (já usado no app); (b) `FolderOff` não existe — usar `FolderXIcon`; (c) `Briefcase`, `RefreshCw`, `Package`, `MapPin` existem, mas não foram adotados (menos coerentes com o app); (d) os `<symbol>` do preview têm **paths copiados literalmente** de `node_modules/lucide-react/dist/esm/icons/*.js` (`__iconNode`, v0.563.0) e `viewBox="0 0 24 24"` (a falta de `viewBox` no `<symbol>` era a causa do ícone cortado); verificados: folder, folder-kanban, folder-x, folder-search, arrow-left-right, calendar-days, building-2, file-text, layers, truck, sigma, qr-code, scan-line, hash, triangle-alert, circle-question-mark (traço `5.83`), circle-check, circle-x, x. O código de produção usa `lucide-react` direto.

## Ajustes recomendados ao Frontend (UI/UX e tema)
Recomendações para os componentes REAIS, **sem alterar comportamento** (só classes/markup/ícones/a11y). Paleta = a atual (stone/blue/red/amber/green/teal), sem cor nova. Razões de contraste são **estimadas** (WCAG 2.x, texto normal AA ≥ 4.5:1; texto grande/ícone/borda de UI ≥ 3:1). Itens marcados **[OBRIG]** = obrigatório (acessibilidade ou bug); **[OPC]** = opcional (polimento). Prioridades no checklist ao final. Mobile-first: classes base = mobile; `md:` ≥768; `lg:` ≥1024.

### Tokens (tema) — `tokens.json` › `theme`
| Papel | Token | Tailwind | Contraste estimado |
|---|---|---|---|
| Primário | `primary` / hover / active | `bg-blue-600 hover:bg-blue-700 active:bg-blue-800` texto `text-white` | 5,2:1 / 6,7:1 / 8,6:1 |
| Secundário (outline) | `secondary` | `bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 active:bg-stone-200` | 9,7:1 (texto); borda 1,6:1 (decorativa, ok c/ texto) |
| Perigo/erro | `danger` | `bg-red-600 hover:bg-red-700 text-white` | 4,8:1 / 6,5:1 |
| Página | `page` | `bg-stone-100` | — |
| Superfície / card | `surface` | `bg-white border border-stone-200 shadow-sm` (card clicável: `hover:shadow-md`) | — |
| Borda de campo | `fieldBorder` | `border-2 border-stone-400` (AA estrito de UI: `border-stone-500`, 4,8:1) | 2,5:1 / 4,8:1 |
| Texto | `text` / `textSecondary` / `textMuted` | `text-stone-900` / `text-stone-600` / `text-stone-500` | 17:1 / 7,5:1 / 4,8:1 |
| Placeholder | `placeholder` | `placeholder:text-stone-500` (hoje `gray-400` ≈ 2,5:1 ✗) | 4,8:1 |
| Foco | `focus` | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600` | 5,2:1 |
| Sucesso | `success` | fundo `bg-green-100`, ícone `text-green-700`, texto `text-green-900` | 5,0:1 / 8,5:1 |
| Aviso | `warning` | fundo `bg-amber-100`/`bg-amber-50`, ícone `text-amber-700`, texto `text-amber-900` | 4,9:1 / 8,5:1 |
| Erro | `error` | fundo `bg-red-100`, ícone `text-red-600`, texto `text-red-900` | 4,6:1 / 9,0:1 |
| Info | `info` | fundo `bg-blue-100`, ícone `text-blue-600`, texto `text-blue-900` | 4,7:1 / 8,6:1 |
| Desabilitado | `disabled` | `disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed disabled:shadow-none` (isento de AA, mas legível) | 4,8:1 |
| Backdrop | `backdrop` | `bg-stone-900/50` | — |

**Tipografia:** título de tela `text-lg md:text-xl font-semibold`; corpo `text-base` (16px, evita zoom no iOS em inputs); apoio `text-sm text-stone-600`; rótulo/chip `text-xs`. **Espaçamento:** escala 4/8/12/16 (`gap-1/2/3/4`, `p-3/4`), seções `space-y-4`. **Raios:** campos/botões `rounded-md` (6px), cards/painéis `rounded-lg` (8px), chips `rounded-full`. **Sombras:** `shadow-sm` (cards), `shadow-md` (hover), `shadow-xl` (modal/toast). **Alvos:** todo controle `min-h-11` (44px) e `min-w-11` em ícone-botão. **Ícones:** Lucide, `aria-hidden="true"`, 16px em texto/botão, 24px em título/alerta, 32px em ícone-botão de menu.

### Por componente
| Componente | Arquivo alvo provável | Problema atual | Ajuste proposto (mobile-first) | Prior. |
|---|---|---|---|---|
| **Alertas (AlertCustom)** | `components/ui/alert/index.js`, `alert/base/{panel,header,body,footer}`, `alert/buttons/*` | Corpo `px-4 py-16 text-lg` (muito vazio), texto à esquerda sob título centralizado, `truncate` corta mensagem, ícone solto, botões `h-16` com `text-stone-100` sobre amber-600 (≈3,2:1 ✗), borda `border-950/50` inexistente | Seguir seções "Texto dos alertas" e "Cores… (v2)": painel `w-full max-w-md bg-white border border-stone-200 shadow-xl rounded-lg`; corpo `px-6 py-4 text-center max-h-[60dvh] overflow-y-auto break-words leading-relaxed`; título `text-lg md:text-xl font-semibold text-stone-900 line-clamp-2`; ícone em círculo `size-12 md:size-14 rounded-full` tonal; rodapé fixo `flex gap-3 p-4 border-t border-stone-200`; 1 botão `w-full`, 2 botões `flex-1` | P1 [OBRIG] |
| **Button** | `components/ui/button.js` | Base `w-full py-4 mt-2 rounded-sm text-lg bg-blue-700`; `mt-2` embutido vaza p/ cards; sem foco visível; hover só por sombra | Base: `inline-flex items-center justify-center gap-2 min-h-11 px-4 py-3 rounded-md text-base font-semibold bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition-colors`; variantes `secondary` (outline stone), `danger` (red-600), `ghost`. Tirar `mt-2`/`w-full` da base (aplicar via `className`) | P1 [OBRIG foco/AA]; resto [OPC] |
| **Cards clicáveis** | `components/ui/card/card-items-button/index.js` (+ `card-items`) | `className` com classes mortas prefixadas `//` (viram classes inválidas); sem foco visível; sem `active`; herda `mt-2` do Button | Remover as `//…`; botão: `w-full min-h-11 text-left rounded-md px-3 py-3 bg-transparent text-stone-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:bg-stone-100`; `li`: `border border-stone-200 bg-white rounded-lg shadow-sm hover:shadow-md hover:border-blue-300 transition`; grid `grid-cols-1 md:grid-cols-2` (app usa `lg:w-1/2`) | P1 foco [OBRIG]; resto [OPC] |
| **button-close / buttons** | `components/ui/alert/buttons/{button-close,button-confirm,button-form,button-variants.js}` | Fechar sempre `red-600` (vermelho p/ ação neutra), Cancelar `amber-600` com texto claro (≈3,2:1 ✗); altura `h-16` | `close` informativo = primário `blue-600`; `error` = `red-600`; `cancel` = outline stone; ícones `CheckCircle2Icon`/`XCircleIcon` `size-4`, `gap-2`; altura `min-h-12` | P1 [OBRIG AA] |
| **menu-select / modais** | `components/ui/modal/menu-select/index.js` (+ `qr-code-modal/*`) | X `red-600/50` (≈2,2:1 ✗ e agressivo); Fechar herda `hover:bg-blue-800` do Button; título sem hierarquia | Painel igual ao alerta (`max-w-md`, `shadow-xl`, `rounded-lg`); X: `text-stone-500 hover:text-stone-700 min-h-11 min-w-11` + `aria-label="Fechar"`; título `text-lg font-semibold`; lista `max-h-[60dvh] overflow-y-auto space-y-2`; foco inicial no painel e `Esc` fecha (já esperado) | P1 X [OBRIG]; resto [OPC] |
| **Toasts (novo)** | novo `components/ui/toast/*` | Não existe | `fixed top-2 inset-x-2 md:inset-x-auto md:right-4 md:w-96 z-50 bg-white border border-stone-200 border-l-4 border-l-red-400 shadow-xl rounded-lg p-3 flex gap-3`, `role="alert"`, auto-fecha 5s, botão X `min-h-11 min-w-11`; ícone `TriangleAlertIcon` `size-4` `text-red-600` | P2 |
| **Faixa "Projeto ativo"** | novo `ProjectBanner` (home e cadastro) | Não existe | `flex items-center justify-between gap-2 bg-stone-200/50 border-l-4 border-blue-600 rounded-md shadow-sm px-3 py-2`; ID `font-semibold whitespace-nowrap`; nome `truncate text-sm text-stone-700`; botão `Trocar` (`ArrowLeftRightIcon`) `min-h-11`, texto completo em `md:` | P1 (escopo) |
| **Listas / itens** | `components/container/process-*` , `card-items*`, `quantities-itens` | Card sem hierarquia clara; ponto de cor e pílula de status com texto claro sobre cor média (ex.: teal-100 sobre teal-400 ≈ 1,6:1 ✗; green-100/green-500 ≈ 2,0:1 ✗) | Cards como acima; contadores `grid grid-cols-2 md:grid-cols-4 gap-2`, número `text-lg font-semibold tabular-nums`; **pílula de status**: manter `styleColorStatus` (decisão do usuário) e, se aprovado, texto escuro `text-stone-900` (≈ 8:1) — **[OPC]**; sempre acompanhar a cor com rótulo textual | P2; status [OPC] |
| **Inputs / cadastro** | `components/ui/input.js` (+ `qr-code-modal/qr-code-register`, `pages/register`) | Borda `stone-300/50` ≈ 1,3:1 ✗; placeholder `gray-400` ≈ 2,5:1 ✗; foco `blue-600/50` fraco, sem ring; `outline-none` sem substituto; sem `rounded`; rótulo sem estilo; erro sem padrão | `rounded-md border-2 border-stone-400 bg-white px-3 py-3 min-h-11 text-base text-stone-900 placeholder:text-stone-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 disabled:bg-stone-100 disabled:text-stone-500 aria-[invalid=true]:border-red-600`; rótulo `text-sm font-medium text-stone-700`; erro `text-sm text-red-700` (≈ 6,5:1) com `TriangleAlertIcon size-4` e `aria-describedby`/`aria-invalid`; `autoComplete`/`inputMode` apropriados; ícone de campo Lucide `size-4 text-stone-500` | P1 [OBRIG contraste/foco] |
| **Header / menu** | `components/header/index.js`, `components/ui/buttons-menu/*` | `h-36` fixo; ícone fechar `text-red-400/50` (≈ 1,7:1 ✗); divisórias `border-blue-950/50` (classe inexistente na paleta); botão menu sem `aria-label`/`aria-expanded`; "Sair" `text-red-600 hover:text-red-400` (hover cai p/ ≈ 2,8:1 ✗) | Botão menu: `aria-label="Abrir menu"`/`"Fechar menu"` + `aria-expanded={open}` + `min-h-11 min-w-11`; X `text-stone-700`; divisórias `border-stone-300`; "Sair" `text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md min-h-11`; ícones `MenuIcon`/`XIcon` `size-8` (32px), `LogOutIcon` `size-5` (era `size-8`: desproporcional ao texto); altura `h-auto min-h-16 md:min-h-28` | P1 aria [OBRIG]; resto [OPC] |

### Checklist priorizado
> Escopo final: transferências (lista, criação, contadores) entram; ajustes de card clicável, contadores, modal e faixa "Projeto ativo" valem também para elas. Alertas 409/"outro projeto" **descartados** (reutilizar o alerta existente para item não transferível); etapas = futuro. ProjectsModal só tem Fechar.
**P1 — obrigatório (acessibilidade/bug, sem mudar comportamento)**
- [ ] Foco visível (`focus-visible:outline-blue-600`) em Button, card-items-button, inputs, ícone-botões.
- [ ] Remover classes mortas `//…` e `border-950/50` (invalidas) em `card-items-button`, `Header`, alertas.
- [ ] Contraste AA: botões de alerta (cancel amber + `text-stone-100`), X de modal/header (`red-*/50`), placeholder, "Sair" no hover, borda de campo.
- [ ] Alvos ≥44px (`min-h-11`/`min-w-11`) em botões, X, menu, "Trocar", fechar toast.
- [ ] `aria-label`/`aria-expanded` nos botões de ícone (menu, X); `aria-hidden` nos ícones decorativos; `role="alert"` em erro/toast; `aria-invalid`/`aria-describedby` nos campos.
- [ ] AlertCustom: corpo sem `py-16`/`truncate`, `break-words`, rolagem interna, rodapé fixo (seção v2).
**P2 — recomendado**
- [ ] Hierarquia de botões (primário blue-600 / outline stone / danger só em erro) via variantes do `Button`.
- [ ] Tirar `mt-2`/`w-full` da base do `Button`.
- [ ] Faixa "Projeto ativo", toast novo e grid de cards `md:grid-cols-2`.
- [ ] Contadores `grid-cols-2 md:grid-cols-4`, `tabular-nums`.
**P3 — opcional (polimento)**
- [ ] Texto escuro nas pílulas de status (se o usuário aprovar; hoje mantém `styleColorStatus`).
- [ ] `rounded-lg`/`shadow-sm→md` nos cards, `transition-colors`, header `h-auto`.
- [ ] Ícone `LogOutIcon` `size-5`; ícones de campo `size-4 text-stone-500`.
- [ ] Respeitar `prefers-reduced-motion` (já no preview) em spinners/transições.

> Observação: razões de contraste acima são estimativas; validar com ferramenta (axe/Lighthouse) após aplicar.

## Padrão visual global v3 — ícone de alerta, X, hierarquia, espaçamento, sombras, transições (todos os componentes)

**Confirmação:** a seção "Ajustes recomendados ao Frontend" acima já cobre tema/tokens por componente (alertas, Button, cards, menu-select/modal, faixa, listas, inputs, header/menu) e checklist P1–P3. Esta seção a complementa e **prevalece** sobre tamanhos/cores de ícone de alerta anteriores (círculo 48/56px, `-100`, green-700).

**Ícone de alerta (clean)** — `AlertCustom` e demais alertas:
| Tipo | Classes (círculo + ícone Lucide) |
|---|---|
| Sucesso | `size-11 md:size-12 p-2.5 md:p-3 rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200` · `CircleCheck` |
| Aviso | `… bg-amber-50 text-amber-700 ring-1 ring-amber-200` · `TriangleAlert` |
| Erro | `… bg-red-50 text-red-600 ring-1 ring-red-200` · `CircleX` |
| Info/confirm | `… bg-blue-50 text-blue-600 ring-1 ring-blue-200` · `CircleQuestionMark` |
- Glifo 24px, `strokeWidth={1.75}`, `aria-hidden`. Círculo 44px (48px md+) — antes 48/56px.
- Entrada: scale .85→1 + fade, 200ms `ease-out` (`animate-[icoIn_.2s_ease-out_both]`); pulso/halo opcional 1× (P3). `motion-reduce:animate-none`. Preview: `@keyframes icoIn/icoPulse` em `styles.css`.

**X de fechar** (`button-close`, modais, alertas): `size-11 grid place-items-center rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors`; ícone `X` 20px `strokeWidth={1.75}`; `aria-label="Fechar"`. Nunca vermelho forte.

**Padrões gerais (todos os componentes)**
| Item | Padrão | Prior. |
|---|---|---|
| Hierarquia | 1 ação primária `bg-blue-600` por tela/modal; secundária outline stone; destrutivo/erro `red-600`; texto `stone-900` título, `stone-600` detalhe, `stone-500` rótulo | P1 |
| Espaçamento | escala 4/8/12/16/24; cards `p-4`; seções `gap-4 md:gap-6`; corpo de alerta `py-4/py-6` (nunca `py-16`) | P1 |
| Raios | controles `rounded-md`, cards/modais `rounded-lg`, chips/ícones `rounded-full` | P2 |
| Sombras | cards `shadow-sm` (hover `shadow-md`); modais/alertas `shadow-xl`; toast `shadow-lg`; sem sombras coloridas | P2 |
| Bordas/superfícies | `bg-white border border-stone-200`; backdrop `bg-stone-900/50` | P1 |
| Transições | `transition-colors duration-150` em botões, cards clicáveis, X, itens de lista/menu; entrada de modal/alerta 200ms; `motion-reduce:*` obrigatório | P2 |
| Foco | `focus-visible:ring-2 ring-blue-600 ring-offset-2` em todo interativo | P1 |
| Alvos | ≥44px (`min-h-11`) em botões, X, cards, itens de menu | P1 |
| Inputs | `h-11 rounded-md border-stone-300 focus:border-blue-600 focus:ring-2 ring-blue-600/30`, placeholder `stone-400` | P1 |
| Listas/cards | `rounded-lg border-stone-200 shadow-sm hover:shadow-md active:bg-stone-50`, ícone Lucide 16px + texto, `gap-2` | P2 |
| Header/menu | `aria-label` nos botões de ícone, alvo 44px, logout/fechar `text-stone-500 hover:text-stone-700` (não `red-400/50`) | P1 (aria) / P3 (visual) |
| Ícone de alerta clean + X discreto | itens acima | P1 (X/ícone) / P3 (pulso) |

Obrigatório: P1. Opcional: P2 (recomendado) e P3 (polimento). Nenhuma mudança altera comportamento.

## Decisões do usuário (resolvidas)
1. Toast: componente NOVO no topo (borda red-400, 5s, `role="alert"`).
2. Barra de progresso: cor/padrão da aplicação (`bg-blue-600`, como `quantities-itens`).
3. Status "Execução": `styleColorStatus('EX')` existente (teal-400), não o print.
4. R1–R6: alinhadas ao documento de domínio.

## v7 — Botões padronizados + ProjectsModal em altura total (preview: seções 15–15c; tokens: `buttons`, `projectsModal`)

**Variantes (mapa semântico único; `rounded-sm`; sem cor nova)**
| Variante | Classes Tailwind | Uso |
|---|---|---|
| base (todas) | `inline-flex items-center justify-center rounded-sm border-2 border-transparent font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none disabled:cursor-not-allowed` | sempre |
| primary | `bg-blue-700 text-white hover:bg-blue-800` | ação principal: Fechar do ProjectsModal, Confirmar/OK/Fechar de alert (não erro), Criar Nova Transferência, Ler QRCode |
| secondary | `bg-white text-stone-900 border-stone-300 hover:bg-stone-100` | Cancelar (alert), Fechar do leitor de QR, Trocar, Listar Projetos, cards Home/Processos |
| danger | `bg-red-600 text-white hover:bg-red-700` | Limpar; Fechar do alert de erro; ação destrutiva |
| success (Q7) | `bg-green-700 text-white hover:bg-green-800` | Gravar (se mantido verde) |
| disabled | `disabled:bg-stone-200 disabled:text-stone-500` | todos (substitui `disabled:bg-stone-300` do `Button`) |

**Tamanhos × ícone/texto (Lucide; ícone ≈ 1,25–1,5× o texto na linha; 2× quando empilhado)**
| Tam. | Classes | Ícone | Texto | Gap | Layout |
|---|---|---|---|---|---|
| sm | `min-h-11 px-3 gap-1.5 text-sm` | `size-4` | 14px | 6px | ícone ao lado (Trocar) |
| md | `min-h-12 px-4 gap-2 text-sm md:text-base` | `size-5` | 14/16px | 8px | ao lado (Fechar, Confirmar, Cancelar, Criar Nova Transferência) |
| lg | `min-h-16 px-3 gap-2 text-base` | `size-6` | 16px | 8px | ao lado (Listar Projetos) |
| stack | `min-h-16 flex-col gap-1 px-1 text-xs sm:flex-row sm:gap-2 sm:text-base` | `size-6` | 12→16px | 4→8px | <640: ícone ACIMA (3 botões na linha); ≥640: ao lado |
| xl | `min-h-28 flex-col gap-2 p-3 text-lg uppercase` (+ desc `text-xs sm:text-sm normal-case font-normal`) | `size-8` | 18px | 8px | ícone acima em todos os breakpoints; 1 col <lg, 2 col lg |
Alvo mínimo 44px em todos. Regra: ícone acima só quando ≥3 botões dividem a linha em <640 (barra de ações) ou no card xl; senão ao lado.

**ProjectsModal (360/768/1024)** — overlay `fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4`; painel `relative flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col rounded-sm border border-stone-200 bg-white p-4 shadow-xl`; cabeçalho (título + X 44px) `shrink-0`; lista `min-h-0 flex-1 overflow-y-auto overscroll-contain` (rola só ela); rodapé com Fechar (primary md, `w-full`) `shrink-0 border-t border-stone-200 pt-4 pb-[env(safe-area-inset-bottom)]`. Remover o teto `40rem` atual. Estados loading/erro/vazio: usar o mesmo painel (altura total, conteúdo no topo) para não "pular". Travar scroll do body enquanto aberto.

**Divergências no app (para o frontend)**
- `components/ui/button.js`: base `bg-blue-700 text-blue-100` → `text-white`; `disabled:bg-stone-300` → `stone-200/text-stone-500`; `mt-2` e `py-4` na base (empurram altura/margem) → remover e definir por tamanho.
- `components/ui/alert/buttons/button-variants.js`: `cancel` amber-600 → secondary; `confirm/ok` blue-600 → blue-700; `close` red-600 → primary (danger só em erro); base `h-16 px-3 py-1 text-stone-100` → md (`min-h-12`); ícone `size-4` → `size-5` (button-close, button-confirm).
- `components/ui/project/projects-modal.js`: `max-h-[min(calc(100dvh-2rem),40rem)]` → `h-[calc(100dvh-2rem)]`; Fechar `h-16 bg-blue-700 text-blue-100 ... size-4` → primary md; `rounded-sm` mantido.
- `components/ui/process-action-bar/index.js`: Limpar `bg-red-500 text-red-100` (contraste ~3:1) → danger `red-600 text-white`; Gravar `bg-green-500 text-green-100` → success `green-700` (Q7); ícones `size-5 sm:size-8` → `size-6` (stack); texto `text-xs sm:text-base` ok.
- `components/ui/qr-code/qr-code-trigger-button/index.js`: ícone `size-5 sm:size-8` → `size-6`; herda primary.
- `components/ui/qr-code/qr-code-button/index.js` (Fechar do leitor): `rounded-md` → `rounded-sm`; `h-16` → md/lg; ícone `size-4` → `size-5`; mantém secondary.
- `components/container/process-transfer/shared/list-layout/index.js` (Criar Nova Transferência): `Link` com classes duplicadas do Button, `w-1/2 md:w-1/4 sm:w-full` (quebra o texto em 2 linhas, 10px nos previews) → md primary, texto em 1 linha `Criar Nova Transferência` (`whitespace-nowrap`), ícone `size-5`.
- `components/ui/buttons-menu/index.js` (`ButtonMenuCustom`, cards Home/Processos): `h-28`, `border-blue-950/50 bg-stone-100-700` (classe inválida), `hover:bg-blue-800 hover:text-blue-100` → xl secondary (borda `blue-950/50` preservada, alinhamento salvo); ícone `size-8` ok.
- `components/ui/project/project-banner.js` e `components/header/index.js` ("Trocar"): `min-h-11 px-3 text-sm`, ícone `size-4` → sm secondary (`border-stone-300`); o do header some (projeto só no banner).
- Home "Listar Projetos" (`pages/index.js`): `h-16 ... border-blue-950/50` + `size-6` → lg secondary.

**Perguntas**
- **Q7:** "Gravar" continua verde (success `green-700`) ou vira primary azul (então "Ler QRCode" passa a secondary para não haver dois azuis)? O mapa pedido não lista verde.
- **Q8:** Alert "Fechar" de aviso/sucesso: primary (azul) — ok? Só erro usa danger.
- **Q9:** Primário do app = `blue-700` (já usado em `Button`/ProjectsModal) em vez do `blue-600` da v2: confirmar.
- **Q10:** O modal fica em `max-w-md` (só a altura aumenta, como pedido); aumentar largura em md/lg?

## v6 — Correção: só o pedido, sobre o que a aplicação JÁ TEM (PREVALECE sobre v4/v5 abaixo)

**Quadro: alinhamento anterior × o que eu havia escrito (v4/v5) → decisão**
| Item | Alinhamento / código atual | v4/v5 (meu) | v6 |
|---|---|---|---|
| X do menu | `XIcon text-red-400/50` | cinza `stone-500` | **revertido**: vermelho suave |
| Botão Sair (menu) | retangular, borda 2px, `text-red-600` | borda stone-300, `red-700`, arredondado | **revertido**: retangular, borda 2px `#7188a4`, `red-600` |
| Lista do menu mobile | itens com ícone Lucide preto + chevron, divisórias 2px, ativo com opacidade | só usuário + Sair | **revertido**: lista atual (itens do `useMenu`) |
| Item ativo | `opacity-40` no código; alinhado .45 | — | .45 (código usa 40: ver Q4) |
| Painel do menu | `bg-zinc-300/95` | `bg-white` + backdrop stone-900 | **só** passa a opaco (`bg-zinc-300`, sem /95), cobrindo a viewport; mesma cor |
| Botão "Módulos" no banner (D4) | não existe | criado | **removido** |
| Hambúrguer/nav (D5) | já existe (hambúrguer <lg; nav ≥lg) | "decisão" nova | **removido** (mantém o existente) |
| Botão Voltar na 2ª tela | menu tem "Início" | `ArrowLeft` novo | **removido**: usar "Início" do menu |
| Empty state novo na Home sem projeto | Home abre o ProjectsModal sozinha (flows.md) | empty state | **removido**: comportamento existente |
| Guard | `ProjectGate` (`_app.js`) já redireciona | descrevi guard novo | **removido**: só incluir a 2ª tela em `PROJECT_ROUTES` |
| Cards da Home/2ª tela | `ButtonsMenu` renderType `panel` (`lg:w-1/2`), borda `blue-950/50` | grid 2 col em md, borda cinza-azul | **revertido**: 1 col <lg, 2 col lg, borda `blue-950/50` |
| "Listar Projetos" | `Button h-16` com `ListIcon` + texto, sem descrição | card com descrição inventada | **revertido** |
| Texto do logo (header) | `h2 uppercase text-md sm:text-2xl` | ocultar em 360 / só ≥1280 | **revertido**: sempre visível; corrige só a quebra (1 linha, truncado, tamanho menor em <sm) |
| Empty state do Cadastro | tabela vazia | texto novo "Nenhum componente lido" | **removido**: só reduzir altura mínima |
| Título "Módulos do projeto" | — | inventado | **removido** (Q3) |

**Mantido (pedido do usuário / evidência nos prints)**
1. Home com 2 botões (Listar Projetos + Validar QRCode); demais 6 cards (Cadastro, Caldeiraria, Revestimento, Pintura, Transferência, Ir para site Alvenius) numa 2ª tela, cards iguais aos atuais (ícone, título, descrição). Nota: o header atual já oculta "Validar QRCode" do menu quando há projeto (porque está na Home) — manter.
2. Projeto ativo em UM único lugar: `ProjectBanner` do corpo (Home, 2ª tela e módulos), com "Trocar". Remover do header/drawer (`activeProject` + "Trocar" em `components/header/index.js`) — hoje duplica e quebra (ID em 3 linhas, print 1603 e 1024).
3. Header sem quebra: no 360 (título do logo em 2 linhas) e 1024/1603 (projeto em 3 linhas) — resolvido removendo o projeto e limitando o título a 1 linha.
4. Modal de QR: bloco "Projeto ativo" abaixo do título (13).
5. Título da página de Transferência = "Transferência" (lista e criação).
6. Overlay do menu opaco e cobrindo a viewport (`fixed inset-0`); overlay do ProjectsModal também `fixed inset-0` (hoje cobre só parte da tela).
7. Stepper do card de transferência com respiro lateral em 360; pílula de status com texto escuro (≥4,5:1); contadores sem quebra.
8. Cadastro (print 1603): banner com "Trocar"; barra [Ler QRCode | Limpar | Gravar] sticky e desabilitados legíveis; rótulos "Código :"/"Descrição:" alinhados; reduzir altura mínima do bloco SPOOL e da tabela Componentes.
9. Transferência (prints 360): botão "Criar Nova Transferência" com texto 10px, placeholder da busca cortado, chevron de Componentes sobreposto, datas desalinhadas, ações desabilitadas ilegíveis, tabela com cabeçalho desalinhado.

**Fluxo proposto (mínimo, a confirmar em Q1)**: selecionar projeto no ProjectsModal → fecha e abre a 2ª tela; voltar = "Início" do menu; "Trocar" abre o ProjectsModal na própria tela.

**Decisões D4/D5 do usuário (incorporadas)**
- Na Home o menu mostra só o que existe hoje. **Sem botão "Módulos"** no banner e **sem atalho** à 2ª tela: só se chega a ela pela Home, escolhendo o projeto no ProjectsModal (fluxo antigo Q1 resolvido).
- **Validar QRCode:** na Home funciona sem exigir projeto. Com projeto ativo, passa a constar no menu (hambúrguer <1024 e nav ≥1024, em qualquer tela interna), no padrão visual já alinhado (ícone `QrCode` preto, chevron, divisória 2px `#7188a4`; item ativo opacidade .45). Mudança no código: `components/header/index.js` hoje REMOVE `valid` do menu quando há projeto (`!(hasProject && i.key === "valid")`) → passar a MANTER. Rota do validador fora de `PROJECT_ROUTES` (não exige projeto).
- **D5 confirmado:** menu <1024 mantém o conteúdo/padrão atual (lista, usuário, Sair) + Validar QRCode; sem linha de projeto.

**Perguntas em aberto**
- **Q1:** (resolvida, ver acima).
- **Q2:** Local único do projeto = banner do corpo (adotado). O doc `project-api-contract.md` cita "projeto ativo no topo do menu" (prints fase-7): confirmar que o banner do corpo prevalece e o menu perde a linha do projeto.
- **Q3:** Título (chip) da 2ª tela: qual texto?
- **Q4:** Divisórias/Sair: o código usa `border-blue-950` e item ativo `opacity-40`; o alinhamento salvo diz `#7188a4` e 0.45. Seguir o salvo (usado aqui)?
- **Q5:** Nav/menu: Cadastro, Caldeiraria, Revestimento, Pintura e Transferência continuam no nav/menu (existente) com a 2ª tela também listando-os — ok duplicar?
- **Q6:** Botão Fechar do ProjectsModal: azul (v2 aprovada) em vez do vermelho dos previews — confirmar.

## (SUBSTITUÍDO pela v6) Pendentes anteriores
- **D4 —** Com projeto ativo, a Home precisa de caminho para a 2ª tela sem reselecionar: proposto botão "Módulos" (`ChevronRight`) no banner da Home (não conta como botão de módulo). Confirmar.
- **D5 —** Menu hambúrguer (<lg): manter conteúdo atual (usuário + Sair); módulos só pela 2ª tela. Confirmar.

## (SUBSTITUÍDO pela v6) v5 — Respostas D1–D3
**Fluxo (Home → 2ª tela)**
1. **Home** (`/`): só 2 botões — **Listar projetos** (abre ProjectsModal) e **Validar QRCode** (leitura; permitido sem projeto ativo). Sem projeto: empty state 9f. Com projeto: banner "Projeto ativo" + "Trocar" + "Módulos".
2. Selecionar card no ProjectsModal → fecha e **navega à 2ª tela** (`/modulos`, "Módulos do projeto").
3. **2ª tela:** botão Voltar (`ArrowLeft` "Início") → Home; banner único com "Trocar" (abre o ProjectsModal na própria tela; ao escolher outro, permanece na 2ª tela); 6 cards atuais (ícone, título, descrição): Cadastro, Caldeiraria, Revestimento, Pintura, Transferência, Ir para site Alvenius. Ícones Lucide: `PackagePlus`, `PaintBucket`, `SprayCan`, `PaintRoller`, `Truck`, `Globe`.
4. **Grid:** 360 = 1 col; 768 e 1024 = 2 col (6 cards = 3 linhas, sem órfão; Home: 2 botões em 2 col a partir de 768).
5. **Guard:** sem projeto ativo só a Home (e Validar QRCode). Rotas de módulos/transferência/cadastro (e links do nav) redirecionam à Home, que mostra o empty state; nav desktop sem projeto: só "INÍCIO". "Ir para site Alvenius" é externo, não exige projeto.
6. **Projeto = único lugar:** ProjectBanner no corpo (Home, 2ª tela e módulos). Nunca no header/menu. "Trocar" sempre no banner.

**Header (todas as telas)** — 360/768: logo + hambúrguer; ≥1024: logo, nav (INÍCIO/CADASTRO/CALDEIRARIA/REVESTIMENTO/PINTURA/TRANSFERÊNCIA, item atual sublinhado), usuário e Sair; texto "RASTREIO DE PRODUTOS" só ≥1280 (em 1024 a nav não cabe com ele). Remover "PRJ-… Trocar" (hoje quebra em 3 linhas no 1603).

**Cadastro (existente, ref. 1603px)** — chip da página "Cadastro" ok; remover duplicidade do projeto no header; banner com "Trocar" (em 1 linha ≥768; 3 linhas em 360); bloco SPOOL: alinhar rótulos ("Código :" com espaço antes dos dois pontos; usar grid 2 col, rótulo fixo) e reduzir o vazio de ~150px quando sem dados; tabela Componentes: estado vazio com mensagem + ícone `QrCode` (em vez de área em branco de 270px); barra [Ler QRCode | Limpar | Gravar] `sticky bottom-0` (hoje cortada na dobra) e desabilitados `bg-stone-200 text-stone-500` (hoje quase invisíveis).

**Títulos:** página de Transferência (lista e criação) = chip "Transferência".

**Demais divergências (print Home 7 cards):** o card "Ir para site" centralizado e a grade 2×3 antiga somem; cards com `h-auto` para o texto não vazar; textos/ícones preservados.
(D1–D3 resolvidas pelo usuário; texto antigo removido.)

## (SUBSTITUÍDO pela v6) v4 — Reanálise dos previews
Previews: `index.html` seções 11–14b. Sem cores novas.

**Home (12)** — Só 2 botões (1 col em 360/768; 2 col em lg, `max-w-xl` centrado); `h-auto min-h-24`, texto nunca vaza (preview 1024 vazava). Botão 1 = **Listar projetos** (ícone `List`, abre ProjectsModal). Botão 2 = D1. Banner "Projeto ativo" + "Trocar" acima dos botões (único local do projeto).

**Header (11/11b)** — Remover projeto + "Trocar" do header e do menu. Header 360/768: logo (sem texto "RASTREIO DE PRODUTOS" em 360, evita quebra) + hambúrguer 44px; 768: texto do logo visível; lg: logo + "Bem vindo, operador" + Sair inline (sem hambúrguer). Corrigir ID quebrando em 3 linhas no 1024 (some com a remoção). Menu aberto: painel `bg-white` opaco + backdrop `fixed inset-0 z-40 bg-stone-900/60` (nos previews o overlay era absoluto, cobria só parte da tela e deixava o conteúdo visível); X `text-stone-500` (não vermelho); Sair `text-red-700` com borda stone-300 (não retângulo azul-escuro grosso). Também o backdrop do ProjectsModal em 360 deve ser `fixed inset-0` (cobria só do meio da tela).

**Modal QR (13)** — Abaixo do título: bloco "Projeto ativo" (`FolderKanban`, rótulo 11px, ID `font-bold nowrap`, nome truncado + `title`; `bg-blue-50 border border-blue-200 border-l-4 border-l-blue-600 rounded-md`, `role=status`). Mesmo bloco em todo modal de leitura de QR (transferência, etapas). Botão Fechar = secundário outline (não vermelho).

**Cards de transferência (14/14b)** — Status: texto escuro sobre o fundo do `styleColorStatus` (ex.: Em Trânsito `#fbbf24` + `#451a03`; todos ≥4,5:1; tabela em `styles.css` `.st-*`). Stepper: `px-2` dentro do card, `overflow-x-auto`, itens `min-w-[76px]`, etapa atual com anel e `scrollIntoView` (360); md+: `flex-1` sem rolagem. Contadores 360: 3 colunas, rótulo `whitespace-nowrap text-[11px]` (preview quebrava "Em Trânsito").

**Divergências por tela (previews × layout)**
- ProjectsModal: botão Fechar vermelho → azul `bg-blue-600` (v2: vermelho só p/ erro). Card mostra índice/cliente/datas/descrição: aceito (ProjectCard).
- Transferência lista: tag exibe ID + nome truncado (ok); botão "Criar Nova Transferência" com texto 10px apertado → `text-sm`, 1 linha ou ícone+“Nova”; busca placeholder cortado ("Buscar por código, s…") → placeholder curto "Buscar"; ícone chevron "Componentes" sobreposto ao rótulo → alinhar com `gap-2`; datas "Finalizado" desalinhadas ao divisor (usar grid 2 col).
- Transferência criação: título chip ≠ lista (D2); barra de ações com Limpar/Gravar desabilitados quase invisíveis → `disabled:bg-stone-200 disabled:text-stone-500` (v2); grande vazio entre tabela e barra: barra `sticky bottom-0`; cabeçalho da tabela "ITENS/CÓDIGOS/QTD." desalinhado das colunas.
- Cadastro: sem print (D3).
