/* =========================================================
   build.js — menyusun website dari file di folder content/
   Jalankan: node build.js   →  hasilnya di folder dist/
   Netlify menjalankan file ini otomatis setiap ada perubahan.
   Tidak memakai library tambahan (cukup Node.js 18+).
   ========================================================= */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
// Setiap bagian website punya file sendiri di content/ (diedit lewat dashboard /admin)
const read = (name) => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, "content", name + ".json"), "utf8")); }
  catch (e) { console.error(`✗ Gagal membaca content/${name}.json: ${e.message}`); process.exit(1); }
};
const settings = read("pengaturan");
const seo = settings.seo || {};
const hero = read("hero"), portfolio = read("portfolio"), services = read("layanan"), about = read("about");
const journey = read("pengalaman"), skills = read("skills"), contact = read("kontak");

/* ---------- Helper ---------- */
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Format sederhana untuk judul:  *kata* = ungu,  _kata_ = ungu miring,  | = baris baru
const fmt = (s = "") =>
  esc(s)
    .replace(/\*(.+?)\*/g, '<span class="accent">$1</span>')
    .replace(/_(.+?)_/g, '<em class="accent">$1</em>')
    .replace(/\s*\|\s*/g, "<br />");

// Path gambar: "/assets/x.jpg" → "assets/x.jpg" (agar juga bisa dibuka langsung dari folder)
const img = (p = "") => esc(String(p).replace(/^\//, ""));

// Terjemahan English dikumpulkan di sini → dist/js/translations.js
const LANGS = ["en", "jp"];
const dict = {
  en: {
    "nav.home": "Home", "nav.portfolio": "Portfolio", "nav.about": "About", "nav.contact": "Contact",
    "filter.all": "All", "about.edu": "Education", "about.exp": "Experience",
    "modal.year": "Year", "modal.role": "Role", "footer.rights": "All rights reserved.",
  },
  jp: {
    "nav.home": "ホーム", "nav.portfolio": "作品", "nav.about": "プロフィール", "nav.contact": "お問い合わせ",
    "filter.all": "すべて", "about.edu": "学歴", "about.exp": "経験",
    "modal.year": "年", "modal.role": "役割", "footer.rights": "All rights reserved.",
  },
};
// t(): teks Indonesia ada di HTML; versi English (field_en) & Jepang (field_jp) didaftarkan jika diisi
const t = (key, obj, field) => {
  for (const l of LANGS) {
    const v = obj && obj[`${field}_${l}`];
    if (v && String(v).trim()) dict[l][key] = esc(v);
  }
  return `data-i18n="${key}"`;
};

const CATEGORIES = {
  branding: "Logo &amp; Branding",
  sosmed: "Social Media Design",
  promosi: "Promotional Design",
  lainnya: "Other Graphic Design",
};

const ICONS = {
  pen: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M16 3l5 9-5 14-5-14z"/><circle cx="16" cy="13" r="2"/><path d="M11 26h10v3H11z"/></svg>',
  chat: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 6h24v16H12l-6 5v-5H4z"/><path d="M16 18s-5-3-5-6a2.5 2.5 0 0 1 5-1 2.5 2.5 0 0 1 5 1c0 3-5 6-5 6z"/></svg>',
  megaphone: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 13v6h5l11 6V7L9 13z"/><path d="M9 19l2 7h3l-1-7M24 12a5 5 0 0 1 0 8"/></svg>',
  grid: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="9" height="9" rx="2.5"/><rect x="18" y="5" width="9" height="9" rx="2.5"/><rect x="5" y="18" width="9" height="9" rx="2.5"/><rect x="18" y="18" width="9" height="9" rx="2.5"/></svg>',
  camera: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 10h6l2-3h8l2 3h6v15H4z"/><circle cx="16" cy="17" r="5"/></svg>',
  monitor: '<svg class="service__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="4" y="5" width="24" height="17" rx="2"/><path d="M12 27h8M16 22v5"/></svg>',
};

const waDisplay = (n = "") => {
  const d = String(n).replace(/\D/g, "");
  if (d.length < 6) return d;
  return `+${d.slice(0, 2)} ${d.slice(2, 5)}-${d.slice(5, 9)}-${d.slice(9)}`.replace(/-$/, "");
};

const email = esc(contact.email || "");
const wa = String(contact.whatsapp || "").replace(/\D/g, "");
const ig = esc(String(contact.instagram || "").replace(/^@/, ""));
const year = new Date().getFullYear();

/* ---------- Bagian halaman ---------- */
const worksHTML = (portfolio.items || [])
  .map((w, i) => {
    const gallery = [w.cover, ...(w.gallery || [])].filter(Boolean).map((g) => String(g).replace(/^\//, "")).join(", ");
    const cat = CATEGORIES[w.category] || CATEGORIES.lainnya;
    return `
          <article class="work work--${esc(w.size || "half")} reveal" tabindex="0"
            data-category="${esc(w.category || "lainnya")}"
            data-title="${esc(w.title)}"
            data-year="${esc(w.year)}"
            data-role="${esc(w.role)}"
            data-goal="${esc(w.goal)}"${w.goal_en ? `\n            data-goal-en="${esc(w.goal_en)}"` : ""}${w.goal_jp ? `\n            data-goal-jp="${esc(w.goal_jp)}"` : ""}
            data-gallery="${esc(gallery)}">
            <img src="${img(w.cover)}" alt="${esc(w.title)}" loading="${i < 2 ? "eager" : "lazy"}" />
            <div class="work__info">
              <span class="tag">${cat}</span>
              <h3 class="work__title">${esc(w.title)}</h3>
            </div>
          </article>`;
  })
  .join("");

const servicesHTML = (services.items || [])
  .map(
    (s, i) => `
          <div class="card service reveal">
            ${ICONS[s.icon] || ICONS.grid}
            <h3>${esc(s.title)}</h3>
            <p ${t(`services.${i}.desc`, s, "desc")}>${esc(s.desc)}</p>
          </div>`
  )
  .join("");

const journeyHTML = (journey.items || [])
  .map(
    (j) => `
          <li class="timeline__item">
            <span class="timeline__year">${esc(j.period)}</span>
            <div>
              <h3>${esc(j.place)}</h3>
              <p>${esc(j.role)}</p>
            </div>
          </li>`
  )
  .join("");

const toolsHTML = (skills.tools || [])
  .map((tl) => {
    const icon = tl.logo
      ? `<span class="tool__icon tool__icon--img"><img src="${img(tl.logo)}" alt="" /></span>`
      : `<span class="tool__icon" style="--c1:${esc(tl.color_bg || "#222")};--c2:${esc(tl.color_text || "#fff")}">${esc(tl.letters)}</span>`;
    return `\n          <li class="card tool">${icon}${esc(tl.name)}</li>`;
  })
  .join("");

const skillsHTML = (skills.skills || []).map((s) => `<li>${esc(s)}</li>`).join("\n            ");

const nameParts = String(hero.name || "").trim().split(/\s+/);
const nameHTML = nameParts.length > 1 ? `${esc(nameParts[0])}<br />${esc(nameParts.slice(1).join(" "))}` : esc(hero.name);

/* ---------- Halaman lengkap ---------- */
const html = `<!DOCTYPE html>
<!-- File ini DIBUAT OTOMATIS oleh build.js dari folder content/. Jangan diedit langsung. -->
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(seo.title)}</title>
  <meta name="description" content="${esc(seo.description)}" />
  <meta property="og:title" content="${esc(seo.title)}" />
  <meta property="og:description" content="${esc(seo.description)}" />
  <meta property="og:image" content="${img(seo.share_image || hero.photo)}" />
  <meta property="og:type" content="website" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/style.css" />
  <script>
    try { var t = localStorage.getItem("theme"); if (t) document.documentElement.setAttribute("data-theme", t); } catch (e) {}
  </script>
</head>
<body>

  <div class="bg-decor" aria-hidden="true">
    <span class="glow glow--1"></span>
    <span class="glow glow--2"></span>
    <span class="glow glow--3"></span>
  </div>

  <header class="header" id="header">
    <div class="container header__inner">
      <a href="#home" class="logo">${esc(nameParts[0] || "Home")}<span>.</span></a>

      <nav class="nav" id="nav" aria-label="Menu utama">
        <a href="#home" class="nav__link is-active" data-i18n="nav.home">Home</a>
        <a href="#portfolio" class="nav__link" data-i18n="nav.portfolio">Portfolio</a>
        <a href="#about" class="nav__link" data-i18n="nav.about">About</a>
        <a href="#contact" class="nav__link" data-i18n="nav.contact">Contact</a>
      </nav>

      <div class="header__tools">
        <div class="lang" role="group" aria-label="Pilih bahasa"${settings.show_english === false && settings.show_japanese === false ? " hidden" : ""}>
          <button class="lang__btn is-active" data-lang="id">ID</button>
          <button class="lang__btn" data-lang="en"${settings.show_english === false ? " hidden" : ""}>EN</button>
          <button class="lang__btn" data-lang="jp"${settings.show_japanese === false ? " hidden" : ""}>JP</button>
        </div>
        <button class="icon-btn" id="themeToggle" aria-label="Ganti mode terang/gelap">
          <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        </button>
        <button class="icon-btn menu-btn" id="menuToggle" aria-label="Buka menu" aria-expanded="false">
          <span></span><span></span>
        </button>
      </div>
    </div>
  </header>

  <main>

    <!-- 01 — HERO -->
    <section class="hero" id="home">
      <div class="container hero__inner">
        <div class="hero__content reveal">
          <p class="eyebrow eyebrow--line">${esc(hero.role)}</p>
          <h1 class="hero__name">${nameHTML}</h1>
          <p class="hero__tagline">${fmt(hero.tagline)}</p>
          <p class="hero__desc" ${t("hero.desc", hero, "desc")}>${esc(hero.desc)}</p>
          <div class="hero__cta">
            <a href="#portfolio" class="btn btn--dark"><span ${t("hero.cta1", hero, "button_1")}>${esc(hero.button_1)}</span> <i class="arrow">→</i></a>
            <a href="#contact" class="btn btn--link"><span ${t("hero.cta2", hero, "button_2")}>${esc(hero.button_2)}</span> <i class="arrow">→</i></a>
          </div>
        </div>

        <div class="hero__visual reveal">
          <svg class="orbit orbit--hero" viewBox="0 0 600 260" aria-hidden="true"><ellipse cx="300" cy="130" rx="292" ry="100" /></svg>
          <span class="sparkle sparkle--lg" style="top:6%;right:4%"></span>
          <span class="sparkle" style="top:22%;left:-4%"></span>
          <div class="hero__photo${hero.photo_cutout ? " hero__photo--cutout" : ""}">
            <img src="${img(hero.photo)}" alt="Foto ${esc(hero.name)}" />
          </div>
        </div>
      </div>
      <a href="#portfolio" class="scroll-hint" aria-label="Scroll ke portfolio"><span></span></a>
    </section>

    <!-- 02 — PORTFOLIO -->
    <section class="section" id="portfolio">
      <div class="container">
        <div class="section__head reveal">
          <div>
            <p class="eyebrow">02 / Portfolio</p>
            <h2 class="section__title">Selected<br />Works</h2>
          </div>
          <p class="section__note" ${t("works.note", portfolio, "note")}>${esc(portfolio.note)}</p>
        </div>

        <div class="filters reveal" aria-label="Filter kategori">
          <button class="filter is-active" data-filter="all" data-i18n="filter.all">Semua</button>
          ${Object.entries(CATEGORIES)
            .filter(([k]) => (portfolio.items || []).some((w) => w.category === k))
            .map(([k, v]) => `<button class="filter" data-filter="${k}">${v}</button>`)
            .join("\n          ")}
        </div>

        <div class="works" id="works">${worksHTML}
        </div>
      </div>
    </section>

    <!-- 03 — SERVICES -->
    <section class="section" id="services">
      <div class="container services">
        <div class="services__intro reveal">
          <p class="eyebrow">03 / Services</p>
          <h2 class="section__title">What I Do</h2>
          <p class="muted" ${t("services.intro", services, "intro")}>${esc(services.intro)}</p>
          <a href="#contact" class="link-underline"><span ${t("services.cta", services, "button")}>${esc(services.button)}</span> <i class="arrow">→</i></a>
        </div>
        <div class="services__grid">${servicesHTML}
        </div>
      </div>
    </section>

    <!-- 04 — ABOUT -->
    <section class="section" id="about">
      <div class="container about">
        <div class="about__visual reveal">
          <span class="about__blob" aria-hidden="true"></span>
          <svg class="orbit orbit--about" viewBox="0 0 400 300" aria-hidden="true"><ellipse cx="200" cy="150" rx="190" ry="90" /></svg>
          <span class="sparkle" style="bottom:14%;left:-2%"></span>
          <div class="about__photo${about.photo_cutout ? " about__photo--cutout" : ""}">
            <img src="${img(about.photo)}" alt="${esc(hero.name)}" loading="lazy" />
          </div>
        </div>

        <div class="about__text reveal">
          <p class="eyebrow">04 / About Me</p>
          <h2 class="section__title">${fmt(about.title)}</h2>
          <p ${t("about.desc", about, "desc")}>${esc(about.desc)}</p>
          <a href="#journey" class="btn btn--dark btn--sm"><span>Learn More</span> <i class="arrow">→</i></a>
        </div>

        <ul class="about__facts reveal">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>
            <div><strong data-i18n="about.edu">Pendidikan</strong><span>${esc(about.education)}</span></div>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/></svg>
            <div><strong data-i18n="about.exp">Pengalaman</strong><span>${esc(about.experience)}</span></div>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>
            <div><strong>Tools</strong><span>${esc(about.tools)}</span></div>
          </li>
        </ul>
      </div>
    </section>

    <!-- 05 — EXPERIENCE -->
    <section class="section" id="journey">
      <div class="container journey">
        <div class="reveal">
          <p class="eyebrow">05 / Experience</p>
          <h2 class="section__title">My Journey</h2>
          <p class="muted" ${t("journey.intro", journey, "intro")}>${esc(journey.intro)}</p>
        </div>
        <ol class="timeline reveal">${journeyHTML}
        </ol>
      </div>
    </section>

    <!-- 06 — SKILLS -->
    <section class="section" id="skills">
      <div class="container skills">
        <div class="reveal">
          <p class="eyebrow">06 / Skills</p>
          <h2 class="section__title">Tools &amp; Skills</h2>
          <p class="muted" ${t("skills.intro", skills, "intro")}>${esc(skills.intro)}</p>
          <ul class="chips">
            ${skillsHTML}
          </ul>
        </div>
        <ul class="tools reveal">${toolsHTML}
        </ul>
      </div>
    </section>

    <!-- 07 — CONTACT -->
    <section class="section section--contact" id="contact">
      <div class="container">
        <div class="contact reveal">
          <svg class="orbit orbit--contact" viewBox="0 0 500 300" aria-hidden="true"><ellipse cx="250" cy="150" rx="240" ry="110" /></svg>
          <span class="sparkle sparkle--light" style="top:16%;left:62%"></span>
          <div class="contact__text">
            <p class="eyebrow eyebrow--light">07 / Contact</p>
            <h2>${fmt(contact.title)}</h2>
            <p ${t("contact.desc", contact, "desc")}>${esc(contact.desc)}</p>
            <ul class="contact__list">
              ${email ? `<li><a href="mailto:${email}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg><span>${email}</span></a></li>` : ""}
              ${wa ? `<li><a href="https://wa.me/${wa}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2.2-1.6-2.6-2.6l.8-1-1-2z"/></svg><span>${waDisplay(wa)}</span></a></li>` : ""}
              ${ig ? `<li><a href="https://instagram.com/${ig}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg><span>@${ig}</span></a></li>` : ""}
            </ul>
          </div>
          <a href="${email ? `mailto:${email}` : wa ? `https://wa.me/${wa}` : "#"}" class="btn btn--light"><span ${t("contact.cta", contact, "button")}>${esc(contact.button)}</span> <i class="arrow">→</i></a>
        </div>
      </div>
    </section>

  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div class="socials">
        ${ig ? `<a href="https://instagram.com/${ig}" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
        </a>` : ""}
        ${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2.2-1.6-2.6-2.6l.8-1-1-2z"/></svg>
        </a>` : ""}
        ${email ? `<a href="mailto:${email}" aria-label="Email">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
        </a>` : ""}
      </div>
      <span class="footer__line" aria-hidden="true"></span>
      <p class="footer__copy">© <span id="year">${year}</span> ${esc(hero.name)}. <span data-i18n="footer.rights">Hak cipta dilindungi.</span></p>
    </div>
  </footer>

  <a href="#home" class="to-top" id="toTop" aria-label="Kembali ke atas">↑</a>

  <div class="modal" id="modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal__backdrop" data-close></div>
    <div class="modal__box">
      <button class="modal__close" data-close aria-label="Tutup">×</button>
      <div class="modal__body">
        <span class="tag" id="modalTag"></span>
        <h3 id="modalTitle"></h3>
        <dl class="modal__meta">
          <div><dt data-i18n="modal.year">Tahun</dt><dd id="modalYear"></dd></div>
          <div><dt data-i18n="modal.role">Peran</dt><dd id="modalRole"></dd></div>
        </dl>
        <p id="modalGoal"></p>
      </div>
      <div class="modal__gallery" id="modalGallery"></div>
    </div>
  </div>

  <script src="js/translations.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;

/* ---------- Tulis ke dist/ ---------- */
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
};

fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, "static"), OUT);
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.writeFileSync(
  path.join(OUT, "js/translations.js"),
  "/* Dibuat otomatis oleh build.js dari folder content/ */\nwindow.TRANSLATIONS = " + JSON.stringify(dict, null, 2) + ";\n"
);
console.log(`✓ Website selesai dibuat di dist/ (${(portfolio.items || []).length} karya, ${Object.keys(dict.en).length} teks English, ${Object.keys(dict.jp).length} teks Jepang)`);
