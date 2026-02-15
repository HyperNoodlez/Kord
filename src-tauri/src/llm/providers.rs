use crate::settings::LlmProvider;

pub struct ProviderConfig {
    pub base_url: String,
    pub default_model: String,
    #[allow(dead_code)]
    pub auth_header: &'static str,
}

pub fn get_config(provider: &LlmProvider, custom_base_url: Option<&str>) -> ProviderConfig {
    match provider {
        LlmProvider::Openai => ProviderConfig {
            base_url: "https://api.openai.com/v1".to_string(),
            default_model: "gpt-4o-mini".to_string(),
            auth_header: "Bearer",
        },
        LlmProvider::Anthropic => ProviderConfig {
            // Use Anthropic's messages API endpoint
            base_url: "https://api.anthropic.com".to_string(),
            default_model: "claude-sonnet-4-5-20250929".to_string(),
            auth_header: "x-api-key",
        },
        LlmProvider::Gemini => ProviderConfig {
            base_url: "https://generativelanguage.googleapis.com/v1beta/openai".to_string(),
            default_model: "gemini-2.0-flash".to_string(),
            auth_header: "Bearer",
        },
        LlmProvider::Ollama => ProviderConfig {
            base_url: custom_base_url
                .unwrap_or("http://localhost:11434/v1")
                .to_string(),
            default_model: "llama3.2".to_string(),
            auth_header: "Bearer",
        },
        LlmProvider::Custom => ProviderConfig {
            base_url: custom_base_url.unwrap_or("http://localhost:8080/v1").to_string(),
            default_model: "default".to_string(),
            auth_header: "Bearer",
        },
    }
}
