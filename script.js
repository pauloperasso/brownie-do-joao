const WHATSAPP_NUMBER = "5511943517494";
const UNIT_PRICE = 20;

const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

const getSuggestion = (quantity) => {
  if (quantity <= 1) return "Uma unidade para matar a vontade de Nutella.";
  if (quantity <= 4) return "Pacote ideal para dividir com poucas pessoas.";
  if (quantity <= 10) return "Boa quantidade para trabalho, faculdade ou presente.";
  return "Pacote maior para turma, evento pequeno ou venda na região.";
};

const buildWhatsAppUrl = ({ quantity, city, occasion }) => {
  const total = formatCurrency(quantity * UNIT_PRICE);
  const message = [
    "Oi, João! Vim pelo site do Brownie do João.",
    `Quero pedir ${quantity} brownie(s) de Nutella.`,
    `Cidade/região: ${city}.`,
    `Ocasião: ${occasion}.`,
    `Total estimado: ${total}.`,
    "Podemos combinar horário e entrega?",
  ].join("\n");

  const target = WHATSAPP_NUMBER ? `/${WHATSAPP_NUMBER}` : "/";
  return `https://wa.me${target}?text=${encodeURIComponent(message)}`;
};

const showToast = (message) => {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
};

const setupHeader = () => {
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  const navLinks = [...document.querySelectorAll(".nav-menu a[href^='#']")];

  const syncHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  navToggle?.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navMenu?.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navToggle?.setAttribute("aria-expanded", "false");
      navMenu?.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    });
  });
};

const setupActiveNavigation = () => {
  const links = [...document.querySelectorAll(".nav-menu a[href^='#']")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === id));
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
};

const setupReveal = () => {
  const elements = [...document.querySelectorAll(".reveal")];
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((element) => observer.observe(element));
};

const setupOrderForm = () => {
  const form = document.querySelector("[data-order-form]");
  if (!form) return;

  const quantityInput = form.querySelector("#quantity");
  const citySelect = form.querySelector("#city");
  const occasionSelect = form.querySelector("#occasion");
  const totalOutput = form.querySelector("[data-total]");
  const suggestionOutput = form.querySelector("[data-suggestion]");
  const packageButtons = [...document.querySelectorAll("[data-package-button]")];
  const packageCards = [...document.querySelectorAll("[data-package-card]")];

  const clampQuantity = (value) => Math.min(60, Math.max(1, Number.parseInt(value, 10) || 1));

  const updateSummary = () => {
    const quantity = clampQuantity(quantityInput.value);
    quantityInput.value = quantity;
    totalOutput.textContent = formatCurrency(quantity * UNIT_PRICE);
    suggestionOutput.textContent = getSuggestion(quantity);
    packageCards.forEach((card) => card.classList.toggle("is-selected", Number(card.dataset.quantity) === quantity));
  };

  form.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const step = Number(button.dataset.step);
      quantityInput.value = clampQuantity(Number(quantityInput.value) + step);
      updateSummary();
    });
  });

  packageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      quantityInput.value = button.dataset.packageButton;
      updateSummary();
      document.querySelector("#pedido")?.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Pacote selecionado. Agora é só confirmar a cidade e chamar o João.");
    });
  });

  [quantityInput, citySelect, occasionSelect].forEach((field) => {
    field.addEventListener("input", updateSummary);
    field.addEventListener("change", updateSummary);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const quantity = clampQuantity(quantityInput.value);
    const url = buildWhatsAppUrl({
      quantity,
      city: citySelect.value,
      occasion: occasionSelect.value,
    });

    window.open(url, "_blank", "noopener,noreferrer");
  });

  updateSummary();
};

const setupFaq = () => {
  document.querySelectorAll(".faq-item button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const isOpen = item.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(isOpen));
    });
  });
};

const setupFloatingCta = () => {
  const floatingCta = document.querySelector("[data-floating-cta]");
  if (!floatingCta) return;

  const sync = () => {
    floatingCta.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.65);
  };

  sync();
  window.addEventListener("scroll", sync, { passive: true });
};

const setupCtaTracking = () => {
  document.querySelectorAll("[data-track-cta]").forEach((element) => {
    element.addEventListener("click", () => {
      const label = element.dataset.trackCta;
      document.dispatchEvent(new CustomEvent("brownie:cta", { detail: { label } }));
    });
  });
};

document.addEventListener("DOMContentLoaded", () => {
  setupHeader();
  setupActiveNavigation();
  setupReveal();
  setupOrderForm();
  setupFaq();
  setupFloatingCta();
  setupCtaTracking();
});
