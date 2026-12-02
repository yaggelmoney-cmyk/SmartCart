/* ==========================================================================
   SmartCart Landing Page — APK Config, Choreography & Single-Open FAQ
   ========================================================================== */

/**
 * הגדרת קישור הורדת ה-APK במקום אחד מרכזי.
 * ברגע שתזין כאן נתיב מקומי (למשל "./downloads/SmartCart.apk")
 * או קישור ישיר (למשל מ-GitHub Releases), כל כפתורי ההורדה בדף
 * יורידו את הקובץ ישירות בלחיצה.
 */
const SMARTCART_CONFIG = {
  apkDownloadUrl: "https://github.com/yaggelmoney-cmyk/SmartCart/releases/latest/download/SmartCart.apk",
  apkFileName: "SmartCart.apk",
  appVersion: "v1.3"
};

document.addEventListener("DOMContentLoaded", () => {
  initCleanNavigation();
  initDownloadLinks();
  initQrModal();
  initPhoneShowcaseLoop();
  initScrollProgressAndParallax();
  initScrollReveals();
  initFaqAccordion();
  initMobileStickyBar();
  initAiPresetDemo();
  initPromoVideos();
});

/* --------------------------------------------------------------------------
   0. Clean Navigation (Scroll to top on logo, smooth scroll without URL hash)
   -------------------------------------------------------------------------- */
function initCleanNavigation() {
  document.querySelectorAll(".js-scroll-top").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  const navLinks = Array.from(document.querySelectorAll(".js-nav-scroll"));
  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerOffset = 84;
      const topPos = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(topPos, 0), behavior: "smooth" });

      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  // Highlight active section pill in header navigation
  const sections = ["why-smartcart", "features", "install-guide", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeHref = `#${entry.target.id}`;
          document.querySelectorAll(".nav-links a").forEach((a) => {
            a.classList.toggle("is-current", a.getAttribute("href") === activeHref);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }
}

/* --------------------------------------------------------------------------
   1. Direct APK Download Links + Accessible Placeholder Modal
   -------------------------------------------------------------------------- */
function initDownloadLinks() {
  document.querySelectorAll(".js-app-version").forEach((el) => {
    el.textContent = SMARTCART_CONFIG.appVersion;
  });

  const triggers = document.querySelectorAll(".js-apk-download");
  const modal = document.getElementById("apk-placeholder-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const confirmBtn = document.getElementById("modal-confirm-btn");
  let lastFocused = null;

  const hasApkUrl = Boolean(SMARTCART_CONFIG.apkDownloadUrl && SMARTCART_CONFIG.apkDownloadUrl.trim());

  const toast = document.getElementById("download-toast");
  const toastCloseBtn = document.getElementById("download-toast-close");
  const toastGuideBtn = document.getElementById("download-toast-guide");
  let toastTimer = null;

  function showDownloadToast() {
    if (!toast) return;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 9000);
  }

  toastCloseBtn?.addEventListener("click", () => {
    if (toast) toast.hidden = true;
    window.clearTimeout(toastTimer);
  });

  toastGuideBtn?.addEventListener("click", () => {
    if (toast) toast.hidden = true;
    window.clearTimeout(toastTimer);
  });

  triggers.forEach((link) => {
    if (hasApkUrl) {
      link.setAttribute("href", SMARTCART_CONFIG.apkDownloadUrl.trim());
      link.setAttribute("download", SMARTCART_CONFIG.apkFileName);
      link.addEventListener("click", showDownloadToast);
    } else {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openModal(link);
      });
    }
  });

  function openModal(triggerEl) {
    if (!modal) return;
    lastFocused = triggerEl;
    modal.hidden = false;
    closeBtn?.focus();
    document.addEventListener("keydown", handleModalKeydown);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.removeEventListener("keydown", handleModalKeydown);
    lastFocused?.focus();
  }

  function handleModalKeydown(event) {
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key === "Tab" && modal) {
      const focusable = modal.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  closeBtn?.addEventListener("click", closeModal);
  confirmBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
}

/* --------------------------------------------------------------------------
   1B. Desktop QR Download Modal (Accessible Focus Trap + Escape)
   -------------------------------------------------------------------------- */
function initQrModal() {
  const openBtn = document.getElementById("open-qr-btn");
  const modal = document.getElementById("qr-download-modal");
  const closeBtn = document.getElementById("qr-close-btn");
  const confirmBtn = document.getElementById("qr-confirm-btn");
  if (!openBtn || !modal) return;

  function openQr() {
    modal.hidden = false;
    closeBtn?.focus();
    document.addEventListener("keydown", onQrKeydown);
  }

  function closeQr() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.removeEventListener("keydown", onQrKeydown);
    openBtn.focus();
  }

  function onQrKeydown(event) {
    if (event.key === "Escape") {
      closeQr();
    }
  }

  openBtn.addEventListener("click", openQr);
  closeBtn?.addEventListener("click", closeQr);
  confirmBtn?.addEventListener("click", closeQr);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeQr();
  });
}

/* --------------------------------------------------------------------------
   2. Self-Playing Flagship Phone Showcase Choreography (3 Real App Screens)
   -------------------------------------------------------------------------- */
function initPhoneShowcaseLoop() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scenes = Array.from(document.querySelectorAll(".app-scene"));
  const navItems = Array.from(document.querySelectorAll(".app-nav-item[data-nav]"));
  const indicators = Array.from(document.querySelectorAll(".scene-pill[data-indicator]"));

  const targetItem = document.getElementById("anim-target-item");
  const targetCheck = document.getElementById("anim-target-check");
  const targetTag = document.getElementById("anim-target-tag");
  const progressText = document.getElementById("anim-progress-text");
  const progressFill = document.getElementById("anim-progress-fill");
  const toastText = document.getElementById("anim-toast-text");

  if (!scenes.length || prefersReduced) return;

  let currentScene = 0;
  let subTimer = null;

  function setCartCheckedState(checked) {
    if (!targetItem || !targetCheck || !targetTag) return;
    targetItem.classList.toggle("is-bought", checked);
    targetCheck.innerHTML = checked
      ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>'
      : "";
    targetTag.style.display = checked ? "block" : "none";
    if (progressText) progressText.textContent = checked ? "3 מתוך 5 נקנו" : "2 מתוך 5 נקנו";
    if (progressFill) progressFill.style.width = checked ? "60%" : "40%";
    if (toastText) {
      toastText.textContent = checked
        ? 'סימנת "עגבניות שרי" — עודכן אצל דני'
        : 'דני סימן "חלב 3%" כנקנה עכשיו';
    }
  }

  function showScene(index) {
    currentScene = index;
    scenes.forEach((scene, idx) => scene.classList.toggle("is-active", idx === index));
    indicators.forEach((pill, idx) => pill.classList.toggle("is-active", idx === index));
    navItems.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.nav === String(index));
    });

    if (subTimer) window.clearTimeout(subTimer);

    if (index === 0) {
      setCartCheckedState(false);
      subTimer = window.setTimeout(() => {
        setCartCheckedState(true);
      }, 1700);
    }
  }

  showScene(0);
  window.setInterval(() => {
    const next = (currentScene + 1) % scenes.length;
    showScene(next);
  }, 4400);
}

/* --------------------------------------------------------------------------
   3. Top RTL Scroll Progress Line + Subtle GPU Parallax on Hero Phone
   -------------------------------------------------------------------------- */
function initScrollProgressAndParallax() {
  const progressBar = document.getElementById("scroll-progress-bar");
  const phoneStage = document.getElementById("hero-phone-stage");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;

    window.requestAnimationFrame(() => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      if (phoneStage && !prefersReduced && window.innerWidth >= 960) {
        const offset = Math.min(window.scrollY * 0.08, 42);
        phoneStage.style.transform = `translate3d(0, ${offset}px, 0)`;
      }

      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------------
   4. Directional GPU Scroll Reveal Observer
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (!revealEls.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -10px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Single-Open FAQ Accordion (Strictly One Question Open at a Time)
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const items = Array.from(document.querySelectorAll(".faq-item"));
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isAlreadyOpen = item.classList.contains("is-open");

      // Close all items first so at most one is ever open
      items.forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".faq-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });

      // If clicked item was closed, open it
      if (!isAlreadyOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   6. Mobile Sticky Bottom Download Bar (Appears after scrolling past Hero)
   -------------------------------------------------------------------------- */
function initMobileStickyBar() {
  const bar = document.getElementById("mobile-sticky-bar");
  const hero = document.getElementById("top");
  if (!bar || !hero || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        bar.classList.toggle("is-visible", !entry.isIntersecting);
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(hero);
}

/* --------------------------------------------------------------------------
   7. Interactive AI Scenario Switcher (Bento Panel 2)
   -------------------------------------------------------------------------- */
function initAiPresetDemo() {
  const tabs = Array.from(document.querySelectorAll(".ai-demo-tab"));
  const promptEl = document.getElementById("ai-demo-prompt");
  const resultsEl = document.getElementById("ai-demo-results");
  if (!tabs.length || !promptEl || !resultsEl) return;

  const PRESETS = {
    bbq: {
      prompt: '"על האש בשבת ל-8 חברים כולל סלטים ושתייה"',
      items: [
        "סטייק אנטריקוט וקבבים",
        "פיתות טריות",
        "חומוס, טחינה ומטבוחה",
        "פחמים ומדליק פחמים"
      ]
    },
    shabbat: {
      prompt: '"ארוחת שישי משפחתית ל-6 סועדים עם סלמון וקינוח"',
      items: [
        "פילה סלמון טרי (1.2 ק\"ג)",
        "חלות שבת טריות (2 יח')",
        "עגבניות שרי, חסה ומלפפונים",
        "יין לקידוש ועוגת שמרים"
      ]
    },
    weekly: {
      prompt: '"קנייה שבועית בסיסית לבית עם ילדים"',
      items: [
        "חלב 3% וקוטג' 5%",
        "ביצים (תבנית 12)",
        "לחם מלא וטחינה גולמית",
        "פירות, ירקות וגבינה צהובה"
      ]
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-ai-preset");
      const preset = key ? PRESETS[key] : null;
      if (!preset) return;

      tabs.forEach((other) => {
        const isActive = other === tab;
        other.classList.toggle("is-active", isActive);
        other.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      promptEl.textContent = preset.prompt;
      resultsEl.replaceChildren(
        ...preset.items.map((itemText) => {
          const pill = document.createElement("span");
          pill.className = "ai-gen-pill";
          pill.textContent = itemText;
          return pill;
        })
      );
    });
  });
}

/* --------------------------------------------------------------------------
   8. Subtle Short Video Showcase (Lazy Play + Single Active Video)
   -------------------------------------------------------------------------- */
function initPromoVideos() {
  const frames = Array.from(document.querySelectorAll(".video-phone-frame"));
  if (!frames.length) return;

  const videos = frames
    .map((frame) => frame.querySelector(".promo-video"))
    .filter(Boolean);

  frames.forEach((frame) => {
    const video = frame.querySelector(".promo-video");
    const overlay = frame.querySelector(".video-play-overlay");
    if (!video || !overlay) return;

    overlay.addEventListener("click", () => {
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
      overlay.classList.add("is-hidden");
      video.controls = true;
      video.play().catch(() => {
        overlay.classList.remove("is-hidden");
      });
    });

    video.addEventListener("play", () => {
      overlay.classList.add("is-hidden");
      video.controls = true;
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });

    video.addEventListener("ended", () => {
      overlay.classList.remove("is-hidden");
    });
  });
}
