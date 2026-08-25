#!/usr/bin/env bash
set -euo pipefail

ISSUE="RTS-67"
EXPECTED_BRANCH="hudsonlimatavares/rts-67-frontend-migrar-area-do-usuario-para-appsweb"
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"

if [[ -z "$ROOT" ]]; then
  echo "Erro: execute este runner dentro do repositório rt-sports-manager." >&2
  exit 1
fi

cd "$ROOT"

if ! command -v codex >/dev/null 2>&1; then
  echo "Erro: Codex CLI não encontrado no PATH." >&2
  exit 1
fi

CURRENT_BRANCH="$(git branch --show-current)"
if [[ "$CURRENT_BRANCH" != "$EXPECTED_BRANCH" ]]; then
  echo "Erro: branch atual é '$CURRENT_BRANCH'." >&2
  echo "Esperada: '$EXPECTED_BRANCH'." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Erro: o worktree precisa estar limpo antes de iniciar o piloto." >&2
  echo "Revise ou salve as alterações atuais e execute novamente." >&2
  exit 1
fi

RUN_DIR="$ROOT/.tmp/agent-runs/$ISSUE/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RUN_DIR"

SCOUT_PROMPT="$RUN_DIR/scout-prompt.md"
IMPLEMENTER_PROMPT="$RUN_DIR/implementer-prompt.md"
SCOUT_LOG="$RUN_DIR/scout.log"
IMPLEMENTER_LOG="$RUN_DIR/implementer.log"
METRICS="$RUN_DIR/metrics.txt"

cat >"$SCOUT_PROMPT" <<'EOF'
Você é o agente Scout da RTS-67 do RT Sports Manager.

Leia e obedeça, nesta ordem:
1. AGENTS.md
2. apps/web/AGENTS.md
3. docs/agents/README.md
4. docs/agents/scout.md
5. docs/agents/issues/RTS-67.md

Sua única alteração permitida nesta etapa é criar ou atualizar:
docs/plans/RTS-67-implementation-map.md

Inspecione profundamente o repositório e a fonte legada disponível, mas não
implemente funcionalidades. Resolva por inspeção tudo que não exigir decisão
humana real. Produza um mapa suficientemente preciso para outro agente executar
a migração sem precisar repetir toda a investigação.

Ao terminar, revise o mapa e encerre a sessão.
EOF

SCOUT_START="$(date +%s)"
echo "[$ISSUE] Iniciando Scout..."
codex exec --sandbox workspace-write "$(cat "$SCOUT_PROMPT")" 2>&1 | tee "$SCOUT_LOG"
SCOUT_END="$(date +%s)"

PLAN="$ROOT/docs/plans/RTS-67-implementation-map.md"
if [[ ! -s "$PLAN" ]]; then
  echo "Erro: Scout terminou sem produzir $PLAN" >&2
  exit 1
fi

cat >"$IMPLEMENTER_PROMPT" <<'EOF'
Você é o agente Implementer da RTS-67 do RT Sports Manager.

Leia e obedeça, nesta ordem:
1. AGENTS.md
2. apps/web/AGENTS.md
3. docs/agents/README.md
4. docs/agents/implementer.md
5. docs/agents/issues/RTS-67.md
6. docs/plans/RTS-67-implementation-map.md

Implemente autonomamente a RTS-67 seguindo o mapa do Scout e trabalhando em
lotes pequenos. Execute as validações reais do projeto e corrija falhas
introduzidas pelo seu trabalho. Não amplie o escopo e não implemente RTS-86,
RTS-80, Go, Python, IA, analytics ou mudanças administrativas.

Não faça push, merge, deploy nem alteração de develop/master. Não abra PR.
Não faça commit: deixe o diff completo no worktree para revisão humana final.

Continue todos os lotes independentes que forem seguros. Pare somente diante de
bloqueio humano real ou quando a implementação e as validações estiverem
concluídas. Ao final, revise git diff e entregue o relatório definido em
docs/agents/implementer.md.
EOF

IMPLEMENTER_START="$(date +%s)"
echo "[$ISSUE] Scout concluído. Iniciando Implementer..."
codex exec --sandbox workspace-write "$(cat "$IMPLEMENTER_PROMPT")" 2>&1 | tee "$IMPLEMENTER_LOG"
IMPLEMENTER_END="$(date +%s)"

{
  echo "issue=$ISSUE"
  echo "branch=$EXPECTED_BRANCH"
  echo "scout_seconds=$((SCOUT_END - SCOUT_START))"
  echo "implementer_seconds=$((IMPLEMENTER_END - IMPLEMENTER_START))"
  echo "total_seconds=$((IMPLEMENTER_END - SCOUT_START))"
  echo "run_dir=$RUN_DIR"
} >"$METRICS"

echo
echo "[$ISSUE] Execução dos dois agentes concluída."
echo "Métricas locais: $METRICS"
echo "Logs: $RUN_DIR"
echo
echo "Estado final do worktree:"
git status --short

echo
echo "Próximo passo humano: revisar o mapa, o diff e os resultados antes do commit/push/PR."
