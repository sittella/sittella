fn main() {
    sittella_lsp::self_exec::run_if_requested();
    sittella_app::desktop_worker::run_if_requested();
    #[cfg(all(feature = "desktop-spike", target_os = "linux", target_env = "gnu"))]
    sittella_app::desktop_spike::dispatch();
    sittella_app::install_runtimes();
    let command = sittella_app::cli_dispatch::parse_from_env().unwrap_or_else(|error| error.exit());
    match sittella_app::cli_dispatch::dispatch(command) {
        sittella_app::cli_dispatch::DispatchResult::Foreground => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            if let Err(error) = runtime.block_on(sittella_server::run_foreground_workspace()) {
                eprintln!("{error}");
                std::process::exit(1);
            }
        }
        sittella_app::cli_dispatch::DispatchResult::Worker(cmdline) => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            runtime.block_on(sittella_server::run_with_cmdline(cmdline));
            log_after_engine("worker: run_with_cmdline returned; dropping the tokio runtime, which waits for its blocking tasks");
            drop(runtime);
            log_after_engine("worker: tokio runtime dropped; exiting");
        }
        sittella_app::cli_dispatch::DispatchResult::Daemon {
            foreground,
            port,
        } => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            runtime.block_on(sittella_app::daemon::run_daemon(foreground, port));
        }
        sittella_app::cli_dispatch::DispatchResult::Run(options) => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            let mut io = sittella_app::daemon::run_cmd::StdRunIo;
            let code = runtime.block_on(sittella_app::daemon::run_cmd::run(options, &mut io));
            std::process::exit(code);
        }
        sittella_app::cli_dispatch::DispatchResult::Control(options) => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            let code = runtime.block_on(sittella_app::daemon::cli::run(options));
            std::process::exit(code);
        }
        sittella_app::cli_dispatch::DispatchResult::SelfUpdate(options) => {
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            let code = runtime.block_on(sittella_lsp::self_update::run(options));
            std::process::exit(code);
        }
        sittella_app::cli_dispatch::DispatchResult::Acp(sittella_app::acp::AcpCommand::Serve(
            options,
        )) => {
            let stdout = sittella_app::acp::take_stdout().unwrap_or_else(|error| {
                eprintln!("sittella acp: cannot use stdout: {error}");
                std::process::exit(1);
            });
            let runtime = sittella_lsp::runtime_config::build_tokio_runtime();
            let code = runtime.block_on(sittella_app::acp::serve(options, stdout));
            std::process::exit(code);
        }
        sittella_app::cli_dispatch::DispatchResult::Acp(sittella_app::acp::AcpCommand::Setup(
            options,
        )) => std::process::exit(sittella_app::acp::run_setup(options)),
        sittella_app::cli_dispatch::DispatchResult::Exit(code) => std::process::exit(code),
    }
}

/// The engine's log writer is gone once `run_with_cmdline` returns, so these lines go to stderr,
/// which the daemon appends to the worker's log, in the engine's log line format.
fn log_after_engine(message: &str) {
    eprintln!(
        "{} INFO {message}",
        chrono::Local::now().format("%H%M%S%.3f")
    );
}
