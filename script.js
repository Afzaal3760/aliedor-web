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

  const applyPortfolioFilter = (filter, animate = false) => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || prefersReduced) {
      portfolioCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const matches = categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
        card.classList.remove("is-filtering-out");
      });
      return;
    }

    portfolioCards.forEach((card) => {
      card.classList.add("is-filtering-out");
    });

    setTimeout(() => {
      portfolioCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const matches = categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          requestAnimationFrame(() => {
            card.classList.remove("is-filtering-out");
          });
        }
      });
    }, 180);
  };

  const initialActiveFilter = document.querySelector(".filter-pill.is-active");
  if (initialActiveFilter) {
    applyPortfolioFilter(initialActiveFilter.dataset.filter, false);
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      applyPortfolioFilter(filter, true);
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

  // Hero H1 word-by-word reveal
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle && !prefersReducedMotion) {
    let wordIndex = 0;
    const wrapWords = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement("span");
            span.className = "hero-word";
            span.style.setProperty("--word-delay", `${wordIndex * 90}ms`);
            span.textContent = part;
            frag.appendChild(span);
            wordIndex += 1;
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(wrapWords);
      }
    };
    Array.from(heroTitle.childNodes).forEach(wrapWords);
  }

  // Scroll progress bar, hero parallax, 3D process line, header shrink, and back-to-top
  const siteHeader = document.getElementById("site-header");
  const backToTopBtn = document.getElementById("back-to-top");
  const scrollProgress = document.getElementById("scroll-progress");
  const heroVisuals = document.querySelector(".hero-visuals");
  const processSection = document.querySelector(".process-section");
  const processLineFill = document.getElementById("process-line-fill");

  let scrollTicking = false;

  const updateScrollEffects = () => {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 600);
    }

    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(Math.max((scrollTop / docHeight) * 100, 0), 100);
      scrollProgress.style.width = `${pct}%`;
    }

    if (heroVisuals && !prefersReducedMotion) {
      const offset = Math.min(scrollTop * 0.08, 40);
      heroVisuals.style.transform = `translateY(${offset}px)`;
    }

    if (processSection && processLineFill) {
      const rect = processSection.getBoundingClientRect();
      const windowH = window.innerHeight;
      const total = rect.height + windowH * 0.4;
      const progressed = windowH * 0.75 - rect.top;
      const pct = Math.min(Math.max((progressed / total) * 100, 0), 100);
      processLineFill.style.width = `${pct}%`;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );

  updateScrollEffects();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  // Subtle 3D card tilt on hover
  if (!prefersReducedMotion) {
    const tiltCards = document.querySelectorAll(
      ".expertise-card, .destination-card, .hospitality-card, .portfolio-card"
    );

    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (x * 12).toFixed(2);
        const rotateX = (-y * 12).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Scrollspy for header navigation links
  const navLinks = document.querySelectorAll('.nav-list a[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }
});
