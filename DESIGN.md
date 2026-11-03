# Design — Federico Del Pup

Evoluzione dell'identità esistente autorizzata dall'utente: semplice, personale, IT/EN, con interazioni discrete. Tema scuro/chiaro e accento indaco conservati.

- Colori semantici in :root e [data-theme=light]. Indaco per link e dettagli; pulsante pieno con testo bianco, senza glow.
- Inter come famiglia esistente; titoli a peso 500/600 e tracking -0.035em. Corpo a 1.65.
- Contenitore massimo 1120px, margini 40/24/20px. Sezioni da 92px su desktop e 64px su mobile.
- Progetti in righe con titoli e descrizioni, senza immagini o risultati inventati. Percorso con una linea temporale senza date accademiche non fornite.
- Un solo momento animato all'arrivo: linea indaco che si disegna in 700ms tramite scaleX, sempre non essenziale. Sezione attiva con aria-current e sottolineatura indaco; menu mobile 180ms e frecce 180ms anche al focus; niente motion magnetica né contenuto nascosto.
- prefers-reduced-motion rimuove animazioni e transizioni; focus visibili e controlli almeno 44px in altezza.
- Lingua via messaggi completi data-en con fallback italiano statico. Stesse azioni e struttura in entrambe le lingue; aggiornare anche etichette ARIA e lang.

## Refinement — 3 November 2026

The existing introduction is the visual entry point (responsive 1.45–2.1rem, full foreground), with a compact hero and earlier projects. No slogan or navbar wordmark restored. Project objectives and team activity are separated with definition lists; no invented individual responsibilities. FERMO and thesis use real, full-frame, lazy-loaded images with dimensions, bilingual alt/captions and full-size links. The formal thesis title stays in native details/summary. Email remains prominent; social contacts use aligned rows. Existing motion and indigo palette retained. Screenshot attribution: assets/img/SOURCES.md.
