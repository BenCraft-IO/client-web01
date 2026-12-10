/* ============================================================
   Benjir Alahi — BenCraft-IO
   Small, plain vanilla JS. No libraries, no build step.
   Everything below is commented so it is easy to read and edit.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 1. Preloader: count 0 -> 100, then fade away ---------- */
  var preloader = document.getElementById("preloader");
  var loadPct = document.getElementById("loadPct");
  var DURATION_MS = 1600; // how long the count-up takes
  var startTime = null;

  function tickPreloader(now) {
    if (startTime === null) startTime = now;
    var progress = Math.min((now - startTime) / DURATION_MS, 1);
    // Ease out: fast at first, slow near the end.
    var eased = 1 - Math.pow(1 - progress, 3);
    loadPct.textContent = String(Math.round(eased * 100));
    if (progress < 1) {
      requestAnimationFrame(tickPreloader);
    } else {
      finishPreloader();
    }
  }

  function finishPreloader() {
    preloader.classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("loaded");
    // Remove it from the page completely once the fade is done.
    window.setTimeout(function () { preloader.style.display = "none"; }, 800);
  }

  // Safety net: never trap the visitor on the preloader.
  window.setTimeout(function () {
    if (!document.body.classList.contains("loaded")) finishPreloader();
  }, 5000);
  requestAnimationFrame(tickPreloader);

  /* ---------- 2. Scroll progress: % + thin bar in the top bar ---------- */
  var scrollPct = document.getElementById("scrollPct");
  var progressFill = document.getElementById("progressFill");
  var ticking = false;

  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
    scrollPct.textContent = pct + "%";
    progressFill.style.width = pct + "%";
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  /* ---------- 3. Mode toggle: grey gradient <-> pure black ---------- */
  var modeToggle = document.getElementById("modeToggle");
  var MODE_KEY = "bencraft-mode";

  function applyMode(mode) {
    var isBlack = mode === "black";
    document.documentElement.classList.toggle("black-mode", isBlack);
    modeToggle.setAttribute("aria-pressed", String(isBlack));
  }

  // Remember the visitor's choice (fails silently on file:// in some browsers).
  try {
    var savedMode = window.localStorage.getItem(MODE_KEY);
    if (savedMode === "black" || savedMode === "grey") applyMode(savedMode);
  } catch (e) { /* no storage available — stay on the default grey mode */ }

  modeToggle.addEventListener("click", function () {
    var isBlack = !document.documentElement.classList.contains("black-mode");
    applyMode(isBlack ? "black" : "grey");
    try { window.localStorage.setItem(MODE_KEY, isBlack ? "black" : "grey"); } catch (e) { /* ignore */ }
  });

  /* ---------- 4. Live clock: Asia/Dhaka, ticking every second ---------- */
  var clock = document.getElementById("clock");
  var dhakaTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });

  function updateClock() { clock.textContent = dhakaTime.format(new Date()); }
  updateClock();
  window.setInterval(updateClock, 1000);

  /* ---------- 5. Reveal sections as they scroll into view ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    // Very old browser: show everything.
    revealItems.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- 6. Email copy button ---------- */
  var copyBtn = document.getElementById("copyEmail");
  var copiedNote = document.getElementById("copiedNote");
  var EMAIL = "benjiralahi.dev@gmail.com";
  var copyTimer = null;

  function showCopied() {
    copiedNote.textContent = "— copied ✓";
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () { copiedNote.textContent = ""; }, 2200);
  }

  function copyEmailFallback() {
    var ta = document.createElement("textarea");
    ta.value = EMAIL;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showCopied(); } catch (e) { /* copy failed */ }
    document.body.removeChild(ta);
  }

  copyBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(showCopied).catch(copyEmailFallback);
    } else {
      copyEmailFallback();
    }
  });

  /* ---------- 7. Back to top ---------- */
  document.getElementById("backToTop").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 8. Easter egg: the Do_not_open folder ---------- */
  var eggBtn = document.getElementById("eggBtn");
  var eggOverlay = document.getElementById("eggOverlay");
  var eggClose = document.getElementById("eggClose");
  var eggReplay = document.getElementById("eggReplay");
  var eggFact = document.getElementById("eggFact");
  var eggWindow = eggOverlay.querySelector(".egg-window");

  // Fun facts about Ben — all true, all his.
  var facts = [
    "Fun fact: I study Botany by day and build games by night. Plants and pixels both need patience.",
    "Fun fact: my AI companion is called RUHI. She remembers everything I tell her. Everything.",
    "Fun fact: I built a whole space shooter — Galaxy Striker — before I ever published an app.",
    "Fun fact: I run a Bangla quotes community called Kacer Shohor. Midnight feelings, neatly typeset.",
    "Fun fact: some of my games run in a terminal on my phone. No graphics card required."
  ];
  var factIndex = 0;

  function showEgg() {
    eggFact.textContent = facts[factIndex];
    eggOverlay.hidden = false;
    // Re-run the little pop animation each time it opens.
    eggWindow.style.animation = "none";
    void eggWindow.offsetWidth; // force a reflow so the animation restarts
    eggWindow.style.animation = "";
    eggClose.focus();
  }

  function hideEgg() { eggOverlay.hidden = true; }

  eggBtn.addEventListener("click", function () {
    factIndex = 0;
    showEgg();
  });

  // Replay: show the next fun fact.
  eggReplay.addEventListener("click", function () {
    factIndex = (factIndex + 1) % facts.length;
    showEgg();
  });

  eggClose.addEventListener("click", hideEgg);

  // Clicking the dark area around the window closes it.
  eggOverlay.addEventListener("click", function (event) {
    if (event.target === eggOverlay) hideEgg();
  });

  // Escape closes it too.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !eggOverlay.hidden) hideEgg();
  });

  /* ---------- 9. Touch animation (original) ---------- */
  /* A warm glow that blooms over the hovered project row, a soft
     spotlight and fading embers that follow the pointer, and a small
     CLICK / OPEN label that rides beside it. Pointer effects run only
     for a fine pointer (mouse/trackpad) and never with reduced motion;
     on touch screens the row glow flashes briefly on tap instead. */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rowGlow = document.getElementById("rowGlow");
  var cursorGlow = document.getElementById("cursorGlow");
  var cursorLabel = document.getElementById("cursorLabel");
  var workList = document.querySelector(".work-list");
  var currentRow = null;

  function placeRowGlow(row) {
    currentRow = row;
    var rect = row.getBoundingClientRect();
    rowGlow.style.left = (rect.left - 14) + "px";
    rowGlow.style.top = (rect.top - rect.height * 0.25) + "px";
    rowGlow.style.width = (rect.width + 28) + "px";
    rowGlow.style.height = (rect.height * 1.5) + "px";
    rowGlow.classList.add("on");
  }
  function hideRowGlow() {
    currentRow = null;
    rowGlow.classList.remove("on");
  }

  if (workList) {
    workList.addEventListener("pointerover", function (event) {
      var link = event.target.closest(".work-row a");
      if (link) placeRowGlow(link);
    });
    workList.addEventListener("pointerleave", hideRowGlow);
    /* Touch: a brief glow on the tapped row. */
    workList.addEventListener("touchstart", function (event) {
      var link = event.target.closest(".work-row a");
      if (!link) return;
      placeRowGlow(link);
      setTimeout(hideRowGlow, 500);
    }, { passive: true });
  }

  /* Keep the glow glued to its row while the page scrolls. */
  var scrollTick = false;
  window.addEventListener("scroll", function () {
    if (!currentRow || scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      scrollTick = false;
      if (currentRow) placeRowGlow(currentRow);
    });
  }, { passive: true });

  if (finePointer && !reducedMotion) {
    var gx = -100, gy = -100, tx = -100, ty = -100;
    var glowRunning = false;
    var lastTrail = 0;

    function moveGlow() {
      gx += (tx - gx) * 0.16;
      gy += (ty - gy) * 0.16;
      cursorGlow.style.left = gx + "px";
      cursorGlow.style.top = gy + "px";
      if (glowRunning) requestAnimationFrame(moveGlow);
    }

    document.addEventListener("pointermove", function (event) {
      tx = event.clientX;
      ty = event.clientY;
      if (!glowRunning) {
        glowRunning = true;
        gx = tx;
        gy = ty;
        cursorGlow.classList.add("on");
        requestAnimationFrame(moveGlow);
      }

      /* Fading ember, throttled so it stays light. */
      var now = Date.now();
      if (now - lastTrail > 45) {
        lastTrail = now;
        var dot = document.createElement("span");
        dot.className = "trail-dot";
        dot.style.left = tx + "px";
        dot.style.top = ty + "px";
        document.body.appendChild(dot);
        setTimeout(function () { dot.remove(); }, 650);
      }

      /* Label rides beside the pointer over clickable things. */
      var rowLink = event.target.closest ? event.target.closest(".work-row a") : null;
      var anyLink = event.target.closest ? event.target.closest("a, button") : null;
      if (rowLink) {
        cursorLabel.textContent = "OPEN";
        cursorLabel.style.left = (tx + 22) + "px";
        cursorLabel.style.top = (ty + 22) + "px";
        cursorLabel.classList.add("on");
      } else if (anyLink) {
        cursorLabel.textContent = "CLICK";
        cursorLabel.style.left = (tx + 22) + "px";
        cursorLabel.style.top = (ty + 22) + "px";
        cursorLabel.classList.add("on");
      } else {
        cursorLabel.classList.remove("on");
      }
    }, { passive: true });

    /* Pointer left the window: park the glow and label. */
    document.documentElement.addEventListener("mouseleave", function () {
      glowRunning = false;
      cursorGlow.classList.remove("on");
      cursorLabel.classList.remove("on");
    });
  }

})();
