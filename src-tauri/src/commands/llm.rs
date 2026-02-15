use crate::llm::{client, prompt_optimizer};

#[tauri::command]
pub async fn optimize_prompt(
    app: tauri::AppHandle,
    transcript: String,
) -> Result<prompt_optimizer::OptimizationResult, String> {
    let settings = crate::settings::Settings::load(&app);
    prompt_optimizer::optimize(&transcript, &settings)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn test_llm_connection(app: tauri::AppHandle) -> Result<String, String> {
    let settings = crate::settings::Settings::load(&app);
    client::test_connection(&settings)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn list_ollama_models(base_url: Option<String>) -> Result<Vec<String>, String> {
    client::list_ollama_models(base_url.as_deref())
        .await
        .map_err(|e| e.to_string())
}
