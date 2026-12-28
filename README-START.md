# OFFPLAN. — starter strony

To jest pierwsza wersja portfolio. Przykładowe grafiki SVG są wyłącznie placeholderami — zastąp je własnymi zdjęciami w panelu.

## Co zawiera
- stronę główną z sekcjami Works / About / Contact;
- nieregularną galerię;
- osobną kartę pracy (`work.html?slug=...`) z galerią zdjęć, wymiarami, techniką, rokiem, ceną, przeceną i statusem;
- panel Decap CMS pod `/admin/`;
- plik `content/works.json` z przykładowymi wpisami.

## Publikacja — skrót
1. Utwórz prywatne repozytorium GitHub i wgraj do niego wszystkie pliki z tego folderu na gałąź `main`.
2. W Netlify wybierz Add new project / Import an existing project i połącz repozytorium GitHub. Build command pozostaw pusty, publish directory ustaw na `.`.
3. W ustawieniach Netlify włącz Identity, ustaw rejestrację na Invite only, a następnie włącz Git Gateway.
4. Zaproś swój adres e-mail do Identity. Po przyjęciu zaproszenia panel będzie dostępny pod `/admin/`.
5. W ustawieniach domeny Netlify dodaj swoją domenę, gdy będzie kupiona. W DNS u rejestratora ustaw rekordy zgodnie z instrukcjami Netlify.

## Dodawanie prac
Wejdź na `/admin/`, zaloguj się, otwórz „Galeria prac” i dodaj kolejny element. Uzupełnij slug, zdjęcie główne i opcjonalnie zdjęcia dodatkowe, wymiary, technikę, rok, cenę i status. Cena jest pokazywana dopiero na stronie konkretnej pracy, nigdy na miniaturze galerii.

## Ważne przed uruchomieniem
- Zmień `hello@offplan.art` w plikach `index.html`, `work.html` i `assets/app.js` na właściwy adres kontaktowy, jeśli będzie inny.
- Podmień link Instagram w `index.html`.
- Przed publicznym uruchomieniem dodaj własne zdjęcia i uzupełnij informacje o autorze.
- To starter techniczny, nie gotowa publikacja. Panel CMS wymaga skonfigurowania Netlify Identity i Git Gateway.
