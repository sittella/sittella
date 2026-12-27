//! An engine whose binary never called `sittella_integrations_rt::install()` must refuse to start,
//! naming the missing install (the engine entry points live in sittella-server, whose
//! `tests/install.rs` checks that `run_foreground_workspace` refuses with this diagnostic). The
//! runtime lives in a process-wide `OnceLock`, so this check has a process of its own, in which
//! nothing installs it.

#[test]
fn the_startup_check_names_the_missing_integrations_runtime() {
    let error = sittella_lsp::wiring::integrations::require_installed().unwrap_err();
    assert!(
        error.contains("sittella_integrations_rt::install()"),
        "{error}"
    );
    let error = sittella_lsp::wiring::require_installed().unwrap_err();
    assert!(
        error.contains("sittella_integrations_rt::install()"),
        "{error}"
    );
}

#[tokio::test]
async fn without_the_runtime_an_engine_sees_no_integration() {
    assert!(sittella_lsp::wiring::integrations::runtime().is_none());
    let gcx = sittella_lsp::global_context::tests::make_test_gcx().await;
    let (loaded, errors) =
        sittella_lsp::wiring::integrations::load_integrations(gcx.clone(), &["**/*".to_string()])
            .await;
    assert!(loaded.is_empty() && errors.is_empty());
    assert_eq!(
        sittella_lsp::wiring::integrations::send_notification(gcx, "notifier_telegram", None, "hi")
            .await,
        Err(sittella_lsp::wiring::integrations::INTEGRATIONS_NOT_INSTALLED.to_string())
    );
}
