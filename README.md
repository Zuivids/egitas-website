# Egita Pujate-Žaime — privātstundu vietne

Statiska frontend vietne (HTML/CSS/JS, bez build soļa), gatava GitHub Pages.

## Palaišana lokāli
```
npx serve -l 8080 .
```
Pēc tam atver http://localhost:8080

## Publicēšana (GitHub Pages)
Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
Visas saites ir relatīvas, tāpēc darbojas gan `lietotajs.github.io/egitas-website/`, gan pielāgotā domēnā.

## Kur mainīt saturu
Viss paraugsatura (teksti, cenas, kontakti, atsauksmes, darba laiki) atrodas [`js/config.js`](js/config.js).
Foto: `assets/` mapē (optimizētas kopijas); ceļi `teacher.photo*` iekš `js/config.js`.

## Backend (Spring Boot + MariaDB + Flyway)
[`js/api.js`](js/api.js) ir vienīgais slānis, kas runā ar serveri. Kamēr `SITE.apiBase` ir tukšs, darbojas demo režīms.
Paredzētie endpointi: `GET /api/availability`, `POST /api/bookings`, `POST /api/contact` (skat. komentāru faila sākumā).
Būs nepieciešams CORS, kas atļauj GitHub Pages domēnu.

## Pirms publicēšanas
- Aizstāt visus PARAUGU tekstus, cenas, kontaktus, atsauksmes.
- Juridiskās lapas (`noteikumi.html`, `privatuma-politika.html`) ir paraugi.
- Google Fonts ielāde nodod apmeklētāja IP Google — apsver fontu self-hosting (GDPR).
