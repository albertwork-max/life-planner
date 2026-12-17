# life-planner

**life-planner** to nowoczesny, codzienny planer, który łączy w jednym miejscu organizację dnia, nawyki, kalendarz, timer skupienia, aktywność fizyczną, notatnik oraz listę zakupów i wydatków. Interfejs jest w całości po polsku, utrzymany w ciepłej, spokojnej kolorystyce kremowo-szałwiowej, z pełną obsługą telefonu i komputera.

> **Demo na żywo:** [wkrótce link do Vercel]

Projekt działa w całości po stronie przeglądarki: nie ma backendu, logowania ani zewnętrznych API. Dane (w tym przykładowe) są zapisywane w `localStorage`.

---

## Główne funkcje

### Widok „Dziś”
- Pasek 7 dni tygodnia (Pon–Ndz) z kropkami zaplanowanych pozycji. Dzisiejszy dzień jest zawsze oznaczony etykietą „DZIŚ” i osobnym odcieniem tła, a aktywnie wybrany dzień ma pełne szałwiowe tło.
- Kliknięcie dnia przełącza cały ekran (kafelki, plan dnia, zadania, nawyki, procent postępu) bez przechodzenia do Kalendarza.
- Karta powitania z żywym zegarem (`tabular-nums`, bez skakania cyfr), powitaniem zależnym od pory dnia, własnym cytatem i pierścieniem łącznego postępu dnia z podziałem na kategorie.
- Trzy kafelki w stylu Bento: *Praca i dietetyka*, *Nawyki i dla siebie* oraz *Aktywność* (kroki, kcal, dane testowe pod przyszłą integrację z Garmin). Każdy ma własny procent postępu; w dwóch pierwszych można dodawać, edytować i usuwać wpisy.
- Plan dnia zsynchronizowany z Kalendarzem, lista zadań i przypomnień z szybkim dodawaniem, przenoszeniem zadania na jutro lub inny dzień oraz przyciskiem „Zamknij dzień”.
- Szybka notatka przypisana do wybranego dnia.

### Kalendarz
- Widoki: Dzień, Tydzień, Miesiąc i Rok.
- Wydarzenia w widoku Dzień sortowane chronologicznie, z godziną rozpoczęcia i zakończenia, czasem trwania i kolorową etykietą kategorii.
- Wydarzenia cykliczne (co tydzień, co 2 tygodnie), notatki do wydarzeń, przeciąganie wydarzeń między dniami w widoku Tydzień, wskaźnik zaplanowanych godzin i wolnych okienek.
- Własne kategorie z kolorami oraz filtry kategorii; spójne wyróżnienie bieżącej daty (jak na ekranie Dziś).
- Globalne wyszukiwanie (`Cmd/Ctrl + K`) po wydarzeniach i notatkach.

### Zakupy i wydatki
- Lista zakupów z kategoriami i szybkimi produktami. Zakończenie zakupów przenosi całość do wydatków jako jedną kwotę z paragonu.
- Saldo, przychody i wydatki miesiąca, pasek wykorzystania budżetu oraz podsumowanie **Wydatki wg kategorii** i lista ostatnich operacji.
- Zarządzanie kategoriami w Ustawieniach (dodawanie, zmiana nazwy, kolor). **Bezpieczne usuwanie kategorii**: kategoria znika z list wyboru, ale żaden wpis nie jest kasowany. Starsze transakcje i produkty zachowują kwoty, daty, tytuły i pierwotną etykietę („Inne (dawniej: X)”), są grupowane w kategorii **Inne**, a sumy się nie zmieniają.

### Ruch, Timer skupienia i Notatnik
- **Ruch:** kroki z celem, osobny kafelek spalonych kalorii (kcal) z szybką edycją oraz treningi z pełnym CRUD (nazwa, dzień, godzina, czas trwania) i podsumowaniem tygodnia.
- **Timer skupienia:** konfigurowalny czas pracy i przerwy (przyciski −/+ lub wpisanie wartości), opis pod nagłówkiem i zegar aktualizują się od razu.
- **Notatnik:** notatki w grupach z dodawaniem, edycją (ikona ołówka) i usuwaniem; grupami zarządzasz w Ustawieniach.

### Personalizacja i motywy
- Motywy **Jasny / Ciemny / System** zapisywane w `localStorage`, bez migotania przy odświeżeniu; ciemna paleta jest ciepła i zgaszona, nie czarna.
- Edycja tytułów trzech głównych kafelków, cytatu na ekranie Dziś i podtytułów pozostałych zakładek (z przywracaniem wartości domyślnych).
- Własna kolejność sekcji w menu, domyślny czas trwania wydarzenia i miesięczny budżet.
- Kopia zapasowa: eksport i import danych do pliku JSON z podglądem przed wczytaniem.

### Praca lokalna
- Wszystkie dane (wydarzenia, nawyki, notatki, zakupy, transakcje, kategorie, aktywność, ustawienia) zapisują się automatycznie w `localStorage` i wracają po odświeżeniu.
- Identyfikatory tworzy funkcja `createId()` (`src/lib/id.ts`). Używa `crypto.randomUUID()`, a gdy go brakuje (np. po `http://192.168.x.x` w sieci lokalnej), przełącza się na `crypto.getRandomValues()` lub losowy ciąg z timestampem.

---

## Stack technologiczny

- [Next.js](https://nextjs.org/) 15 (App Router)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) 3
- [lucide-react](https://lucide.dev/) (ikony)
- `localStorage` (trwałość danych)

---

## Uruchomienie lokalne

Wymagany jest Node.js w wersji obsługiwanej przez Next.js 15 (18.18 lub nowszy, zalecany 20+).

```bash
# 1. Pobierz repozytorium
git clone https://github.com/albertwork-max/life-planner.git
cd life-planner

# 2. Zainstaluj zależności
npm install

# 3. Uruchom tryb deweloperski
npm run dev
```

Aplikacja będzie dostępna pod adresem [http://localhost:3000](http://localhost:3000).

Wersja produkcyjna:

```bash
npm run build
npm run start
```

---

## Zrzuty ekranu

<!--
  Aby podmienić zrzuty ekranu:
  1. Utwórz folder public/screenshots/ w głównym katalogu projektu.
  2. Zapisz w nim pliki today.png, calendar.png i dark-mode.png
     (zalecane ok. 1600 px szerokości).
  3. Ścieżki poniżej zaczną działać automatycznie, bez zmian w README.
-->

| Ekran „Dziś” | Kalendarz | Tryb ciemny |
| :---: | :---: | :---: |
| ![Ekran Dziś](public/screenshots/today.png) | ![Kalendarz](public/screenshots/calendar.png) | ![Tryb ciemny](public/screenshots/dark-mode.png) |

> Zrzuty ekranu dodasz do `public/screenshots/` (`today.png`, `calendar.png`, `dark-mode.png`). Dopóki tych plików nie ma, obrazy się nie wyświetlą.

---

## Plan rozwoju (Roadmap)

- [ ] Synchronizacja danych w chmurze (np. Supabase) zamiast samego `localStorage`
- [ ] Autoryzacja użytkowników i osobne konta
- [ ] Integracja z Apple Health i Garmin (dane aktywności są na razie testowe)
- [ ] Powiadomienia i przypomnienia
- [ ] Wdrożenie na Vercel i publiczne demo

---

## Struktura projektu

```
src/
├── app/            # layout, strona główna, style globalne (App Router)
├── components/
│   ├── today/      # kafelki i karty ekranu Dziś
│   ├── calendar/   # widoki Dzień / Tydzień / Miesiąc / Rok
│   ├── money/      # panele zakupów i budżetu
│   ├── movement/   # kcal i treningi
│   ├── settings/   # sekcje Ustawień
│   └── views/      # widoki poszczególnych zakładek
└── lib/            # stan aplikacji (planner-store), typy, dane startowe,
                    # kopia zapasowa, identyfikatory (id.ts), kategorie
```
