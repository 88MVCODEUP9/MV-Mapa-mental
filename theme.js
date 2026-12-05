(function () {
  'use strict';

  var DB_NAME = 'nexus-mind';
  var STORE = 'kv';
  var KEY = 'nexus.settings';

  function applyTheme(theme) {
    var value = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = value;
    document.documentElement.style.colorScheme = value;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', value === 'light' ? '#f5f7fb' : '#070b16');
  }

  function readSettings() {
    return new Promise(function (resolve) {
      try {
        var request = indexedDB.open(DB_NAME, 1);
        request.onsuccess = function () {
          var tx = request.result.transaction(STORE, 'readonly');
          var get = tx.objectStore(STORE).get(KEY);
          get.onsuccess = function () { resolve(get.result || {}); };
          get.onerror = function () { resolve({}); };
        };
        request.onerror = function () { resolve({}); };
      } catch (_) { resolve({}); }
    }).then(function (settings) {
      if (settings.theme) return settings;
      try { return Object.assign({}, JSON.parse(localStorage.getItem(KEY) || '{}'), settings); } catch (_) { return settings; }
    });
  }

  function saveTheme(theme) {
    readSettings().then(function (settings) {
      settings.theme = theme;
      try {
        var request = indexedDB.open(DB_NAME, 1);
        request.onsuccess = function () {
          request.result.transaction(STORE, 'readwrite').objectStore(STORE).put(settings, KEY);
        };
      } catch (_) {}
      try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) {}
    });
  }

  function createThemeControl(container) {
    if (container.querySelector('[data-theme-setting]')) return;
    var card = document.createElement('section');
    card.className = 'card card-pad setting-card theme-setting-card';
    card.dataset.themeSetting = 'true';
    card.innerHTML = '<h3>Aparência</h3>' +
      '<div class="theme-choice" role="group" aria-label="Tema da interface">' +
      '<button type="button" class="theme-choice-btn" data-theme-choice="light">☼ <span>Claro</span></button>' +
      '<button type="button" class="theme-choice-btn" data-theme-choice="dark">☾ <span>Escuro</span></button>' +
      '</div>' +
      '<p class="field-help">Escolha como o mapa mental aparece neste dispositivo.</p>';
    var editorCard = container.querySelector('.setting-card');
    container.insertBefore(card, editorCard || container.firstChild);
    card.addEventListener('click', function (event) {
      var button = event.target.closest('[data-theme-choice]');
      if (!button) return;
      var theme = button.dataset.themeChoice;
      applyTheme(theme);
      saveTheme(theme);
      updateThemeButtons(card, theme);
    });
    readSettings().then(function (settings) { updateThemeButtons(card, settings.theme || 'dark'); });
  }

  function updateThemeButtons(card, theme) {
    card.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      var active = button.dataset.themeChoice === theme;
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  applyTheme('dark');
  readSettings().then(function (settings) { applyTheme(settings.theme || 'dark'); });
  function watchSettings() {
    var observer = new MutationObserver(function () {
      var settings = document.querySelector('.dash-inner.settings');
      if (settings) createThemeControl(settings);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    var currentSettings = document.querySelector('.dash-inner.settings');
    if (currentSettings) createThemeControl(currentSettings);
  }
  if (document.body) watchSettings();
  else document.addEventListener('DOMContentLoaded', watchSettings, { once: true });
  document.addEventListener('click', function (event) {
    if (event.target.closest('.setting-foot button')) {
      setTimeout(function () { applyTheme('dark'); saveTheme('dark'); }, 0);
    }
    if (event.target.closest('.setting-row .switch')) {
      var currentTheme = document.documentElement.dataset.theme || 'dark';
      setTimeout(function () { saveTheme(currentTheme); }, 40);
    }
  });
}());
