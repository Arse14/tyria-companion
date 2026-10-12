; Tyria Companion dans le jeu (v0.90) — installeur de l'extension Nexus.
; Copie dans le dossier de Guild Wars 2 :
;   addons\TyriaCompanion.dll         l'extension chargée par Nexus
;   addons\TyriaCompanion\            le programme compagnon, son moteur Chromium (CEF) et l'interface de l'appli
; Propose d'installer Nexus (installeur officiel de Raidcore) s'il manque.
; Compilé par .github/workflows/build-ingame.yml : makensis /DVERSION=x.y.z /DDIST=<dossier assemblé> installer.nsi

Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel admin

!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!ifndef DIST
  !define DIST "dist"
!endif

Name "Tyria Companion — en jeu"
Caption "Tyria Companion — en jeu ${VERSION}"
OutFile "${DIST}\..\Tyria.Companion_${VERSION}_en-jeu_setup.exe"
BrandingText "GW2 Tyria Companion"
InstallDir "$PROGRAMFILES64\Guild Wars 2"

!include "MUI2.nsh"
!include "LogicLib.nsh"

!define MUI_ICON "host\icon.ico"
!define MUI_UNICON "host\icon.ico"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "Tyria Companion dans le jeu"
!define MUI_WELCOMEPAGE_TEXT "Cet installeur ajoute Tyria Companion à Guild Wars 2, comme une extension Nexus : l'appli s'affiche directement dans le jeu, quel que soit le mode d'affichage (plein écran compris).$\r$\n$\r$\nGuild Wars 2 doit être fermé pendant l'installation.$\r$\n$\r$\nSi Nexus n'est pas encore installé, l'installeur vous proposera de l'installer (installeur officiel de Raidcore)."
!insertmacro MUI_PAGE_WELCOME

!define MUI_DIRECTORYPAGE_TEXT_TOP "Choisissez le dossier de Guild Wars 2 (celui qui contient Gw2-64.exe)."
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Dossier de Guild Wars 2"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "C'est installé"
!define MUI_FINISHPAGE_TEXT "Lancez Guild Wars 2 : Nexus charge Tyria Companion automatiquement.$\r$\n$\r$\nEn jeu, cliquez sur l'icône Tyria Companion dans la barre d'accès rapide de Nexus (en haut à gauche), ou appuyez sur ALT+SHIFT+Y (raccourci modifiable dans les options de Nexus).$\r$\n$\r$\nLa fenêtre de l'appli se déplace par sa barre de titre et se redimensionne par son coin inférieur droit. Cliquez dans le jeu pour lui rendre le clavier."
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "French"

Function .onInit
  ; dossier du jeu trouvé automatiquement (installation classique ou Steam)
  StrCpy $0 ""
  ${If} ${FileExists} "$PROGRAMFILES64\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "$PROGRAMFILES64\Guild Wars 2"
  ${ElseIf} ${FileExists} "$PROGRAMFILES32\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "$PROGRAMFILES32\Guild Wars 2"
  ${ElseIf} ${FileExists} "$PROGRAMFILES32\Steam\steamapps\common\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "$PROGRAMFILES32\Steam\steamapps\common\Guild Wars 2"
  ${ElseIf} ${FileExists} "C:\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "C:\Guild Wars 2"
  ${ElseIf} ${FileExists} "D:\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "D:\Guild Wars 2"
  ${ElseIf} ${FileExists} "D:\SteamLibrary\steamapps\common\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "D:\SteamLibrary\steamapps\common\Guild Wars 2"
  ${ElseIf} ${FileExists} "E:\Guild Wars 2\Gw2-64.exe"
    StrCpy $0 "E:\Guild Wars 2"
  ${EndIf}
  ${If} $0 != ""
    StrCpy $INSTDIR $0
  ${EndIf}
FunctionEnd

Function .onVerifyInstDir
  ${IfNot} ${FileExists} "$INSTDIR\Gw2-64.exe"
    Abort
  ${EndIf}
FunctionEnd

Section "Tyria Companion"
  ; le jeu garde ses extensions ouvertes : il doit être fermé
  retry:
  FindWindow $0 "ArenaNet_Gr_Window_Class"
  ${If} $0 <> 0
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Guild Wars 2 est ouvert. Fermez le jeu puis cliquez sur Réessayer." IDRETRY retry
    Abort
  ${EndIf}
  ; ancien programme compagnon encore lancé
  nsExec::Exec 'taskkill /F /IM tyria-companion-ingame.exe'

  SetOutPath "$INSTDIR\addons"
  File "${DIST}\TyriaCompanion.dll"
  RMDir /r "$INSTDIR\addons\TyriaCompanion\web"
  SetOutPath "$INSTDIR\addons\TyriaCompanion"
  File /r "${DIST}\TyriaCompanion\*.*"
  WriteUninstaller "$INSTDIR\addons\TyriaCompanion\desinstaller.exe"

  ; Nexus : d3d11.dll de Raidcore à côté du jeu
  StrCpy $1 "0"
  ${If} ${FileExists} "$INSTDIR\d3d11.dll"
    nsExec::ExecToStack `powershell -NoProfile -Command "if (Select-String -Path '$INSTDIR\d3d11.dll' -Pattern 'Raidcore' -SimpleMatch -Quiet) { 'oui' } else { 'non' }"`
    Pop $2
    Pop $3
    ${If} $3 == "oui$\r$\n"
      StrCpy $1 "1"
    ${EndIf}
  ${EndIf}
  ${If} $1 == "0"
    MessageBox MB_YESNO|MB_ICONQUESTION "Nexus n'a pas été trouvé dans le dossier du jeu. Il est nécessaire pour afficher Tyria Companion dans le jeu.$\r$\n$\r$\nTélécharger et lancer l'installeur officiel de Nexus (Raidcore) maintenant ?$\r$\n(Si arcdps est déjà installé, l'installeur de Nexus le reprend.)" IDNO nexus_done
    DetailPrint "Téléchargement de l'installeur de Nexus…"
    nsExec::ExecToLog `powershell -NoProfile -Command "[Net.ServicePointManager]::SecurityProtocol = 'Tls12'; Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/RaidcoreGG/NexusInstaller/releases/latest/download/NexusInstaller.exe' -OutFile '$TEMP\NexusInstaller.exe'"`
    Pop $2
    ${If} ${FileExists} "$TEMP\NexusInstaller.exe"
      ExecWait '"$TEMP\NexusInstaller.exe"'
      Delete "$TEMP\NexusInstaller.exe"
    ${Else}
      MessageBox MB_OK|MB_ICONEXCLAMATION "Téléchargement impossible. Installez Nexus depuis https://raidcore.gg/Nexus puis relancez le jeu."
    ${EndIf}
    nexus_done:
  ${EndIf}
SectionEnd

Section "Uninstall"
  ; $INSTDIR = addons\TyriaCompanion
  nsExec::Exec 'taskkill /F /IM tyria-companion-ingame.exe'
  Delete "$INSTDIR\..\TyriaCompanion.dll"
  RMDir /r "$INSTDIR"
SectionEnd
