---
name: sittella-workflow-past-work
description: Find and summarize prior conversations, decisions, and saved project knowledge.
user-invocable: false
---

# Past Work workflow

1. Search with several terms using `search_trajectories`; use `get_trajectory_context` to read the relevant slices and nearby decisions. Check `knowledge` for durable insights. Use `ask_questions` for unclear dates, topics or desired scope.
2. When the search spans several topics, delegate only focused read-only history lookups. Check existing agents and explicitly restrict the child's available tools to `search_trajectories`, `get_trajectory_context` and `knowledge` as needed.
3. Summarize by topic: cite past conversations by trajectory ID, describe what was discussed versus implemented, then list relevant saved knowledge and explain how it applies now. Do not turn stale plans into current facts. Say what you could not find rather than inferring a decision from silence.

## Shipped mode instructions

[Mode prompt](references/prompt.md)

## Capability guides

- [sittella-knowledge-history](../../capabilities/sittella-knowledge-history/SKILL.md)
- [sittella-agents](../../capabilities/sittella-agents/SKILL.md)
