use crate::audio::{capture, device};
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct AudioDeviceInfo {
    pub name: String,
    pub is_default: bool,
}

#[tauri::command]
pub fn list_audio_devices() -> Result<Vec<AudioDeviceInfo>, String> {
    device::list_input_devices()
        .map(|devices| {
            devices
                .into_iter()
                .map(|d| AudioDeviceInfo {
                    name: d.name,
                    is_default: d.is_default,
                })
                .collect()
        })
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn start_recording(app: tauri::AppHandle) -> Result<(), String> {
    capture::start_recording(&app).await.map_err(|e| e.to_string())
}

/// Stop recording and run the full transcription + optimization pipeline.
/// Returns the result to the caller and also emits events for the overlay.
#[tauri::command]
pub async fn stop_recording(app: tauri::AppHandle) -> Result<StopRecordingResult, String> {
    let (samples, sample_rate) = capture::stop_recording().map_err(|e| e.to_string())?;

    // Transcribe
    let settings = crate::settings::Settings::load(&app);
    let transcription = crate::transcription::engine::transcribe(&samples, sample_rate, &settings)
        .await
        .map_err(|e| e.to_string())?;

    // Optimize prompt
    let optimization = crate::llm::prompt_optimizer::optimize(&transcription.text, &settings)
        .await
        .map_err(|e| e.to_string())?;

    // Save to history
    {
        use tauri::Manager;
        let db = app.state::<crate::db::Database>();
        let entry = crate::db::new_history_entry(
            optimization.raw_transcript.clone(),
            Some(optimization.optimized_prompt.clone()),
            optimization.mode.clone(),
            optimization.provider.clone(),
            transcription.duration_secs,
        );
        if let Err(e) = crate::db::insert_history(&db, &entry) {
            log::warn!("Failed to save history: {}", e);
        }
    }

    Ok(StopRecordingResult {
        raw_transcript: optimization.raw_transcript,
        optimized_prompt: optimization.optimized_prompt,
        mode: optimization.mode,
        duration_secs: transcription.duration_secs,
    })
}

#[derive(Debug, serde::Serialize)]
pub struct StopRecordingResult {
    pub raw_transcript: String,
    pub optimized_prompt: String,
    pub mode: String,
    pub duration_secs: f64,
}

#[tauri::command]
pub fn get_recording_state() -> bool {
    capture::is_recording()
}
