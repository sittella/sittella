//! Runs in its own process, because the HTTP server install is process-wide. The event bus starts
//! only through core's guarded `sittella_lsp::event_bus::start`, which claims each context once: a
//! production context refuses to start without a server and stays unclaimed, and once a server is
//! installed the start reaches it exactly once per context.

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;

use futures::FutureExt;
use sittella_lsp::global_context::GlobalContext;
use sittella_lsp::wiring::server::ServerHooks;
use sittella_runtime_api::event_bus::{ErrorCode, TopicKey};

/// A server that only counts how often core hands it the bus start.
struct CountingServer(AtomicUsize);

#[async_trait::async_trait]
impl ServerHooks for CountingServer {
    async fn start_event_bus(&self, _gcx: &Arc<GlobalContext>) {
        self.0.fetch_add(1, Ordering::SeqCst);
    }

    fn validate_topic(&self, _key: &TopicKey) -> Result<(), ErrorCode> {
        Err(ErrorCode::UnsupportedTopic)
    }
}

static SERVER: CountingServer = CountingServer(AtomicUsize::new(0));

#[tokio::test(flavor = "multi_thread")]
async fn the_guarded_start_refuses_without_a_server_and_then_starts_the_server_once() {
    let home = tempfile::tempdir().unwrap();
    std::env::set_var("HOME", home.path());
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

    // No server: the guarded start refuses before it claims the context.
    let refused = std::panic::AssertUnwindSafe(sittella_lsp::event_bus::start(&gcx))
        .catch_unwind()
        .await;
    assert!(refused.is_err());

    // With a server the same context still starts, and only once however often it is asked.
    sittella_lsp::wiring::server::install(&SERVER);
    sittella_lsp::event_bus::start(&gcx).await;
    sittella_lsp::event_bus::start(&gcx).await;
    assert_eq!(SERVER.0.load(Ordering::SeqCst), 1);
}
