/* ==========================================================================
   Akriti & Suraj — Wedding Invitation Interactive Logic
   ========================================================================== */

(() => {
  "use strict";

  // Wedding target: 31 January 2027 (Magh 17, 2083 B.S.) — Nepal Time (UTC+5:45)
  const WEDDING_TIMESTAMP = new Date("2027-01-31T00:00:00+05:45").getTime();

  const coverScreen = document.getElementById("cover-screen");
  const invitationShell = document.getElementById("invitation-shell");
  const openBtn = document.getElementById("open-invitation-btn");
  const closeBtn = document.getElementById("close-to-cover-btn");
  const musicBtn = document.getElementById("music-toggle-btn");
  const musicLabel = document.getElementById("music-toggle-label");
  const musicIconOff = document.getElementById("music-icon-off");
  const musicIconOn = document.getElementById("music-icon-on");
  const eqBars = document.getElementById("music-eq-bars");
  const backToTopBtn = document.getElementById("back-to-top-btn");
  const audioEl = document.getElementById("wedding-audio");

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  let isPlaying = false;
  let usingSynth = false;
  let audioCtx = null;
  let masterGain = null;
  let chimeTimer = null;
  let oscNodes = [];

  /* ------------------------------------------------------------------------
     1. Live Countdown Timer
     ------------------------------------------------------------------------ */
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = Math.max(0, WEDDING_TIMESTAMP - Date.now());
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (cdDays) cdDays.textContent = String(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMins) cdMins.textContent = pad2(mins);
    if (cdSecs) cdSecs.textContent = pad2(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     2. Soft Ambient Wedding Music Engine
        Plays assets/wedding-music.mp3 if provided; otherwise gracefully
        synthesizes a serene, gentle Indian tanpura + soft chime melody
        inspired by Raga Yaman using the Web Audio API.
     ------------------------------------------------------------------------ */
  function startAmbientSynth() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    // Clear existing oscillators if any
    stopOscillators();

    // Warm tanpura drone in D (Sa = D3 146.83 Hz, Pa = A3 220 Hz, Sa = D4 293.66 Hz)
    const droneFreqs = [
      { f: 146.83, g: 0.10, type: "sine" },
      { f: 220.0, g: 0.05, type: "triangle" },
      { f: 293.66, g: 0.04, type: "sine" }
    ];

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 480;
    filter.connect(masterGain);

    droneFreqs.forEach(({ f, g, type }) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      gain.gain.value = g;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      oscNodes.push(osc);
    });

    // Gentle Raga Yaman notes for delicate harp/santoor-like plucks
    const yamanNotes = [293.66, 329.63, 369.99, 415.30, 440.0, 493.88, 554.37, 587.33];
    const motif = [0, 2, 4, 5, 4, 2, 1, 0, 4, 6, 7, 5, 4, 2];
    let step = 0;

    function pluckNote() {
      if (!isPlaying || !audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;
      const freq = yamanNotes[motif[step % motif.length]];
      step += 1;

      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.075, now + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    }

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.18, now + 1.4);

    pluckNote();
    chimeTimer = window.setInterval(pluckNote, 2600);
    usingSynth = true;
  }

  function stopOscillators() {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
    oscNodes.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (_) {}
    });
    oscNodes = [];
  }

  function stopAmbientSynth() {
    if (!audioCtx || !masterGain) return;
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    setTimeout(stopOscillators, 500);
  }

  function updateMusicUI() {
    if (!musicBtn) return;
    if (isPlaying) {
      musicBtn.classList.remove("is-muted");
      musicBtn.classList.add("is-playing");
      musicBtn.setAttribute("aria-label", "Mute wedding music");
      if (musicLabel) musicLabel.textContent = "Music Playing";
      if (musicIconOff) musicIconOff.classList.add("is-hidden");
      if (musicIconOn) musicIconOn.classList.remove("is-hidden");
      if (eqBars) eqBars.classList.remove("is-hidden");
    } else {
      musicBtn.classList.remove("is-playing");
      musicBtn.classList.add("is-muted");
      musicBtn.setAttribute("aria-label", "Play wedding music");
      if (musicLabel) musicLabel.textContent = "Music Off";
      if (musicIconOn) musicIconOn.classList.add("is-hidden");
      if (musicIconOff) musicIconOff.classList.remove("is-hidden");
      if (eqBars) eqBars.classList.add("is-hidden");
    }
  }

  async function playMusic() {
    isPlaying = true;
    updateMusicUI();

    if (audioEl && audioEl.getAttribute("src")) {
      try {
        await audioEl.play();
        usingSynth = false;
        return;
      } catch (_) {
        // File missing or blocked — fall back seamlessly to soft ambient synth
      }
    }
    startAmbientSynth();
  }

  function pauseMusic() {
    isPlaying = false;
    updateMusicUI();
    if (audioEl) {
      try {
        audioEl.pause();
      } catch (_) {}
    }
    if (usingSynth || audioCtx) {
      stopAmbientSynth();
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Falling Petals Generator
     ------------------------------------------------------------------------ */
  const PETAL_COLORS = ["#D9A23A", "#E6B94F", "#8E2B3C", "#A8505E", "#D8B26A", "#C47F2C"];

  function populatePetals(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container || container.childElementCount > 0) return;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = i % 3 === 0 ? "petal round" : "petal";
      const x = Math.round(((i * 37) % 94) + 3);
      const size = (8 + (i % 5) * 1.6).toFixed(1);
      const duration = (9.5 + (i % 6) * 1.4).toFixed(1);
      const delay = ((i * 1.15) % 10).toFixed(2);
      const drift = (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10);
      const color = PETAL_COLORS[i % PETAL_COLORS.length];

      span.style.setProperty("--x", `${x}%`);
      span.style.setProperty("--s", `${size}px`);
      span.style.setProperty("--t", `${duration}s`);
      span.style.setProperty("--d", `${delay}s`);
      span.style.setProperty("--w", `${drift}px`);
      span.style.setProperty("--c", color);

      frag.appendChild(span);
    }
    container.appendChild(frag);
  }

  populatePetals("petals-cover", 14);
  populatePetals("petals-families", 9);
  populatePetals("petals-celebrations", 12);
  populatePetals("petals-footer", 7);

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function initScrollReveals() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Cover <-> Main Invitation Transitions
     ------------------------------------------------------------------------ */
  function openInvitation() {
    coverScreen.classList.add("is-leaving");
    playMusic();

    window.setTimeout(() => {
      coverScreen.classList.add("is-hidden");
      coverScreen.classList.remove("is-leaving");
      invitationShell.classList.remove("is-hidden");
      musicBtn.classList.remove("is-hidden");
      window.scrollTo({ top: 0, behavior: "instant" });
      initScrollReveals();
    }, 360);
  }

  function closeToCover() {
    pauseMusic();
    invitationShell.classList.add("is-hidden");
    musicBtn.classList.add("is-hidden");
    backToTopBtn.classList.remove("is-visible");
    coverScreen.classList.remove("is-hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (openBtn) openBtn.addEventListener("click", openInvitation);
  if (closeBtn) closeBtn.addEventListener("click", closeToCover);

  /* ------------------------------------------------------------------------
     6. Back to Top Button Visibility & Action
     ------------------------------------------------------------------------ */
  window.addEventListener(
    "scroll",
    () => {
      if (!backToTopBtn || invitationShell.classList.contains("is-hidden")) return;
      if (window.scrollY > 380) {
        backToTopBtn.classList.add("is-visible");
      } else {
        backToTopBtn.classList.remove("is-visible");
      }
    },
    { passive: true }
  );

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
