FROM debian:bookworm-slim

ARG SITTELLA_VERSION=__SITTELLA_VERSION__
ARG SITTELLA_RELEASE_BASE_URL=https://github.com/sittella/sittella/releases/download
ARG TARGETARCH

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates curl tar \
    && rm -rf /var/lib/apt/lists/* \
    && case "$TARGETARCH" in \
        amd64) target=x86_64-unknown-linux-gnu ;; \
        arm64) target=aarch64-unknown-linux-gnu ;; \
        *) echo "unsupported Docker architecture: $TARGETARCH" >&2; exit 1 ;; \
    esac \
    && archive="sittella-${SITTELLA_VERSION}-${target}.tar.gz" \
    && url="${SITTELLA_RELEASE_BASE_URL%/}/engine/v${SITTELLA_VERSION}/${archive}" \
    && curl --fail --location --retry 3 --proto '=https' --tlsv1.2 --output "/tmp/${archive}" "$url" \
    && curl --fail --location --retry 3 --proto '=https' --tlsv1.2 --output "/tmp/${archive}.sha256" "${url}.sha256" \
    && cd /tmp \
    && sha256sum --check "${archive}.sha256" \
    && tar --extract --gzip --file "$archive" --directory /usr/local/bin sittella \
    && chmod 0755 /usr/local/bin/sittella \
    && rm -f "/tmp/${archive}" "/tmp/${archive}.sha256"

COPY entrypoint.sh /usr/local/bin/sittella-container-entrypoint

RUN chmod 0755 /usr/local/bin/sittella-container-entrypoint \
    && mkdir -p /projects /var/lib/sittella/daemon \
    && useradd --create-home --home-dir /var/lib/sittella --uid 10001 sittella \
    && chown -R sittella:sittella /projects /var/lib/sittella

ENV HOME=/var/lib/sittella
ENV SITTELLA_DAEMON_DIR=/var/lib/sittella/daemon
ENV SITTELLA_DAEMON_BIND=0.0.0.0
ENV SITTELLA_DAEMON_PORT=8488

USER sittella
WORKDIR /projects
VOLUME ["/projects", "/var/lib/sittella"]
EXPOSE 8488

ENTRYPOINT ["sittella-container-entrypoint"]
CMD ["sittella", "daemon", "--foreground"]
