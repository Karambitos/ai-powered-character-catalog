# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками персонажів Rick and Morty. На кожній картці мають бути зображення, ім'я, статус і вид персонажа.

Дані бери з Rick and Morty REST API.
Документація API: https://rickandmortyapi.com/documentation
Стек: React 19, TypeScript, Vite 8, Material UI та Emotion. Використовуй наявні залежності проєкту.

Готово, коли:
- На сторінці відображаються 20 персонажів із першої сторінки API.
- Кожна картка містить зображення, ім'я, статус і вид персонажа.
- Картки розташовані в адаптивній сітці.
- Поки дані завантажуються, видно індикатор завантаження.
- Якщо запит не вдався, відображається повідомлення про помилку.
- Усі тексти інтерфейсу англійською мовою.
- Успішне завантаження, індикатор завантаження та повідомлення про помилку перевірені у браузері.

Не реалізовуй пошук, перемикання теми, пагінацію чи модальне вікно з деталями на цьому етапі.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 1 — Rick and Morty character catalog

##### Context
The project is a minimal React 19 + TypeScript + Vite 8 + MUI 9 app. `src/App.tsx` renders only a "Character Catalog" heading. The goal is a catalog page that loads the first page of characters (20 items) from `https://rickandmortyapi.com/api/character` and shows them as cards in a responsive grid, with loading and error states. All UI text is in English. Search, theme switching, pagination and a details modal are out of scope.

##### Step 0 — NOTES.md
Before any code change, add a `## Feature 1` section to `NOTES.md` with subsections `### Prompt` (the prompt verbatim), `### Plan changes` (Ukrainian list of requested plan changes, or `None`), `### Plan` (this approved plan, with headings shifted three levels down: `#` → `####`, `##` → `#####`).

##### Step 1 — Types and API
- `src/types.ts`: `CharacterStatus = 'Alive' | 'Dead' | 'unknown'`; `Character` with `id`, `name`, `status`, `species`, `image`; `CharacterPage` with `info` and `results: Character[]`. Only fields we use.
- `src/api.ts`: `fetchCharacters(signal?: AbortSignal): Promise<Character[]>`. Uses `fetch` on `https://rickandmortyapi.com/api/character`. Throws `Error` on non-OK response (includes HTTP status). Returns `results`.

##### Step 2 — Components
- `src/components/CharacterCard.tsx`: MUI `Card` + `CardMedia` (`component="img"`, `alt={name}`, square aspect ratio) + `CardContent`. Name as `Typography` heading. Status as `Chip`: Alive → `success`, Dead → `error`, unknown → `default`. Species as `Typography` ("Species: Human" style or plain text under name).
- `src/components/CharacterGrid.tsx`: MUI `Grid container spacing={3}`; each item `Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}` (MUI 9 Grid API with `size` prop).

##### Step 3 — App state
- `src/App.tsx`: state as a discriminated union `{ status: 'loading' } | { status: 'error'; message } | { status: 'success'; characters }`. `useEffect` with `AbortController`; abort on cleanup (avoids StrictMode double-fetch state races; ignore `AbortError`).
- Loading: centered `CircularProgress` with `aria-label="Loading characters"`.
- Error: MUI `Alert severity="error"` — "Failed to load characters. Please try again later." (+ error detail).
- Success: `CharacterGrid`.
- Keep the existing `CssBaseline` and "Character Catalog" heading; wrap content in `Container`.

##### Step 4 — Tests (Vitest)
- New devDependencies (user approved Vitest): `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`. Pick versions compatible with Vite 8 (verify with peer deps on install).
- `package.json`: add `"test": "vitest run"`.
- `vite.config.ts`: add `test: { environment: 'jsdom' }` with `vitest/config` types.
- `src/App.test.tsx` (mock `globalThis.fetch` with `vi.fn`):
  1. Shows loading indicator before fetch resolves.
  2. On success renders 20 cards with image (alt = name), name, status, species.
  3. On failed request (non-OK response and network rejection) shows the error alert.
- `src/api.test.ts`: throws on non-OK response; returns `results` on OK.

##### Step 5 — Verification
1. `pnpm test`, `pnpm build` (tsc + vite build).
2. Start `pnpm dev` in background; open in Chrome (Claude in Chrome, new tab).
3. Success: confirm 20 cards, each with image, name, status chip, species; check grid at several window widths (resize_window: ~375, ~800, ~1400 px).
4. Loading: temporarily add a delay (e.g. `await new Promise(r => setTimeout(r, 5000))`) in `fetchCharacters`, reload, screenshot spinner. Revert.
5. Error: temporarily change the API URL to an invalid path, reload, screenshot alert. Revert.
6. Confirm temp changes are reverted (`git diff` on `src/api.ts`), rerun build.
7. Read console messages; report any errors verbatim.
8. Stop only the dev server I started.

##### Decisions / assumptions
- Status colors: Alive green, Dead red, unknown grey.
- Grid breakpoints: 1 / 2 / 3 / 4 columns (xs/sm/md/lg).
- No retry button (not requested).
- `src/index.css` is not imported anywhere; leave it as is (out of scope), mention in report.
- No commit unless requested.

### Code review

`/code-review` перевірив незакомічені зміни (`git diff HEAD`) і знайшов 5 проблем. Жодна не блокує merge.

1. **Important.** `src/api.ts:13`: `fetchCharacters` приводить відповідь до `CharacterPage` без перевірки. Відповідь 200 з неочікуваним тілом дає `characters: undefined`. Тоді `characters.map` у `CharacterGrid.tsx:12` кидає TypeError, і сторінка стає білою. Рішення: виправити ручною перевіркою відповіді та додати регресійний тест.
2. **Nit.** `src/App.tsx:51`: alert показує сирий технічний текст помилки, наприклад «(Failed to fetch)». Рішення: виправити.
3. **Nit.** `src/components/CharacterCard.tsx:36`: статус `unknown` показується малими літерами, а «Alive» і «Dead» — з великої. Рішення: виправити.
4. **Nit.** `src/App.test.tsx:11`: жоден тест не покриває скасування запиту при unmount (guard `controller.signal.aborted`). Рішення: виправити.
5. **Nit.** `src/api.test.ts:15`: перевірка `toHaveBeenCalledWith(CHARACTERS_URL, { signal: undefined })` залежить від форми об'єкта опцій і не перевіряє передачу справжнього signal. Рішення: виправити.

### After review

- Пояснити, чи виправлення знахідки 1 прибирає причину, чи лише ховає симптом.
- Виправити знахідку 1 ручною перевіркою відповіді (без нової dependency) і додати тест.
- Виправити також решту знахідок (2–5).

### Browser check

None
