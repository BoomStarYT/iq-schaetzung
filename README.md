# IQ-Schätzung

Website auf Deutsch und Englisch, die den IQ in vier Bereichen schätzt. Dazu kommen sieben freiwillige Teile: Gedächtnis, Leseverständnis, emotionale und soziale Kompetenz, Widerstandskraft, Kreativität und moralische Werte. Sie läuft gratis bei Cloudflare, ohne Datenbank und ohne Cookies von uns. Wer will, bekommt sein Ergebnis als PDF oder per E-Mail.

## So ist die Website jetzt online

Sie läuft über GitHub Pages: **https://boomstaryt.github.io/iq-schaetzung/**

- Der Code liegt im Zweig `main`, die fertige Website im Zweig `gh-pages`.
- Hier funktioniert alles ausser dem automatischen Mailversand. Stattdessen wird die gestaltete E-Mail kopiert, Gmail oder Outlook geht auf, und man fügt sie dort ein. Die Vorlage liegt in `public/js/mail-template.js`, der automatische Versand nutzt dieselbe.
- Nach einer Änderung: `sh tools/build-pages.sh AUSGABEORDNER https://github.com/BoomStarYT/iq-schaetzung/issues voxifly` ausführen und den Inhalt des Ordners in den Zweig `gh-pages` laden. Die Ordner `js-…` und `css-…` der letzten Version bleiben dort liegen, damit offene Tabs weiter funktionieren. Ältere kannst du löschen.
- Besucherzahlen: https://voxifly.goatcounter.com (Anmeldung nötig). Gezählt werden Besuche, begonnene und fertige Tests, ohne Cookies und ohne fremden Code (`public/js/count.js`). Antworten und Ergebnisse werden nie mitgeschickt.

## Automatischer Mailversand (etwa 30 Minuten, 0 Franken)

Dafür braucht es einen kleinen Server, den GitHub Pages nicht hat. Cloudflare bietet ihn gratis an. Du brauchst ein **neues Gmail-Konto** nur für diese Website und ein Cloudflare-Konto. Nimm nicht dein privates Gmail, denn die Absenderadresse sehen alle Empfänger.

### 1. Mailversand bei Google einrichten

1. Melde dich mit dem neuen Gmail-Konto auf [script.google.com](https://script.google.com) an und erstelle ein neues Projekt.
2. Ersetze den Inhalt durch den Text aus `server/google-apps-script.gs` und speichere.
3. Wähle oben die Funktion `setup`, klicke auf **Ausführen** und erlaube den Zugriff.
4. Im Protokoll steht jetzt `MAIL_SECRET`. Kopiere den Wert.
5. Klicke auf **Bereitstellen > Neue Bereitstellung > Web-App**. Ausführen als: **Ich**. Zugriff: **Jeder**.
6. Kopiere die Adresse der Web-App. Das ist `MAIL_URL`.

### 2. Code auf GitHub

Schon erledigt. Das Repository ist öffentlich, deshalb gehören echte Schlüssel nie in eine Datei. `node_modules` und `.dev.vars` lädst du nie hoch.

### 3. Bei Cloudflare veröffentlichen

1. Öffne [dash.cloudflare.com](https://dash.cloudflare.com) und geh zu **Workers & Pages > Create application > GitHub**.
2. Wähle das Repository. Der Name muss `iq-schaetzung` heissen, wie in `wrangler.jsonc`.
3. Klicke auf **Save and Deploy**. Danach ist die Website unter `iq-schaetzung.DEIN-NAME.workers.dev` online. Nur der Mailversand fehlt noch.

### 4. Schutz vor Missbrauch einschalten

1. Geh bei Cloudflare zu **Turnstile** und füge ein Widget hinzu.
2. Trag als Hostname deine Adresse aus Schritt 3 ein, ohne `https://`.
3. Kopiere den **Site Key** und den **Secret Key**.

### 5. Werte eintragen

Geh zu **Workers & Pages > iq-schaetzung > Settings > Variables and Secrets > Add**:

| Name | Typ | Wert |
|---|---|---|
| `TURNSTILE_SITEKEY` | Text | Site Key (darf öffentlich sein) |
| `TURNSTILE_SECRET` | **Secret** | Secret Key |
| `MAIL_URL` | **Secret** | Adresse der Web-App |
| `MAIL_SECRET` | **Secret** | Wert aus dem Protokoll |
| `CONTACT` | Text | Kontakt für die Datenschutzseite, z. B. die neue Gmail-Adresse. Bitte ausfüllen, sonst fehlt den Besuchern eine Ansprechperson |

Klicke auf **Deploy**. Mach dann einen Kurztest und schick dir das Ergebnis selbst.

## Aufgaben-Pool

- Jede Aufgabe hat vier Varianten (`M05`, `M05b`, `M05c`, `M05d`). `makeForm` in `public/js/battery.js` wählt für jeden Test Varianten aus, die in diesem Browser noch nicht vorkamen, und mischt die Reihenfolge.
- Bilder und Zahlen: `matrices.js`, `series.js`, `folding.js`, `rotation-data.js` (erzeugt mit `node tools/gen-rotation.mjs`). Sprache und Wissen: `verbal.js` (erste Variante), `verbal-de.js` und `verbal-en.js` (übrige Varianten und alle Erklärungen).
- «Frage erklären»: Eine danach gelöste Aufgabe zählt mit dem Gewicht `HELP` in `norms.js`.

## Sicherheit

- Im Code und im Browser steht kein geheimer Schlüssel. Die drei Secrets liegen bei Cloudflare, `MAIL_SECRET` zusätzlich in deinem Google-Skript.
- Teile das Google-Skript mit niemandem. Wer es bearbeiten darf, kann `MAIL_SECRET` lesen.
- Trag in `.dev.vars` nie echte Werte ein. Die Datei ist nur für Tests auf deinem PC.
- Schreib die Werte nie in eine Datei, in ein GitHub-Issue oder in einen Chat. Ist doch einmal einer öffentlich geworden: bei Turnstile einen neuen Secret Key erzeugen, beim Google-Skript die Eigenschaft `MAIL_SECRET` löschen, `setup` erneut ausführen und den neuen Wert eintragen.
- Schalte bei allen drei Konten die Zwei-Faktor-Anmeldung ein.
- Der Browser schickt nur Zahlen. Den Text der E-Mail schreibt der Server, deshalb lässt sich das Formular nicht für fremde Inhalte benutzen.
- Grenzen: etwa 4 Anfragen pro Minute und Anschluss, 3 E-Mails pro Tag und Empfänger, 80 E-Mails pro Tag insgesamt.

## Ändern und erweitern

| Was | Wo |
|---|---|
| Texte | `public/js/i18n/de.js`, `en.js` |
| Sprach- und Wissensaufgaben | `public/js/items/verbal.js` |
| Matrizen, Reihen, Falten | `public/js/items/` |
| Neue 3D-Figuren berechnen | `node tools/gen-rotation.mjs` |
| Vergleichswerte und Annahmen | `public/js/norms.js` |
| Farben und Abstände | `public/css/style.css` |

**Neue Sprache:** `de.js` kopieren und übersetzen, in `public/js/i18n.js` eintragen, in `verbal.js`, `profiles.js` und `views/pages.js` die Texte ergänzen, in `server/mail.js` den Mailtext. Wortschatz nicht wörtlich übersetzen, sonst stimmt die Schwierigkeit nicht mehr.

**Prüfen:** `npm install`, dann `npm test`. Mit `npm run dev` läuft die Seite lokal (vorher `.dev.vars.example` nach `.dev.vars` kopieren). `node tests/simulate.mjs` prüft die Genauigkeit mit künstlichen Personen, `node tests/distribution.mjs`, ob die Werte der üblichen IQ-Kurve folgen, und `node tests/compare.mjs` vergleicht Kurz- und Volltest. Nach geänderten Aufgaben die Werte `RAW_SD` in `norms.js` anpassen.

## Nächster Schritt für mehr Genauigkeit

Die Schwierigkeit jeder Aufgabe ist geschätzt und nicht gemessen. Genauer wird es erst mit echten Antworten: einige hundert Personen, die freiwillig und anonym mitmachen, und daraus neue Werte für `b` in den Aufgaben. Dafür braucht es eine Einwilligung und einen Ort zum Speichern. Beides ist hier absichtlich noch nicht eingebaut.

## Lizenzen

Schriften Geist, Geist Mono und IQ Dots (angepasste Fassung von Doto): SIL Open Font License 1.1 (Texte in `public/fonts`). PDF-Bibliothek jsPDF: MIT (Text in `public/js/vendor`). IPIP-Aussagen: gemeinfrei. Aufgaben, Texte, Bilder und Gestaltung sind für diese Website erstellt.
