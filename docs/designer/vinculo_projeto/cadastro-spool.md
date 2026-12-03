# SPEC — Cadastro · campos SPOOL (Código/Descrição)

Preview: `cadastro-spool.html` (+ `cadastro-spool.css`). Tokens: `tokens.json` (stone/blue/emerald/red, sem cor nova). Alvo: `components/ui/text-spool` (hoje `<dl>` com "Código :" / "Descrição :").

## Problemas atuais
Rótulos com ":" e valor com mesmo peso; sem estado vazio/erro/loading; sem hierarquia; altura variável.

## Padrão comum (A e B)
- Rótulo pequeno **acima** do valor: `text-xs uppercase tracking-wide font-semibold text-stone-500` + ícone 16px (`size-4`: hash / text). Sem ":".
- Código: `text-lg md:text-2xl font-bold tabular-nums truncate` (title com valor completo).
- Descrição: `text-sm md:text-[15px] text-stone-600 line-clamp-2`, `tabindex=0`, `title` + tooltip custom (`data-full`) em hover/focus.
- Placeholder: `—` em `text-stone-500` (4,8:1).
- Cabeçalho: título "SPOOL" `text-xs font-bold uppercase tracking-wider text-stone-600` + chip de estado à direita (mesmo padrão do Badge/projectTag: `rounded-full border px-2 text-xs font-semibold leading-5`).
- Container: `h-28 md:h-[120px] flex items-center gap-3 p-3 md:p-4 rounded-lg border border-stone-200 border-l-4 bg-white shadow-sm overflow-hidden` (altura fixa → tabela não desloca).
- Grid de campos: `<dl class="grid grid-cols-[minmax(96px,34%)_1fr] gap-3 md:grid-cols-[minmax(160px,30%)_1fr] md:gap-6">`, cada par em `<div>` (HTML válido).
- 360: 2 colunas mantidas, código 18px; ≥768 código 24px; 1024+ igual 768 (max-w do container).

## Estados
| Estado | Borda esq. / fundo | Chip | Conteúdo | ARIA |
|---|---|---|---|---|
| Vazio | `border-dashed border-l-blue-600` / `bg-stone-200/50` | "Aguardando" tracejado (`none`) | hint "**Leia o QRCode do spool**" (campos ocultos) | `role=status aria-live=polite` |
| Lendo | `border-l-blue-600` / branco | "Lendo…" | skeleton `animate-pulse bg-stone-200 rounded` (24px + 2×14px) | `aria-busy=true` |
| Preenchido | `border-l-blue-600` | "Lido" `bg-blue-100 text-blue-900 border-blue-200` | campos | status |
| Sucesso | `border-l-emerald-600` / `bg-emerald-50` (flash `emerald-200→50`, 2,4s) | "Lido agora" `bg-emerald-50 text-emerald-900 border-emerald-200`, ícone check | campos; após 2,4s → Preenchido | status; anunciar "SPOOL SP-… lido" |
| Erro | `border-l-red-600 bg-red-50 border-red-200` | "Inválido" | msg `text-red-900 font-semibold` + dica "Leia novamente" | `role=alert` |

Motion: `motion-reduce:animate-none motion-reduce:transition-none`. Cor nunca é único sinal (chip + ícone + texto). Foco: `focus-visible:outline-2 outline-blue-600 outline-offset-2`.

## Opção A — Card com faixa lateral
Rótulo acima do valor, ícone de QR no cabeçalho, faixa colorida de 4px indica estado. Visual leve, consistente com ProjectBanner/cards.

## Opção B — Lista de definição com ícone de estado
Círculo 44px à esquerda (qr/check/warn; oculto <480px), colunas separadas por divisória `border-l border-stone-200`, borda 1px (sem faixa). Mais "painel de instrumento", maior destaque de estado; ocupa mais largura.

## Recomendação: **A**
Menos largura (360px), faixa + chip já cobrem estado, menor mudança no `TextSpool` e consistência com ProjectBanner/Badge. Usar B só se o usuário quiser ícone de estado grande no desktop.

## Mapeamento (reuso)
- `TextSpool` → recebe `status: "empty|loading|filled|success|error"`, `spool`, `error`.
- Chip → `Badge`/estilo `projectTag`; texto/valores → `InfoText` (label+value).
- Botão Ler QRCode: inalterado (`buttons.variants.primary`, `min-h-11`); fica fora do bloco.
- Transição sucesso→preenchido: `useEffect` com `setTimeout(2400)`.
