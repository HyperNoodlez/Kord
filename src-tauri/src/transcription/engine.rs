use anyhow::Result;
use serde::Serialize;

use crate::settings::{Settings, TranscriptionEngine as EngineType};

#[derive(Debug, Clone, Serialize)]
pub struct TranscriptionResult {
    pub text: String,
    pub language: Option<String>,
    pub duration_secs: f64,
}

/// Transcribe audio using the configured engine
pub async fn transcribe(
    samples: &[f32],
    sample_rate: u32,
    settings: &Settings,
) -> Result<TranscriptionResult> {
    // Resample to 16kHz if needed
    let resampled = crate::audio::resampler::resample_to_16khz(samples, sample_rate)?;

    // Trim silence
    let trimmed = crate::audio::vad::trim_silence(&resampled);

    if !crate::audio::vad::has_speech(trimmed) {
        return Ok(TranscriptionResult {
            text: String::new(),
            language: Some(settings.language.clone()),
            duration_secs: trimmed.len() as f64 / 16000.0,
        });
    }

    let duration_secs = trimmed.len() as f64 / 16000.0;

    let text = match settings.transcription_engine {
        #[cfg(feature = "whisper-local")]
        EngineType::WhisperLocal => {
            super::whisper_local::transcribe(trimmed, &settings.whisper_model, &settings.language)
                .await?
        }
        #[cfg(not(feature = "whisper-local"))]
        EngineType::WhisperLocal => {
            anyhow::bail!(
                "Local whisper not available. Build with --features whisper-local or use a cloud engine."
            );
        }
        EngineType::OpenaiCloud => {
            let api_key = settings
                .openai_api_key
                .as_deref()
                .ok_or_else(|| anyhow::anyhow!("OpenAI API key not configured"))?;
            super::openai_cloud::transcribe(trimmed, api_key, &settings.language).await?
        }
        EngineType::GroqCloud => {
            let api_key = settings
                .groq_api_key
                .as_deref()
                .ok_or_else(|| anyhow::anyhow!("Groq API key not configured"))?;
            super::groq_cloud::transcribe(trimmed, api_key, &settings.language).await?
        }
    };

    Ok(TranscriptionResult {
        text,
        language: Some(settings.language.clone()),
        duration_secs,
    })
}
