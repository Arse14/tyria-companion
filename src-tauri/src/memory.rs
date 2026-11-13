//! v0.96 — mémoire de WebView2 quand l'appli n'est pas à l'écran.
//!
//! Fenêtre réduite (ou cachée) : WebView2 est prié de libérer ce qu'il peut (caches d'images décodées,
//! mémoire du moteur JavaScript, textures) avec `MemoryUsageTargetLevel = Low` ; il repasse en `Normal`
//! dès que la fenêtre revient. Rien ne s'arrête : minuteries, alertes et actualités continuent.
//! Sans effet sur les WebView2 trop anciens (interface ICoreWebView2_19 absente) et hors Windows.

#[cfg(windows)]
pub fn set_low(window: &tauri::WebviewWindow, low: bool) {
    use webview2_com::Microsoft::Web::WebView2::Win32::{
        ICoreWebView2_19, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL,
    };
    use windows_core::Interface;
    let _ = window.with_webview(move |wv| unsafe {
        let Ok(core) = wv.controller().CoreWebView2() else { return };
        let Ok(core19) = core.cast::<ICoreWebView2_19>() else { return };
        let level = if low { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW } else { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL };
        let _ = core19.SetMemoryUsageTargetLevel(level);
    });
}

#[cfg(not(windows))]
pub fn set_low(_window: &tauri::WebviewWindow, _low: bool) {}
