1. Core idea

The LLM never touches the system directly.

It can only:

Request tools

Receive structured results

Explain intent

Everything else is enforced by the host.

2. Tool = pure, typed, auditable function

Each tool is:

Deterministic

Side-effect scoped

Permission-gated

Logged

Think of tools as a secure syscall layer for the LLM.

3. Tool lifecycle (single turn)

LLM emits a ToolRequest

Host:

validates schema

checks permissions

asks human if needed

Tool executes

Host returns ToolResult

LLM continues reasoning

No hidden side effects.

4. Tool categories (v0)

Each category maps to a permission group.

fs.read

fs.write

search.text

git.read

git.write

shell.read

Later we’ll add:

shell.write

shell.destructive

web.read

5. Tool identity (important)

Every tool has:

name (stable, unique)

category (for permissions)

input type

output type

riskLevel (informational, write, destructive)

This lets us:

auto-approve safe tools

batch permissions

persist decisions per project

6. Tool calls are explicit

LLM must say:

“I want to call tool X with arguments Y because Z”

No implicit calls.
No magic.

This is key for trust and debugging.

7. Tool results are compressed

Tools never return raw noise to the model.

Instead:

return structured data

plus an optional short summary

raw output saved only in logs

This is critical for context control.

8. Planning is also a tool

Planning is not special.

Example:

plan.create

plan.update

plan.complete

This keeps planning auditable and replayable


--------------------------

Tool call syntax:

<TOOL_CALLS>
[
  {
    "name": "tool.name",
    "args": { ... }
  }
]
</TOOL_CALLS>

---------------------

Example response from LLM:

I will create a simple Python file.

Plan:
- Create hello.py
- Add print statement

<TOOL_CALLS>
[
  {
    "name": "fs.write",
    "args": {
      "path": "hello.py",
      "content": "print(\"Hello, world!\")\n"
    }
  }
]
</TOOL_CALLS>

