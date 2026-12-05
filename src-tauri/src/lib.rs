use tauri::{window::Color, Emitter, Manager, Theme, WindowEvent};

fn bg_color_for_theme(theme: &Theme) -> Color {
  match theme {
    Theme::Dark => Color(20, 20, 20, 255),     // #141414 (Element Plus dark bg)
    _ => Color(255, 255, 255, 255),            // #FFFFFF (Light bg)
  }
}

#[tauri::command]
fn get_system_theme(window: tauri::WebviewWindow) -> String {
  match window.theme() {
    Ok(Theme::Dark) => "dark".to_string(),
    _ => "light".to_string(),
  }
}

#[tauri::command]
fn set_window_theme(window: tauri::WebviewWindow, theme: Option<String>) -> Result<(), String> {
  let target = match theme.as_deref() {
    Some("dark") => Some(Theme::Dark),
    Some("light") => Some(Theme::Light),
    _ => None,
  };
  window.set_theme(target).map_err(|e| e.to_string())?;
  let effective = target.unwrap_or_else(|| window.theme().unwrap_or(Theme::Light));
  window
    .set_background_color(Some(bg_color_for_theme(&effective)))
    .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![get_system_theme, set_window_theme])
    .on_window_event(|window, event| {
      if let WindowEvent::ThemeChanged(theme) = event {
        let _ = window.set_background_color(Some(bg_color_for_theme(theme)));
        let mode = match theme {
          Theme::Dark => "dark",
          _ => "light",
        };
        let _ = window.emit("tauri-theme-changed", mode);
      }
    })
    .setup(|app| {
      if let Some(window) = app.get_webview_window("main") {
        let current = window.theme().unwrap_or(Theme::Light);
        let _ = window.set_background_color(Some(bg_color_for_theme(&current)));
        let _ = window.maximize();
      }
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
