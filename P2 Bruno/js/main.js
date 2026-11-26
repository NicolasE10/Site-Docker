(() => {
  const root = document.documentElement;
  root.classList.add("js-ready");

  /* ------------------------------------------------------------------------
     1. Theme toggle (Light default / system preference, persisted choice)
     ------------------------------------------------------------------------ */
  const THEME_KEY = "guia-cafe-theme";
  const themeToggle = document.getElementById("theme-toggle");

  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      const nextLabel = theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro";
      themeToggle.setAttribute("aria-label", nextLabel);
      themeToggle.setAttribute("title", nextLabel);
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (_) {
        // Ignore storage errors
      }
    }
  }

  applyTheme(getInitialTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile navigation drawer
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    drawer.hidden = !open;
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     3. Brewing Method Filters
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const methodCards = document.querySelectorAll("[data-method-group]");
  const methodsGrid = document.getElementById("methods-grid");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });

      if (methodsGrid) {
        methodsGrid.classList.toggle("is-filtered", selected !== "all");
      }

      methodCards.forEach((card) => {
        const groups = (card.getAttribute("data-method-group") || "").split(" ");
        const visible = selected === "all" || groups.includes(selected);
        card.hidden = !visible;
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive Roast Profile Switcher (Torra Clara vs Média-Escura)
     ------------------------------------------------------------------------ */
  const roastData = {
    light: {
      title: "Torra clara (acidez brilhante e notas florais)",
      text: "Preserva as características de origem do grão, destacando frutas cítricas, chá e doçura delicada em métodos filtrados."
    },
    dark: {
      title: "Torra média-escura (corpo intenso e caramelo)",
      text: "Desenvolve notas de chocolate amargo, castanhas e caramelo, entregando crema espessa no espresso e na cafeteira italiana."
    }
  };

  const roastButtons = document.querySelectorAll("[data-roast]");
  const roastTitle = document.getElementById("roast-title");
  const roastText = document.getElementById("roast-text");

  roastButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-roast");
      const entry = roastData[key];
      if (!entry) return;

      roastButtons.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === btn));
      });
      if (roastTitle) roastTitle.textContent = entry.title;
      if (roastText) roastText.textContent = entry.text;
    });
  });

  /* ------------------------------------------------------------------------
     5. Interactive Brew Recommender
     ------------------------------------------------------------------------ */
  const finderBody = document.getElementById("finder-body");
  const finderGrind = document.getElementById("finder-grind");
  const finderTime = document.getElementById("finder-time");

  const finderName = document.getElementById("finder-name");
  const finderDesc = document.getElementById("finder-desc");
  const finderOutRatio = document.getElementById("finder-out-ratio");
  const finderOutProfile = document.getElementById("finder-out-profile");
  const finderUseBtn = document.getElementById("finder-use-btn");

  const brewMatrix = {
    "leve|media|coador": {
      name: "V60 (Coado)",
      desc: "Fluxo rápido em cone espiralado que realça acidez cítrica, aromas florais e clareza na xícara.",
      ratio: "1:15 · 92 °C",
      profile: "Limpo, aromático e brilhante"
    },
    "equilibrado|media|coador": {
      name: "Chemex",
      desc: "Filtro de papel espesso que retém óleos e sedimentos, resultando em uma bebida doce, macia e cristalina.",
      ratio: "1:16 · 93 °C",
      profile: "Doçura limpa e final suave"
    },
    "equilibrado|media|imersao": {
      name: "AeroPress",
      desc: "Combina imersão rápida com leve pressão manual, gerando uma xícara versátil, doce e com corpo médio.",
      ratio: "1:14 · 90 °C",
      profile: "Versátil, redondo e equilibrado"
    },
    "encorpado|fina|rapido": {
      name: "Espresso",
      desc: "Extração sob alta pressão em poucos segundos, concentrando óleos essenciais em crema aveludada e sabor intenso.",
      ratio: "1:2 · 93 °C",
      profile: "Crema densa, chocolate e corpo alto"
    },
    "encorpado|fina|imersao": {
      name: "Moka (Cafeteira Italiana)",
      desc: "Pressão de vapor na base que entrega uma bebida encorpada e marcante, ótima pura ou com leite vaporizado.",
      ratio: "1:10 · Fogo baixo",
      profile: "Intenso, achocolatado e clássico"
    },
    "encorpado|grossa|imersao": {
      name: "Prensa Francesa",
      desc: "Filtro metálico que preserva os óleos naturais do café, oferecendo textura cremosa e notas de cacau e nozes.",
      ratio: "1:12 · 94 °C",
      profile: "Óleos preservados e corpo aveludado"
    },
    "refrescante|muito-grossa|gelado": {
      name: "Cold Brew",
      desc: "Infusão lenta em água fria que reduz drasticamente a acidez e destaca doçura natural de caramelo.",
      ratio: "1:8 · Água fria",
      profile: "Baixa acidez, doce e refrescante"
    }
  };

  let currentRecommendedMethod = "V60 (Coado)";

  function updateRecommender() {
    if (!finderBody || !finderGrind || !finderTime) return;
    const body = finderBody.value;
    const grind = finderGrind.value;
    const time = finderTime.value;

    let match = brewMatrix[`${body}|${grind}|${time}`];

    if (!match) {
      if (time === "gelado" || body === "refrescante" || grind === "muito-grossa") {
        match = brewMatrix["refrescante|muito-grossa|gelado"];
      } else if (time === "rapido" || (body === "encorpado" && grind === "fina")) {
        match = time === "imersao"
          ? brewMatrix["encorpado|fina|imersao"]
          : brewMatrix["encorpado|fina|rapido"];
      } else if (time === "imersao" && grind === "grossa") {
        match = brewMatrix["encorpado|grossa|imersao"];
      } else if (time === "imersao") {
        match = brewMatrix["equilibrado|media|imersao"];
      } else if (body === "equilibrado") {
        match = brewMatrix["equilibrado|media|coador"];
      } else {
        match = brewMatrix["leve|media|coador"];
      }
    }

    currentRecommendedMethod = match.name;
    if (finderName) finderName.textContent = match.name;
    if (finderDesc) finderDesc.textContent = match.desc;
    if (finderOutRatio) finderOutRatio.textContent = match.ratio;
    if (finderOutProfile) finderOutProfile.textContent = match.profile;
  }

  [finderBody, finderGrind, finderTime].forEach((el) => {
    if (el) el.addEventListener("change", updateRecommender);
  });
  updateRecommender();

  /* ------------------------------------------------------------------------
     6. Method Detail Modal
     ------------------------------------------------------------------------ */
  const methodsCatalog = {
    espresso: {
      title: "Espresso",
      meta: "Pressão · 9 bar · 25 s a 30 s",
      summary: "Método concentrado que força água quente sob alta pressão através de café moído fino e compactado, formando a característica crema dourada.",
      facts: [
        "Receita clássica de referência: 18 g de pó para 36 g de bebida extraída (proporção 1:2).",
        "Moagem muito grossa gera subextração rápida e acidez cortante; fina demais causa canalização e amargor.",
        "Serve como base para bebidas clássicas como cappuccino, flat white e macchiato."
      ],
      selectValue: "Espresso"
    },
    v60: {
      title: "V60 (Coado)",
      meta: "Filtrado · 90 °C a 94 °C · 2m30 a 3m",
      summary: "Porta-filtro cônico com espirais internas que evitam o bloqueio do papel, permitindo controle fino de fluxo e alta clareza sensorial.",
      facts: [
        "A pré-infusão (bloom) com o dobro do peso do café em água libera CO2 por cerca de 35 segundos.",
        "Despejos circulares constantes mantêm a temperatura estável e a extração uniforme.",
        "Ideal para cafés de torra clara com notas florais, cítricas ou frutadas."
      ],
      selectValue: "V60 (Coado)"
    },
    prensa: {
      title: "Prensa Francesa",
      meta: "Imersão · 94 °C · 4 min",
      summary: "Método clássico de imersão total com filtro de tela metálica, preservando os óleos aromáticos que o filtro de papel normalmente retém.",
      facts: [
        "Use moagem grossa para evitar excesso de partículas finas no fundo da xícara.",
        "Após 4 minutos de infusão, quebre a crosta superficial com uma colher e aguarde a decantação.",
        "Entrega corpo alto, sensação aveludada e notas de chocolate e castanhas."
      ],
      selectValue: "Prensa Francesa"
    },
    coldbrew: {
      title: "Cold Brew",
      meta: "Extração a frio · 12 h a 16 h · Temperatura ambiente ou gelada",
      summary: "Infusão prolongada sem calor que extrai açúcares e compostos suaves, resultando em uma bebida refrescante e com até 60% menos acidez percebida.",
      facts: [
        "Moagem bem grossa impede que a bebida fique turva ou excessivamente amarga após horas em contato com a água.",
        "Concentrados na proporção 1:8 podem ser servidos puros com gelo ou diluídos em água e leite.",
        "Mantém boa estabilidade aromática por até 5 dias refrigerado em garrafa fechada."
      ],
      selectValue: "Cold Brew"
    }
  };

  const modalBackdrop = document.getElementById("detail-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMeta = document.getElementById("modal-meta");
  const modalSummary = document.getElementById("modal-summary");
  const modalFacts = document.getElementById("modal-facts");
  const modalLogBtn = document.getElementById("modal-log-btn");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  const journalMethodSelect = document.getElementById("journal-method");
  const journalNotesInput = document.getElementById("journal-notes");
  let activeMethod = null;
  let lastFocusedTrigger = null;

  function openModal(id, trigger) {
    const item = methodsCatalog[id];
    if (!item || !modalBackdrop) return;
    activeMethod = item;
    lastFocusedTrigger = trigger || document.activeElement;

    if (modalTitle) modalTitle.textContent = item.title;
    if (modalMeta) modalMeta.textContent = item.meta;
    if (modalSummary) modalSummary.textContent = item.summary;
    if (modalFacts) {
      modalFacts.innerHTML = "";
      item.facts.forEach((fact) => {
        const li = document.createElement("li");
        li.textContent = fact;
        modalFacts.appendChild(li);
      });
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-method]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.getAttribute("data-open-method"), btn);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });
  }

  function routeToJournal(methodLabel, presetNote) {
    if (journalMethodSelect) {
      const optionExists = Array.from(journalMethodSelect.options).some((opt) => opt.value === methodLabel);
      if (optionExists) {
        journalMethodSelect.value = methodLabel;
      }
    }
    if (journalNotesInput && presetNote && !journalNotesInput.value.trim()) {
      journalNotesInput.value = presetNote;
    }
    const journalSection = document.getElementById("diario");
    if (journalSection) journalSection.scrollIntoView({ behavior: "smooth" });
  }

  if (modalLogBtn) {
    modalLogBtn.addEventListener("click", () => {
      const label = activeMethod ? activeMethod.selectValue : "V60 (Coado)";
      closeModal();
      routeToJournal(label, "");
    });
  }

  if (finderUseBtn) {
    finderUseBtn.addEventListener("click", () => {
      routeToJournal(
        currentRecommendedMethod,
        `Receita sugerida pelo guia: ${currentRecommendedMethod}.`
      );
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     7. Tasting Journal Form (Static client-side list + validation)
     ------------------------------------------------------------------------ */
  const journalForm = document.getElementById("journal-form");
  const originInput = document.getElementById("journal-origin");
  const originError = document.getElementById("origin-error");
  const notesError = document.getElementById("notes-error");
  const formFeedback = document.getElementById("form-feedback");
  const savedEntries = document.getElementById("saved-entries");

  if (journalForm && originInput && journalNotesInput) {
    journalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;

      const originVal = originInput.value.trim();
      const notesVal = journalNotesInput.value.trim();
      const methodVal = journalMethodSelect ? journalMethodSelect.value : "V60 (Coado)";

      if (originError) {
        if (originVal.length < 2) {
          originError.hidden = false;
          originInput.setAttribute("aria-invalid", "true");
          valid = false;
        } else {
          originError.hidden = true;
          originInput.removeAttribute("aria-invalid");
        }
      }

      if (notesError) {
        if (notesVal.length < 8) {
          notesError.hidden = false;
          journalNotesInput.setAttribute("aria-invalid", "true");
          valid = false;
        } else {
          notesError.hidden = true;
          journalNotesInput.removeAttribute("aria-invalid");
        }
      }

      if (!formFeedback) return;

      if (valid) {
        formFeedback.hidden = false;
        formFeedback.classList.add("is-success");
        formFeedback.textContent = `Degustação de ${methodVal} salva localmente para ${originVal}. Nenhum dado sai do navegador nesta página estática.`;

        if (savedEntries) {
          const card = document.createElement("div");
          card.className = "saved-entry-item";

          const head = document.createElement("div");
          head.className = "saved-entry-head";
          const titleSpan = document.createElement("span");
          titleSpan.textContent = `${methodVal} (${originVal})`;
          const timeSpan = document.createElement("span");
          timeSpan.textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

          const bodyP = document.createElement("p");
          bodyP.textContent = notesVal;

          head.appendChild(titleSpan);
          head.appendChild(timeSpan);
          card.appendChild(head);
          card.appendChild(bodyP);
          savedEntries.prepend(card);
        }

        journalForm.reset();
      } else {
        formFeedback.hidden = true;
        formFeedback.classList.remove("is-success");
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Runtime Info Panel (Shows live browser origin)
     ------------------------------------------------------------------------ */
  const hostValue = document.getElementById("runtime-origin");
  if (hostValue) {
    hostValue.textContent = window.location.origin || "http://localhost:8080";
  }

  /* ------------------------------------------------------------------------
     9. Scroll Reveal via IntersectionObserver (Never window scroll listener)
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => observer.observe(el));
  }
})();
