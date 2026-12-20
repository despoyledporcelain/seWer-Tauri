#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_autostart::ManagerExt;
use windows::{
    core::{w, PCWSTR},
    Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL},
};

fn player(app: &tauri::AppHandle) -> Option<std::path::PathBuf> {
    let path = app
        .path()
        .local_data_dir()
        .ok()?
        .join(r"Programs\seWer-Qt\app\seWer.exe");
    path.is_file().then_some(path)
}

#[tauri::command]
fn installed(app: tauri::AppHandle) -> bool {
    player(&app).is_some()
}

#[tauri::command]
fn launch(app: tauri::AppHandle) -> Result<(), ()> {
    let path = player(&app).ok_or(())?;
    std::process::Command::new(&path)
        .current_dir(path.parent().ok_or(())?)
        .spawn()
        .map_err(|_| ())?;
    app.exit(0);
    Ok(())
}

#[tauri::command]
fn download() -> Result<(), ()> {
    let result = unsafe {
        ShellExecuteW(None, w!("open"), w!("https://github.com/despoyledporcelain/seWer/releases/latest/download/seWer-Setup.exe"),
            PCWSTR::null(), PCWSTR::null(), SW_SHOWNORMAL)
    };
    if result.0 as isize <= 32 {
        Err(())
    } else {
        Ok(())
    }
}

#[tauri::command]
fn controls(window: tauri::WebviewWindow, close: bool) -> tauri::Result<()> {
    if close {
        window.close()
    } else {
        window.minimize()
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_autostart::Builder::new()
                .app_name("seWer Tauri")
                .build(),
        )
        .setup(|app| {
            if app.autolaunch().is_enabled().unwrap_or(false) {
                let _ = app.autolaunch().disable();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            installed, launch, download, controls
        ])
        .run(tauri::generate_context!())
        .expect("seWer migration");
}
