//! A binary that wires every runtime but the HTTP server must not start: the startup check names
//! only the missing `sittella_server::install()`. The runtimes live in process-wide `OnceLock`s, so
//! this check has a process of its own, in which nothing installs the server until the end.

#[path = "support/engine_entry.rs"]
mod engine_entry;

#[tokio::test]
async fn an_otherwise_wired_engine_refuses_to_start_without_the_server() {
    sittella_python_tool::install();
    sittella_tools::install();
    sittella_integrations_rt::install();
    sittella_agents_rt::install();
    sittella_features::install();
    sittella_buddy::install();

    let missing = sittella_lsp::wiring::server::require_installed().unwrap_err();
    assert!(missing.contains("sittella_server::install()"), "{missing}");
    // Every other subsystem is installed, so the server is the whole diagnostic.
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

    sittella_server::install();
    assert_eq!(sittella_lsp::wiring::require_installed(), Ok(()));
    #[cfg(unix)]
    engine_entry::assert_foreground_passes_the_install_check().await;
}
