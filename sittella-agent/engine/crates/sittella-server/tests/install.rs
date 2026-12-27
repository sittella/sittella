//! Runs in its own process, so nothing has installed the HTTP server when it starts.

use futures::FutureExt;

fn panic_message(panic: Box<dyn std::any::Any + Send>) -> String {
    panic
        .downcast_ref::<String>()
        .cloned()
        .or_else(|| panic.downcast_ref::<&str>().map(|text| text.to_string()))
        .unwrap_or_default()
}

/// Without `sittella_server::install()` the engine refuses to start before it touches anything, and
/// an embedder that builds core's router or starts its event bus itself fails loudly instead of
/// serving a router without the engine's routes. `install()` fixes both and is idempotent.
#[tokio::test(flavor = "multi_thread")]
async fn the_engine_needs_the_server_installed_and_fails_loudly_without_it() {
    let home = tempfile::tempdir().unwrap();
    std::env::set_var("HOME", home.path());
    let missing = sittella_lsp::wiring::server::require_installed().unwrap_err();
    assert!(missing.contains("sittella_server::install()"), "{missing}");

    // Nothing is installed in this process: the startup check names every missing install, the
    // server last, and both entry points refuse with it before reading the environment.
    let all = sittella_lsp::wiring::require_installed().unwrap_err();
    assert_eq!(all.lines().count(), 7, "{all}");
    assert!(
        all.lines()
            .last()
            .unwrap()
            .contains("sittella_server::install()"),
        "{all}"
    );
    // The entry points moved here from core, so this also covers the startup tests of the Python
    // tool, the builtin tools, the integrations runtime, the background-agent runtime, review/apps/
    // scheduler and Buddy: the check names each of them, the Python tool first.
    assert!(
        all.lines()
            .next()
            .unwrap()
            .contains("sittella_python_tool::install()"),
        "{all}"
    );
    assert!(all.contains("sittella_tools::install()"), "{all}");
    assert!(all.contains("sittella_integrations_rt::install()"), "{all}");
    assert!(all.contains("sittella_agents_rt::install()"), "{all}");
    assert!(all.contains("sittella_features::install()"), "{all}");
    assert!(all.contains("sittella_buddy::install()"), "{all}");
    let cmdline =
        sittella_lsp::global_context::CommandLine::from_iter_safe(["sittella-lsp"]).unwrap();
    assert_eq!(
        sittella_server::run_engine(cmdline, false)
            .await
            .unwrap_err(),
        all
    );
    let foreground = sittella_server::run_foreground_workspace()
        .await
        .unwrap_err();
    assert_eq!(foreground, all);
    assert!(
        foreground.contains("sittella_integrations_rt::install()"),
        "{foreground}"
    );

    // An embedder that skips sittella-server: building the router or starting the bus panics.
    let cmdline =
        sittella_lsp::global_context::CommandLine::from_iter_safe(["sittella-lsp"]).unwrap();
    let (gcx, _shutdown) = sittella_lsp::global_context::create_global_context(
        home.path().join("cache"),
        home.path().join("config"),
        cmdline,
    )
    .await
    .unwrap();
    assert!(!sittella_lsp::test_mode::active());
    let app = sittella_lsp::app_state::AppState::from_gcx(gcx.clone()).await;
    let router = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
        sittella_lsp::http::routers::make_sittella_http_server(app.clone())
    }));
    let message = panic_message(
        router
            .err()
            .expect("a router without the server must not build"),
    );
    assert!(message.contains("sittella_server::install()"), "{message}");
    let bus = std::panic::AssertUnwindSafe(sittella_lsp::event_bus::start(&gcx))
        .catch_unwind()
        .await;
    let message = panic_message(
        bus.err()
            .expect("the bus must not start without the server"),
    );
    assert!(message.contains("sittella_server::install()"), "{message}");

    sittella_server::install();
    sittella_server::install();
    assert_eq!(sittella_lsp::wiring::server::require_installed(), Ok(()));
    let remaining = sittella_lsp::wiring::require_installed().unwrap_err();
    assert_eq!(remaining.lines().count(), 6, "{remaining}");
    assert!(
        !remaining.contains("sittella_server::install()"),
        "{remaining}"
    );
    let _router = sittella_lsp::http::routers::make_sittella_http_server(app);
}
