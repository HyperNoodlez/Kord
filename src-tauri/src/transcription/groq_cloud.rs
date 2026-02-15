use anyhow::Result;

/// Transcribe audio using Groq Whisper API
pub async fn transcribe(samples: &[f32], api_key: &str, language: &str) -> Result<String> {
    let wav_bytes = crate::utils::samples_to_wav(samples, 16000)?;

    let client = reqwest::Client::new();
    let form = reqwest::multipart::Form::new()
        .text("model", "whisper-large-v3")
        .text("language", language.to_string())
        .text("response_format", "json")
        .part(
            "file",
            reqwest::multipart::Part::bytes(wav_bytes)
                .file_name("audio.wav")
                .mime_str("audio/wav")?,
        );

    let response = client
        .post("https://api.groq.com/openai/v1/audio/transcriptions")
        .bearer_auth(api_key)
        .multipart(form)
        .send()
        .await?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        anyhow::bail!("Groq API error ({}): {}", status, body);
    }

    #[derive(serde::Deserialize)]
    struct TranscriptionResponse {
        text: String,
    }

    let result: TranscriptionResponse = response.json().await?;
    Ok(result.text)
}
