# Locked Assumptions

## LLM

* llama.cpp HTTP server (`llama-server` compatible)
* Single model per session
* Default target model: `qwen3-30b`
* LLM endpoint configurable via `.env`
* No streaming in v0 (explicit TODO)

## Autonomy & Safety

* Human confirmation required at explicit checkpoints
* Tool execution gated by permission system
* Permissions are:

  * Per command *type* (not per command)
  * Can be approved once or marked as "always allow" per project
  * Persisted locally per project

## Shell Commands

* Explicit approval required
* Approval categories (initial):

  * read-only
  * write
  * destructive

## Git

* Support both:

  * Local git operations
  * Remote (GitHub/GitLab) via API (later stage)
* Inline PR review comments

## Distribution

* Open source
* Windows first (native, no WSL)
* Linux second
* macOS last

## UX

* TUI with:

  * Top: scrollable history
  * Bottom: input area
* Vim-style keybindings
* Readline-style input history (persisted)
* Mouse support deferred (TODO)
* Single session only (no workspace switching)

---

# v0 Scope Definition

## Explicit Goals

v0 should be usable for real coding work, but intentionally limited.

### Included in v0

#### Core

* TUI shell
* LLM request/response loop (non-streaming)
* Prompt + context builder
* Session logging

#### Tools

* File read
* File write (whole-file only)
* File search (ripgrep)
* Git:

  * status
  * diff
  * commit
* Shell:

  * read-only commands only

#### Planning

* Simple TODO list
* Manual task confirmation

#### Context Management

* Sliding window
* Hard token cap
* Simple summarization after N turns

---

### Explicitly Out of Scope for v0

* Streaming tokens
* Diff-based patching
* AST-aware refactors
* Autonomous loops
* Remote PR creation
* Mouse input
* Multi-model routing
* Advanced static analysis

---

## v0 Success Criteria

* Can open a repo
* Ask the agent to inspect code
* Modify a file with approval
* Commit changes
* Explain what it did
