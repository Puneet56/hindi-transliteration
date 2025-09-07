# Obsidian Hindi Transliteration

This plugin for [Obsidian](https://obsidian.md) provides a Google Input Tools-like experience for typing Hindi (Devanagari) directly within the editor. When Hindi mode is enabled, you can type words phonetically in English (Roman script), and the plugin will offer real-time transliteration suggestions in Devanagari.

<!-- ![Hindi Transliteration Demo](https://i.imgur.com/XXXX.gif) <!-- Placeholder for a demo GIF --> -->

## Features

- **Real-time Transliteration**: Get instant suggestions for Hindi words as you type in English.
- **Suggestion Popup**: A clean, navigable popup shows up to 5 transliteration options.
- **Keyboard Navigation**:
    - Use `ArrowUp` and `ArrowDown` to navigate suggestions.
    - Press `Enter` to select the highlighted suggestion.
    - Press `Spacebar` to accept the first (and most likely) suggestion.
    - Press `Escape` to close the suggestion box.
- **Easy Toggling**: Switch between standard English and Hindi typing mode with a single click or command.
- **Status Bar Indicator**: A clear indicator (`EN` for English, `हि` for Hindi) in the status bar shows the current typing mode. Click it to toggle.
- **Ribbon Icon**: Quickly toggle Hindi mode on or off using the ribbon icon.
- **Command Palette Integration**: Toggle mode using the "Toggle Hindi Typing" command in the command palette.

## How to Use

1.  **Enable Hindi Mode**:
    - Click the `EN` text in the status bar. It will change to `हि`.
    - Or, click the "Toggle Hindi Typing" ribbon icon (looks like a language symbol).
    - Or, use the command palette (`Ctrl/Cmd+P`) and search for "Toggle Hindi Typing".

2.  **Start Typing**:
    - With Hindi mode active, start typing a word phonetically in English. For example, type `namaste`.
    - A suggestion popup will appear with options like `नमस्ते`.

3.  **Select a Suggestion**:
    - Press `Spacebar` to automatically insert the top suggestion and add a space.
    - Use the arrow keys to highlight the correct word and press `Enter`.
    - Click on a suggestion with your mouse.

4.  **Switch Back**:
    - Toggle the mode off using the status bar, ribbon, or command palette to return to normal English typing.

## Installation

### From within Obsidian (Coming Soon)

This plugin is not yet in the official community plugin store. Once it is, you will be able to install it by following these steps:

1.  Go to `Settings` > `Community plugins`.
2.  Make sure "Safe mode" is **off**.
3.  Click `Browse` community plugins and search for "Hindi Transliteration".
4.  Click `Install` and then `Enable` the plugin.

### Manual Installation

1.  Download the `main.js`, `manifest.json`, and `styles.css` files from the latest release.
2.  Navigate to your Obsidian vault's plugins folder: `<YourVault>/.obsidian/plugins/`.
3.  Create a new folder named `hindi-transliteration`.
4.  Copy the downloaded files into this new folder.
5.  Reload Obsidian (or press `Ctrl/Cmd+R`).
6.  Go to `Settings` > `Community plugins`, find "Hindi Transliteration", and enable it.

## Compatibility

- **Required Obsidian Version**: 0.12.0 or newer.
- **Platforms**: Works on Desktop (Windows, macOS, Linux).

## Author

This plugin is created by **Puneet Dhiman**.

- **GitHub Profile**: [Puneet56](https://github.com/Puneet56)

## Disclaimer

This plugin uses the Google Input Tools API for transliteration services. Its functionality is dependent on the availability and terms of that service. The plugin does not collect or store any personal data.

---

**Enjoy typing in Hindi!**
