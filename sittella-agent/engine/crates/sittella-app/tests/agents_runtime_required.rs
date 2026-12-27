//! A binary that wires every runtime but the background-agent one must not start: the startup
//! check names only the missing `sittella_agents_rt::install()`. The runtimes live in process-wide
//! `OnceLock`s, so this check has a process of its own, in which nothing installs the agents
//! runtime until the end.

#[path = "support/engine_entry.rs"]
mod engine_entry;

#[tokio::test]
async fn an_otherwise_wired_engine_refuses_to_start_without_the_agents_runtime() {
    sittella_python_tool::install();
    sittella_tools::install();
    sittella_integrations_rt::install();
    sittella_features::install();
    sittella_buddy::install();
    sittella_server::install();
    assert!(sittella_lsp::wiring::agents::runtime().is_none());

    let missing = sittella_lsp::wiring::agents::require_installed().unwrap_err();
    assert!(
        missing.contains("sittella_agents_rt::install()"),
        "{missing}"
    );
    // Every other subsystem is installed, so the agents runtime is the whole diagnostic.
    assert_eq!(
        sittella_lsp::wiring::require_installed(),
        Err(missing.clone())
    );
    assert_eq!(
        sittella_server::run_foreground_workspace()
            .await
            .unwrap_err(),
        missing
    );

    sittella_agents_rt::install();
    assert_eq!(sittella_lsp::wiring::require_installed(), Ok(()));
    #[cfg(unix)]
    engine_entry::assert_foreground_passes_the_install_check().await;
}
