use tauri_plugin_global_shortcut::GlobalShortcutExt;

use crate::overlay;

pub fn register(app: &mut tauri::App) -> anyhow::Result<()> {
    let settings = crate::settings::Settings::load(app.handle());
    let hotkey = settings.hotkey.clone();

    let app_handle = app.handle().clone();
    app.global_shortcut().on_shortcut(
        hotkey.parse::<tauri_plugin_global_shortcut::Shortcut>()?,
        move |_app, _shortcut, event| {
            if event.state == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                log::info!("Global shortcut triggered");
                overlay::toggle(&app_handle);
            }
        },
    )?;

    log::info!("Registered global shortcut: {}", hotkey);
    Ok(())
}
