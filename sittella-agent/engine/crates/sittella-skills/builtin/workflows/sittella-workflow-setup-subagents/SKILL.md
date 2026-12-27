---
name: sittella-workflow-setup-subagents
description: Configure a narrow reusable worker with bounded tools, inputs, and a verifiable output.
user-invocable: false
---

# Setup Subagents workflow

1. Read shipped and project subagents, available tool schemas and recurring work. Use a subagent for independent, parallelizable, context-heavy work with a clear return value. Use a skill or prompt when no distinct worker context is needed.
2. Define a narrow role and input, output evidence, tools and model fit. Separate research workers from editors/verifiers; deny unnecessary shell, writes, broader integrations and subdelegation. A tool filter and existing approval policy matter more than saying “read-only” in the prompt. Use explicit resource and worktree scope where supported.
3. Present candidate IDs, paths, schema, tool budget and test plan. Use `ask_questions` before writing. Follow the current shipped subagent schema in `.sittella/subagents/`, including required fields and an appropriate schema revision; do not invent keys or mix schemas from another product.
4. Reread and validate discovery, effective tools and output with a harmless authorized task, such as reporting two local documentation paths. Check that unavailable tools are not assumed or inherited and that the result fits the intended contract. Report any reload requirements and checks not run.

## Shipped mode instructions

[Mode prompt](references/prompt.md)

## Capability guides

- [sittella-agents](../../capabilities/sittella-agents/SKILL.md)
- [sittella-workspace-files](../../capabilities/sittella-workspace-files/SKILL.md)
- [sittella-integrations-models](../../capabilities/sittella-integrations-models/SKILL.md)
- [sittella-code-navigation](../../capabilities/sittella-code-navigation/SKILL.md)
