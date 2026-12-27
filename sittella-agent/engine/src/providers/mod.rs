pub mod bedrock_setup;
pub mod http;
pub mod litellm_http;
pub mod litellm_observed;
pub mod native_auth;
pub mod oauth_refresh;
pub mod operator_defaults;
pub mod pricing;
pub mod quota;
pub mod runtime_credential;

pub use sittella_providers::config;
pub use sittella_providers::config_store;
pub use sittella_providers::credential;
pub use sittella_providers::identity;
pub use sittella_providers::instance;
pub use sittella_providers::llm_http_retry;
pub use sittella_providers::models_dev_provider;
pub use sittella_providers::traits;

pub use sittella_providers::anthropic;
pub use sittella_providers::claude_code;
pub use sittella_providers::claude_code_oauth;
pub use sittella_providers::custom;
pub use sittella_providers::deepseek;
pub use sittella_providers::doubao;
pub use sittella_providers::github_copilot;
pub use sittella_providers::github_copilot_oauth;
pub use sittella_providers::google_antigravity;
pub use sittella_providers::google_antigravity_oauth;
pub use sittella_providers::google_gemini;
pub use sittella_providers::groq;
pub use sittella_providers::kimi;
pub use sittella_providers::litellm;
pub use sittella_providers::lmstudio;
pub use sittella_providers::minimax;
pub use sittella_providers::ollama;
pub use sittella_providers::opencode;
pub use sittella_providers::openai;
pub use sittella_providers::openai_codex;
pub use sittella_providers::openai_codex_oauth;
pub use sittella_providers::openai_responses;
pub use sittella_providers::openrouter;
pub use sittella_providers::qwen;
pub use sittella_providers::vllm;
pub use sittella_providers::xai;
pub use sittella_providers::xai_oauth;
pub use sittella_providers::xai_oauth_flow;
pub use sittella_providers::xai_responses;
pub use sittella_providers::zhipu;

pub use sittella_providers::{
    create_provider, delete_provider_config, load_providers_from_config, ProviderRegistry,
    PROVIDER_NAMES,
};
