mod audio;
mod clipboard;
mod commands;
mod db;
mod llm;
mod overlay;
mod settings;
mod shortcut;
mod transcription;
mod tray;
mod utils;

use tauri::Manager;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            // Initialize database
            let app_handle = app.handle().clone();
            db::init(&app_handle)?;

            // Set up system tray
            tray::setup(app)?;

            // Register global shortcut
            shortcut::register(app)?;

            // Hide main window on close (minimize to tray)
            let main_window = app.get_webview_window("main");
            if let Some(window) = main_window {
                let w = window.clone();
                window.on_window_event(move |event| {
                    if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = w.hide();
                    }
                });
            }

            log::info!("Kord initialized");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Audio commands
            commands::audio::list_audio_devices,
            commands::audio::start_recording,
            commands::audio::stop_recording,
            commands::audio::get_recording_state,
            // Transcription commands
            commands::transcription::transcribe,
            commands::transcription::list_whisper_models,
            commands::transcription::download_whisper_model,
            commands::transcription::get_download_progress,
            // LLM commands
            commands::llm::optimize_prompt,
            commands::llm::test_llm_connection,
            commands::llm::list_ollama_models,
            // Settings commands
            commands::settings::get_settings,
            commands::settings::save_settings,
            commands::settings::reset_settings,
            // History commands
            commands::history::get_history,
            commands::history::delete_history_entry,
            commands::history::clear_history,
            // Clipboard/paste commands
            commands::clipboard::paste_text,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Kord");
}
