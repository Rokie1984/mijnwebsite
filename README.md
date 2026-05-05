# Emberlin website

Statische one-pager voor Emberlin — leiderschap & transformatie.

## Lokaal bekijken

Open `index.html` direct in je browser, of start een lokale server (handiger voor development):

```bash
# Python (vrijwel overal aanwezig)
python -m http.server 8080

# of met Node
npx serve
```

Open daarna http://localhost:8080.

## Mappenstructuur

```
emberlin-site/
├── index.html          # alle content op één pagina (Home, Over, Expertise, Track record, Contact)
├── assets/
│   ├── css/style.css   # alle styling — brand-kleuren bovenaan in :root
│   ├── js/main.js      # navigatie, scroll-reveal, contactformulier
│   └── images/
│       ├── logo.svg    # PLACEHOLDER — vervang door je echte logo
│       └── robert.svg  # PLACEHOLDER — vervang door je portretfoto
└── README.md
```

## ✱ Logo & portretfoto vervangen

De site gebruikt nu twee SVG-placeholders. Vervang ze als volgt:

### Logo
1. Sla je logo op als `logo.png` (of `.svg`) in `assets/images/`
2. Open `index.html` en vervang **2x** de tekst `logo.svg` door `logo.png`
   (één keer in de header, één keer in de footer)

### Portretfoto
1. Sla je foto op als `robert.jpg` in `assets/images/`
   - Aanbevolen formaat: vierkant of staand, minimaal 800×800 px
2. Open `index.html` en vervang `robert.svg` door `robert.jpg`

Tip: voor optimale snelheid, comprimeer je foto via [squoosh.app](https://squoosh.app)
naar ~150–250 KB.

## ✱ Klantenlogo's (vertrouwd door-strip)

De strip toont de logo's van vijf opdrachtgevers, opgehaald van hun officiële websites:

- Stedin — [stedin.net](https://www.stedin.net)
- N-Sea Group — [n-sea.com](https://n-sea.com)
- Waves — [wavesnetwork.com](https://wavesnetwork.com)
- Mental Care Group — [mentalcaregroup.nl](https://www.mentalcaregroup.nl)
- Mobilis (TBI) — [mobilis.nl](https://www.mobilis.nl)

Bestanden staan in `assets/images/clients/`. De CSS toont ze in wit/grijs op de
donkere achtergrond, met een koperkleurige hover. Wil je een logo vervangen of
toevoegen? Plaats het SVG-bestand in `assets/images/clients/` en pas de `<ul class="trust-logos">`
in `index.html` aan.

> **Let op:** logo's zijn eigendom van de betreffende organisaties. Zorg dat je ze
> mag gebruiken in een referentielijst — dit is meestal afgesproken in de
> opdrachtbevestiging, maar bij twijfel is een korte e-mail naar de klant verstandig.

## ✱ Online zetten (deploy)

Drie eenvoudige opties — kies wat past:

### Optie 1: Netlify Drop (snelst, geen account-koppeling)
1. Ga naar [app.netlify.com/drop](https://app.netlify.com/drop)
2. Sleep de hele `emberlin-site/` map naar het venster
3. Klaar — je krijgt een tijdelijke URL. Koppel daarna `emberlin.nl` via *Site settings → Domain management*.

### Optie 2: Vercel
1. Maak een GitHub-repo aan en push de map
2. Importeer in [vercel.com](https://vercel.com)
3. Voeg `emberlin.nl` toe onder *Settings → Domains*

### Optie 3: Hosting waar je domein nu staat
De meeste hostingproviders (TransIP, Hostnet, Mijndomein, e.d.) hebben een file-manager
of FTP. Upload de inhoud van `emberlin-site/` naar de webroot (`public_html` of `www/`).

## ✱ Domein koppelen (emberlin.nl)

Bij Netlify/Vercel:
- Ga in je domein-dashboard (waar je `emberlin.nl` registreerde) naar de DNS-instellingen
- Voeg de records toe die Netlify/Vercel je toont (meestal een `A`-record voor `@` en een `CNAME` voor `www`)
- DNS-propagatie duurt 0–24 uur

## Brand-kleuren aanpassen

De huisstijl is gebaseerd op zwart/charcoal met goud — premium executive look.
Alle kleuren staan in `assets/css/style.css` bovenaan in de `:root`-variabelen:

```css
--bg: #0c0c0e;          /* charcoal hoofdachtergrond */
--bg-2: #141418;        /* iets lichter, voor cards */
--bg-3: #1c1c22;        /* nog iets lichter, voor hover */
--copper: #c9a45c;      /* warm goud — primaire accent */
--copper-light: #d6b372;
--copper-bright: #e6c685;
--cream: #f3ead6;       /* hoofdtekstkleur */
```

(De variabelen heten nog `--copper-*` om historische redenen — feitelijk zijn het
goudtinten. Hernoemen kan later, kost veel zoek-en-vervang.)

Pas deze waarden aan en de hele site verandert mee.

## Inhoudelijke aanpassingen

Alle teksten staan in `index.html`. Zoek de sectie die je wilt wijzigen
(`<section id="...">`) en pas de tekst direct aan.

Veelvoorkomende wijzigingen:
- **Nieuwe rol toevoegen aan track record:** kopieer een `<div class="tl-item">`-blok
  in de timeline en pas de tekst aan
- **Expertise-domein wijzigen:** pas een `<article class="card">`-blok aan
- **Contactgegevens:** zoek in de contact-sectie en in de footer

## ✱ Tracking & analytics aanzetten (Google Analytics)

De site is voorbereid op tracking met een AVG-conforme cookiebanner. Tracking wordt
**alleen** geladen nadat een bezoeker daarvoor toestemming geeft.

Stappen om Google Analytics 4 te koppelen:

1. Maak een GA4-property aan op [analytics.google.com](https://analytics.google.com) en kopieer je **Measurement ID** (formaat: `G-XXXXXXXXXX`)
2. Open `index.html`, scroll naar de onderkant, en zoek dit blok:

   ```html
   <!--
     GOOGLE ANALYTICS (of vergelijkbaar) — wordt pas geladen na toestemming.
     ...
   -->
   ```

3. Verwijder de `<!--` en `-->` om het script te activeren
4. Vervang **beide** voorkomens van `G-XXXXXXXXXX` door je eigen Measurement ID
5. Vul de tabel in `cookies.html` aan met de juiste cookienamen (de `_ga` regel staat er al — laat hem staan)

Voor een privacyvriendelijker alternatief kan je [Plausible](https://plausible.io) of
[Simple Analytics](https://www.simpleanalytics.com) gebruiken. Beide zijn cookieless en
hoeven dan niet eens achter de toestemming — vervang in dat geval het GA-blok door hun
script tag, zonder de consent-check.

## ✱ Cookie-banner gedrag

- Verschijnt automatisch bij eerste bezoek
- Drie keuzes: **Alles accepteren** / **Weigeren** / **Instellingen** (per categorie kiezen)
- Keuze wordt opgeslagen in `localStorage` als `emberlin_consent`, geldig 6 maanden
- Re-openen kan via de link **Cookie-instellingen** onderaan elke pagina
- Tracking wordt alleen geladen wanneer de gebruiker **Analytisch** heeft geaccepteerd

## ✱ KvK-nummer & juridische puntjes

Vergeet niet je **KvK-nummer** in te vullen in `privacy.html` — zoek op
`[KvK-nummer invullen]` en vervang het. Update ook de datum bovenaan
(`data-legal-updated`) als je inhoudelijke wijzigingen maakt.

## Vragen

Iets onduidelijk of wil je een aanpassing? Mail of vraag het me direct in het volgende gesprek.
