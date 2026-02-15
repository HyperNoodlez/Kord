use anyhow::Result;
use serde::{Deserialize, Serialize};

use crate::settings::{LlmProvider, Settings};
use super::providers;

#[derive(Debug, Serialize)]
struct ChatRequest {
    model: String,
    messages: Vec<ChatMessage>,
    temperature: f32,
    max_tokens: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Deserialize)]
struct ChatResponse {
    choices: Vec<ChatChoice>,
}

#[derive(Debug, Deserialize)]
struct ChatChoice {
    message: ChatMessage,
}

// Anthropic-specific types
#[derive(Debug, Serialize)]
struct AnthropicRequest {
    model: String,
    max_tokens: u32,
    system: String,
    messages: Vec<ChatMessage>,
}

#[derive(Debug, Deserialize)]
struct AnthropicResponse {
    content: Vec<AnthropicContent>,
}

#[derive(Debug, Deserialize)]
struct AnthropicContent {
    text: String,
}

/// Send a chat completion request using OpenAI-compatible API format.
/// Works with OpenAI, Gemini (OpenAI-compatible endpoint), Ollama, and custom providers.
/// Uses Anthropic's native API for Anthropic provider.
pub async fn chat_completion(
    system_prompt: &str,
    user_message: &str,
    settings: &Settings,
) -> Result<String> {
    let config = providers::get_config(&settings.llm_provider, settings.llm_base_url.as_deref());
    let model = if settings.llm_model.is_empty() {
        config.default_model.clone()
    } else {
        settings.llm_model.clone()
    };
    let api_key = settings.llm_api_key.as_deref().unwrap_or("");

    let client = reqwest::Client::new();

    if settings.llm_provider == LlmProvider::Anthropic {
        return anthropic_completion(&client, &config, &model, api_key, system_prompt, user_message).await;
    }

    // OpenAI-compatible format (OpenAI, Gemini, Ollama, Custom)
    let request = ChatRequest {
        model,
        messages: vec![
            ChatMessage {
                role: "system".to_string(),
                content: system_prompt.to_string(),
            },
            ChatMessage {
                role: "user".to_string(),
                content: user_message.to_string(),
            },
        ],
        temperature: 0.3,
        max_tokens: 2048,
    };

    let url = format!("{}/chat/completions", config.base_url);
    let mut req_builder = client.post(&url).json(&request);

    if !api_key.is_empty() {
        req_builder = req_builder.bearer_auth(api_key);
    }

    let response = req_builder.send().await?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        anyhow::bail!("LLM API error ({}): {}", status, body);
    }

    let result: ChatResponse = response.json().await?;
    result
        .choices
        .first()
        .map(|c| c.message.content.clone())
        .ok_or_else(|| anyhow::anyhow!("No response from LLM"))
}

async fn anthropic_completion(
    client: &reqwest::Client,
    config: &providers::ProviderConfig,
    model: &str,
    api_key: &str,
    system_prompt: &str,
    user_message: &str,
) -> Result<String> {
    let request = AnthropicRequest {
        model: model.to_string(),
        max_tokens: 2048,
        system: system_prompt.to_string(),
        messages: vec![ChatMessage {
            role: "user".to_string(),
            content: user_message.to_string(),
        }],
    };

    let url = format!("{}/v1/messages", config.base_url);
    let response = client
        .post(&url)
        .header("x-api-key", api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .json(&request)
        .send()
        .await?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        anyhow::bail!("Anthropic API error ({}): {}", status, body);
    }

    let result: AnthropicResponse = response.json().await?;
    result
        .content
        .first()
        .map(|c| c.text.clone())
        .ok_or_else(|| anyhow::anyhow!("No response from Anthropic"))
}

/// Test if the LLM connection is working
pub async fn test_connection(settings: &Settings) -> Result<String> {
    chat_completion(
        "You are a helpful assistant. Respond with exactly: Connection successful!",
        "Test",
        settings,
    )
    .await
}

/// List available Ollama models
pub async fn list_ollama_models(base_url: Option<&str>) -> Result<Vec<String>> {
    let base = base_url.unwrap_or("http://localhost:11434");
    let url = format!("{}/api/tags", base);

    let client = reqwest::Client::new();
    let response = client.get(&url).send().await?;

    if !response.status().is_success() {
        anyhow::bail!("Ollama not reachable at {}", base);
    }

    #[derive(Deserialize)]
    struct OllamaModels {
        models: Vec<OllamaModel>,
    }

    #[derive(Deserialize)]
    struct OllamaModel {
        name: String,
    }

    let result: OllamaModels = response.json().await?;
    Ok(result.models.into_iter().map(|m| m.name).collect())
}
