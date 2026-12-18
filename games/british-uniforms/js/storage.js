/* Shared web/native save identity and migration. */
(function (global) {
  'use strict';
  var KEY = 'uniform-color-british-army-history_v1';

  function isGameSave(value) {
    try {
      var state = JSON.parse(value);
      if (!state || typeof state.lang !== 'string' || typeof state.sound !== 'boolean' ||
          typeof state.voice !== 'boolean' || !state.eras || !state.eras.b1704 || !state.eras.b2020) return false;
      return Object.keys(state.eras).every(function (id) {
        var era = state.eras[id];
        return /^b\d{4}$/.test(id) && era && Array.isArray(era.p) &&
          era.p.every(function (part) { return typeof part === 'string'; }) &&
          typeof era.done === 'boolean' && typeof era.stars === 'number';
      });
    } catch (error) { return false; }
  }

  async function read(store) {
    try {
      var current = await store.get({ key: KEY });
      var hasCurrent = current.value !== null && current.value !== undefined;
      if (hasCurrent && !isGameSave(current.value)) return current.value;
      // Recognize previous saves by this game's era schema, so obsolete brand
      // identifiers never remain in the active configuration or shipped code.
      var entries = await store.keys();
      for (var i = 0; i < entries.keys.length; i++) {
        var previousKey = entries.keys[i];
        if (previousKey === KEY) continue;
        var previous = await store.get({ key: previousKey });
        if (!isGameSave(previous.value)) continue;
        if (hasCurrent) {
          try { await store.remove({ key: previousKey }); }
          catch (error) { console.warn('Previous game save could not be removed:', error); }
          continue;
        }
        try {
          await store.set({ key: KEY, value: previous.value });
          // Remove the previous entry only after the replacement is persisted.
          await store.remove({ key: previousKey });
        } catch (error) { console.warn('Game save migration could not finish:', error); }
        return previous.value;
      }
      return hasCurrent ? current.value : null;
    } catch (error) { console.warn('Game save could not be read:', error); }
    return current && current.value !== undefined ? current.value : null;
  }

  global.GAME_STORAGE = {
    key: KEY,
    read: read,
    readWeb: function () {
      return read({
        get: function (entry) { return { value: global.localStorage.getItem(entry.key) }; },
        set: function (entry) { global.localStorage.setItem(entry.key, entry.value); },
        remove: function (entry) { global.localStorage.removeItem(entry.key); },
        keys: function () {
          var keys = [];
          for (var i = 0; i < global.localStorage.length; i++) keys.push(global.localStorage.key(i));
          return { keys: keys };
        }
      });
    }
  };
})(window);
