//! The Sittella engine's builtin tool implementations, split out of `sittella-lsp` so they compile in
//! their own rustc session.
//!
//! The tool catalog stays in core (`sittella_lsp::tools::tools_list`): availability, modes, MCP and
//! config-subagent tools, and the builtin tools core owns or names itself. [`install`] registers
//! this crate's builtin tool factory with it through `sittella_lsp::wiring::tools`. Every binary
//! calls [`install`] before starting the engine; `run_engine` refuses to start without it.

#![recursion_limit = "256"]

// The moved code keeps its `crate::...` paths into core through these re-exports.
pub(crate) use sittella_lsp::{
    app_state, at_commands, background_tasks, browser_settings, call_validation, caps, chat,
    codegraph, coordination, exec, file_activity, files_blocklist, files_correction,
    files_in_workspace, knowledge_graph, knowledge_index, llm, memories, postprocessing, privacy,
    runtime_settings, scratchpads, subchat, tasks, web_search_settings, workspace_roots, worktrees,
    yaml_configs,
};
// The integrations themselves.
pub(crate) use sittella_integrations_rt::integrations;
// Review lives in sittella-features, below this crate.
pub(crate) use sittella_features::review;
pub(crate) use sittella_buddy::buddy;
// Core's agent modules with the background-agent runtime.
pub(crate) use sittella_agents_rt::agents;
// Used only by tests.
#[cfg(test)]
pub(crate) use sittella_lsp::{client_state, file_filter, sittella_browser};

#[cfg(not(test))]
pub(crate) use sittella_lsp::global_context;

/// Core's global context. In this crate's tests its gcx fixtures also install the builtin tools,
/// which every catalog lookup in these tests needs and core cannot build without, the
/// integrations runtime, the background-agent runtime and review, apps and the scheduler, which
/// every binary installs with them.
#[cfg(test)]
pub(crate) mod global_context {
    pub(crate) use sittella_lsp::global_context::*;

    pub(crate) mod tests {
        use std::path::PathBuf;
        use std::sync::Arc;

        pub(crate) use sittella_lsp::global_context::tests::*;

        pub(crate) async fn make_test_gcx() -> Arc<super::GlobalContext> {
            crate::install();
            sittella_integrations_rt::install();
            sittella_agents_rt::install();
            sittella_features::install();
            sittella_lsp::global_context::tests::make_test_gcx().await
        }

        pub(crate) async fn make_test_gcx_with_dirs(
            cache_dir: PathBuf,
            config_dir: PathBuf,
        ) -> Arc<super::GlobalContext> {
            crate::install();
            sittella_integrations_rt::install();
            sittella_agents_rt::install();
            sittella_features::install();
            sittella_lsp::global_context::tests::make_test_gcx_with_dirs(cache_dir, config_dir)
                .await
        }
    }
}

pub mod tools;

/// Registers the builtin tools with core's tool catalog. Call it before starting the engine;
/// calling it again does nothing.
pub fn install() {
    sittella_lsp::wiring::tools::install(&tools::builtin_tools::BuiltinTools);
}
