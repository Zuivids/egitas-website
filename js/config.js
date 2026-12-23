/* ============================================================
   Vienīgā vieta, kur jāmaina saturs (teksti, cenas, kontakti).
   Visi teksti, cenas un kontakti šeit ir PARAUGI — aizstāt ar īstajiem.
   Vēlāk šos datus var nodot no Spring Boot API.
   ============================================================ */
window.SITE = {
  // Atstāt tukšu = demo režīms (dati tikai pārlūkā). Kad būs backends: "https://api.tavs-domens.lv"
  apiBase: "",

  teacher: {
    name: "Egita Pujate-Žaime",
    initials: "EPŽ",
    photo: "assets/egita-portrait.jpg",
    photoAbout: "assets/egita-about.jpg",
    photoMoments: "assets/egita-moments.jpg",
  },

  contact: {
    email: "egita@example.lv",
    phone: "+371 20 000 000",
    phoneRaw: "+37120000000",
    city: "Ventspils",
    address: "Ventspils, adrese tiks precizēta",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Ventspils",
  },

  services: [
    { id: "intro", title: "Iepazīšanās saruna", desc: "Bezmaksas 20 minūšu saruna par mērķiem, līmeni un piemērotāko mācību plānu.", price: 0, minutes: 20, tag: "Bezmaksas" },
    { id: "valoda", title: "Latviešu valoda un literatūra", desc: "Individuālas stundas 1.–12. klases skolēniem: gramatika, pareizrakstība, lasītprasme un literatūras analīze.", price: 25, minutes: 60 },
    { id: "eksamens", title: "Sagatavošanās eksāmeniem", desc: "Mērķtiecīga gatavošanās centralizētajam eksāmenam un ieskaitēm: paraugdarbi, stratēģija un atgriezeniskā saite.", price: 28, minutes: 60 },
    { id: "pieauguso", title: "Latviešu valoda pieaugušajiem", desc: "Runāšana, rakstīšana un pārliecība ikdienā un darbā. Noder arī, gatavojoties valsts valodas prasmes pārbaudei.", price: 30, minutes: 60 },
  ],

  formats: [
    { id: "klatiene", title: "Klātienē Ventspilī", note: "Mierīga, mājīga vide" },
    { id: "online", title: "Tiešsaistē", note: "Videozvans no jebkuras vietas" },
  ],

  // Pieņemšanas laiki: 0 = svētdiena … 6 = sestdiena; [pirmā stunda, pēdējā stunda (ieskaitot sākuma laiku)]
  hours: { 1: [15, 19], 2: [15, 19], 3: [15, 19], 4: [15, 19], 5: [15, 18], 6: [10, 13] },
  bookingHorizonDays: 60,
  minLeadHours: 12,

  packages: [
    { name: "Atsevišķa stunda", amount: 25, per: "par 60 min", items: ["Elastīgs laiks", "Klātienē vai tiešsaistē", "Materiāli iekļauti"] },
    { name: "Mēneša kurss", amount: 92, per: "4 stundas / mēnesī", featured: true, tag: "Populārākais", items: ["Ietaupījums 8 €", "Nemainīgs iknedēļas laiks", "Mājasdarbu atgriezeniskā saite", "Progresa pārskats"] },
    { name: "Intensīvais kurss", amount: 175, per: "8 stundas", items: ["Sagatavošanās eksāmeniem", "Paraugdarbu analīze", "Individuāls plāns", "Atbalsts starp stundām"] },
  ],

  // Atsauksmes: sample = true ir PARAUGTEKSTS. Aizstāt ar īstām (ar vecāku/skolēnu atļauju) un noņemt sample.
  reviews: [
    { text: "Beidzot mans bērns ar prieku gatavojas latviešu valodas stundām. Pacietīga, skaidra un ļoti iedvesmojoša pieeja.", by: "Paraugs · vecāki", sample: true },
    { text: "Eseju rakstīšana no baiļu avota kļuva par manu stiprāko pusi. Katra stunda bija skaidra un mērķtiecīga.", by: "Paraugs · 12. klases skolēns", sample: true },
    { text: "Tiešsaistes stundas ir tikpat personiskas kā klātienē. Ļoti ērti un profesionāli.", by: "Paraugs · pieaugusī skolniece", sample: true },
  ],
};
