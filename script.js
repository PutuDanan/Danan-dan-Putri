/* ============================================================
   ALDO & CELINE WEDDING INVITATION — script.js
   Vanilla JS: Particles, Countdown, RSVP, Scroll, Animations
   ============================================================ */

"use strict";

/* ============================================================
   1. PARTICLES (sparkle effect)
   ============================================================ */
const ParticleSystem = (() => {
  const canvas = document.getElementById("particles-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.4 - 0.1,
      alpha: Math.random(),
      delta: (Math.random() * 0.006 + 0.002) * (Math.random() > 0.5 ? 1 : -1),
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 90 }, createParticle);
    window.addEventListener("resize", resize);
    loop();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      // Update
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += p.delta;
      if (p.alpha > 1 || p.alpha < 0) p.delta *= -1;
      if (p.y < -10) {
        particles[i] = createParticle();
        particles[i].y = H + 10;
      }

      // Draw gold sparkle
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha)) * 0.6;
      ctx.fillStyle = "#c8a96a";
      ctx.shadowBlur = 6;
      ctx.shadowColor = "#c8a96a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(loop);
  }

  return { init };
})();

/* ============================================================
   2. OPENING — cover → main content transition
   ============================================================ */
const CoverManager = (() => {
  const openBtn = document.getElementById("open-btn");
  const mainContent = document.getElementById("main-content");
  const cover = document.getElementById("cover");
  const nav = document.getElementById("nav");

  function open() {
    // Cinematic fade-out
    cover.style.transition =
      "opacity 1s ease, transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)";
    cover.style.opacity = "0";
    cover.style.transform = "scale(1.04)";

    setTimeout(() => {
      cover.style.display = "none";

      // Reveal main content
      mainContent.classList.remove("hidden");
      mainContent.classList.add("visible");
      mainContent.style.opacity = "0";
      mainContent.style.transition = "opacity 0.8s ease";
      requestAnimationFrame(() => {
        mainContent.style.opacity = "1";
      });

      // Show nav
      nav.classList.add("visible");

      // Trigger initial animations
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      ScrollReveal.checkAll();
    }, 900);
  }

  function init() {
    openBtn.addEventListener("click", open);
  }

  return { init };
})();

/* ============================================================
   3. SCROLL PROGRESS BAR
   ============================================================ */
const ScrollProgress = (() => {
  const bar = document.getElementById("scroll-bar");

  function update() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY;
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = `${pct}%`;
  }

  function init() {
    window.addEventListener("scroll", update, { passive: true });
  }

  return { init };
})();

/* ============================================================
   4. NAV — sticky + scrolled state
   ============================================================ */
const NavManager = (() => {
  const nav = document.getElementById("nav");

  function onScroll() {
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  }

  function init() {
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  return { init };
})();

/* ============================================================
   5. SCROLL REVEAL — IntersectionObserver
   ============================================================ */
const ScrollReveal = (() => {
  const selectors = [
    ".reveal-up",
    ".reveal-left",
    ".reveal-right",
    ".reveal-section",
  ];

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings when multiple appear at once
          const delay = entry.target.dataset.delay || 0;
          setTimeout(
            () => {
              entry.target.classList.add("in-view");
            },
            parseFloat(delay) * 1000,
          );
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
  );

  function checkAll() {
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => observer.observe(el));
    });
  }

  return { checkAll };
})();

/* ============================================================
   6. PARALLAX (subtle)
   ============================================================ */
const Parallax = (() => {
  const layers = [
    { el: document.querySelector(".hero-banner-bg img"), speed: 0.25 },
    { el: document.querySelector(".countdown-bg img"), speed: 0.2 },
    { el: document.querySelector(".quote-bg img"), speed: 0.2 },
  ];

  function onScroll() {
    layers.forEach(({ el, speed }) => {
      if (!el) return;
      const rect = el
        .closest("section, .hero-banner, .countdown-section, .quote-section")
        .getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      el.style.transform = `translateY(${center * speed}px)`;
    });
  }

  function init() {
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  return { init };
})();

/* ============================================================
   7. COUNTDOWN TIMER
   ============================================================ */
const Countdown = (() => {
  // Wedding date: June 15 2026 at 16:00 WITA (UTC+8)
  const TARGET = new Date("2026-06-15T16:00:00+08:00").getTime();

  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");

  let prev = { d: null, h: null, m: null, s: null };

  function pad(n, len = 2) {
    return String(n).padStart(len, "0");
  }

  function setVal(el, val, prevVal) {
    if (val !== prevVal) {
      el.textContent = val;
      el.classList.remove("flip");
      // Force reflow
      void el.offsetWidth;
      el.classList.add("flip");
    }
  }

  function tick() {
    const now = Date.now();
    const diff = TARGET - now;
    if (diff <= 0) {
      elDays.textContent =
        elHours.textContent =
        elMins.textContent =
        elSecs.textContent =
          "00";
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    const ds = pad(d, 3),
      hs = pad(h),
      ms = pad(m),
      ss = pad(s);

    setVal(elDays, ds, prev.d);
    setVal(elHours, hs, prev.h);
    setVal(elMins, ms, prev.m);
    setVal(elSecs, ss, prev.s);

    prev = { d: ds, h: hs, m: ms, s: ss };
  }

  function init() {
    tick();
    setInterval(tick, 1000);
  }

  return { init };
})();

/* ============================================================
   8. RSVP FORM — validation
   ============================================================ */
const RSVPForm = (() => {
  const form = document.getElementById("rsvp-form");
  const success = document.getElementById("rsvp-success");

  function getField(id) {
    return document.getElementById(id);
  }
  function getErr(id) {
    return document.getElementById(id);
  }

  function setError(fieldId, errId, msg) {
    const field = getField(fieldId);
    const err = getErr(errId);
    if (field)
      field.closest(".form-group").classList.toggle("has-error", !!msg);
    if (err) err.textContent = msg || "";
  }

  function clearErrors() {
    document
      .querySelectorAll(".form-group")
      .forEach((g) => g.classList.remove("has-error"));
    document
      .querySelectorAll(".field-err")
      .forEach((e) => (e.textContent = ""));
  }

  function validate() {
    let valid = true;
    clearErrors();

    const name = getField("rsvp-name").value.trim();
    const email = getField("rsvp-email").value.trim();
    const attended = document.querySelector('input[name="attendance"]:checked');

    if (!name) {
      setError("rsvp-name", "err-name", "Please enter your full name.");
      valid = false;
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setError("rsvp-email", "err-email", "Please enter your email address.");
      valid = false;
    } else if (!emailRe.test(email)) {
      setError(
        "rsvp-email",
        "err-email",
        "Please enter a valid email address.",
      );
      valid = false;
    }

    if (!attended) {
      getErr("err-attend").textContent = "Please select your attendance.";
      valid = false;
    }

    return valid;
  }

  function submit(e) {
    e.preventDefault();
    if (!validate()) return;

    // Animate submit button
    const btn = form.querySelector(".btn-rsvp");
    btn.style.opacity = "0.6";
    btn.disabled = true;

    // Simulate async submit
    setTimeout(() => {
      form.style.display = "none";
      success.classList.remove("hidden");
    }, 800);
  }

  function init() {
    if (!form) return;
    form.addEventListener("submit", submit);

    // Live clear error on input
    form.querySelectorAll("input, textarea, select").forEach((el) => {
      el.addEventListener("input", () => {
        const group = el.closest(".form-group");
        if (group) group.classList.remove("has-error");
      });
    });
  }

  return { init };
})();

/* ============================================================
   9. CALENDAR MODAL
   ============================================================ */
const CalendarModal = (() => {
  const calBtn = document.getElementById("calendar-btn");
  const modal = document.getElementById("cal-modal");
  const closeBtn = document.getElementById("cal-close");

  function open() {
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function close() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function init() {
    if (!calBtn) return;
    calBtn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  return { init };
})();

/* ============================================================
   10. MUSIC TOGGLE (UI only — no autoplay without interaction)
   ============================================================ */
const MusicManager = (() => {
  const btn = document.getElementById("music-btn");
  const iconOn = document.getElementById("music-icon-on");
  const iconOff = document.getElementById("music-icon-off");

  let audio = null;
  let playing = false;

  const TRACK_URL = "music.mp3";

  function createAudio() {
    if (!audio) {
      audio = new Audio(TRACK_URL);
      audio.loop = true;
      audio.volume = 0.25;
    }
  }

  function playMusic() {
    createAudio();

    audio
      .play()
      .then(() => {
        playing = true;
        if (iconOn && iconOff && btn) {
          iconOn.classList.add("hidden");
          iconOff.classList.remove("hidden");
          btn.classList.add("playing");
        }
      })
      .catch(() => {
        // Autoplay gagal → tunggu interaksi user
        document.addEventListener("click", playMusicOnce, { once: true });
      });
  }

  function playMusicOnce() {
    playMusic();
  }

  function toggle() {
    createAudio();

    if (playing) {
      audio.pause();
      playing = false;
      iconOn.classList.remove("hidden");
      iconOff.classList.add("hidden");
      btn.classList.remove("playing");
    } else {
      audio.play();
      playing = true;
      iconOn.classList.add("hidden");
      iconOff.classList.remove("hidden");
      btn.classList.add("playing");
    }
  }

  function init() {
    if (btn) {
      btn.addEventListener("click", toggle);
    }

    // AUTO PLAY SAAT PAGE LOAD
    window.addEventListener("load", () => {
      playMusic();
    });
  }

  return { init };
})();

/* ============================================================
   11. GALLERY — hover glow cursor
   ============================================================ */
const GalleryEffects = (() => {
  function init() {
    document.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("mouseenter", () => {
        item.style.boxShadow = "0 0 30px rgba(200,169,106,0.2)";
      });
      item.addEventListener("mouseleave", () => {
        item.style.boxShadow = "";
      });
    });
  }
  return { init };
})();

/* ============================================================
   12. SMOOTH SECTION TRANSITIONS — add class on nav click
   ============================================================ */
const SmoothNav = (() => {
  function init() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }
  return { init };
})();

/* ============================================================
   13. STAGGERED CARD REVEAL
   ============================================================ */
function initCardStagger() {
  document.querySelectorAll(".detail-card").forEach((card, i) => {
    card.dataset.delay = (i * 0.15).toFixed(2);
  });
}

/* ============================================================
   14. GOLD CURSOR TRAIL (subtle)
   ============================================================ */
const CursorTrail = (() => {
  let dots = [];
  const MAX = 6;

  function init() {
    // Only on desktop
    if (window.matchMedia("(hover: none)").matches) return;

    document.addEventListener("mousemove", (e) => {
      const dot = document.createElement("div");
      dot.style.cssText = `
        position: fixed;
        pointer-events: none;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: rgba(200,169,106,0.5);
        left: ${e.clientX - 2}px;
        top: ${e.clientY - 2}px;
        z-index: 9999;
        transition: opacity 0.6s, transform 0.6s;
        transform: scale(1);
      `;
      document.body.appendChild(dot);
      dots.push(dot);

      requestAnimationFrame(() => {
        dot.style.opacity = "0";
        dot.style.transform = "scale(0.3)";
      });

      setTimeout(() => {
        dot.remove();
        dots = dots.filter((d) => d !== dot);
      }, 600);
    });
  }

  return { init };
})();

/* ============================================================
   BOOT — initialize everything
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  ParticleSystem.init();
  CoverManager.init();
  ScrollProgress.init();
  NavManager.init();
  Countdown.init();
  RSVPForm.init();
  CalendarModal.init();
  MusicManager.init();
  GalleryEffects.init();
  SmoothNav.init();
  CursorTrail.init();
  initCardStagger();

  // Parallax runs after main-content is shown
  Parallax.init();

  // Run initial reveal pass in case user scrolled
  ScrollReveal.checkAll();
});
