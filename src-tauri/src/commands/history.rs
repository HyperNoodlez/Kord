use crate::db::{self, Database, HistoryEntry};
use tauri::State;

#[tauri::command]
pub fn get_history(
    db: State<'_, Database>,
    limit: Option<usize>,
    offset: Option<usize>,
) -> Result<Vec<HistoryEntry>, String> {
    db::get_history(&db, limit.unwrap_or(50), offset.unwrap_or(0)).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_history_entry(db: State<'_, Database>, id: String) -> Result<(), String> {
    db::delete_history_entry(&db, &id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn clear_history(db: State<'_, Database>) -> Result<(), String> {
    db::clear_history(&db).map_err(|e| e.to_string())
}
