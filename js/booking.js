/* Rezervācijas plūsma: stunda → formāts → laiks → dati → apstiprinājums */
(function () {
  const S = window.SITE, A = window.API;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const state = { step: 1, service: null, format: null, date: null, time: null, view: new Date() };
  state.view.setDate(1);

  const fmtDate = (d, o) => new Intl.DateTimeFormat("lv-LV", o).format(d);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const svc = () => S.services.find((s) => s.id === state.service);
  const fmt = () => S.formats.find((f) => f.id === state.format);

  /* Options */
  $("#optService").innerHTML = S.services.map((s) => `
    <button type="button" class="opt" data-id="${s.id}" aria-pressed="false">
      <span><b>${esc(s.title)}</b><small>${s.minutes} min</small></span>
      <span class="p">${s.price === 0 ? "Bezmaksas" : s.price + " €"}</span>
    </button>`).join("");
  $("#optFormat").innerHTML = S.formats.map((f) => `
    <button type="button" class="opt fmt" data-id="${f.id}" aria-pressed="false">
      <b>${esc(f.title)}</b><small>${esc(f.note)}</small>
    </button>`).join("");

  function pick(container, key, id) {
    state[key] = id;
    $$(".opt", container).forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id));
    if (key === "service" || key === "format") { state.date = null; state.time = null; }
    update();
  }
  $("#optService").addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b) pick($("#optService"), "service", b.dataset.id); });
  $("#optFormat").addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b) pick($("#optFormat"), "format", b.dataset.id); });

  /* Quick-pick from cards/format links */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-pick-service],[data-pick-format]");
    if (!a) return;
    if (a.dataset.pickService) { pick($("#optService"), "service", a.dataset.pickService); go(2); }
    if (a.dataset.pickFormat) { pick($("#optFormat"), "format", a.dataset.pickFormat); if (state.service) go(3); else go(1); }
  });

  /* Calendar */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today.getTime() + S.bookingHorizonDays * 864e5);

  function renderCal() {
    const y = state.view.getFullYear(), m = state.view.getMonth();
    $("#calTitle").textContent = fmtDate(state.view, { month: "long", year: "numeric" });
    const first = new Date(y, m, 1), offset = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    const dows = ["P", "O", "T", "C", "Pk", "S", "Sv"].map((d) => `<div class="dow">${d}</div>`).join("");
    let cells = "";
    for (let i = 0; i < offset; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), id = A.iso(dt);
      const off = dt < today || dt > maxDate || !A.isWorkingDay(dt);
      const cls = dt.getTime() === today.getTime() ? "today" : "";
      cells += `<button type="button" class="${cls}" data-date="${id}" ${off ? "disabled" : ""} aria-pressed="${state.date === id}" aria-label="${fmtDate(dt, { day: "numeric", month: "long", weekday: "long" })}">${d}</button>`;
    }
    $("#cal").innerHTML = dows + cells;
    $("#calPrev").disabled = y === today.getFullYear() && m === today.getMonth();
    $("#calNext").disabled = new Date(y, m + 1, 1) > maxDate;
  }
  $("#calPrev").onclick = () => { state.view.setMonth(state.view.getMonth() - 1); renderCal(); };
  $("#calNext").onclick = () => { state.view.setMonth(state.view.getMonth() + 1); renderCal(); };
  $("#cal").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-date]"); if (!b) return;
    state.date = b.dataset.date; state.time = null; renderCal(); loadSlots(); update();
  });

  let slotReq = 0;
  async function loadSlots() {
    const grid = $("#slotGrid"), title = $("#slotTitle");
    if (!state.date) { title.textContent = "Izvēlieties datumu"; grid.innerHTML = ""; return; }
    title.textContent = cap(fmtDate(A.parseISO(state.date), { weekday: "long", day: "numeric", month: "long" }));
    grid.innerHTML = '<p class="empty">Ielādē…</p>';
    const req = ++slotReq;
    try {
      const slots = await A.getSlots(state.date, state.format, svc().minutes);
      if (req !== slotReq) return;
      const free = slots.filter((s) => s.available);
      grid.innerHTML = free.length
        ? free.map((s) => `<button type="button" class="slot" data-time="${s.time}" aria-pressed="${state.time === s.time}">${s.time}</button>`).join("")
        : '<p class="empty" style="grid-column:1/-1">Šajā dienā brīvu laiku nav. Lūdzu, izvēlieties citu datumu.</p>';
    } catch {
      grid.innerHTML = '<p class="empty" style="grid-column:1/-1">Neizdevās ielādēt laikus. Mēģiniet vēlreiz.</p>';
    }
  }
  $("#slotGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".slot"); if (!b) return;
    state.time = b.dataset.time;
    $$(".slot").forEach((x) => x.setAttribute("aria-pressed", x === b));
    update();
  });

  /* Steps */
  function go(n) {
    state.step = n;
    if (n === 3) { if (!state.date) { const nm = new Date(); state.view = new Date(nm.getFullYear(), nm.getMonth(), 1); } renderCal(); loadSlots(); }
    update();
    const top = $("#booking").getBoundingClientRect().top + scrollY - 100;
    if (Math.abs(scrollY - top) > 200) window.scrollTo({ top, behavior: "smooth" });
  }

  function update() {
    $$(".b-pane").forEach((p) => p.classList.toggle("on", +p.dataset.pane === state.step));
    $$("#bSteps li").forEach((li, i) => { li.classList.toggle("on", i + 1 === state.step); li.classList.toggle("done", i + 1 < state.step || state.step === 5); });
    const done = state.step === 5;
    $("#bNav").hidden = done;
    $("#bBack").style.visibility = state.step === 1 ? "hidden" : "visible";
    $("#bNext").textContent = state.step === 4 ? "Nosūtīt pieteikumu" : "Tālāk";
    const ready = { 1: state.service, 2: state.format, 3: state.date && state.time, 4: true }[state.step];
    $("#bNext").disabled = !ready;
    $("#demoFlag").hidden = !!S.apiBase;

    const rows = [];
    if (state.service) rows.push(["Stunda", svc().title]);
    if (state.format) rows.push(["Formāts", fmt().title]);
    if (state.date) rows.push(["Datums", fmtDate(A.parseISO(state.date), { weekday: "long", day: "numeric", month: "long" }) + (state.time ? ", " + state.time : "")]);
    if (state.service) rows.push(["Cena", svc().price === 0 ? "Bezmaksas" : svc().price + " €"]);
    $("#bSummary").innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  }

  $("#bBack").onclick = () => go(state.step - 1);
  $("#bNext").onclick = async () => {
    if (state.step < 4) return go(state.step + 1);
    const form = $("#bForm");
    if (!window.validateForm(form)) return;
    const d = Object.fromEntries(new FormData(form));
    if (d.website) return; // honeypot
    const btn = $("#bNext"); btn.disabled = true; btn.textContent = "Sūta…";
    try {
      const payload = { serviceId: state.service, format: state.format, date: state.date, time: state.time, name: d.name, email: d.email, phone: d.phone, student: d.student, message: d.message, consent: true };
      await A.createBooking(payload);
      const dt = fmtDate(A.parseISO(state.date), { weekday: "long", day: "numeric", month: "long" });
      $("#recap").innerHTML = [["Stunda", svc().title], ["Formāts", fmt().title], ["Laiks", `${dt}, ${state.time}`], ["E-pasts", d.email]]
        .map(([k, v]) => `<div><span>${k}</span><span>${esc(v)}</span></div>`).join("");
      go(5);
    } catch {
      alert("Neizdevās nosūtīt pieteikumu. Lūdzu, mēģiniet vēlreiz vai sazinieties e-pastā.");
      update();
    }
    btn.disabled = false; update();
  };
  $("#again").onclick = (e) => {
    e.preventDefault();
    Object.assign(state, { service: null, format: null, date: null, time: null });
    $$(".opt").forEach((b) => b.setAttribute("aria-pressed", "false"));
    $("#bForm").reset(); go(1);
  };

  update();
})();
