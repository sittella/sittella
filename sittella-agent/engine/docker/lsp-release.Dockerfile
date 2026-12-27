# This dockerfile can be used to compile sittella-lsp for development purposes,
# for example, to get sittella-lsp to bind into docker containers to start threads in containers

FROM lukemathwalker/cargo-chef:latest-rust-alpine3.21 AS chef

FROM chef AS planner
WORKDIR /sittella-lsp
COPY . .
RUN cargo chef prepare --recipe-path recipe.json

FROM chef AS builder
WORKDIR /sittella-lsp
COPY --from=planner /sittella-lsp/recipe.json recipe.json

RUN apk add --no-cache \
    build-base \
    openssl-dev \
    openssl-libs-static \
    pkgconfig \
    zlib-static

RUN cargo chef cook --release --recipe-path recipe.json

COPY . .

RUN cargo build --release

RUN mkdir -p /output && mv target/release/sittella-lsp /output/
