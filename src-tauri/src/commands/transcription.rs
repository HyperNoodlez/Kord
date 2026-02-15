use crate::transcription::model_manager;

#[tauri::command]
pub fn list_whisper_models() -> Result<Vec<model_manager::WhisperModel>, String> {
    model_manager::list_models().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn download_whisper_model(name: String) -> Result<(), String> {
    model_manager::download_model(&name)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_download_progress() -> Option<model_manager::DownloadProgress> {
    model_manager::get_download_progress()
}

#[tauri::command]
pub async fn transcribe(
    app: tauri::AppHandle,
    audio_samples: Vec<f32>,
    sample_rate: u32,
) -> Result<String, String> {
    let settings = crate::settings::Settings::load(&app);
    let result = crate::transcription::engine::transcribe(&audio_samples, sample_rate, &settings)
        .await
        .map_err(|e| e.to_string())?;
    Ok(result.text)
}
