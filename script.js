document.addEventListener("DOMContentLoaded", () => {
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const siteNav = document.getElementById("site-nav");

  if (!hamburgerBtn || !siteNav) return;

  const toggleMenu = (forceOpen) => {
    const isOpen =
      typeof forceOpen === "boolean"
        ? forceOpen
        : hamburgerBtn.getAttribute("aria-expanded") !== "true";

    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    siteNav.classList.toggle("is-open", isOpen);
  };

  hamburgerBtn.addEventListener("click", () => toggleMenu());

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => toggleMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      toggleMenu(false);
    }
  });

  // Portfolio filtering
  const filterButtons = document.querySelectorAll(".filter-pill");
  const portfolioCards = document.querySelectorAll(".portfolio-card");

  const applyPortfolioFilter = (filter) => {
    portfolioCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const matches = categories.includes(filter);
      card.classList.toggle("is-hidden", !matches);
    });
  };

  const initialActiveFilter = document.querySelector(".filter-pill.is-active");
  if (initialActiveFilter) {
    applyPortfolioFilter(initialActiveFilter.dataset.filter);
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      applyPortfolioFilter(filter);
    });
  });

  // Stats counter animation
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const statsSection = document.querySelector(".stats-strip");
  const statValues = document.querySelectorAll(".stat-value");

  if (statsSection && statValues.length && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const rawText = el.textContent.trim();
      const target = parseInt(rawText.replace(/\D/g, ""), 10);
      const suffix = rawText.replace(/[0-9]/g, "");

      if (Number.isNaN(target)) return;

      const duration = 1400;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = `${current}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statValues.forEach(animateCounter);
            obs.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(statsSection);
  }

  // Vision section reveal animation
  const visionSection = document.querySelector(".vision-section");

  if (visionSection) {
    if (prefersReducedMotion) {
      visionSection.classList.add("is-visible");
    } else {
      const visionObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visionSection.classList.add("is-visible");
              obs.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );

      visionObserver.observe(visionSection);
    }
  }

  // Staggered scroll-reveal for sections and cards
  const gridSelectors = [
    ".expertise-grid",
    ".process-grid",
    ".destinations-grid",
    ".hospitality-grid",
    ".portfolio-grid",
    ".why-grid"
  ];

  gridSelectors.forEach((selector) => {
    const grid = document.querySelector(selector);
    if (!grid) return;
    Array.from(grid.children).forEach((card, index) => {
      card.classList.add("reveal-item");
      card.style.setProperty("--stagger-delay", `${index * 80}ms`);
    });
  });

  document
    .querySelectorAll(".section-header-center, .video-showcase, .final-cta-content")
    .forEach((el) => el.classList.add("reveal-item"));

  const revealItems = document.querySelectorAll(".reveal-item");

  if (prefersReducedMotion) {
    revealItems.forEach((el) => el.classList.add("is-revealed"));
  } else if (revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // Video modal / lightbox
  const videoModal = document.getElementById("video-modal");
  const videoModalBackdrop = document.getElementById("video-modal-backdrop");
  const videoModalClose = document.getElementById("video-modal-close");
  const showcaseVideo = document.getElementById("showcase-video");
  const videoTriggers = document.querySelectorAll("[data-video-trigger]");

  if (videoModal && showcaseVideo && videoTriggers.length) {
    const openVideoModal = () => {
      videoModal.hidden = false;
      document.body.style.overflow = "hidden";
      showcaseVideo.play().catch(() => {});
    };

    const closeVideoModal = () => {
      if (videoModal.hidden) return;
      showcaseVideo.pause();
      videoModal.hidden = true;
      document.body.style.overflow = "";
    };

    videoTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        openVideoModal();
      });
    });

    if (videoModalClose) {
      videoModalClose.addEventListener("click", closeVideoModal);
    }

    if (videoModalBackdrop) {
      videoModalBackdrop.addEventListener("click", closeVideoModal);
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeVideoModal();
      }
    });
  }
});
