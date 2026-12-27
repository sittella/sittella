//! An engine whose binary never called `sittella_agents_rt::install()` must refuse to start, naming
//! the missing install (the engine entry points live in sittella-server, whose `tests/install.rs`
//! checks that `run_engine` and `run_foreground_workspace` refuse with this diagnostic), and what
//! core hands to the runtime fails visibly. The runtime lives in a process-wide `OnceLock`, so these
//! checks have a process of their own, in which nothing installs it.

use sittella_lsp::wiring::agents::{self, AGENTS_RUNTIME_NOT_INSTALLED};

#[test]
fn the_startup_check_names_the_missing_agents_runtime() {
    let error = agents::require_installed().unwrap_err();
    assert!(error.contains("sittella_agents_rt::install()"), "{error}");
    let error = sittella_lsp::wiring::require_installed().unwrap_err();
    assert!(error.contains("sittella_agents_rt::install()"), "{error}");
}

#[tokio::test]
async fn without_the_runtime_a_launch_fails_with_the_missing_install() {
    assert!(agents::runtime().is_none());
    let gcx = sittella_lsp::global_context::tests::make_test_gcx().await;
    let app = sittella_lsp::app_state::AppState::from_gcx(gcx).await;
    let (_guard, request) = sittella_lsp::supervision::authority::test_fixtures::spawn_fixture();
    let error = agents::spawn_background_agent(app.clone(), request)
        .await
        .err();
    assert_eq!(error.as_deref(), Some(AGENTS_RUNTIME_NOT_INSTALLED));
    assert!(app.agents.list_all().await.is_empty());
}
