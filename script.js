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
     2. Romantic Indian Wedding Music Engine
        Plays assets/wedding-music.mp3 if provided; otherwise synthesizes
        a warm, auspicious Indian bansuri-flute + soft santoor & tanpura
        arrangement inspired by Raga Bhupali / Yaman (classic wedding mood)
        with delicate meend glides, gentle vibrato, and soft reverb.
     ------------------------------------------------------------------------ */
  let reverbNode = null;
  let melodyTimer = null;

  function createSoftReverb(ctx) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.4);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  function startAmbientSynth() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0;

      const dryGain = audioCtx.createGain();
      dryGain.gain.value = 0.72;
      const wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.38;

      reverbNode = createSoftReverb(audioCtx);
      masterGain.connect(dryGain);
      masterGain.connect(reverbNode);
      reverbNode.connect(wetGain);
      dryGain.connect(audioCtx.destination);
      wetGain.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    stopOscillators();

    // Warm Tanpura drone in D (Sa = D3, Pa = A3, Sa = D4) with gentle shimmer
    const droneFilter = audioCtx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 440;
    droneFilter.connect(masterGain);

    const droneVoices = [
      { f: 146.83, g: 0.095, type: "triangle" },
      { f: 146.98, g: 0.04, type: "sine" },
      { f: 220.0, g: 0.055, type: "sine" },
      { f: 293.66, g: 0.032, type: "sine" }
    ];

    droneVoices.forEach(({ f, g, type }) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      gain.gain.value = g;
      osc.connect(gain);
      gain.connect(droneFilter);
      osc.start();
      oscNodes.push(osc);
    });

    // Raga Bhupali / Yaman notes in D (Sa Re Ga Pa Dha Sa' Re' Ga')
    const N = {
      Sa: 293.66,
      Re: 329.63,
      Ga: 369.99,
      ma: 415.30, // tivra Ma for romantic Yaman color
      Pa: 440.00,
      Dha: 493.88,
      Ni: 554.37,
      SaH: 587.33,
      ReH: 659.25
    };

    // Expressive romantic wedding phrase sequence: [note, beats, glideFrom?]
    const phrase = [
      [N.Sa, 2.0, null],
      [N.Re, 1.5, N.Sa],
      [N.Ga, 2.5, N.Re],
      [N.Pa, 2.0, N.Ga],
      [N.Dha, 1.5, N.Pa],
      [N.Pa, 2.0, N.Dha],
      [N.Ga, 2.0, N.Pa],
      [N.Re, 2.5, N.Ga],
      [N.Sa, 3.0, N.Re],
      [N.Ga, 1.5, N.Sa],
      [N.ma, 1.5, N.Ga],
      [N.Pa, 2.5, N.ma],
      [N.Dha, 1.5, N.Pa],
      [N.Ni, 1.5, N.Dha],
      [N.SaH, 3.0, N.Ni],
      [N.ReH, 1.5, N.SaH],
      [N.SaH, 2.0, N.ReH],
      [N.Dha, 2.0, N.SaH],
      [N.Pa, 2.5, N.Dha],
      [N.Ga, 1.5, N.Pa],
      [N.Re, 2.0, N.Ga],
      [N.Sa, 3.5, N.Re]
    ];

    const beatMs = 760;
    let step = 0;

    function playSantoorPluck(freq, now) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.9);
    }

    function playBansuriNote(freq, durSec, glideFrom) {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const filt = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      const vib = audioCtx.createOscillator();
      const vibGain = audioCtx.createGain();

      osc.type = "sine";
      if (glideFrom) {
        osc.frequency.setValueAtTime(glideFrom, now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.16);
      } else {
        osc.frequency.setValueAtTime(freq, now);
      }

      // Gentle flute vibrato after attack
      vib.type = "sine";
      vib.frequency.value = 5.1;
      vibGain.gain.setValueAtTime(0.0, now);
      vibGain.gain.linearRampToValueAtTime(freq * 0.0055, now + 0.35);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      filt.type = "lowpass";
      filt.frequency.value = 1150;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.24);
      gain.gain.setValueAtTime(0.095, now + Math.max(0.3, durSec * 0.65));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.45);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      vib.start(now);
      osc.stop(now + durSec + 0.55);
      vib.stop(now + durSec + 0.55);
    }

    function scheduleNext() {
      if (!isPlaying || !audioCtx || !masterGain) return;
      const [freq, beats, glideFrom] = phrase[step % phrase.length];
      const durSec = (beats * beatMs) / 1000;
      const now = audioCtx.currentTime;

      playBansuriNote(freq, durSec, glideFrom);
      if (step % 2 === 0) {
        playSantoorPluck(freq, now + 0.04);
      }
      if (step % 4 === 0) {
        playSantoorPluck(N.Pa, now + durSec * 0.5);
      }

      step += 1;
      melodyTimer = window.setTimeout(scheduleNext, beats * beatMs);
    }

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.24, now + 1.2);

    scheduleNext();
    usingSynth = true;
  }

  function stopOscillators() {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
    }
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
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
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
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
