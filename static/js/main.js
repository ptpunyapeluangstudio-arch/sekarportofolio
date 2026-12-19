/* =========================================================
   Sekar Handayani — interaksi halaman
   Umumnya file ini tidak perlu diedit.
   ========================================================= */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;

  /* ---------- Tahun di footer ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header saat scroll + tombol ke atas ---------- */
  const header = $("#header");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 20);
    toTop.classList.toggle("is-visible", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const nav = $("#nav");
  const menuBtn = $("#menuToggle");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$(".nav__link").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Menu aktif sesuai section yang terlihat ---------- */
  // Section yang tidak ada di menu ikut ke menu terdekat
  const navMap = { home: "home", portfolio: "portfolio", services: "portfolio", about: "about", journey: "about", skills: "about", contact: "contact" };
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const target = navMap[e.target.id];
        $$(".nav__link").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + target));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ---------- Animasi muncul ---------- */
  const revealer = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealer.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealer.observe(el));

  /* ---------- Dark / light mode ---------- */
  $("#themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- Filter portfolio ---------- */
  const works = $("#works");
  $$(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      $$(".filter").forEach((b) => b.classList.toggle("is-active", b === btn));
      works.classList.toggle("is-filtered", f !== "all");
      $$(".work", works).forEach((w) => {
        w.classList.toggle("is-hidden", f !== "all" && w.dataset.category !== f);
        w.classList.add("is-in");
      });
    })
  );

  let currentLang = "id";

  /* ---------- Modal detail proyek ---------- */
  const modal = $("#modal");
  let lastFocus = null;
  const openModal = (work) => {
    lastFocus = work;
    const d = work.dataset;
    $("#modalTitle").textContent = d.title || "";
    $("#modalYear").textContent = d.year || "-";
    $("#modalRole").textContent = d.role || "-";
    $("#modalGoal").textContent = (currentLang !== "id" && d["goal" + currentLang[0].toUpperCase() + currentLang.slice(1)]) || d.goal || "";
    $("#modalTag").textContent = $(".tag", work)?.textContent || "";
    const gallery = $("#modalGallery");
    gallery.innerHTML = "";
    (d.gallery || $("img", work).getAttribute("src")).split(",").map((s) => s.trim()).filter(Boolean)
      .forEach((src) => {
        const img = document.createElement("img");
        img.src = src; img.alt = d.title || ""; img.loading = "lazy";
        gallery.appendChild(img);
      });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".modal__close", modal).focus();
  };
  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  $$(".work").forEach((w) => {
    w.addEventListener("click", () => openModal(w));
    w.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(w); } });
  });
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(); });

  /* ---------- Ganti bahasa ---------- */
  const dict = window.TRANSLATIONS || {};
  const original = new Map();
  $$("[data-i18n]").forEach((el) => original.set(el, el.innerHTML.trim()));
  const setLang = (lang) => {
    currentLang = lang;
    $$("[data-i18n]").forEach((el) => {
      const val = lang !== "id" && dict[lang] && dict[lang][el.dataset.i18n];
      el.innerHTML = val || original.get(el);
    });
    root.setAttribute("lang", lang === "jp" ? "ja" : lang);
    $$(".lang__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
    try { localStorage.setItem("lang", lang); } catch (e) {}
  };
  $$(".lang__btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let saved = "id";
  try { saved = localStorage.getItem("lang") || "id"; } catch (e) {}
  const savedBtn = $(`.lang__btn[data-lang="${saved}"]`);
  if (saved !== "id" && savedBtn && !savedBtn.closest("[hidden]")) setLang(saved);
})();
