# 🎂 tymekgrabowski.pl

Osobista strona Tymka Grabowskiego — tworzona i rozwijana przez Tymka.

## 🌐 Strona

👉 **[tymekgrabowski.pl](https://tymekgrabowski.pl)**

## 📁 Struktura projektu

```
tymekgrabowski.pl/
│
├── index.html          ← Strona główna (struktura)
├── CNAME               ← Domena niestandardowa (GitHub Pages)
├── README.md           ← Ten plik
│
├── assets/
│   ├── css/style.css   ← Style strony
│   ├── js/app.js       ← Skrypty (nawigacja, plan, gry, panel admina)
│   └── img/            ← Zdjęcia
│
├── alma/index.html     ← Alma 4c: plan, notatki z lekcji, zadania, czat (zakładka „Alma 4c”)
└── games/
    └── szybowiec.html  ← Symulator lotu szybowca (menu „Graj”)
```

## 🚀 GitHub Pages

Każdy `push` do brancha `main` automatycznie aktualizuje stronę.

## 🛠️ Technologie

- **HTML** — struktura
- **CSS** — wygląd i animacje
- **JavaScript** — interakcje, gry i symulatory

## 💾 Dane

Plan, pomysły i wpisy w Almie zapisują się w `localStorage`, czyli tylko w przeglądarce, w której je wpisano. Zmiana `DATA_VERSION` w `assets/js/app.js` czyści zapisane dane planu i pomysłów.

## 🎨 Historia zmian

| Data | Co się zmieniło |
|------|----------------|
| 2026-05-18 | 🎂 Pierwsza wersja — urodzinowy tort z 10 świeczkami! |
| 2026-12-01 | 🧹 Porządki: CSS, JS i obrazki w `assets/`; nowy plan lekcji; zakładka Alma 4c; symulator szybowca w grach |

---

*Strona Tymka Grabowskiego — buduję ją sam! 💪*
