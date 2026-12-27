fn main() {
    sittella_lsp::self_exec::run_if_requested();
    sittella_app::desktop_worker::run_if_requested();
    #[cfg(all(feature = "desktop-spike", target_os = "linux", target_env = "gnu"))]
    sittella_app::desktop_spike::dispatch();
    sittella_app::install_runtimes();
    let cmdline = sittella_lsp::global_context::CommandLine::from_args();
    let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
    runtime.block_on(sittella_server::run_with_cmdline(cmdline));
}
