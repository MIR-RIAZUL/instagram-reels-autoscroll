(() => {
  "use strict";

  const DEFAULT_SETTINGS = {
    enabled: true,
    mode: "onEnd",
    delaySeconds: 0.4,
    timerSeconds: 10,
    loopsBeforeScroll: 1,
    skipAds: true,
    stopAfterEnabled: false,
    stopAfterCount: 20,
    pauseOnTyping: true,
    showBadge: true
  };

  const DEFAULT_STATS = {
    reelsWatched: 0,
    adsSkipped: 0,
    limitReached: false
  };

  const els = {
    enabled: document.getElementById("enabled"),
    reelsWatched: document.getElementById("reelsWatched"),
    adsSkipped: document.getElementById("adsSkipped"),
    resetStatsBtn: document.getElementById("resetStatsBtn"),
    segButtons: Array.from(document.querySelectorAll(".seg-btn")),
    onEndSettings: document.getElementById("onEndSettings"),
    timerSettings: document.getElementById("timerSettings"),
    loopsBeforeScroll: document.getElementById("loopsBeforeScroll"),
    delaySeconds: document.getElementById("delaySeconds"),
    timerSeconds: document.getElementById("timerSeconds"),
    skipAds: document.getElementById("skipAds"),
    stopAfterEnabled: document.getElementById("stopAfterEnabled"),
    stopAfterCount: document.getElementById("stopAfterCount"),
    pauseOnTyping: document.getElementById("pauseOnTyping"),
    showBadge: document.getElementById("showBadge"),
    statusText: document.getElementById("statusText")
  };

  let currentMode = DEFAULT_SETTINGS.mode;
  let statusTimer = null;

  function showSaved(msg = "Saved") {
    els.statusText.textContent = msg;
    els.statusText.classList.add("visible");
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.statusText.classList.remove("visible");
    }, 1200);
  }

  function setModeUI(mode) {
    currentMode = mode;
    els.segButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    els.onEndSettings.classList.toggle("hidden", mode !== "onEnd");
    els.timerSettings.classList.toggle("hidden", mode !== "timer");
  }

  function syncStopAfterInputState() {
    els.stopAfterCount.disabled = !els.stopAfterEnabled.checked;
  }

  function saveSettings() {
    syncStopAfterInputState();
    const next = {
      enabled: els.enabled.checked,
      mode: currentMode,
      loopsBeforeScroll: Math.max(1, parseInt(els.loopsBeforeScroll.value, 10) || 1),
      delaySeconds: Math.min(5, Math.max(0, parseFloat(els.delaySeconds.value) || 0)),
      timerSeconds: Math.min(120, Math.max(3, parseInt(els.timerSeconds.value, 10) || 10)),
      skipAds: els.skipAds.checked,
      stopAfterEnabled: els.stopAfterEnabled.checked,
      stopAfterCount: Math.min(500, Math.max(1, parseInt(els.stopAfterCount.value, 10) || 20)),
      pauseOnTyping: els.pauseOnTyping.checked,
      showBadge: els.showBadge.checked
    };
    chrome.storage.sync.set(next, () => showSaved("Saved"));
  }

  function renderStats(stats) {
    els.reelsWatched.textContent = String(stats.reelsWatched || 0);
    els.adsSkipped.textContent = String(stats.adsSkipped || 0);
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
    const s = { ...DEFAULT_SETTINGS, ...stored };
    els.enabled.checked = s.enabled;
    els.loopsBeforeScroll.value = String(s.loopsBeforeScroll);
    els.delaySeconds.value = String(s.delaySeconds);
    els.timerSeconds.value = String(s.timerSeconds);
    els.skipAds.checked = s.skipAds;
    els.stopAfterEnabled.checked = s.stopAfterEnabled;
    els.stopAfterCount.value = String(s.stopAfterCount);
    els.pauseOnTyping.checked = s.pauseOnTyping;
    els.showBadge.checked = s.showBadge;
    setModeUI(s.mode);
    syncStopAfterInputState();
  });

  chrome.storage.local.get(DEFAULT_STATS, renderStats);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") {
      if (changes.reelsWatched) {
        els.reelsWatched.textContent = String(changes.reelsWatched.newValue || 0);
      }
      if (changes.adsSkipped) {
        els.adsSkipped.textContent = String(changes.adsSkipped.newValue || 0);
      }
    } else if (area === "sync" && changes.enabled) {
      els.enabled.checked = Boolean(changes.enabled.newValue);
    }
  });

  els.resetStatsBtn.addEventListener("click", () => {
    chrome.storage.local.set(DEFAULT_STATS, () => {
      renderStats(DEFAULT_STATS);
      showSaved("Reset");
    });
  });

  els.segButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setModeUI(btn.dataset.mode);
      saveSettings();
    });
  });

  [
    els.enabled,
    els.loopsBeforeScroll,
    els.delaySeconds,
    els.timerSeconds,
    els.skipAds,
    els.stopAfterEnabled,
    els.stopAfterCount,
    els.pauseOnTyping,
    els.showBadge
  ].forEach((input) => {
    input.addEventListener("change", saveSettings);
  });
})();
