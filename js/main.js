/* Vispārējā lapas uzvedība: navigācija, atklāšanās animācijas, saturs no config, atsauksmes, sīkdatņu paziņojums */
(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => (n === 0 ? "Bezmaksas" : `${n} €`);

  /* Header, progress, FAB */
  const header = $("#header"), progress = $("#progress"), fab = $("#fab");
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 40);
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    const booking = $("#pieteikties").getBoundingClientRect();
    const inBooking = booking.top < innerHeight * .6 && booking.bottom > 0;
    fab.classList.toggle("show", y > innerHeight * .8 && !inBooking);
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Mobile nav */
  const burger = $("#burger"), nav = $("#nav");
  const backdrop = $("#navBackdrop");
  $("#navContact").innerHTML = `
    <a href="tel:${esc(S.contact.phoneRaw)}">${esc(S.contact.phone)}</a>
    <a href="mailto:${esc(S.contact.email)}">${esc(S.contact.email)}</a>`;
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
    // kamēr izvēlne atvērta, pārējā lapa nav fokusējama
    $$("main, footer, #fab, #cookie").forEach((el) => { el.inert = open; });
  };
  burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  backdrop.addEventListener("click", () => setNav(false));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setNav(false); burger.focus(); } });
  matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setNav(false); });

  /* Active link */
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const targets = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  function updateActive() {
    let cur = null;
    targets.forEach((t) => { if (t.getBoundingClientRect().top < innerHeight * .4) cur = t; });
    links.forEach((l) => l.classList.toggle("active", !!cur && l.getAttribute("href") === "#" + cur.id));
  }
  addEventListener("scroll", updateActive, { passive: true }); updateActive();

  /* Photos */
  const T = S.teacher, setImg = (id, src, pos) => {
    const el = $("#" + id); if (!el || !src) return;
    el.innerHTML = `<img src="${esc(src)}" alt="${esc(T.name)}" loading="lazy" style="object-position:${pos}">`;
  };
  setImg("heroPortrait", T.photo, "50% 38%");
  setImg("aboutPortrait", T.photoAbout, "35% 50%");
  setImg("aboutInset", T.photoMoments, "50% 40%");
  if (!T.photoMoments) $("#aboutInset").remove();

  /* Marquee */
  const words = ["Valoda", "Literatūra", "Pareizrakstība", "Eseja", "Runāšana", "Lasītprasme", "Pārliecība", "Eksāmeni"];
  const row = words.map((w) => `<span>${w}</span>`).join("");
  $("#marquee").innerHTML = row + row;

  /* Services cards */
  $("#cards").innerHTML = S.services.map((s, i) => `
    <article class="card">
      <div class="num">0${i + 1}</div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="price">${s.price === 0 ? "Bezmaksas" : esc(s.price) + " €"} <small>/ ${s.minutes} min</small></div>
      <a href="#pieteikties" class="link-arrow" data-pick-service="${s.id}">Pieteikties →</a>
    </article>`).join("");

  /* Packages */
  $("#packages").innerHTML = S.packages.map((p, i) => `
    <article class="pack reveal ${p.featured ? "featured" : ""}" style="--d:${i * .12}s">
      ${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}
      <h3>${esc(p.name)}</h3>
      <div class="amount">${esc(p.amount)}<sup>€</sup></div>
      <div class="per">${esc(p.per)}</div>
      <ul>${p.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>
      <a href="#pieteikties" class="btn ${p.featured ? "btn--gold" : "btn--ghost"}" ${p.featured ? "" : 'style="color:var(--ink)"'}>Izvēlēties</a>
    </article>`).join("");

  /* Contacts */
  const c = S.contact;
  $("#contactList").innerHTML = `
    <li><small>E-pasts</small><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
    <li><small>Tālrunis</small><a href="tel:${esc(c.phoneRaw)}">${esc(c.phone)}</a></li>
    <li><small>Klātienē</small><a href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${esc(c.address)}</a></li>
    <li><small>Pieņemšanas laiks</small><span style="font-family:var(--serif);font-size:1.5rem">P.–Ce. 15:00–20:00 · Pk. 15:00–19:00 · S. 10:00–14:00</span></li>`;

  /* Reviews */
  const reviews = S.reviews || [];
  if (reviews.length) {
    $("#atsauksmes").hidden = false;
    const q = $("#quote"), by = $("#quoteBy"), dots = $("#quoteDots");
    let i = 0, timer;
    dots.innerHTML = reviews.map((_, k) => `<button type="button" aria-label="Atsauksme ${k + 1}"></button>`).join("");
    const show = (k) => {
      i = k; q.style.opacity = 0;
      setTimeout(() => {
        q.textContent = reviews[k].text; by.textContent = reviews[k].by; q.style.opacity = 1;
        $$("button", dots).forEach((b, j) => b.setAttribute("aria-current", j === k));
        $("#sampleFlag").hidden = !reviews[k].sample;
      }, 250);
    };
    const auto = () => { clearInterval(timer); timer = setInterval(() => show((i + 1) % reviews.length), 7000); };
    $$("button", dots).forEach((b, k) => b.addEventListener("click", () => { show(k); auto(); }));
    q.textContent = reviews[0].text; by.textContent = reviews[0].by;
    $$("button", dots)[0].setAttribute("aria-current", "true"); $("#sampleFlag").hidden = !reviews[0].sample;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) auto();
  }

  /* Reveal on scroll */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  const observeReveal = () => $$(".reveal:not(.in)").forEach((el) => io.observe(el));
  observeReveal();

  /* Cookie / privacy notice */
  const ck = $("#cookie");
  try { if (!localStorage.getItem("egita.notice")) setTimeout(() => ck.classList.add("show"), 1500); } catch { ck.classList.add("show"); }
  $("#cookieOk").addEventListener("click", () => { ck.classList.remove("show"); try { localStorage.setItem("egita.notice", "1"); } catch { /* ignore */ } });

  /* Contact form */
  const cForm = $("#cForm");
  cForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = window.validateForm(cForm);
    const status = $("#cStatus");
    if (!ok) return;
    const data = Object.fromEntries(new FormData(cForm));
    if (data.website) return; // honeypot
    const btn = $("#cSend"); btn.disabled = true; status.textContent = "Sūta…";
    try {
      await window.API.sendContact({ name: data.name, email: data.email, message: data.message, consent: true });
      status.textContent = S.apiBase ? "Paldies! Ziņa nosūtīta." : "Paldies! (Demonstrācijas režīms – ziņa netika nosūtīta.)";
      cForm.reset();
    } catch { status.textContent = "Neizdevās nosūtīt. Lūdzu, mēģiniet vēlreiz vai uzrakstiet e-pastā."; }
    btn.disabled = false;
  });

  $("#year").textContent = new Date().getFullYear();

  /* Kopīgā validācija (izmanto arī booking.js) */
  window.validateForm = function (form) {
    let ok = true;
    $$(".field", form).forEach((f) => {
      const inp = $("input:not(.hp), textarea", f); const err = $(".err", f);
      if (!inp || !err) return;
      let m = "";
      if (inp.type === "checkbox") { if (!inp.checked) m = "Lūdzu, apstipriniet piekrišanu."; }
      else if (inp.required && !inp.value.trim()) m = "Šis lauks ir obligāts.";
      else if (inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value)) m = "Ievadiet derīgu e-pastu.";
      else if (inp.type === "tel" && !/^[+\d][\d\s()-]{6,}$/.test(inp.value.trim())) m = "Ievadiet derīgu tālruņa numuru.";
      err.textContent = m; inp.setAttribute("aria-invalid", !!m); if (m) ok = false;
    });
    if (!ok) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); }
    return ok;
  };
})();
