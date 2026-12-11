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

## Feature 2

### Prompt

Додай над каталогом поле пошуку персонажів Rick and Morty за ім'ям.

Пошук виконуй через Rick and Morty REST API за параметром name. Використай наявну функцію запиту з src/api.ts.

Коли нічого не знайдено, сторінка показує повідомлення про це.

Готово, коли:
- Над каталогом є поле пошуку за ім'ям персонажа.
- Після введення Rick відображаються лише персонажі, імена яких відповідають пошуковому запиту.
- Пошук працює по всьому каталогу API, а не лише по перших 20 завантажених персонажах.
- Поки результати завантажуються, видно індикатор завантаження.
- Якщо нічого не знайдено, відображається повідомлення No characters found.
- Після очищення поля пошуку знову відображаються перші 20 персонажів.
- Помилка API відображається окремо від стану відсутності результатів.
- Усі тексти інтерфейсу англійською мовою.
- Наявні функціональність, адаптивна сітка та картки персонажів продовжують працювати.

Використовуй наявні компоненти Material UI, залежності та тестову інфраструктуру проєкту.

Не реалізовуй перемикання теми, пагінацію чи модальне вікно з деталями на цьому етапі.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Будь-яку відповідь HTTP 404 або подібну виводити в консоль.
- Додати автоматизовані тести для debounce.

### Plan

#### Plan: Feature 2 — Search characters by name

##### Context
Feature 1 shows the first 20 characters from `https://rickandmortyapi.com/api/character`. Feature 2 adds a search field above the catalog. The search runs on the whole API catalog through the `name` query parameter, not on the 20 loaded cards. Theme switching, pagination and a details modal are out of scope.

User decisions:
- Search runs while typing, with a 300 ms debounce. A new request aborts the previous one.
- Only the first page of search results is shown (up to 20 cards).

Verified API behavior (curl, read-only):
- `GET /api/character?name=Rick` → 200, `count: 107`, 6 pages, 20 results on page 1. Matching is case-insensitive substring (for example, "Maximums Rickimus").
- `GET /api/character/?name=zzzqqq` → **404** with `{"error":"There is nothing here"}`. So "no results" comes back as a 404 and must not be shown as an error.

##### Step 0 — NOTES.md
Before any code change, add a `## Feature 2` section to `NOTES.md` after Feature 1, with subsections `### Prompt` (the prompt verbatim), `### Plan changes` (Ukrainian list of requested plan changes, or `None`), `### Plan` (this approved plan, with headings shifted three levels down: `#` → `####`, `##` → `#####`).

##### Step 1 — API (`src/api.ts`)
- Change the signature to `fetchCharacters(options: { name?: string; signal?: AbortSignal } = {})`. Update the caller in `App.tsx` and the tests.
- Build the URL with `new URL(CHARACTERS_URL)`. Set `searchParams.set('name', name)` only when the trimmed name is not empty.
- If a name is given and the response is 404, log it with `console.warn` (status, URL and the query) and return `[]` (no matches). Without a name, 404 stays an error.
- Every other non-OK response (other 4xx, 5xx) and every failed request stays an error. `App.tsx` already logs it with `console.error` (Feature 1). So every HTTP 404 or similar response appears in the console.
- Keep the existing `!response.ok` error and the response validation from Feature 1.

##### Step 2 — Debounce hook (`src/useDebouncedValue.ts`)
- `useDebouncedValue<T>(value: T, delayMs: number): T`, built on `useEffect` + `setTimeout`. No new dependency.

##### Step 3 — Search field (`src/components/CharacterSearch.tsx`)
- Controlled MUI `TextField`: `type="search"`, `label="Search by name"`, `fullWidth`, props `value` and `onChange(value: string)`.

##### Step 4 — App state (`src/App.tsx`)
- New state `query` (input value). `debouncedQuery = useDebouncedValue(query.trim(), 300)`.
- The fetch `useEffect` depends on `debouncedQuery`. It sets `loading`, calls `fetchCharacters({ name: debouncedQuery, signal })` and aborts on cleanup. The existing `aborted` guard stays.
- The search field is always visible, between the heading and the content.
- Render states:
  - `loading` → existing `CircularProgress` (`aria-label="Loading characters"`).
  - `error` → existing error `Alert`.
  - `success` with 0 characters → `Alert severity="info"`: "No characters found". It is a separate element from the error alert.
  - `success` with characters → existing `CharacterGrid`.
- An empty or whitespace-only query loads the first 20 characters again (request without `name`).

##### Step 5 — Tests (Vitest + Testing Library, existing setup; `fireEvent`, no new deps)
- `src/useDebouncedValue.test.ts` (Vitest fake timers + `renderHook`):
  - Returns the initial value immediately.
  - Does not update before the delay ends.
  - Updates after the delay ends.
  - Rapid changes restart the timer; only the last value is returned.
- `src/testFixtures.ts`: add a search result fixture (for example, Rick characters) and a helper for 404 "nothing here".
- `src/api.test.ts`:
  - Sends `name` in the URL when given; sends no `name` for an empty or whitespace-only name.
  - Returns `[]` on 404 when a name is given, and calls `console.warn`.
  - Still throws on 404 without a name, and on 500 with a name.
- `src/App.test.tsx`:
  - The search field is shown above the catalog.
  - Typing "Rick" → request with `name=Rick` → only the matching cards are shown.
  - Debounce: typing "R", "Ri", "Ric", "Rick" quickly sends one search request (`name=Rick`), not four. No request is sent before 300 ms.
  - The loading indicator is shown while the search request is pending.
  - 404 → "No characters found", no error alert, `console.warn` called.
  - 500 during search → error alert, no "No characters found", `console.error` called.
  - Clearing the field → request without `name` → 20 cards again.
  - Existing tests keep passing.

##### Step 6 — Verification
1. `pnpm test`, `pnpm build`.
2. Start `pnpm dev` in background; open it in Chrome (Claude in Chrome, new tab).
3. Initial load: 20 cards.
4. Type "Rick" → only names that contain "Rick" are shown.
5. Type "zzzqqq" → "No characters found", no error alert.
6. Clear the field → the first 20 characters again.
7. Loading: temporarily add a delay in `fetchCharacters`, type a query, screenshot the spinner. Revert.
8. Error: temporarily break the API URL, type a query, check that the error alert is shown and "No characters found" is not. Revert.
9. Check the grid at about 375, 800 and 1400 px window widths.
10. Confirm temporary changes are reverted (`git diff src/api.ts`), rerun the build.
11. Read console messages; report errors and warnings (including the 404 warning) verbatim.
12. Stop only the dev server I started.

##### Decisions / assumptions
- "Matching" means the API's own `name` filter (case-insensitive substring). There is no extra filtering on the client.
- The query is trimmed before it is sent.
- A 404 for a search is logged with `console.warn`, not `console.error`, because it is an expected "no results" answer. Other errors use `console.error`.
- No-result message uses `Alert severity="info"`; the error uses the existing `Alert severity="error"`.
- Search state is not saved in the URL.
- No commit unless requested.

### Code review

`/code-review` перевірив незакомічені зміни (`git diff HEAD` і 3 нові файли) і знайшов 5 проблем.

1. **Important.** `src/App.tsx:24`: effect залежить лише від `debouncedQuery`. Після помилки пошуку повторне введення того самого запиту не надсилає новий запит, і error alert залишається. Рішення: виправити (кнопка «Retry»).
2. **Nit.** `src/App.tsx:24`: протягом 300 мс debounce на екрані залишаються старі результати, які не відповідають тексту в полі. Рішення: виправити, показувати spinner.
3. **Nit.** `src/App.tsx:66`: порожній каталог без пошуку показує «No characters found», хоча користувач нічого не шукав. Рішення: виправити.
4. **Nit.** `src/api.ts:40`: будь-який 404 під час пошуку вважається «нічого не знайдено», навіть якщо це не відповідь API «There is nothing here». Рішення: залишити як є (ухвалено раніше в цій сесії).
5. **Nit.** `src/App.tsx:24`: запит обрізається двічі, в `App` і в `fetchCharacters`. Рішення: не виправляти.

### After review

- Залишити обробку 404 під час пошуку як є.
- Перевірити потенційну race condition у `App.tsx`: у `catch` є перевірка `controller.signal.aborted`, а в `then` її немає.
- Пояснити, чи виправлення race condition прибирає причину, чи лише ховає симптом.
- Виправити race condition.
- Виправити знахідки 1, 2 (показувати spinner) і 3.
- Винести логіку завантаження персонажів з `App.tsx` в окремий custom hook `useCharacters`.
- Перемістити `useDebouncedValue.ts` у `src/hooks/`.
- Не використовувати однорядкові умовні конструкції без фігурних дужок.

### Browser check

Перевірки виконано до виправлень після code review. Виправлення після code review у браузері не перевірялися.

- Відкрив `http://localhost:5173/`: поле «Search by name» над сіткою, 20 карток.
- Клікнув у поле і ввів «Rick»: 20 карток, усі імена містять «Rick», зокрема «Juggling Rick» і «Maximums Rickimus».
- Виділив текст у полі потрійним кліком і ввів «zzzqqq»: info alert «No characters found», карток і error alert немає; пішов один запит `?name=zzzqqq` (404); у консолі warning `No characters found for name "zzzqqq" (HTTP 404: https://rickandmortyapi.com/api/character?name=zzzqqq)`.
- Клікнув «×» у полі: поле порожнє, знову 20 карток, перша «Rick Sanchez».
- З тимчасовою затримкою 5 с у `fetchCharacters` перезавантажив сторінку і ввів «Morty»: spinner без карток, потім 20 карток з «Morty» в імені.
- З тимчасово зламаним шляхом API перезавантажив сторінку: error alert «Failed to load characters. Please try again later.»; після введення «Rick» — «No characters found» замість помилки (обмеження 404).
- З тимчасово неіснуючим host перезавантажив сторінку і ввів «Rick»: error alert без «No characters found»; у консолі `Failed to load characters TypeError: Failed to fetch`.
- Змінив розмір вікна: 1 колонка при ширині 245 px, 2 колонки при 845–885 px; ширину 1400 px встановити не вдалося.
