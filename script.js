(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Header elevation on scroll
  const header = document.querySelector("[data-elevate]");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-elevated", window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Mobile nav toggle
  const nav = $("#site-nav");
  const toggle = $(".nav-toggle");
  const setNavOpen = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (!isOpen) return;
      if (nav.contains(target) || toggle.contains(target)) return;
      setNavOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });

    // Close menu after selecting a link
    $$("#site-nav a").forEach((a) => {
      a.addEventListener("click", () => setNavOpen(false));
    });
  }

  // Smooth scroll with header offset (for browsers not honoring CSS smoothly)
  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const y = el.getBoundingClientRect().top + window.scrollY - headerH - 10;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  document.addEventListener("click", (e) => {
    const a = (e.target instanceof Element && e.target.closest("a")) || null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("#") || href.length < 2) return;
    const id = href.slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    scrollToId(id);
    history.pushState(null, "", `#${id}`);
  });

  // WhatsApp helpers
  const getWhatsAppBase = () => {
    const link = document.querySelector("[data-whatsapp]");
    if (!(link instanceof HTMLAnchorElement)) return null;
    try {
      const url = new URL(link.href);
      return url;
    } catch {
      return null;
    }
  };

  const openWhatsApp = (message) => {
    const base = getWhatsAppBase();
    if (!base) return;

    // Preserve phone number path, overwrite message
    base.searchParams.set("text", message);
    window.open(base.toString(), "_blank", "noopener,noreferrer");
  };

  // Floating button
  const fab = document.querySelector("[data-whatsapp-fab]");
  if (fab) {
    fab.addEventListener("click", () => {
      openWhatsApp("Hola Todo Pesca, quiero hacer un pedido. ¿Qué hay disponible hoy?");
    });
  }

  // Click product card to prefill message
  $$(".product[data-product]").forEach((card) => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Pedir ${card.dataset.product} por WhatsApp`);

    const handler = () => {
      const product = card.dataset.product || "un producto";
      openWhatsApp(`Hola Todo Pesca, quiero pedir ${product}. ¿Me confirmas precio y disponibilidad?`);
    };

    card.addEventListener("click", handler);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handler();
      }
    });
  });
})();
