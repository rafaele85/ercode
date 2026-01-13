Step 1: Input received

ercode:

Appends raw user message to history

No interpretation yet

Step 2: Side-effect risk classification (VERY shallow)

ercode checks:

Does this possibly require write tools? ? yes

Result:

risk = write_possible

ercode does nothing else here.

Step 3: Permission preflight (no execution)

ercode checks:

Are fs.write permissions approved?

No ? prompt user

UI:

This request may write files.
Allow file writes?
(once / always / deny)

User approves (once or always).

Still no LLM call yet.

Step 4: First LLM call = understanding + planning

Prompt includes:

System rules

Minimal tool list

User message

Explicit instruction:

“If the request is ambiguous, ask a question instead of acting.”

LLM now decides:

Case A: LLM fully understands

It responds with:

A short plan

A proposed tool call

Case B: LLM is unsure (edge case)

Example:

“Do you want a single script or a project structure?”

ercode stops here.
No tools.
No checkpoint.
User answers ? loop restarts from Step 1.

This is critical:
?? Ambiguity is resolved by conversation, not heuristics.

Step 5: Plan received (happy path)

LLM response (conceptual):

Plan:

Create hello.py

Add a print statement

Proposed tool:

fs.write

path: hello.py

content: print("Hello, world!")

ercode validates:

Tool exists

Arguments are valid

Tool is permitted

Step 6: Write checkpoint (always, unless auto-approved)

ercode shows user:

Plan

File path

Diff (new file)

Reason for approval (manual / auto)

Prompt:

Proceed? (yes / no)

If no ? abort safely.
If yes ? continue.

Step 7: Tool execution

ercode:

Executes fs.write

Writes file

Captures result

ToolResult (compressed):

success

“hello.py created”

Raw file content stored in logs only.

Step 8: LLM follow-up

ercode sends ToolResult to LLM and asks:

“Explain what you did.”

LLM replies with:

Human-readable explanation

Optional next step suggestion

No tools allowed in this turn unless user agrees again.

Step 9: Render output

TUI shows:

Explanation

Created file

Prompt ready

Step 10: Session memory (minimal)

ercode stores:

One-line summary:

“Created hello.py with Hello World.”

Nothing else.