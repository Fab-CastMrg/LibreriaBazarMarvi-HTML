(() => {
  const STORAGE_KEYS = {
    textScale: "marvi-accessibility-text-scale",
    colors: "marvi-accessibility-colors",
  };
  const TEXT_SCALES = [90, 100, 110, 120, 130];
  // Cada opción se guarda en localStorage y se aplica como data-a11y-<clave>="on" en <html>.
  const EXTRA_OPTIONS = [
    { key: "spacing", label: "Aumentar espaciado del texto" },
    { key: "links", label: "Resaltar enlaces" },
    { key: "font", label: "Fuente de fácil lectura" },
    { key: "focus", label: "Resaltar foco del teclado" },
    { key: "motion", label: "Detener animaciones" },
  ];
  const toggle = document.querySelector("#accessibility-toggle");
  const root = document.documentElement;
  const originalFontSizes = new Map();

  if (!toggle) {
    console.error("No se encontró el control de accesibilidad.");
    return;
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function createPanel() {
    const panel = createElement("section", "accessibility-panel");
    panel.id = "accessibility-panel";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "accessibility-panel-title");

    const header = createElement("div", "accessibility-panel__header");
    const title = createElement(
      "h2",
      "accessibility-panel__title",
      "Configuración de accesibilidad",
    );
    title.id = "accessibility-panel-title";

    const closeButton = createElement(
      "button",
      "accessibility-panel__close",
      "×",
    );
    closeButton.type = "button";
    closeButton.setAttribute(
      "aria-label",
      "Cerrar configuración de accesibilidad",
    );
    header.append(title, closeButton);

    const textSection = createElement("section", "accessibility-panel__group");
    const textTitle = createElement(
      "h3",
      "accessibility-panel__section-title",
      "Tamaño del texto",
    );
    textTitle.id = "accessibility-text-title";
    textSection.setAttribute("aria-labelledby", textTitle.id);

    const textControls = createElement(
      "div",
      "accessibility-panel__text-controls",
    );
    const decreaseButton = createElement(
      "button",
      "accessibility-panel__size-button",
      "A−",
    );
    decreaseButton.type = "button";
    decreaseButton.dataset.textChange = "-1";
    decreaseButton.setAttribute("aria-label", "Disminuir tamaño del texto");

    const textScaleOutput = createElement(
      "output",
      "accessibility-panel__scale",
      "100%",
    );
    textScaleOutput.setAttribute("aria-label", "Tamaño del texto actual");
    textScaleOutput.setAttribute("aria-live", "polite");
    textScaleOutput.setAttribute("aria-atomic", "true");

    const increaseButton = createElement(
      "button",
      "accessibility-panel__size-button",
      "A+",
    );
    increaseButton.type = "button";
    increaseButton.dataset.textChange = "1";
    increaseButton.setAttribute("aria-label", "Aumentar tamaño del texto");
    textControls.append(decreaseButton, textScaleOutput, increaseButton);

    const resetButton = createElement(
      "button",
      "accessibility-panel__reset",
      "Restablecer tamaño",
    );
    resetButton.type = "button";
    textSection.append(textTitle, textControls, resetButton);

    const colorSection = createElement(
      "section",
      "accessibility-panel__group accessibility-panel__color-setting",
    );
    const colorLabel = createElement(
      "label",
      "accessibility-panel__color-label",
      "Activar presentación accesible",
    );
    colorLabel.id = "accessibility-colors-label";
    colorLabel.htmlFor = "accessibility-colors-toggle";

    const colorToggle = createElement(
      "input",
      "accessibility-panel__checkbox",
    );
    colorToggle.id = "accessibility-colors-toggle";
    colorToggle.type = "checkbox";
    colorSection.setAttribute("aria-labelledby", colorLabel.id);
    colorSection.append(colorToggle, colorLabel);

    // Ajustes adicionales de lectura y navegación (WCAG 1.4.8, 1.4.12, 2.3.3, 2.4.7).
    const readingSection = createElement("section", "accessibility-panel__group");
    const readingTitle = createElement(
      "h3",
      "accessibility-panel__section-title",
      "Lectura y navegación",
    );
    readingTitle.id = "accessibility-reading-title";
    readingSection.setAttribute("aria-labelledby", readingTitle.id);
    readingSection.append(readingTitle);

    const optionToggles = {};
    EXTRA_OPTIONS.forEach((option) => {
      const row = createElement(
        "div",
        "accessibility-panel__color-setting accessibility-panel__option",
      );
      const checkbox = createElement("input", "accessibility-panel__checkbox");
      checkbox.type = "checkbox";
      checkbox.id = `accessibility-${option.key}-toggle`;
      checkbox.dataset.option = option.key;
      const label = createElement(
        "label",
        "accessibility-panel__color-label",
        option.label,
      );
      label.htmlFor = checkbox.id;
      row.append(checkbox, label);
      readingSection.append(row);
      optionToggles[option.key] = checkbox;
    });

    const resetAllButton = createElement(
      "button",
      "accessibility-panel__reset",
      "Restablecer todo",
    );
    resetAllButton.type = "button";
    readingSection.append(resetAllButton);

    const statementLink = createElement(
      "a",
      "accessibility-panel__link",
      "Declaración de accesibilidad",
    );
    statementLink.href = "accesibilidad.html";
    readingSection.append(statementLink);

    panel.append(header, textSection, colorSection, readingSection);
    document.body.append(panel);

    return {
      optionToggles,
      resetAllButton,
      panel,
      closeButton,
      decreaseButton,
      increaseButton,
      resetButton,
      textScaleOutput,
      colorToggle,
    };
  }

  const {
    optionToggles,
    resetAllButton,
    panel,
    closeButton,
    decreaseButton,
    increaseButton,
    resetButton,
    textScaleOutput,
    colorToggle,
  } = createPanel();

  function createAccessibilityIcon() {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const head = document.createElementNS(namespace, "circle");
    head.setAttribute("cx", "12");
    head.setAttribute("cy", "4.5");
    head.setAttribute("r", "2");
    head.setAttribute("fill", "currentColor");

    const body = document.createElementNS(namespace, "path");
    body.setAttribute(
      "d",
      "M4 8.5a1 1 0 0 1 1.2-.98L12 9l6.8-1.48A1 1 0 0 1 19.2 9.5l-5.7 1.24.9 3.26 3.02 4.26a1 1 0 1 1-1.64 1.16L12 15.8l-3.78 3.62a1 1 0 1 1-1.38-1.44l3.12-2.99.94-4.25L4.8 9.48A1 1 0 0 1 4 8.5Z",
    );
    body.setAttribute("fill", "currentColor");

    svg.append(head, body);
    return svg;
  }

  toggle.classList.add("accessibility-toggle");
  toggle.replaceChildren(createAccessibilityIcon());
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", panel.id);
  toggle.setAttribute("aria-label", "Abrir configuración de accesibilidad");
  toggle.title = "Configuración de accesibilidad";
  document.body.append(toggle);

  let textScale = 100;
  let colorsEnabled = false;

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn("No se pudo leer una preferencia de accesibilidad.", error);
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn("No se pudo guardar una preferencia de accesibilidad.", error);
    }
  }

  function collectTextElements() {
    const elements = new Set();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );

    while (walker.nextNode()) {
      const textNode = walker.currentNode;
      if (!textNode.nodeValue.trim()) continue;

      let element = textNode.parentElement;
      while (element && element !== document.documentElement) {
        if (element.namespaceURI === "http://www.w3.org/1999/xhtml") {
          elements.add(element);
        }
        element = element.parentElement;
      }
    }

    document
      .querySelectorAll("input:not([type='hidden']), select, textarea")
      .forEach((element) => elements.add(element));

    return [...elements];
  }

  function restoreOriginalFontSizes() {
    for (const [element, inlineStyle] of originalFontSizes) {
      if (inlineStyle.value) {
        element.style.setProperty(
          "font-size",
          inlineStyle.value,
          inlineStyle.priority,
        );
      } else {
        element.style.removeProperty("font-size");
      }
    }
    originalFontSizes.clear();
  }

  function applyTextScale() {
    restoreOriginalFontSizes();
    root.dataset.accessibilityTextScale = String(textScale);
    const scaleLabel = `${textScale}%`;
    if (textScaleOutput.textContent !== scaleLabel) {
      textScaleOutput.textContent = scaleLabel;
    }

    if (textScale === 100) return;

    const elements = collectTextElements();
    const baseSizes = elements.map((element) =>
      Number.parseFloat(window.getComputedStyle(element).fontSize),
    );
    const factor = textScale / 100;

    elements.forEach((element, index) => {
      originalFontSizes.set(element, {
        value: element.style.getPropertyValue("font-size"),
        priority: element.style.getPropertyPriority("font-size"),
      });
      element.style.setProperty(
        "font-size",
        `${baseSizes[index] * factor}px`,
      );
    });
  }

  function applyColorPreference() {
    root.dataset.accessibilityColors = colorsEnabled ? "on" : "off";
    colorToggle.checked = colorsEnabled;
  }

  function setTextScale(nextScale, persist = true) {
    if (!TEXT_SCALES.includes(nextScale)) return;
    textScale = nextScale;
    applyTextScale();
    if (persist) {
      savePreference(STORAGE_KEYS.textScale, String(textScale));
    }
  }

  function setColorPreference(enabled, persist = true) {
    colorsEnabled = enabled;
    applyColorPreference();
    if (persist) {
      savePreference(STORAGE_KEYS.colors, String(colorsEnabled));
    }
  }

  function openPanel() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Cerrar configuración de accesibilidad");
    closeButton.focus();
  }

  function closePanel(returnFocus = true) {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir configuración de accesibilidad");
    if (returnFocus) toggle.focus();
  }

  const savedScale = Number.parseInt(
    readPreference(STORAGE_KEYS.textScale),
    10,
  );
  if (TEXT_SCALES.includes(savedScale)) {
    textScale = savedScale;
  }
  colorsEnabled = readPreference(STORAGE_KEYS.colors) === "true";

  function optionStorageKey(key) {
    return `marvi-accessibility-${key}`;
  }

  function setOption(key, enabled, persist = true) {
    if (enabled) {
      root.setAttribute(`data-a11y-${key}`, "on");
    } else {
      root.removeAttribute(`data-a11y-${key}`);
    }
    optionToggles[key].checked = enabled;
    if (persist) savePreference(optionStorageKey(key), String(enabled));
    // El espaciado y la fuente cambian el tamaño de las cajas: se recalcula el texto.
    if (textScale !== 100 && (key === "spacing" || key === "font")) applyTextScale();
  }

  applyTextScale();
  applyColorPreference();
  EXTRA_OPTIONS.forEach(({ key }) => {
    setOption(key, readPreference(optionStorageKey(key)) === "true", false);
  });

  Object.entries(optionToggles).forEach(([key, checkbox]) => {
    checkbox.addEventListener("change", () => setOption(key, checkbox.checked));
  });

  resetAllButton.addEventListener("click", () => {
    setTextScale(100);
    setColorPreference(false);
    EXTRA_OPTIONS.forEach(({ key }) => setOption(key, false));
  });

  toggle.addEventListener("click", () => {
    if (panel.hidden) {
      openPanel();
    } else {
      closePanel();
    }
  });

  closeButton.addEventListener("click", () => closePanel());

  panel.addEventListener("click", (event) => {
    const changeButton = event.target.closest("[data-text-change]");
    if (!changeButton) return;

    const change = Number.parseInt(changeButton.dataset.textChange, 10);
    const currentIndex = TEXT_SCALES.indexOf(textScale);
    const nextIndex = Math.min(
      TEXT_SCALES.length - 1,
      Math.max(0, currentIndex + change),
    );
    setTextScale(TEXT_SCALES[nextIndex]);
  });

  resetButton.addEventListener("click", () => setTextScale(100));
  colorToggle.addEventListener("change", () =>
    setColorPreference(colorToggle.checked),
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      closePanel();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.textScale) {
      const nextScale = Number.parseInt(event.newValue, 10);
      if (TEXT_SCALES.includes(nextScale)) {
        setTextScale(nextScale, false);
      } else if (event.newValue === null) {
        setTextScale(100, false);
      }
    }

    if (event.key === STORAGE_KEYS.colors) {
      setColorPreference(event.newValue === "true", false);
    }

    EXTRA_OPTIONS.forEach(({ key }) => {
      if (event.key === optionStorageKey(key)) {
        setOption(key, event.newValue === "true", false);
      }
    });
  });

  const textObserver = new MutationObserver(() => {
    if (textScale !== 100) applyTextScale();
  });
  textObserver.observe(document.body, { childList: true, subtree: true });

  let resizeTimeout;
  window.addEventListener(
    "resize",
    () => {
      if (textScale === 100) return;
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(applyTextScale, 100);
    },
    { passive: true },
  );
})();
