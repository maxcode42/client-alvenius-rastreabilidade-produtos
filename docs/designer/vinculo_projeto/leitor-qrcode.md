# SPEC — Leitor de QRCode (modal)

Preview: `leitor-qrcode.html` + `leitor-qrcode.css`. Tokens de `tokens.json`; modal escura `#333` mantida.

## Problemas
Dois cards brancos competem com a câmera; pesos/tamanhos iguais; `*` vermelho sem sentido; "Aguardando leitura..." pequeno e sem ícone; passos sem estado; separador degradê só decorativo.

## Mudanças comuns
- **Câmera `flex-1 min-h-[200px]`**: recebe todo o espaço sobrando; textos de apoio ≤ 2 linhas. Painel inferior sai de `bg-white` para `bg-stone-700 text-stone-50` (contraste 12:1; secundário `text-stone-300` 8:1).
- Hierarquia: título `text-base font-semibold`; rótulo `text-xs uppercase tracking-wide font-semibold text-stone-300`; valor `text-lg font-bold tabular-nums`; apoio `text-sm`.
- Remover `*` vermelho: aviso "Verificar dados e validar" vira `cam-hint` (`absolute bottom-2 inset-x-2 rounded-md bg-black/55 text-xs text-white text-center px-2 py-1`).
- Separador degradê → removido; progresso = trilho do stepper (`h-0.5 bg-stone-600`, concluído `bg-emerald-400`).
- Ferramentas na câmera: lanterna (`aria-pressed`) e trocar câmera, `size-11 rounded-full bg-black/55 text-white`, canto sup. direito; ocultar se `track.getCapabilities().torch` ausente / só 1 câmera.
- Foco: `focus-visible:outline-2 outline-blue-300 outline-offset-2`.

## Feedback de leitura
- Sucesso: cantos e linha `emerald-400` (linha parada no centro), flash `bg-emerald-400/35` 500ms, `navigator.vibrate?.(60)`.
- Erro: cantos `red-400`, sem linha; `vibrate([80,40,80])`.
- `motion-reduce:animate-none` (scan, flash, spinner).

## Último QRCode lido (`InfoText` + `Badge`)
Linha `min-h-11 flex items-center gap-2`, `role="status" aria-live="polite"` (erro: `role="alert"`).
| Estado | Estilo | Conteúdo |
|---|---|---|
| Vazio | sem fundo, ícone qr `text-stone-300` | "Aguardando leitura…" `text-sm text-stone-300` |
| Sucesso | `bg-emerald-900 text-emerald-100 rounded-md p-2`, ícone check `text-emerald-400` | código `text-lg font-bold`, Badge **Spool** (`bg-blue-100 text-blue-900 border-blue-200`) ou **Componente** (`bg-amber-100 text-amber-900 border-amber-300`), hora `text-xs` |
| Erro | `bg-red-900 text-red-100`, ícone warn `text-red-400` | mensagem `font-semibold`, hora |

## Permissão
- Solicitando: spinner 28px (`border-t-blue-400 animate-spin`) + "Solicitando acesso à câmera…" (`role=status`).
- Negada: ícone cam-off `text-red-400`, título, 1 linha de ajuda, botão primário "Tentar novamente" (`min-h-11 bg-blue-700`), `role=alert`.

## Variantes por modal
- **Cadastro/Transferência/Fluxo**: stepper 2 passos (Spool → Componentes). Atual: círculo `bg-blue-600 text-white` + `aria-current="step"`; concluído: `border-emerald-400 text-emerald-400` com check; pendente: `border-stone-600 text-stone-300`. Passo avança ao ler Spool com sucesso.
- **Validar QRCode**: sem stepper; botão "Ler QRCode" `w-full min-h-11` (primário).

## Opção A — Barra única compacta
Um painel `bg-stone-700 rounded-lg p-2 gap-2` com stepper inline (≈ 28px) + linha "Último lido" (44px). Altura total ≈ 110px (antes ≈ 220px) → câmera ≈ +110px em 360×800. Informação sempre visível.

## Opção B — Instruções colapsáveis
Botão "Como ler" (`min-h-11`, `aria-expanded`) com resumo "Passo 1 de 2 · Spool" à direita; expande a lista numerada. Recolhido por padrão após a 1ª abertura (persistir em `sessionStorage`). Último lido em linha abaixo. Câmera um pouco maior, mas passos ficam escondidos e há um toque a mais.

## Recomendação: **A**
Passo e último lido sempre visíveis sem interação, ganho de altura equivalente; B só se os textos de instrução precisarem crescer.

## Mapeamento
- `qr-code-body` (hoje `bg-white p-4 rounded-md`) → painel `bg-stone-700 text-stone-50 p-2 rounded-lg`, composto por `QrSteps` (novo, sobre `InfoText`) + `QrLastRead` (`InfoText` + `Badge`).
- `qr-code-camera` → recebe `flex-1`, estado visual (`idle|ok|error`), `cam-tools`, `cam-hint`.
- `qr-code-footer` → só "Fechar" (`btn secondary` invertido: `border-stone-300 text-stone-50`); botão "Ler QRCode" da Validar vai para o painel.
- `qr-code-header` → título + banner do projeto em 1 linha `text-xs`.
- Casca → `ModalShell` (altura `max-h-[calc(100dvh-1.5rem)]`, `flex-col`).
