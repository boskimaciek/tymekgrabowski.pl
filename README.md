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
├── titanic/index.html  ← „Titanic dostaje np” (zakładka „Titanic”)
├── alma/index.html     ← Alma 4c: plan lekcji, notatki, zadania, czat (zakładka „Alma 4c”, zastąpiła stary plan zajęć)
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
| 2026-12-01 | 🧹 Porządki: CSS, JS i obrazki w `assets/`; zakładka Alma 4c w miejscu starego planu zajęć; symulator szybowca w grach |
| 2026-12-05 | 🚢 Nowa zakładka „Titanic” |

---

*Strona Tymka Grabowskiego — buduję ją sam! 💪*
