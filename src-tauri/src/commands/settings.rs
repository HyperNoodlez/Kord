use crate::settings::Settings;

#[tauri::command]
pub fn get_settings(app: tauri::AppHandle) -> Settings {
    Settings::load(&app)
}

#[tauri::command]
pub fn save_settings(app: tauri::AppHandle, settings: Settings) -> Result<(), String> {
    settings.save(&app).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn reset_settings(app: tauri::AppHandle) -> Result<Settings, String> {
    let defaults = Settings::default();
    defaults.save(&app).map_err(|e| e.to_string())?;
    Ok(defaults)
}
