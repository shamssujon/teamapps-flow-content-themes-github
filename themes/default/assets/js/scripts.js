(() => {
  const MODULE_FLAG = "__teamappsThemeModuleLoaded";
  const NAMESPACE_KEY = "TeamApps";
  const MODULE_KEY = "theme";
  const STORAGE_KEY = "teamapps-theme-mode";
  const ROOT_SELECTOR = ".page-root";
  const TOGGLE_SELECTOR = "[data-theme-toggle]";

  if (window[MODULE_FLAG]) {
    return;
  }

  const namespace = (window[NAMESPACE_KEY] = window[NAMESPACE_KEY] || {});
  const existingModule = namespace[MODULE_KEY];
  if (existingModule && typeof existingModule.init === "function") {
    window[MODULE_FLAG] = true;
    return;
  }

  const createThemeModule = () => {
    let preferredDarkQuery = null;
    let isInitialized = false;
    let boundToggle = null;
    let mediaListener = null;

    const getElements = () => ({
      pageRoot: document.querySelector(ROOT_SELECTOR),
      themeToggle: document.querySelector(TOGGLE_SELECTOR),
    });

    const getStoredMode = () => {
      try {
        return window.localStorage.getItem(STORAGE_KEY);
      } catch {
        return null;
      }
    };

    const setStoredMode = (mode) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Ignore storage failures to keep the toggle functional.
      }
    };

    const getSystemPreference = () =>
      preferredDarkQuery?.matches ? "dark" : "light";

    const getEffectiveMode = (pageRoot) => {
      if (!pageRoot) return "light";

      const explicitMode = pageRoot.getAttribute("data-theme-mode");
      if (explicitMode === "light" || explicitMode === "dark") {
        return explicitMode;
      }

      return getSystemPreference();
    };

    const syncToggleLabel = (themeToggle, effectiveMode) => {
      if (!themeToggle) return;
      themeToggle.setAttribute(
        "aria-label",
        effectiveMode === "dark"
          ? "Switch to light mode"
          : "Switch to dark mode",
      );
    };

    const applyTheme = (mode = "system") => {
      const { pageRoot, themeToggle } = getElements();
      if (!pageRoot) return;

      if (mode === "light" || mode === "dark") {
        pageRoot.setAttribute("data-theme-mode", mode);
      } else {
        pageRoot.removeAttribute("data-theme-mode");
      }

      syncToggleLabel(themeToggle, getEffectiveMode(pageRoot));
    };

    const toggleTheme = () => {
      const { pageRoot } = getElements();
      if (!pageRoot) return;

      const nextMode = getEffectiveMode(pageRoot) === "dark" ? "light" : "dark";
      applyTheme(nextMode);
      setStoredMode(nextMode);
    };

    const handleSystemThemeChange = () => {
      if (!getStoredMode()) {
        applyTheme("system");
      }
    };

    const init = () => {
      const { pageRoot, themeToggle } = getElements();
      if (!pageRoot || !themeToggle || isInitialized) {
        return;
      }

      preferredDarkQuery =
        preferredDarkQuery || window.matchMedia("(prefers-color-scheme: dark)");
      boundToggle = themeToggle;

      applyTheme(getStoredMode() || "system");
      boundToggle.addEventListener("click", toggleTheme);

      if (!mediaListener) {
        mediaListener = handleSystemThemeChange;
        preferredDarkQuery.addEventListener("change", mediaListener);
      }

      isInitialized = true;
    };

    const destroy = () => {
      if (boundToggle) {
        boundToggle.removeEventListener("click", toggleTheme);
      }

      if (preferredDarkQuery && mediaListener) {
        preferredDarkQuery.removeEventListener("change", mediaListener);
      }

      boundToggle = null;
      mediaListener = null;
      isInitialized = false;
    };

    return {
      init,
      destroy,
      applyTheme,
      toggleTheme,
      getEffectiveMode: () => {
        const { pageRoot } = getElements();
        return getEffectiveMode(pageRoot);
      },
    };
  };

  namespace[MODULE_KEY] = createThemeModule();
  window[MODULE_FLAG] = true;

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => namespace[MODULE_KEY].init(),
      { once: true },
    );
  } else {
    namespace[MODULE_KEY].init();
  }
})();

if (window.hljs) {
  document.querySelectorAll(".cmp-code").forEach((codeBlock) => {
    const code = codeBlock.querySelector("pre code");
    if (!code) return;

    window.hljs.highlightElement(code);

    const languageLabel = codeBlock.querySelector(".cmp-code__language");
    const detectedLanguage = code.result?.language || codeBlock.dataset.codeLanguage;
    if (languageLabel && detectedLanguage) {
      languageLabel.textContent = detectedLanguage;
    }

    const copyButton = codeBlock.querySelector("[data-code-copy]");
    if (copyButton) {
      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code.textContent || "");
          copyButton.textContent = "Copied";
          window.setTimeout(() => {
            copyButton.textContent = "Copy";
          }, 1600);
        } catch {
          copyButton.textContent = "Failed";
          window.setTimeout(() => {
            copyButton.textContent = "Copy";
          }, 1600);
        }
      });
    }
  });
}

// Collapsible Section Component
(() => {
  const COLLAPSIBLE_SELECTOR = ".cmp-collapsible_section";
  const TOGGLE_SELECTOR = ".cmp-collapsible_section__toggle";
  const LABEL_SELECTOR = ".cmp-collapsible_section__label";
  const PREVIEW_SELECTOR = ".cmp-collapsible_section__preview";

  const DEFAULT_PREVIEW_HEIGHT = "150px";
  const TRANSITION_DURATION = 200;

  const initCollapsibleSections = () => {
    document.querySelectorAll(COLLAPSIBLE_SELECTOR).forEach((section) => {
      const toggle = section.querySelector(TOGGLE_SELECTOR);
      const preview = section.querySelector(PREVIEW_SELECTOR);
      const label = section.querySelector(LABEL_SELECTOR);

      if (!toggle || !preview) return;

      // Get preview-height from toggle or preview data attribute
      const previewHeight = toggle.dataset.previewHeight || preview.dataset.previewHeight || DEFAULT_PREVIEW_HEIGHT;
      preview.dataset.previewHeight = previewHeight;

      // Set initial collapsed height
      const parsedHeight = parseInt(previewHeight, 10);
      if (!isNaN(parsedHeight)) {
        preview.style.height = parsedHeight + "px";
        preview.style.overflow = "hidden";
      }

      // Check for opened class/attribute for default state
      const isOpened = section.classList.contains("opened") ||
        section.dataset.opened === "true";

      if (isOpened) {
        section.dataset.opened = "true";
        toggle.setAttribute("aria-expanded", "true");
        preview.style.height = "auto";
      } else {
        section.dataset.opened = "false";
        toggle.setAttribute("aria-expanded", "false");
      }

      // Prevent duplicate event listener
      if (toggle.hasAttribute("data-collapsible-initialized")) return;
      toggle.setAttribute("data-collapsible-initialized", "true");

      toggle.addEventListener("click", () => {
        const isOpen = section.dataset.opened === "true";

        if (isOpen) {
          // Collapse - measure current height first, then animate to target
          const currentHeight = preview.offsetHeight;
          section.dataset.opened = "false";
          toggle.setAttribute("aria-expanded", "false");
          const parsedHeight = parseInt(previewHeight, 10);
          const targetHeight = isNaN(parsedHeight) ? 150 : parsedHeight;

          preview.style.height = currentHeight + "px";
          preview.offsetHeight; // Force reflow
          preview.style.transition = `height ${TRANSITION_DURATION}ms ease-in-out`;
          preview.style.height = targetHeight + "px";
        } else {
          // Expand - measure current, animate to auto via temp measurement
          section.dataset.opened = "true";
          toggle.setAttribute("aria-expanded", "true");
          preview.style.height = "auto";
          const fullHeight = preview.offsetHeight;
          const parsedHeight = parseInt(previewHeight, 10);
          const collapsedHeight = isNaN(parsedHeight) ? 150 : parsedHeight;

          preview.style.height = collapsedHeight + "px";
          preview.offsetHeight; // Force reflow
          preview.style.transition = `height ${TRANSITION_DURATION}ms ease-in-out`;
          preview.style.height = fullHeight + "px";
        }

        // Update label based on current state
        const openTitle = toggle.dataset.openTitle || "Show Details";
        const closeTitle = toggle.dataset.closeTitle || "Hide Details";
        if (label) {
          label.textContent = isOpen ? openTitle : closeTitle;
        }

        // Clean up after animation
        setTimeout(() => {
          if (section.dataset.opened === "true") {
            preview.style.height = "auto";
          }
          preview.style.transition = "";
        }, TRANSITION_DURATION);
      });
    });
  };

  // Initialize on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCollapsibleSections, { once: true });
  } else {
    initCollapsibleSections();
  }
})();

// Accordion Component
(() => {
  const ACCORDION_ITEM_SELECTOR = ".cmp-accordion_item";
  const TOGGLE_SELECTOR = ".cmp-accordion_item__toggle";
  const CONTENT_SELECTOR = ".cmp-accordion_item__collapse";

  const TRANSITION_DURATION = 200;

  const initAccordionItems = () => {
    document.querySelectorAll(ACCORDION_ITEM_SELECTOR).forEach((item) => {
      const toggle = item.querySelector(TOGGLE_SELECTOR);
      const content = item.querySelector(CONTENT_SELECTOR);

      if (!toggle || !content) return;

      // Check for active class for default state
      const isActive = item.classList.contains("active");

      if (isActive) {
        item.classList.add("active");
        toggle.setAttribute("aria-expanded", "true");
        content.style.height = "auto";
        const autoHeight = content.offsetHeight;
        content.style.height = autoHeight + "px";
        setTimeout(() => {
          if (item.classList.contains("active")) content.style.height = "auto";
        }, TRANSITION_DURATION);
      } else {
        item.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
        content.style.height = "0";
      }

      // Prevent duplicate event listener
      if (toggle.hasAttribute("data-accordion-initialized")) return;
      toggle.setAttribute("data-accordion-initialized", "true");

      toggle.addEventListener("click", () => {
        const isActive = item.classList.contains("active");
        const parentAccordion = item.closest(ACCORDION_ITEM_SELECTOR + '[data-accordion-group]')?.closest('.cmp-accordion_layout') ||
                               item.parentElement.closest('.cmp-accordion_layout');

        // Close other items in same accordion (accordion behavior)
        if (parentAccordion && !isActive) {
          parentAccordion.querySelectorAll(ACCORDION_ITEM_SELECTOR).forEach((otherItem) => {
            if (otherItem !== item && otherItem.classList.contains("active")) {
              const otherToggle = otherItem.querySelector(TOGGLE_SELECTOR);
              const otherContent = otherItem.querySelector(CONTENT_SELECTOR);
              const otherHeight = otherContent.offsetHeight;
              otherItem.classList.remove("active");
              otherToggle?.setAttribute("aria-expanded", "false");
              otherContent.style.height = otherHeight + "px";
              otherContent.offsetHeight;
              otherContent.style.transition = `height ${TRANSITION_DURATION}ms ease-in-out`;
              otherContent.style.height = "0";
            }
          });
        }

        if (isActive) {
          const currentHeight = content.offsetHeight;
          item.classList.remove("active");
          toggle.setAttribute("aria-expanded", "false");
          content.style.height = currentHeight + "px";
          content.offsetHeight;
          content.style.transition = `height ${TRANSITION_DURATION}ms ease-in-out`;
          content.style.height = "0";
        } else {
          item.classList.add("active");
          toggle.setAttribute("aria-expanded", "true");
          content.style.height = "auto";
          const fullHeight = content.offsetHeight;
          content.style.height = "0";
          content.offsetHeight;
          content.style.transition = `height ${TRANSITION_DURATION}ms ease-in-out`;
          content.style.height = fullHeight + "px";
          setTimeout(() => {
            if (item.classList.contains("active")) content.style.height = "auto";
          }, TRANSITION_DURATION);
        }
      });
    });
  };

  // Initialize on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAccordionItems, { once: true });
  } else {
    initAccordionItems();
  }
})();

// Tab Layout Component
(() => {
  const TAB_LAYOUT_SELECTOR = ".cmp-tab_layout";
  const TAB_SELECTOR = ".cmp-tab_button";
  const PANEL_SELECTOR = ".cmp-tab";
  const VISIBLE_CLASS = "show";
  const ACTIVE_CLASS = "active";

  const initTabLayouts = () => {
    document.querySelectorAll(TAB_LAYOUT_SELECTOR).forEach((layout) => {
      const tabs = layout.querySelectorAll(TAB_SELECTOR);
      const panels = layout.querySelectorAll(PANEL_SELECTOR);

      if (!tabs.length || !panels.length) return;

      // Find initially active tab
      let activeIndex = -1;
      tabs.forEach((tab, i) => {
        if (tab.classList.contains(ACTIVE_CLASS)) {
          activeIndex = i;
        }
      });
      if (activeIndex < 0) activeIndex = 0;

      const activateTab = (index) => {
        if (index < 0 || index >= tabs.length) return;

        // Deactivate all
        tabs.forEach((t, i) => {
          t.setAttribute("aria-selected", "false");
          t.setAttribute("tabindex", "-1");
          t.classList.remove(ACTIVE_CLASS);
          panels[i]?.classList.remove(VISIBLE_CLASS);
        });

        // Activate target
        const tab = tabs[index];
        tab.setAttribute("aria-selected", "true");
        tab.setAttribute("tabindex", "0");
        tab.classList.add(ACTIVE_CLASS);
        panels[index]?.classList.add(VISIBLE_CLASS);

        activeIndex = index;
      };

      // Initialize
      activateTab(activeIndex);

      // Wire click handlers
      tabs.forEach((tab, index) => {
        if (tab.hasAttribute("data-tab-initialized")) return;
        tab.setAttribute("data-tab-initialized", "true");

        tab.addEventListener("click", () => activateTab(index));

        // Keyboard navigation
        tab.addEventListener("keydown", (e) => {
          let newIndex = -1;
          const isRtl = document.dir === "rtl";

          switch (e.key) {
            case "ArrowRight":
            case "ArrowDown":
              e.preventDefault();
              newIndex = isRtl
                ? (activeIndex - 1 + tabs.length) % tabs.length
                : (activeIndex + 1) % tabs.length;
              break;
            case "ArrowLeft":
            case "ArrowUp":
              e.preventDefault();
              newIndex = isRtl
                ? (activeIndex + 1) % tabs.length
                : (activeIndex - 1 + tabs.length) % tabs.length;
              break;
            case "Home":
              e.preventDefault();
              newIndex = 0;
              break;
            case "End":
              e.preventDefault();
              newIndex = tabs.length - 1;
              break;
          }

          if (newIndex >= 0 && newIndex !== activeIndex) {
            activateTab(newIndex);
            tabs[newIndex]?.focus();
          }
        });
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTabLayouts, { once: true });
  } else {
    initTabLayouts();
  }
})();

// Slide Component — PowerPoint-style auto-scaling engine
(() => {
  const REFERENCE_W = 960;
  const SLIDE_SELECTOR = ".cmp-slide";
  const FRAME_SELECTOR = ".cmp-slide__frame";
  const STAGE_SELECTOR = ".cmp-slide__stage";
  const CONTENT_SELECTOR = ".cmp-slide__content";

  const TITLE_MAX_SOLO = 128;
  const TITLE_MAX = 72;
  const TITLE_MIN = 18;
  const BODY_MAX = 38;
  const BODY_MIN = 13;

  let slidesInitialized = false;

  const parseRatio = (ratioStr) => {
    const parts = (ratioStr || "4:3").split(":").map(Number);
    return { rw: parts[0] || 4, rh: parts[1] || 3 };
  };

  const getReferenceH = (rw, rh) => Math.round(REFERENCE_W * rh / rw);

  const renderSlide = (slide) => {
    const frame = slide.querySelector(FRAME_SELECTOR);
    const stage = slide.querySelector(STAGE_SELECTOR);
    const content = slide.querySelector(CONTENT_SELECTOR);
    if (!frame || !stage || !content) return;

    const ratioStr = frame.dataset.aspectRatio || "4:3";
    const { rw, rh } = parseRatio(ratioStr);
    const refH = getReferenceH(rw, rh);

    const displayW = slide.clientWidth;
    const displayH = Math.round(displayW * rh / rw);
    const scale = displayW / REFERENCE_W;

    // Size the visible container (frame)
    frame.style.width = displayW + "px";
    frame.style.height = displayH + "px";

    // Size and position the reference-size stage, then scale it
    stage.style.width = REFERENCE_W + "px";
    stage.style.height = refH + "px";
    stage.style.transform = "scale(" + scale + ")";

    const offsetX = Math.round((displayW - REFERENCE_W * scale) / 2);
    const offsetY = Math.round((displayH - refH * scale) / 2);
    stage.style.left = offsetX + "px";
    stage.style.top = offsetY + "px";

    // Clear any previously shrunk font sizes (revert to CSS defaults)
    clearShrunkFonts(content);

    // Constrain content max-height to respect stage vertical padding
    const cs = getComputedStyle(stage);
    const pt = parseFloat(cs.paddingTop) || 48;
    const pb = parseFloat(cs.paddingBottom) || 48;
    content.style.maxHeight = (refH - pt - pb) + "px";

    // Apply PowerPoint-style shrink-to-fit
    const headlines = Array.from(content.querySelectorAll(".cmp-headline"));
    const bodyEls = Array.from(content.querySelectorAll(
      ".cmp-paragraph, .cmp-text, .cmp-quote blockquote, .cmp-list_item"
    ));

    if (bodyEls.length === 0) {
      // Solo headline(s) — start at TITLE_MAX_SOLO
      headlines.forEach((el) => { el.style.fontSize = TITLE_MAX_SOLO + "px"; });
      shrinkToFit(content, headlines, TITLE_MIN);
    } else {
      // Body + headline — shrink body first, headline last
      bodyEls.forEach((el) => { el.style.fontSize = BODY_MAX + "px"; });
      headlines.forEach((el) => { el.style.fontSize = TITLE_MAX + "px"; });
      shrinkWithPriority(content, bodyEls, BODY_MIN, headlines, TITLE_MIN);
    }
  };

  const shrinkToFit = (content, elements, minPx) => {
    const sizes = elements.map(() => {
      return parseFloat(elements[0]?.style.fontSize) || 72;
    });
    let iterations = 0;
    while (content.scrollHeight > content.clientHeight + 2 && iterations < 100) {
      iterations++;
      let shrunk = false;
      elements.forEach((el, i) => {
        if (sizes[i] > minPx) {
          el.style.fontSize = --sizes[i] + "px";
          shrunk = true;
        }
      });
      if (!shrunk) break;
    }
  };

  const shrinkWithPriority = (content, bodyEls, bodyMin, titleEls, titleMin) => {
    const bSizes = bodyEls.map(() => BODY_MAX);
    const tSizes = titleEls.map(() => TITLE_MAX);
    let iterations = 0;
    while (content.scrollHeight > content.clientHeight + 2 && iterations < 100) {
      iterations++;
      let shrunk = false;
      bodyEls.forEach((el, i) => {
        if (bSizes[i] > bodyMin) {
          el.style.fontSize = --bSizes[i] + "px";
          shrunk = true;
        }
      });
      if (shrunk) continue;
      titleEls.forEach((el, i) => {
        if (tSizes[i] > titleMin) {
          el.style.fontSize = --tSizes[i] + "px";
          shrunk = true;
        }
      });
      if (!shrunk) break;
    }
  };

  const clearShrunkFonts = (content) => {
    content.querySelectorAll(
      ".cmp-headline, .cmp-paragraph, .cmp-text, .cmp-quote blockquote, .cmp-list_item"
    ).forEach((el) => {
      el.style.fontSize = "";
    });
  };

  const initSlides = () => {
    if (slidesInitialized) return;
    const slides = document.querySelectorAll(SLIDE_SELECTOR);
    if (!slides.length) return;
    slidesInitialized = true;

    slides.forEach((slide) => {
      const ro = new ResizeObserver(() => {
        renderSlide(slide);
      });
      ro.observe(slide);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSlides, { once: true });
  } else {
    initSlides();
  }

  // Expose re-scale for dynamic content changes
  window.TeamApps = window.TeamApps || {};
  window.TeamApps.scaleSlides = () => {
    document.querySelectorAll(SLIDE_SELECTOR).forEach(renderSlide);
  };
})();

// Offcanvas Navigation Toggle
(() => {
  const HAMBURGER_SELECTOR = ".header__hamburger";
  const OFFCANVAS_SELECTOR = "#offcanvasNav";
  const CLOSE_SELECTOR = ".offcanvas__close";
  const BACKDROP_SELECTOR = ".offcanvas__backdrop";
  const OPEN_CLASS = "is-open";

  const initOffcanvas = () => {
    const hamburger = document.querySelector(HAMBURGER_SELECTOR);
    const offcanvas = document.querySelector(OFFCANVAS_SELECTOR);
    const closeBtn = offcanvas?.querySelector(CLOSE_SELECTOR);
    const backdrop = document.querySelector(BACKDROP_SELECTOR);

    if (!hamburger || !offcanvas) return;

    const open = () => {
      offcanvas.classList.add(OPEN_CLASS);
      backdrop?.classList.add(OPEN_CLASS);
      document.body.style.overflow = "hidden";
    };

    const close = () => {
      offcanvas.classList.remove(OPEN_CLASS);
      backdrop?.classList.remove(OPEN_CLASS);
      document.body.style.overflow = "";
    };

    hamburger.addEventListener("click", open);
    closeBtn?.addEventListener("click", close);
    backdrop?.addEventListener("click", close);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && offcanvas.classList.contains(OPEN_CLASS)) {
        close();
      }
    });

    // Accordion toggle for submenus inside offcanvas
    offcanvas.querySelectorAll(".has-submenu > .nav-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        const parent = link.closest(".has-submenu");
        if (!parent) return;
        e.preventDefault();

        const menu = parent.closest(".cmp-menu");
        if (menu) {
          menu.querySelectorAll(".has-submenu.is-open").forEach((openItem) => {
            if (openItem !== parent) openItem.classList.remove("is-open");
          });
        }

        parent.classList.toggle("is-open");
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initOffcanvas, { once: true });
  } else {
    initOffcanvas();
  }
})();

// Masonry Grid Layout
(() => {
  const GRID_SELECTOR = ".cmp-grid_layout.masonry";

  const initMasonry = () => {
    if (typeof Masonry === "undefined") return;

    document.querySelectorAll(GRID_SELECTOR).forEach((grid) => {
      if (grid.__masonryInitialized) return;
      grid.__masonryInitialized = true;

      const gutter = parseInt(getComputedStyle(grid).getPropertyValue('--gutter')) || 16;

      new Masonry(grid, {
        itemSelector: ".cmp-grid_item",
        columnWidth: ".cmp-grid_item",
        percentPosition: true,
        gutter,
        isOriginLeft: document.dir !== "rtl",
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMasonry, { once: true });
  } else {
    initMasonry();
  }
})();
