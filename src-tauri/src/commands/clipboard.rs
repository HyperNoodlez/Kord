use crate::clipboard::paste;

#[tauri::command]
pub fn paste_text(app: tauri::AppHandle, text: String) -> Result<(), String> {
    let settings = crate::settings::Settings::load(&app);

    // Hide overlay first
    crate::overlay::hide(&app);

    // Paste via clipboard (most reliable method)
    paste::paste_via_clipboard(&app, &text, &settings.paste_method, settings.paste_delay_ms)
        .map_err(|e| e.to_string())
}
