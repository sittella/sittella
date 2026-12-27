# First-party capability guide coverage

This is a source audit and maintenance index, not a skill, configuration input,
dynamic tool manifest (SK-3/SK-4), or dispatch allowlist. `SKILL.md` provides
static usage guidance; loading it does not make a tool available or change
approvals. Use effective native descriptions, Python `tools()`/`help()`, and
`help("engine")` for live signatures.

## Audit sources (relative to `sittella-agent/engine`)

- `src/tools/tools_list.rs`: `builtin_system_tools`, `get_builtin_tools`,
  integration/config-subagent groups, gating, `select_and_order_mode_tools`,
  `filter_chat_tools`, lazy MCP, and `project_provider_tools`.
- `src/chat/generation.rs` and `src/chat/prepare.rs`: provider-facing projection
  and provider-native web-search selection. `crates/sittella-providers/src/registry.rs`
  and `src/providers/` resolve the actual provider/model; model support for tools
  and provider access policy are not implied by registration.
- `crates/sittella-python-catalog/src/lib.rs`: `NATIVE_ONLY_TOOLS`, `HELPERS`,
  and binding conditions. `src/python_tool/catalog_binding.rs` builds from the
  authorized catalog; it does not make an unavailable tool callable.
- `crates/sittella-python-kernel/src/facades/*.py` and
  `crates/sittella-python-tool/src/python_tool/automation.rs`: the `desktop`,
  `browser` and `feeds` Python namespaces and the per-operation records
  (`desktop_<op>`, `feeds_<op>`) they produce; `browser` lowers to `chrome`.
- `src/python_tool/engine_fns/mod.rs`: shipping areas and class metadata. Consult
  `help("engine.<area>")` for function names and `help("engine.<area>.<function>")`
  for the current class, including `automatic_change` in chat/agent areas.
- `src/yaml_configs/customization_registry.rs` and
  `crates/sittella-yaml-configs/src/defaults/subagents/`: configured tools are
  exposed only for eligible entries, separate from Rust builtin constructors.

## Builtin tool names

Names use canonical registry spelling. Registration is not default exposure:
mode, role, tool allowlists, features, model capabilities, provider MCP policy,
workspace, and dependencies (for example CodeGraph readiness or availability)
can limit what a chat sees or can execute. Ordinary bindings are usually hidden
from the provider when Code Mode is active, but callable in Python if authorized.

| Guide | Rust builtin tool names |
|---|---|
| [sittella-browser-visual-qa](sittella-browser-visual-qa/SKILL.md) | `chrome`, `ui_probe`, `mark_elements`, `contrast_audit`, `image_region`, `visual_diff`, `design_system` |
| [sittella-task-board](sittella-task-board/SKILL.md) | `task_start`, `board_get`, `board_create`, `board_update`, `board_move`, `board_delete`, `ready_cards`, `board_claim`, `board_discover`, `task_board_authority`, `board_create_batch`, `agent_update`, `agent_complete`, `agent_fail`, `assign_agent`, `spawn_agent`, `spawn_ab`, `pick_ab_winner`, `spawn_agents_batch`, `check_agents`, `task_overview`, `agent_diff`, `agent_pulse`, `agent_chat_summary`, `agent_steer`, `agent_ask_planner`, `planner_reply`, `task_questions_list`, `card_comment_add`, `card_comment_list`, `task_broadcast`, `cancel_agent`, `agent_finish`, `mark_done`, `mark_failed`, `finalize_card`, `mark_done_batch`, `mark_failed_batch`, `merge_agent`, `merge_ready_in_order`, `restart_agent`, `task_verify_card` |
| [sittella-code-navigation](sittella-code-navigation/SKILL.md) | `tree`, `glob`, `search_pattern`, `search_symbol_definition` |
| [sittella-codegraph-review](sittella-codegraph-review/SKILL.md) | `codegraph_overview`, `code_health`, `code_duplication`, `dead_code`, `security_scan`, `pr_blast`, `code_map`, `git_risk`, `code_why` |
| [sittella-computer-use](sittella-computer-use/SKILL.md) | — |
| [sittella-review](sittella-review/SKILL.md) | `review_open`, `review_read`, `review_tour`, `review_finding`, `review_source`, `review_reply`, `review_import_comments`, `review_outbox`, `review_prepare_execution`, `review_record_evidence` |
| [sittella-python-code-mode](sittella-python-code-mode/SKILL.md) | `python` |
| [sittella-web-search](sittella-web-search/SKILL.md) | `web`, `web_search` |
| [sittella-apps](sittella-apps/SKILL.md) | `app`, `app_build`, `app_state`, `app_binding`, `app_layout`, `app_view`, `app_source`, `app_event`, `app_inspect`, `app_screenshot` |
| [sittella-artifacts](sittella-artifacts/SKILL.md) | Chat artifact links, Python `ARTIFACTS_DIR`, scoped chat artifact operations |
| [sittella-worktrees](sittella-worktrees/SKILL.md) | `worktree_create`, `worktree_merge`, `work_inspect` |
| [sittella-engine-operations](sittella-engine-operations/SKILL.md) | — |
| [sittella-workspace-files](sittella-workspace-files/SKILL.md) | `cat`, `create_textdoc`, `update_textdoc`, `update_textdoc_by_lines`, `update_textdoc_regex`, `update_textdoc_anchored`, `apply_patch`, `undo_textdoc`, `rm`, `mv`, `add_workspace_folder` |
| [sittella-shell-processes](sittella-shell-processes/SKILL.md) | `shell`, `process_start`, `process_list`, `process_read`, `process_kill`, `process_write_stdin`, `process_subscribe`, `clean_background_processes`, `shell_service`, `tool_job`, `wait`, `schedule`, `pause`, `resume` |
| [sittella-git](sittella-git/SKILL.md) | — |
| [sittella-agents](sittella-agents/SKILL.md) | `subagent`, `agents_overview`, `agent_list`, `agent_status`, `agent_result`, `agent_cancel`, `agent_lifecycle`, `agent_message`, `agent_peer_grant`, `agent_mailbox`, `agent_approval`, `progress_report`, `work_overview`, `work_inspect`, `metrics`, `causal_trace`, `disagreement_file`, `disagreement_list`, `disagreement_adjudicate`, `claim_record`, `claim_list`, `team_seat`, `team_role_grant` |
| [sittella-knowledge-history](sittella-knowledge-history/SKILL.md) | `knowledge`, `create_knowledge`, `get_trajectory_context`, `search_trajectories`, `set_trajectory_label`, `doc_list`, `doc_get`, `doc_create`, `doc_update`, `doc_append`, `doc_delete`, `doc_pin`, `doc_history`, `task_mem_save`, `task_mem_get`, `task_mem_search`, `task_mem_pin`, `task_mem_archive`, `task_mem_unarchive`, `task_mem_inbox`, `task_mem_triage_done`, `organization_list`, `organization_candidates`, `organization_apply`, `organization_status` |
| [sittella-integrations-models](sittella-integrations-models/SKILL.md) | Configured integrations and model slots |
| [sittella-mcp](sittella-mcp/SKILL.md) | `manage_mcp`, `mcp_tool_search`, `mcp_call`, direct MCP integrations |
| [sittella-context-recovery](sittella-context-recovery/SKILL.md) | Active context, history, recovery and reconciliation |
| [sittella-presentation](sittella-presentation/SKILL.md) | Chat preview fences, Python displays, `ask_questions` |
| [sittella-scheduling](sittella-scheduling/SKILL.md) | `schedule`, timing, delivery, automation approvals |
| [sittella-goals](sittella-goals/SKILL.md) | `set_goal`, `update_goal`, `get_goal`, `validate_goal` |
| [sittella-skill-authoring](sittella-skill-authoring/SKILL.md) | `activate_skill` |
| [sittella-buddy](sittella-buddy/SKILL.md) | `ask_questions`, `buddy_say`, `buddy_render_controls`, `buddy_get_logs`, `buddy_get_internal_context`, `buddy_create_issue`, `buddy_open_view`, `buddy_open_setup_flow`, `buddy_create_draft`, `buddy_launch_investigation`, `buddy_log_activity`, `buddy_speak`, `buddy_runtime_event`, `buddy_memory_search`, `buddy_memory_create`, `buddy_memory_archive`, `buddy_memory_retag`, `buddy_memory_merge`, `buddy_user_pref_list`, `buddy_user_pref_upsert`, `buddy_user_pref_remove`, `sittella_engine_clone`, `sittella_engine_search`, `sittella_engine_cat`, `buddy_open_issue` |

## Native-only, helpers, and engine areas

When Code Mode is active, the provider keeps the authorized native-only tools
**except** the two direct MCP proxies, which are represented through lazy
Python helpers only when available. Native-only here means excluded from
ordinary Python binding generation, not guaranteed to be shown in every chat.

| Guide | Native-only exclusions from the Python catalog |
|---|---|
| [sittella-python-code-mode](sittella-python-code-mode/SKILL.md) | `python` |
| [sittella-buddy](sittella-buddy/SKILL.md) | `ask_questions` |
| [sittella-goals](sittella-goals/SKILL.md) | `set_goal`, `update_goal`, `get_goal`, `validate_goal` |
| [sittella-shell-processes](sittella-shell-processes/SKILL.md) | `tool_job`, `wait` |
| [sittella-task-board](sittella-task-board/SKILL.md) | `worktree_create`, `worktree_merge`, `agent_finish` |
| [sittella-codegraph-review](sittella-codegraph-review/SKILL.md) | `review_open` |
| [sittella-integrations-models](sittella-integrations-models/SKILL.md) | `mcp_tool_search`, `mcp_call` |

| Guide | Python-only helper names |
|---|---|
| [sittella-python-code-mode](sittella-python-code-mode/SKILL.md) | `help`, `tools`, `host_path`, `virtual_path`, `show`, `llm` |
| [sittella-workspace-files](sittella-workspace-files/SKILL.md) | `read`, `replace` |
| [sittella-code-navigation](sittella-code-navigation/SKILL.md) | `grep` |
| [sittella-git](sittella-git/SKILL.md) | `git` |
| [sittella-shell-processes](sittella-shell-processes/SKILL.md) | `run` |
| [sittella-engine-operations](sittella-engine-operations/SKILL.md) | `engine` |
| [sittella-integrations-models](sittella-integrations-models/SKILL.md) | `mcp_search`, `mcp_call` |
| [sittella-skill-authoring](sittella-skill-authoring/SKILL.md) | `skill_search`, `skill_inspect`, `skill_diagnose`, `skill_enable`, `skill_install`, `skill_update`, `skill_tool_search`, `skill_tool_call` |
| [sittella-browser-visual-qa](sittella-browser-visual-qa/SKILL.md) | `browser`, `feeds` |
| [sittella-computer-use](sittella-computer-use/SKILL.md) | `desktop` |

`run` needs `shell`; `llm` depends on settings and budget; `engine` depends on
settings and authority; the MCP helpers need lazy MCP and its proxy authority.
The Python `mcp_call` helper and native `mcp_call` have different dispatch surfaces.
Skill discovery and management need eligible Code Mode. `skill_enable`, `skill_install`
and `skill_update` act without a built-in prompt; remote inspection and explicit
network search still ask. Manifest tools require a separate grant and one approval per call.
`browser`, `desktop` and `feeds` are namespace objects, not functions: `browser` is offered
exactly when the `chrome` binding is; `desktop` and `feeds` only in ordinary chats with
unrestricted tools (as for `engine`). Desktop operations raise `PermissionError` until the
user starts Computer Use for the chat. Feed sources keep their own requirement: `chrome` for
pages, `process_subscribe` for process output. Their private `_sittella_*` host calls are
never listed. Nested records name each operation (`desktop_<op>`, `feeds_<op>`; `browser`
lowers to `chrome`), which tool guides map back to the namespace.

| Guide | Production engine registry areas |
|---|---|
| [sittella-codegraph-review](sittella-codegraph-review/SKILL.md) | `index` |
| [sittella-python-code-mode](sittella-python-code-mode/SKILL.md) | `session` |
| [sittella-apps](sittella-apps/SKILL.md) | `apps` |
| [sittella-engine-operations](sittella-engine-operations/SKILL.md) | `gui`, `hooks`, `stats`, `system`, `tools` |
| [sittella-shell-processes](sittella-shell-processes/SKILL.md) | `processes`, `scheduler` |
| [sittella-agents](sittella-agents/SKILL.md) | `agents` |
| [sittella-knowledge-history](sittella-knowledge-history/SKILL.md) | `chat`, `chats`, `knowledge` |
| [sittella-integrations-models](sittella-integrations-models/SKILL.md) | `integrations`, `models`, `privacy`, `providers`, `settings` |
| [sittella-skill-authoring](sittella-skill-authoring/SKILL.md) | `modes` |

## Conditional surfaces and exceptions

| Surface | Coverage or reason not callable |
|---|---|
| Configured `design_review`, `visual_qa` | [Browser/visual QA](sittella-browser-visual-qa/SKILL.md); the shipped exposable subagent configs. Caller-defined and other eligible subagent configs are covered by [Agents](sittella-agents/SKILL.md). `has_code` or `expose_as_tool: false` templates and `.yaml.example` entries are not independent callable tools. |
| Dynamic `cmdline_*`, `service_*`, `mcp_<server>_<tool>` | [Integrations](sittella-integrations-models/SKILL.md); names and arguments are resolved from the actual configuration, not promised by this inventory. Notifier integrations are covered by the [Scheduler workflow](sittella-shell-processes/SKILL.md) as delivery backends, not generic chat tools. |
| Provider-hosted native web search | [Web/search](sittella-web-search/SKILL.md); provider capability, not a local callable or Python binding. Use the current model/request configuration. |
| Mode-/role-gated examples | [Task board](sittella-task-board/SKILL.md) for planner/card/worktree controls; [Agents](sittella-agents/SKILL.md) for child-only `progress_report`; [Buddy](sittella-buddy/SKILL.md) for Buddy tools. Mode and role rules still apply if the tool is registered but not present in this chat. |
| `shell_service` | Still registered as a compatibility alias. Prefer managed `process_start` services and lifecycle in [Shell/processes](sittella-shell-processes/SKILL.md). |
| `code_mode`, `delegate`, `set_plan`, `update_plan`, `get_plan`, `tasks_set`, `task_done` | Removed/legacy; no alias in the callable catalog. Use [Python Code Mode](sittella-python-code-mode/SKILL.md), [Agents](sittella-agents/SKILL.md), [Goals](sittella-goals/SKILL.md) or [Task board](sittella-task-board/SKILL.md). Old cards and plan data may still be readable. |
| `compress_chat_probe`, `compress_chat_apply`, `ctx_probe`, `ctx_apply`, `handoff_to_mode` | Removed from the builtin registry. [Knowledge/history](sittella-knowledge-history/SKILL.md) covers inspection; use the available chat UI or documented engine operations for authorized chat management. |
| Old named cron and sleep/resume tools; scheduler `on_process_exit` trigger | Use [Shell/processes](sittella-shell-processes/SKILL.md) for `wait`, `schedule` and `pause`/`resume`. `on_process_exit` is reserved storage, not a public creation option. |
| Engine `testing` area; IDE/browser UI actions or HTTP routes without a ToolDesc | Not production chat tools. Do not manufacture native calls or use endpoints as fallbacks for permission refusals. |

## Verification boundary

The asset-only check validates file names/frontmatter, family links, inventories
against the provider/engine registries and Python catalog, and read-only example
routing. Examples that need an external browser, web service, model, or a state
change use signature discovery rather than doing the action. Embedding,
selection, provider request schema conformance, and cross-mode runtime fixtures
for the complete asset tree belong to SK-12; this tree does not register tools,
change defaults, or alter dispatch. `tests/builtin_inventory.rs` also checks that the
Computer Use and browser guides call only methods and `help()` entries that the
namespace files in `crates/sittella-python-kernel/src/facades/` define, and that every
capability example avoids Python the Monty runtime rejects.
