/*
 * Obsidian Hindi Transliteration Plugin
 * Author: Gemini
 * Version: 2.0.0
 * Description: Provides a Google Input Tools-like experience for typing Hindi (Devanagari) in Obsidian with suggestions.
 * This plugin uses the Google Input Tools API.
 */

const { Plugin, Editor, Notice, EditorSuggest, TFile, requestUrl } = require('obsidian');

const API_URL = "https://www.google.com/inputtools/request";


// The suggestion popup class
class HindiSuggestionPopup extends EditorSuggest {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.currentSuggestions = [];
    this.selectedIndex = 0;
    this.cache = {}

    // Handle spacebar to select the first suggestion
    this.scope.register([], " ", (evt) => {
      if (!this.plugin.isHindiMode) return false;

      // Check if suggestions are visible
      if (this.isOpen && this.currentSuggestions.length > 0) {
        evt.preventDefault();
        if (this.currentSuggestions[this.selectedIndex]) {
          this.selectSuggestion(this.currentSuggestions[this.selectedIndex], evt);
        }
        return true; // Event handled
      }

      return false; // Let default space handling continue
    });

    // Handle arrow keys for navigation
    this.scope.register([], "ArrowDown", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      evt.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % this.currentSuggestions.length;
      this.updateSelection();
      return true;
    });

    this.scope.register([], "Tab", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      evt.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % this.currentSuggestions.length;
      this.updateSelection();
      return true;
    });

    this.scope.register([], "ArrowUp", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      evt.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + this.currentSuggestions.length) % this.currentSuggestions.length;
      this.updateSelection();
      return true;
    });

    this.scope.register([], "Shift+Tab", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      evt.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + this.currentSuggestions.length) % this.currentSuggestions.length;
      this.updateSelection();
      return true;
    });

    // Handle Enter to select highlighted suggestion
    this.scope.register([], "Enter", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      evt.preventDefault();
      if (this.currentSuggestions[this.selectedIndex]) {
        this.selectSuggestion(this.currentSuggestions[this.selectedIndex], evt);
      }
      return true;
    });

    // Handle Escape to close suggestions
    this.scope.register([], "Escape", (evt) => {
      if (!this.plugin.isHindiMode || !this.isOpen) return false;
      this.close();
      return true;
    });
  }

  // When to trigger the suggestion popup
  onTrigger(cursor, editor, file) {
    if (!this.plugin.isHindiMode) {
      return null;
    }

    const line = editor.getLine(cursor.line);
    const textBeforeCursor = line.substring(0, cursor.ch);
    const currentWordMatch = textBeforeCursor.match(/([\w.]+)$/);

    if (currentWordMatch) {
      const currentWord = currentWordMatch[1];

      // Special case: show Poornviram suggestion for '.'
      if (currentWord === ".") {
        return {
          start: { ...cursor, ch: cursor.ch - 1 },
          end: cursor,
          query: ".",
        }
      };

      // Basic check to see if we are typing in Roman script
      if (/^[a-zA-Z]+$/.test(currentWord) && currentWord.length > 0) {
        return {
          start: { ...cursor, ch: cursor.ch - currentWord.length },
          end: cursor,
          query: currentWord,
        };
      }
    }
    return null;
  }

  // Fetch suggestions from the Google Input Tools API
  async getSuggestions(context) {
    const query = context.query;
    if (!query || query.length === 0) {
      this.currentSuggestions = [];
      return [];
    }

    if (query === ".") {
      this.currentSuggestions = ["।"];
      this.selectedIndex = 0;
      return this.currentSuggestions;
    }

    try {
      const params = new URLSearchParams({
        text: query,
        itc: 'hi-t-i0-und',
        num: '5',
        cp: '0',
        cs: '1',
        ie: 'utf-8',
        oe: 'utf-8',
        app: 'demopage'
      });

      if (this.cache[query]) {
        let data = this.cache[query]
        this.currentSuggestions = data;
        this.selectedIndex = 0;
        return this.currentSuggestions;
      }

      const response = await requestUrl({
        url: `${API_URL}?${params.toString()}`,
        method: 'GET',
      });

      if (response.status === 200 && response.json) {
        const data = response.json;

        // Google Input Tools API returns: [status, [[input, [suggestions]], ...]]
        if (data[0] === "SUCCESS" && data[1] && data[1][0] && data[1][0][1]) {
          this.currentSuggestions = data[1][0][1];
          this.selectedIndex = 0;
          this.cache[query] = this.currentSuggestions
          return this.currentSuggestions;
        }
      }

      this.currentSuggestions = [];
      return [];
    } catch (error) {
      console.error("Hindi Transliteration Error:", error);
      this.currentSuggestions = [];
      return [];
    }
  }

  // How to render each suggestion in the list
  renderSuggestion(suggestion, el) {
    el.setText(suggestion);

    // Highlight the selected suggestion
    const index = this.currentSuggestions.indexOf(suggestion);
    if (index === this.selectedIndex) {
      el.addClass('is-selected');
    } else {
      el.removeClass('is-selected');
    }
  }

  // Update visual selection in dropdown
  updateSelection() {
    const suggestionEls = this.suggestEl?.querySelectorAll('.suggestion-item');
    if (suggestionEls) {
      suggestionEls.forEach((el, index) => {
        if (index === this.selectedIndex) {
          el.addClass('is-selected');
        } else {
          el.removeClass('is-selected');
        }
      });
    }
  }

  // What to do when a suggestion is selected (by Enter, Tab, click, or space)
  selectSuggestion(suggestion, evt) {
    const activeEditor = this.app.workspace.activeEditor?.editor;
    if (!activeEditor || !this.context) return;

    // Replace the current word with the selected Hindi suggestion
    activeEditor.replaceRange(suggestion, this.context.start, this.context.end);

    // Add a space after the suggestion if it was selected via spacebar
    if (evt && evt.key === " ") {
      const newCursor = {
        line: this.context.start.line,
        ch: this.context.start.ch + suggestion.length
      };
      activeEditor.setCursor(newCursor);
      activeEditor.replaceSelection(" ");
    }

    this.close();
  }

  // Override to add custom styling
  open() {
    super.open();
    if (this.suggestEl) {
      this.suggestEl.addClass('hindi-suggestions');
    }
  }

  resetState() {
    this.currentSuggestions = [];
    this.selectedIndex = 0;
    this.cache = {}
  }
}

class HindiTransliterationPlugin extends Plugin {
  constructor() {
    super(...arguments);
    this.isHindiMode = false;
    this.statusBarItemEl = null;
    this.suggestionProvider = null;
  }

  async onload() {
    console.log('Loading Hindi Transliteration Plugin v2');

    // Add custom CSS for better dropdown styling
    this.addStyle();

    this.statusBarItemEl = this.addStatusBarItem();
    this.updateStatusBar();

    this.addRibbonIcon('languages', 'Toggle Hindi Typing', (evt) => {
      this.toggleHindiMode();
      new Notice(`Hindi typing ${this.isHindiMode ? 'enabled' : 'disabled'}`);
    });

    this.addCommand({
      id: 'toggle-hindi-transliteration',
      name: 'Toggle Hindi Typing',
      callback: () => {
        this.toggleHindiMode();
        new Notice(`Hindi typing ${this.isHindiMode ? 'enabled' : 'disabled'}`);
      },
    });

    // Register and store the suggestion provider
    this.suggestionProvider = new HindiSuggestionPopup(this.app, this);
    this.registerEditorSuggest(this.suggestionProvider);

    // Add reset command
    this.addCommand({
      id: "reset-hindi-transliteration",
      name: "Reset Hindi Transliteration",
      callback: () => {
        this.resetPluginState();
      },
    });

    // Optional: add ribbon icon to reset
    this.addRibbonIcon('reset', 'Reset Hindi Transliteration', () => {
      this.resetPluginState();
      new Notice('Hindi Transliteration plugin has been reset.');
    });
  }

  onunload() {
    console.log('Unloading Hindi Transliteration Plugin');
  }

  toggleHindiMode() {
    this.isHindiMode = !this.isHindiMode;
    this.updateStatusBar();
  }

  updateStatusBar() {
    if (this.statusBarItemEl) {
      this.statusBarItemEl.setText(this.isHindiMode ? 'हि' : 'EN');
      this.statusBarItemEl.setAttribute("aria-label", `Typing in ${this.isHindiMode ? 'Hindi' : 'English'}. Click to toggle.`);
      this.statusBarItemEl.onclick = () => {
        this.toggleHindiMode();
        new Notice(`Hindi typing ${this.isHindiMode ? 'enabled' : 'disabled'}`);
      };

      // Add visual styling to indicate mode
      if (this.isHindiMode) {
        this.statusBarItemEl.addClass('hindi-mode-active');
      } else {
        this.statusBarItemEl.removeClass('hindi-mode-active');
      }
    }
  }


  /**
   * Fully resets plugin state:
   * - Clears suggestion cache
   * - Turns off Hindi typing mode
   * - Updates UI
   */
  resetPluginState() {
    if (this.suggestionProvider) {
      this.suggestionProvider.resetState()
    }

    this.updateStatusBar();

    new Notice("Hindi Transliteration plugin state has been reset.");
    console.log("Hindi Transliteration: All caches and state cleared.");
  }

  // Add custom CSS for styling
  addStyle() {
    const style = document.createElement('style');
    style.textContent = `
.hindi-suggestions {
font-family: 'Noto Sans Devanagari', 'Arial Unicode MS', sans-serif;
font-size: 14px;
}

.hindi-suggestions .suggestion-item {
padding: 6px 12px;
cursor: pointer;
border-radius: 4px;
}

.hindi-suggestions .suggestion-item:hover,
.hindi-suggestions .suggestion-item.is-selected {
background-color: var(--background-modifier-hover);
}

.status-bar-item.hindi-mode-active {
background-color: var(--interactive-accent);
color: var(--text-on-accent);
border-radius: 4px;
padding: 2px 6px;
}
`;
    document.head.appendChild(style);
  }
}

module.exports = HindiTransliterationPlugin;

