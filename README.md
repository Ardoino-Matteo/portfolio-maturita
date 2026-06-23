# Portfolio · Educazione Civica — Matteo Ardoino

Portfolio digitale di **Matteo Ardoino** (5° anno ITIS, indirizzo Informatica) — Esame di Stato 2026.
Raccoglie tutti i progetti del triennio e il percorso di Educazione Civica.

🔗 **Sito online:** _(GitHub Pages — vedi sotto)_

---

## ✨ Caratteristiche

- Sito **statico**, senza build né dipendenze: solo HTML, CSS e JavaScript.
- Design dark e responsive (desktop + mobile).
- **16 progetti** dalla 3ª alla 5ª, divisi per anno e per materia, con filtri.
- Ogni progetto ha una scheda di approfondimento con descrizione e **punti chiave**.
- 3 pagine: Home, Chi sono, Ed. Civica.

## 📁 Struttura

Sito a **3 pagine**: Home, Chi sono, Ed. Civica.

```
portfolio-ed-civica/
├── index.html          # 00 · Home (portfolio + tutti i progetti)
├── chi-sono.html       # 01 · Chi sono
├── ed-civica.html      # 02 · Educazione Civica (progetti + filtri)
├── .nojekyll           # serve a GitHub Pages
└── assets/
    ├── styles.css      # tutto lo stile
    ├── data.js         # ⬅️ TUTTI I CONTENUTI (progetti, bio)
    ├── main.js         # rendering + interazioni
    └── favicon.svg
```

> Per cambiare un testo o aggiungere un progetto, modifica **`assets/data.js`**:
> è l'unico file dei contenuti. Ogni progetto ha un campo `year` (3, 4 o 5).

## 👀 Anteprima in locale

Doppio clic su `index.html` (si apre nel browser). In alternativa, un mini-server:

```bash
python -m http.server 4321
# poi apri http://localhost:4321
```

## 🚀 Pubblicazione su GitHub Pages

1. Crea un repository **pubblico** su GitHub (es. `portfolio-ed-civica`).
2. Carica questi file (push da git, oppure trascinandoli nella pagina "Add file → Upload files").
3. Vai su **Settings → Pages** → *Source: Deploy from a branch* → branch `main`, cartella `/ (root)` → **Save**.
4. Dopo qualche minuto il sito è online su:
   `https://<tuo-username>.github.io/portfolio-ed-civica/`

---

© 2026 · Matteo Ardoino


## 🖼️ Crediti immagini

Immagini da Wikimedia Commons (licenze libere). Fonti e licenze:

- **codice-fiscale** — Code on computer monitor (Unsplash).jpg · Markus Spiske markusspiske · CC0
- **ndrangheta** — Calabria, Italy ESA23474313.tiff · European Space Agency · Attribution
- **quiz-patente** — Direction of parking road sign in Italy.jpg · International Driving Authority · CC BY-SA 4.0
- **presbiterianesimo** — John Calvin Titian B.jpg · After Cristofano dell'Altissimo · Public domain
- **lager** — Selection ramp, Auschwitz II (Birkenau), Poland1.jpg · Diego Delso · CC BY-SA 3.0
- **1522** — BalticServers data center.jpg · BalticServers.com · CC BY-SA 3.0
- **saviano** — Roberto Saviano, 2024.jpg · Elena Ternovaja · CC BY-SA 3.0
- **zona-grigia** — Primo Levi.jpg · Unknown (Mondadori Publishers) · Public domain
- **internet-problems** — Social Media App Icons On The Screen of A Smartphone.jpg · mikemacmarketing · CC BY 2.0
- **ai-pro-contro** — Human brain blue circuit white background artificial intelligence icon (Topaz Bloom).jpeg · Dall E · Public domain
- **mattanza** — Ficus tree momument to the murder of a prosecutor.jpg · FrankAdamo · CC BY-SA 4.0
- **t4-lebensborn** — Denkmal der Grauen Busse (Replika Köln)-1.jpg · Elke Wetzig · CC BY-SA 4.0
- **68-costituzione** — Costituzione della Repubblica Italiana.jpg · Unknown authorUnknown author · Attribution
- **prigione-domestica** — Panchina vittime del femminicidio piazza Landini.jpg · SalvatoreFini · CC BY-SA 4.0
- **online-dangers** — Maryland Air National Guard cyber operators exercise with Romanian counterparts (9421557).jpg · U.S. Air Force 175WMANG by Staff Sgt. Laura Virtue · Public domain
