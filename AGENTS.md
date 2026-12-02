# AGENTS.md（Codex など、Claude Code 以外のエージェント向けの入口）

このリポジトリのルールの本体は [CLAUDE.md](CLAUDE.md) です。Claude 向けに書いてありますが、どのエージェントも同じ内容に従ってください。

- 最初に読むもの：[CLAUDE.md](CLAUDE.md) → [docs/handoff.md](docs/handoff.md)（直近の作り方と制作状況）→ [docs/workflow.md](docs/workflow.md)
- 3D の部品（AIくん、マスコット、オフィス、サイバー空間など）：[templates/parts/README.md](templates/parts/README.md)
- どの回から何を流用するか：[docs/reuse_guide.md](docs/reuse_guide.md)
- 返答は日本語。台本を受け取ったら、場面の一覧と音声を見せて OK をもらってから作る。
- コミットするのは CLAUDE.md・AGENTS.md・docs・templates・tools・`.claude/` だけ。`works/`、素材、音声、動画はコミットしない（公開リポジトリ）。
- `.claude/skills/` の手順（ナレーション、仕上げ）は Claude Code の機能を前提にしている。ほかのエージェントでは、中のスクリプト（`tools/`、`.claude/skills/*/scripts/`）を手で順に実行する。
