(() => {
  "use strict";

  const DEFAULT_SETTINGS = {
    enabled: true,
    mode: "onEnd", // "onEnd" | "timer"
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

  const SPONSORED_LABELS = new Set([
    "sponsored",
    "paid partnership",
    "ad",
    "advertisement",
    "publicidad",
    "sponsorisé",
    "gesponsert",
    "patrocinado",
    "sponsorizzato",
    "реклама",
    "広告",
    "광고"
  ]);

  let settings = { ...DEFAULT_SETTINGS };
  let stats = { ...DEFAULT_STATS };

  let activeVideo = null;
  let lastTime = 0;
  let completedLoops = 0;
  let scrollCooldownUntil = 0;
  let pendingScrollTimer = null;
  let fixedModeTimer = null;
  let adRecheckTimer = null;
  let badgeEl = null;

  // WeakSets prevent duplicate counting or repeated ad scans without memory leaks
  const countedVideos = new WeakSet();
  const skippedAdVideos = new WeakSet();

  // Safety breaker to prevent infinite rapid-skip loops if DOM changes unexpectedly
  let recentSkipTimestamps = [];

  function isReelsPage() {
    const path = window.location.pathname;
    return path.startsWith("/reels") || path.startsWith("/reel/");
  }

  function isUserTyping() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      el.isContentEditable ||
      el.getAttribute("role") === "textbox"
    );
  }

  function getVisibleArea(rect) {
    const xOverlap = Math.max(
      0,
      Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
    );
    const yOverlap = Math.max(
      0,
      Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
    );
    return xOverlap * yOverlap;
  }

  function findActiveVideo() {
    const videos = document.getElementsByTagName("video");
    let bestVideo = null;
    let bestArea = 0;

    for (let i = 0; i < videos.length; i++) {
      const video = videos[i];
      const rect = video.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 100) continue;
      const area = getVisibleArea(rect);
      if (area > bestArea) {
        bestArea = area;
        bestVideo = video;
      }
    }
    return bestVideo;
  }

  function findReelContainer(video) {
    if (!video) return null;
    const article = video.closest("article");
    if (article) return article;

    // Walk up at most 10 levels to find the single-reel card container
    let node = video.parentElement;
    let best = video.parentElement;
    for (let depth = 0; depth < 10 && node && node !== document.body; depth++) {
      const videoCount = node.getElementsByTagName("video").length;
      if (videoCount > 1) break;
      best = node;
      node = node.parentElement;
    }
    return best;
  }

  function isSponsoredReel(video) {
    const container = findReelContainer(video);
    if (!container) return false;

    // Fast attribute check for ad links or aria labels
    if (
      container.querySelector(
        'a[href*="/ads/"], a[href*="ad_id="], [aria-label="Sponsored"]'
      )
    ) {
      return true;
    }

    // Scoped check of small text nodes (<span>, <a>) inside this single Reel only
    const candidates = container.querySelectorAll("span, a");
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      // Skip containers with nested elements to avoid reading huge text blocks
      if (el.childElementCount > 0) continue;
      const text = (el.textContent || "").trim().toLowerCase();
      if (!text || text.length > 24) continue;
      if (SPONSORED_LABELS.has(text)) {
        return true;
      }
    }

    return false;
  }

  function findScrollableAncestor(el) {
    let node = el ? el.parentElement : null;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = window.getComputedStyle(node);
      const overflowY = style.overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        node.scrollHeight > node.clientHeight + 50
      ) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  }

  function saveStats() {
    chrome.storage.local.set({
      reelsWatched: stats.reelsWatched,
      adsSkipped: stats.adsSkipped,
      limitReached: stats.limitReached
    });
  }

  function clearPendingTimers() {
    if (pendingScrollTimer) {
      clearTimeout(pendingScrollTimer);
      pendingScrollTimer = null;
    }
    if (fixedModeTimer) {
      clearTimeout(fixedModeTimer);
      fixedModeTimer = null;
    }
    if (adRecheckTimer) {
      clearTimeout(adRecheckTimer);
      adRecheckTimer = null;
    }
  }

  function resetVideoTracking() {
    lastTime = 0;
    completedLoops = 0;
  }

  function canRapidSkip() {
    const now = Date.now();
    recentSkipTimestamps = recentSkipTimestamps.filter((ts) => now - ts < 6000);
    if (recentSkipTimestamps.length >= 5) return false;
    recentSkipTimestamps.push(now);
    return true;
  }

  function scrollToNextReel(isAdSkip = false) {
    if (!isReelsPage() || document.hidden) return;
    if (!isAdSkip && !settings.enabled) return;
    if (!isAdSkip && settings.pauseOnTyping && isUserTyping()) return;

    const now = Date.now();
    if (now < scrollCooldownUntil) return;
    scrollCooldownUntil = now + (isAdSkip ? 900 : 1400);

    clearPendingTimers();

    const currentVideo = activeVideo || findActiveVideo();
    if (currentVideo) {
      const currentRect = currentVideo.getBoundingClientRect();
      const videos = Array.from(document.getElementsByTagName("video"))
        .filter((v) => {
          const r = v.getBoundingClientRect();
          return r.width >= 100 && r.height >= 100 && r.top > currentRect.top + 80;
        })
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);

      if (videos.length > 0) {
        videos[0].scrollIntoView({ behavior: "smooth", block: "center" });
        resetVideoTracking();
        return;
      }

      const container = findScrollableAncestor(currentVideo);
      if (container) {
        container.scrollBy({ top: container.clientHeight, behavior: "smooth" });
        resetVideoTracking();
        return;
      }
    }

    window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        code: "ArrowDown",
        keyCode: 40,
        which: 40,
        bubbles: true,
        cancelable: true
      })
    );
    resetVideoTracking();
  }

  function checkStopLimitBeforeScroll() {
    if (!settings.stopAfterEnabled) return false;
    const limit = Math.max(1, Number(settings.stopAfterCount) || 20);
    if (stats.reelsWatched >= limit) {
      stats.limitReached = true;
      settings.enabled = false;
      clearPendingTimers();
      chrome.storage.sync.set({ enabled: false });
      saveStats();
      renderBadgeState();
      return true;
    }
    return false;
  }

  function scheduleScrollAfterDelay() {
    if (pendingScrollTimer) return;
    if (checkStopLimitBeforeScroll()) return;

    const delayMs = Math.max(0, Number(settings.delaySeconds) || 0) * 1000;
    pendingScrollTimer = setTimeout(() => {
      pendingScrollTimer = null;
      if (!checkStopLimitBeforeScroll()) {
        scrollToNextReel(false);
      }
    }, delayMs);
  }

  function scheduleFixedTimer() {
    if (fixedModeTimer) clearTimeout(fixedModeTimer);
    if (!settings.enabled || settings.mode !== "timer" || !isReelsPage()) return;
    const intervalMs = Math.max(2, Number(settings.timerSeconds) || 10) * 1000;
    fixedModeTimer = setTimeout(() => {
      fixedModeTimer = null;
      if (activeVideo && !activeVideo.paused) {
        if (!checkStopLimitBeforeScroll()) {
          scrollToNextReel(false);
        }
      } else {
        scheduleFixedTimer();
      }
    }, intervalMs);
  }

  function handleVideoEnded() {
    if (!settings.enabled || settings.mode !== "onEnd" || !isReelsPage()) return;
    if (Date.now() < scrollCooldownUntil) return;
    if (settings.pauseOnTyping && isUserTyping()) return;

    completedLoops += 1;
    if (completedLoops >= (Number(settings.loopsBeforeScroll) || 1)) {
      scheduleScrollAfterDelay();
    }
  }

  function trySkipIfAd(video) {
    if (!video || !settings.skipAds || !settings.enabled) return false;
    if (skippedAdVideos.has(video)) return true;

    if (isSponsoredReel(video)) {
      skippedAdVideos.add(video);
      if (canRapidSkip()) {
        stats.adsSkipped += 1;
        saveStats();
        renderBadgeState();
        clearPendingTimers();
        pendingScrollTimer = setTimeout(() => {
          pendingScrollTimer = null;
          scrollToNextReel(true);
        }, 200);
      }
      return true;
    }
    return false;
  }

  function countReelIfNew(video) {
    if (!video || countedVideos.has(video) || skippedAdVideos.has(video)) return;
    countedVideos.add(video);
    stats.reelsWatched += 1;
    stats.limitReached = false;
    saveStats();
    renderBadgeState();
  }

  function attachVideo(video) {
    if (activeVideo === video) return;

    if (activeVideo) {
      activeVideo.removeEventListener("ended", handleVideoEnded);
    }

    activeVideo = video;
    resetVideoTracking();
    clearPendingTimers();

    if (!activeVideo) return;

    activeVideo.addEventListener("ended", handleVideoEnded);

    // Check immediately for sponsored ad
    if (trySkipIfAd(activeVideo)) {
      return;
    }

    // One lightweight follow-up check after 500ms in case Instagram hydrates the "Sponsored" label slightly late
    const targetVideo = activeVideo;
    adRecheckTimer = setTimeout(() => {
      adRecheckTimer = null;
      if (activeVideo !== targetVideo) return;
      if (trySkipIfAd(targetVideo)) return;
      countReelIfNew(targetVideo);
    }, 500);

    if (settings.enabled && settings.mode === "timer") {
      scheduleFixedTimer();
    }
  }

  function tick() {
    updateBadgeVisibility();

    if (!isReelsPage()) {
      if (activeVideo) attachVideo(null);
      return;
    }

    const current = findActiveVideo();
    if (current !== activeVideo) {
      attachVideo(current);
    }

    if (!settings.enabled || !activeVideo) return;
    if (document.hidden) return;
    if (settings.pauseOnTyping && isUserTyping()) return;
    if (activeVideo.paused) return;

    if (settings.mode === "timer") {
      if (!fixedModeTimer && Date.now() >= scrollCooldownUntil) {
        scheduleFixedTimer();
      }
      return;
    }

    const duration = activeVideo.duration;
    const currentTime = activeVideo.currentTime;

    if (!Number.isFinite(duration) || duration <= 0.5) return;

    const now = Date.now();
    if (now < scrollCooldownUntil) {
      lastTime = currentTime;
      return;
    }

    const loopedBack =
      lastTime >= duration * 0.85 && currentTime < lastTime - 0.8;
    const reachedEnd =
      currentTime >= duration - 0.3 && lastTime < duration - 0.3;

    if (loopedBack || reachedEnd) {
      completedLoops += 1;
      if (completedLoops >= (Number(settings.loopsBeforeScroll) || 1)) {
        scheduleScrollAfterDelay();
      }
    }

    lastTime = currentTime;
  }

  // --- Floating status pill ---
  function toggleEnabledFromUI() {
    const nextState = !settings.enabled;
    // If re-enabling after reaching the stop-after-N limit, reset counter automatically
    if (nextState && stats.limitReached) {
      stats.reelsWatched = 0;
      stats.limitReached = false;
      saveStats();
    }
    settings.enabled = nextState;
    chrome.storage.sync.set({ enabled: nextState });
    if (!nextState) clearPendingTimers();
    renderBadgeState();
  }

  function createBadge() {
    if (badgeEl) return;
    badgeEl = document.createElement("button");
    badgeEl.id = "ig-reels-autoscroll-badge";
    badgeEl.type = "button";
    badgeEl.title = "Click to toggle Auto-Scroll (Alt+S)";
    Object.assign(badgeEl.style, {
      position: "fixed",
      right: "20px",
      bottom: "20px",
      zIndex: "999999",
      display: "none",
      alignItems: "center",
      gap: "8px",
      padding: "8px 14px",
      borderRadius: "999px",
      border: "1px solid rgba(255,255,255,0.16)",
      background: "rgba(18, 18, 22, 0.88)",
      color: "#ffffff",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontSize: "12px",
      fontWeight: "600",
      letterSpacing: "0.2px",
      cursor: "pointer",
      backdropFilter: "blur(8px)",
      boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
      transition: "transform 0.15s ease, opacity 0.2s ease"
    });

    const dot = document.createElement("span");
    dot.id = "ig-reels-autoscroll-dot";
    Object.assign(dot.style, {
      width: "8px",
      height: "8px",
      borderRadius: "50%",
      display: "inline-block"
    });

    const label = document.createElement("span");
    label.id = "ig-reels-autoscroll-label";

    badgeEl.appendChild(dot);
    badgeEl.appendChild(label);

    badgeEl.addEventListener("click", toggleEnabledFromUI);
    badgeEl.addEventListener("mouseenter", () => {
      badgeEl.style.transform = "scale(1.04)";
    });
    badgeEl.addEventListener("mouseleave", () => {
      badgeEl.style.transform = "scale(1)";
    });

    document.body.appendChild(badgeEl);
    renderBadgeState();
  }

  function renderBadgeState() {
    if (!badgeEl) return;
    const dot = badgeEl.querySelector("#ig-reels-autoscroll-dot");
    const label = badgeEl.querySelector("#ig-reels-autoscroll-label");
    if (!dot || !label) return;

    const countText = settings.stopAfterEnabled
      ? `${stats.reelsWatched}/${settings.stopAfterCount}`
      : `${stats.reelsWatched}`;

    if (stats.limitReached && !settings.enabled) {
      dot.style.background = "#f59e0b";
      dot.style.boxShadow = "0 0 8px #f59e0b";
      label.textContent = `Limit Reached (${countText}) · Click to Resume`;
    } else if (settings.enabled) {
      dot.style.background = "#22c55e";
      dot.style.boxShadow = "0 0 8px #22c55e";
      const modeSuffix =
        settings.mode === "timer" ? ` (${settings.timerSeconds}s)` : "";
      label.textContent = `Auto-Scroll: ON${modeSuffix} · ${countText}`;
    } else {
      dot.style.background = "#71717a";
      dot.style.boxShadow = "none";
      label.textContent = `Auto-Scroll: OFF · ${countText}`;
    }
  }

  function updateBadgeVisibility() {
    if (!badgeEl && document.body) {
      createBadge();
    }
    if (!badgeEl) return;
    const shouldShow = settings.showBadge && isReelsPage();
    badgeEl.style.display = shouldShow ? "inline-flex" : "none";
  }

  // --- Keyboard shortcut: Alt + S ---
  window.addEventListener("keydown", (e) => {
    if (e.altKey && e.key.toLowerCase() === "s" && isReelsPage() && !isUserTyping()) {
      e.preventDefault();
      toggleEnabledFromUI();
    }
  });

  // --- Storage sync ---
  function loadInitialState() {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
      settings = { ...DEFAULT_SETTINGS, ...stored };
      chrome.storage.local.get(DEFAULT_STATS, (storedStats) => {
        stats = { ...DEFAULT_STATS, ...storedStats };
        renderBadgeState();
        updateBadgeVisibility();
      });
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync") {
      for (const [key, change] of Object.entries(changes)) {
        settings[key] = change.newValue;
      }
      if (changes.enabled && changes.enabled.newValue === true && stats.limitReached) {
        stats.reelsWatched = 0;
        stats.limitReached = false;
        saveStats();
      }
      clearPendingTimers();
      renderBadgeState();
      updateBadgeVisibility();
    } else if (area === "local") {
      for (const [key, change] of Object.entries(changes)) {
        if (key in stats) stats[key] = change.newValue;
      }
      renderBadgeState();
    }
  });

  loadInitialState();
  setInterval(tick, 300);
})();
