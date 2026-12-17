/* ============================================================
   API slānis. Demo režīmā (SITE.apiBase = "") viss notiek pārlūkā.
   Kad būs Spring Boot backends — uzstādi SITE.apiBase, un tiks izmantoti:

     GET  /api/availability?date=YYYY-MM-DD&format=klatiene|online&minutes=60
          -> { "slots": [ { "time": "15:00", "available": true } ] }
     POST /api/bookings   { serviceId, format, date, time, name, email, phone, student, message, consent }
          -> { "id": "uuid", "status": "PENDING" }
     POST /api/contact    { name, email, message, consent }
          -> 204
   ============================================================ */
(function () {
  const S = window.SITE;
  const STORE = "egita.bookings.v1";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, "0");

  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const local = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
  const saveLocal = (list) => { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* privātais režīms */ } };

  // Deterministisks "aizņemts" demo: daļa laiku vienmēr ir aizņemti.
  const seededTaken = (dateStr, hour) => {
    let h = 0; const s = dateStr + hour;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % 4 === 0;
  };

  async function request(path, opts) {
    const res = await fetch(S.apiBase + path, { headers: { "Content-Type": "application/json" }, ...opts });
    if (!res.ok) throw new Error("API " + res.status);
    return res.status === 204 ? null : res.json();
  }

  async function getSlots(dateStr, format, minutes) {
    if (S.apiBase) return (await request(`/api/availability?date=${dateStr}&format=${format}&minutes=${minutes}`)).slots;
    await wait(350);
    const d = parseISO(dateStr);
    const range = S.hours[d.getDay()];
    if (!range) return [];
    const earliest = Date.now() + S.minLeadHours * 3600e3;
    const mine = local().filter((b) => b.date === dateStr).map((b) => b.time);
    const out = [];
    for (let h = range[0]; h <= range[1]; h++) {
      const time = `${pad(h)}:00`;
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime();
      const free = start >= earliest && !seededTaken(dateStr, h) && !mine.includes(time);
      out.push({ time, available: free });
    }
    return out;
  }

  // Vai dienai vispār ir darba laiks (kalendāra rādīšanai)
  const isWorkingDay = (d) => !!S.hours[d.getDay()];

  async function createBooking(payload) {
    if (S.apiBase) return request("/api/bookings", { method: "POST", body: JSON.stringify(payload) });
    await wait(900);
    const list = local();
    const rec = { id: "demo-" + Date.now().toString(36), status: "PENDING", ...payload, createdAt: new Date().toISOString() };
    delete rec.consent;
    list.push(rec); saveLocal(list);
    return { id: rec.id, status: rec.status };
  }

  async function sendContact(payload) {
    if (S.apiBase) return request("/api/contact", { method: "POST", body: JSON.stringify(payload) });
    await wait(700);
    return null;
  }

  window.API = { getSlots, createBooking, sendContact, isWorkingDay, iso, parseISO, pad };
})();
