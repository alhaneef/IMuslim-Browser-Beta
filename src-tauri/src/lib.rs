//! IMuslim Browser native core (ARCHITECTURE Section 4).
//!
//! The shell window hosts the application UI (and, in upcoming milestones,
//! per-tab webviews through Tauri's multi-webview support). No arbitrary
//! command surface exists: capabilities are least-privilege and every future
//! command family gets typed, bounds-checked arguments per SPEC Section 15.2.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("IMuslim Browser failed to start");
}
