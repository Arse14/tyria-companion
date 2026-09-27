// Empêche l'ouverture d'une console en plus de la fenêtre en version release (Windows).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tyria_companion_lib::run()
}
