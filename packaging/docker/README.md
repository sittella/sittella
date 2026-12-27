# Sittella container

The image downloads and checksum-verifies a pinned Linux engine release at build
time, then runs `sittella daemon --foreground` as an unprivileged user. It supports
Docker `amd64` and `arm64` builds.

From this directory, export `SITTELLA_VERSION` with a published engine release
without the `engine/v` prefix. Build the image with:

```sh
docker build --build-arg SITTELLA_VERSION="${SITTELLA_VERSION:?set a release version}" --tag "sittella:$SITTELLA_VERSION" .
```

To build from a release mirror, also pass
`--build-arg SITTELLA_RELEASE_BASE_URL=https://mirror.example/releases/download`.

The daemon refuses a non-loopback bind unless `SITTELLA_DAEMON_TOKEN` is set. The
entrypoint writes the bind, port, and token to the daemon configuration before
startup. Run the Compose example with a long random token and the host project
directory to mount:

```sh
export SITTELLA_DAEMON_TOKEN="$(openssl rand -hex 32)"
export SITTELLA_PROJECT_PATH="$PWD"
docker compose up --build
```

Open `http://127.0.0.1:8488` and authenticate with the token. The project is
mounted at `/projects/workspace`; daemon state persists in the `sittella-state`
volume. Keep port 8488 behind a firewall or trusted reverse proxy when exposing
it beyond the local machine.

The container cannot be used as an agent in JetBrains Air, Zed or Xcode on the host, because the project has another
path there. Install Sittella on the host for that. See [Sittella in ACP editors](../../docs/acp.md).
