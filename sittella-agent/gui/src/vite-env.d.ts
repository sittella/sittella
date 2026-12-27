/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITTELLA_LSP_PORT?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

type VersionInfo = { semver?: string; commit?: string } | undefined;
declare const __SITTELLA_CHAT_VERSION__: VersionInfo;
declare const __SITTELLA_LSP_PORT__: number | undefined;
interface Window {
  __SITTELLA_CHAT_VERSION__: VersionInfo;
  __SITTELLA_LSP_PORT__?: number;
  __SITTELLA_ENGINE_ORIGIN_CANDIDATES__?: string[];
}
