use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Emitter, Manager, WebviewUrl, WebviewWindowBuilder};

static OVERLAY_VISIBLE: AtomicBool = AtomicBool::new(false);

/// Called when the global hotkey is pressed.
/// Cycles through: idle -> recording -> processing -> (user dismisses)
pub fn toggle(app: &tauri::AppHandle) {
    if crate::audio::capture::is_recording() {
        // Currently recording -> stop recording and process
        stop_and_process(app);
    } else if OVERLAY_VISIBLE.load(Ordering::Relaxed) {
        // Overlay visible but not recording (showing results) -> dismiss
        hide(app);
    } else {
        // Idle -> start recording
        show(app);
    }
}

pub fn show(app: &tauri::AppHandle) {
    let window = app.get_webview_window("overlay");

    let window = match window {
        Some(w) => w,
        None => match create_overlay_window(app) {
            Ok(w) => w,
            Err(e) => {
                log::error!("Failed to create overlay window: {}", e);
                return;
            }
        },
    };

    let _ = window.show();
    let _ = window.set_focus();
    OVERLAY_VISIBLE.store(true, Ordering::Relaxed);

    // Start recording
    let app_handle = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(e) = crate::audio::capture::start_recording(&app_handle).await {
            log::error!("Failed to start recording: {}", e);
            let _ = app_handle.emit("recording-error", e.to_string());
        }
    });

    let _ = app.emit("overlay-state", "recording");
}

/// Stop recording and kick off transcription + optimization.
/// The overlay stays visible and shows progress/results.
fn stop_and_process(app: &tauri::AppHandle) {
    let app_handle = app.clone();
    tauri::async_runtime::spawn(async move {
        let _ = app_handle.emit("overlay-state", "transcribing");

        // Stop recording and get audio
        let (samples, sample_rate) = match crate::audio::capture::stop_recording() {
            Ok(r) => r,
            Err(e) => {
                log::error!("Failed to stop recording: {}", e);
                let _ = app_handle.emit("recording-error", e.to_string());
                return;
            }
        };

        // Transcribe
        let settings = crate::settings::Settings::load(&app_handle);
        let transcription =
            match crate::transcription::engine::transcribe(&samples, sample_rate, &settings).await
            {
                Ok(r) => r,
                Err(e) => {
                    log::error!("Transcription failed: {}", e);
                    let _ = app_handle.emit("recording-error", e.to_string());
                    return;
                }
            };

        if transcription.text.is_empty() {
            let _ = app_handle.emit("recording-error", "No speech detected".to_string());
            return;
        }

        // Optimize prompt
        let _ = app_handle.emit("overlay-state", "optimizing");
        let optimization =
            match crate::llm::prompt_optimizer::optimize(&transcription.text, &settings).await {
                Ok(r) => r,
                Err(e) => {
                    log::error!("Optimization failed: {}", e);
                    let _ = app_handle.emit("recording-error", e.to_string());
                    return;
                }
            };

        // Save to history
        {
            use tauri::Manager;
            let db = app_handle.state::<crate::db::Database>();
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

        // Emit result to overlay
        let _ = app_handle.emit("transcription-complete", &optimization);
        let _ = app_handle.emit("overlay-state", "ready");
    });
}

pub fn hide(app: &tauri::AppHandle) {
    // Stop recording if still active
    if crate::audio::capture::is_recording() {
        crate::audio::capture::stop_recording_sync();
    }

    if let Some(window) = app.get_webview_window("overlay") {
        let _ = window.hide();
    }
    OVERLAY_VISIBLE.store(false, Ordering::Relaxed);

    let _ = app.emit("overlay-state", "idle");
}

fn create_overlay_window(app: &tauri::AppHandle) -> anyhow::Result<tauri::WebviewWindow> {
    let window = WebviewWindowBuilder::new(
        app,
        "overlay",
        WebviewUrl::App("overlay.html".into()),
    )
    .title("Kord")
    .inner_size(420.0, 280.0)
    .resizable(false)
    .decorations(false)
    .transparent(true)
    .always_on_top(true)
    .skip_taskbar(true)
    .center()
    .visible(false)
    .build()?;

    Ok(window)
}

pub fn is_visible() -> bool {
    OVERLAY_VISIBLE.load(Ordering::Relaxed)
}
