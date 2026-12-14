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

Перевірку зроблено пізніше, після комітів усіх фіч, в окремій сесії, на поточному коді в Chrome на `http://localhost:5173/`.

- Відкрив сторінку: 20 карток; перша «Rick Sanchez» із зображенням (alt «Rick Sanchez»), chip «Alive» і «Species: Human».
- З тимчасовою затримкою 5 с у `fetchCharacters` перезавантажив сторінку: через 1 с видно spinner «Loading characters», карток немає.
- З тимчасово зламаним шляхом API перезавантажив сторінку: error alert «Failed to load characters. Please try again later.» з кнопкою «Retry», карток немає; у консолі `Failed to load characters Error: Request failed with status 404`.
- Повернув зміни в `src/api.ts` (`git checkout`) і перезавантажив сторінку: знову 20 карток, alert немає.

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

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.

Використовуй нативну систему темізації Material UI та наявні залежності проєкту. Не створюй власний механізм темізації, якщо Material UI вже надає необхідну функціональність.

Вибрана тема зберігається після перезавантаження сторінки.

Готово, коли: тема перемикаєтся 

- У верхній частині сторінки є перемикач світлої і темної теми.
- У світлій темі використовуються світлі поверхні та контрастний темний текст.
- У темній темі використовуються темні поверхні та контрастний світлий текст..
- Після перемикання теми та перезавантаження сторінки тема зберігається.

Додай автоматизовані тести для перемикання та збереження теми. Використовуй наявну тестову інфраструктуру.

Не додавай нові залежності без необхідності. Не реалізовуй модальне вікно з деталями персонажа на цьому етапі.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 3 — Light/dark theme toggle

##### Context
The catalog (Features 1–2) uses MUI 9.6.0 with only `CssBaseline` and no `ThemeProvider`, so it always renders the default light theme. Feature 3 adds a light/dark toggle at the top of the page. The chosen theme must survive a page reload. The implementation uses MUI's native color-scheme system (`createTheme({ colorSchemes })`, `ThemeProvider`, `useColorScheme`), which already stores the mode in `localStorage`. No new dependencies. The character details modal is out of scope.

User decisions:
- Control: MUI `Switch` with the label "Dark mode" (no icons, no `@mui/icons-material`).
- First visit (nothing stored): follow the OS setting (`prefers-color-scheme`). The switch shows the actual theme. A click stores an explicit `light` or `dark`.
- Placement: in the heading row, "Character Catalog" on the left, the switch on the right.

Verified in `node_modules` (read-only):
- `ThemeProvider` supports `noSsr` and `modeStorageKey`. Default storage key is `mui-mode`.
- `useCurrentColorScheme` returns `mode: undefined` until mounted unless `noSsr` is set. It guards `window.matchMedia` (jsdom has none).
- `@mui/icons-material` is in `node_modules` but not in `package.json` or `pnpm-lock.yaml`. It is not used.

##### Step 0 — NOTES.md
Before any code change, add a `## Feature 3` section to `NOTES.md` after Feature 2, with subsections `### Prompt` (the prompt verbatim), `### Plan changes` (Ukrainian list of requested plan changes, or `None`), `### Plan` (this approved plan, with headings shifted three levels down: `#` → `####`, `##` → `#####`).

##### Step 1 — Theme (`src/theme.ts`)
- `export const theme = createTheme({ cssVariables: { colorSchemeSelector: 'class' }, colorSchemes: { light: true, dark: true } })`.
- Default MUI palettes: light = light surfaces (`background.default` #fff) and dark text (`text.primary` rgba(0,0,0,0.87)); dark = dark surfaces (#121212) and light text (#fff). No custom colors.
- `colorSchemeSelector: 'class'` puts `.light` / `.dark` on `<html>`, so manual switching works with CSS variables.

##### Step 2 — Provider (`src/main.tsx`)
- Wrap `<App />` in `<ThemeProvider theme={theme} noSsr>` (MUI default `defaultMode="system"`, storage key `mui-mode`).
- `noSsr` makes `mode` available on the first render (client-only SPA), so the switch does not flicker.
- `CssBaseline` stays in `App.tsx`; with `colorSchemes` it applies the page background, text color and `color-scheme` per mode.

##### Step 3 — Toggle (`src/components/ThemeToggle.tsx`)
- `const { mode, systemMode, setMode } = useColorScheme()`.
- `const resolved = mode === 'system' ? systemMode : mode`; `checked = resolved === 'dark'`.
- `FormControlLabel` + `Switch`, label "Dark mode"; `onChange={(_, checked) => setMode(checked ? 'dark' : 'light')}`.
- If `mode` is `undefined` (should not happen with `noSsr`), render nothing.

##### Step 4 — Layout (`src/App.tsx`)
- Wrap the heading and the toggle in a `Box` with `display: flex`, `justifyContent: space-between`, `alignItems: center`, `gap`, `flexWrap: wrap`. Keep the existing `h1` text and the rest of the page unchanged.

##### Step 5 — Tests (Vitest + Testing Library, existing setup, no new deps)
- New `src/components/ThemeToggle.test.tsx` renders `<ThemeProvider theme={theme} noSsr><ThemeToggle /></ThemeProvider>`; `localStorage.clear()` and remove `light`/`dark` classes from `<html>` in `beforeEach`/`afterEach`:
  1. Shows a switch named "Dark mode", unchecked when nothing is stored (jsdom has no `matchMedia` → system resolves to light).
  2. Click → switch checked, `localStorage['mui-mode'] === 'dark'`, `<html>` has class `dark`.
  3. Click again → unchecked, `localStorage['mui-mode'] === 'light'`, `<html>` has class `light`.
  4. Persistence: set `localStorage['mui-mode'] = 'dark'`, render, switch is checked and `<html>` has class `dark`; unmount and render again (simulated reload) → still dark.
  5. System preference: stub `window.matchMedia` to match `(prefers-color-scheme: dark)`, nothing stored → switch checked.
- `src/App.test.tsx`: one new test renders `App` inside the same `ThemeProvider` and checks that the switch "Dark mode" is shown next to the "Character Catalog" heading. Existing tests render `App` without the provider; there the toggle renders nothing, and they keep passing unchanged.

##### Step 6 — Verification
1. `pnpm test`, `pnpm build`.
2. Start `pnpm dev` in background; open it in Chrome (Claude in Chrome, new tab).
3. Screenshot the light theme: light background, dark text, cards light.
4. Click the switch → dark background, light text, cards dark. Read `localStorage['mui-mode']` and `<html>` class via JS.
5. Reload → the theme stays dark and the switch stays on. Switch back to light, reload → light stays.
6. Search field, cards, status chips, alerts still readable in both themes.
7. Read console messages; report errors and warnings verbatim.
8. Not checkable reliably: first-visit behavior for each OS setting (I cannot change the OS setting; covered by the unit test with a stubbed `matchMedia`).
9. Stop only the dev server I started.

##### Decisions / assumptions
- No flash-prevention script (`InitColorSchemeScript`) in `index.html`: the page is blank until React mounts, so a short light flash before the dark theme is possible. Can be added later if needed.
- Default MUI light/dark palettes; no custom colors.
- Storage key: MUI default `mui-mode`.
- No commit unless requested.

### Component structure

Після затвердження плану й реалізації користувач попросив згрупувати компоненти по папках.

- Кожен компонент лежить у власній папці `src/components/<Name>/`: `<Name>.tsx`, тест `<Name>.test.tsx` (якщо є) і `index.ts` з `export { default } from './<Name>'`.
- Перенесено `CharacterCard`, `CharacterGrid`, `CharacterSearch` і `ThemeToggle`. Шляхи з плану `src/components/ThemeToggle.tsx` і `src/components/ThemeToggle.test.tsx` тепер `src/components/ThemeToggle/ThemeToggle.tsx` і `src/components/ThemeToggle/ThemeToggle.test.tsx`.
- Імпорти в `App.tsx` не змінилися (`./components/<Name>` веде на `index.ts`).
- `src/theme.ts` залишився в `src/`.

### Code review

`/code-review` перевірив незакомічені зміни і знайшов 4 проблеми. Усі рівня nit, жодна не блокує merge.

1. **Nit.** `src/main.tsx:15`: якщо збережена або системна тема темна, під час завантаження на мить видно світлу сторінку. Клас `.dark` з'являється на `<html>` лише після mount React. Рішення: виправити.
2. **Nit.** `src/App.tsx:32`: перемикач «Dark mode» не вирівняний по вертикалі із заголовком «Character Catalog». `gutterBottom` в `h1` усередині flex-рядка з `alignItems: center` зсуває перемикач вище центру тексту. Рішення: виправити.
3. **Nit.** `src/components/CharacterCard/CharacterCard.tsx:6`: reviewer вважав перенесення компонентів у папки зайвим рефакторингом поза планом. Знахідка недійсна: перенесення користувач попросив окремо. Рішення: не виправляти.
4. **Nit.** `NOTES.md:314`: шляхи до `ThemeToggle` у плані не відповідають файлам, а перенесення інших компонентів ніде не записане. Рішення: записати перенесення в окремий підрозділ (`### Component structure`), розділ Plan не змінювати.

### After review

- Виправити знахідки 1 і 2.
- Записати перенесення компонентів в окремий підрозділ NOTES.md.
- Пояснити, на чому зупинилася робота після перерваної команди.
- Продовжити виправлення. Падіння regression-тесту без виправлення перевірено без `git stash`: тест написано й запущено до зміни `index.html`.

### Browser check

Перевірки в Chrome на `http://localhost:5173/`, ОС у темному режимі. Перенесення компонентів у папки в браузері не перевірялося: хеш bundle після перенесення не змінився.

До виправлень після code review:

- Очистив `mui-mode` і перезавантажив сторінку: темна тема, перемикач увімкнений, фон `rgb(18, 18, 18)`, текст `rgb(255, 255, 255)`, на `<html>` клас `dark`. MUI записав `mui-mode = system`.
- Клікнув перемикач: світла тема, фон і картки `rgb(255, 255, 255)`, текст `rgba(0, 0, 0, 0.87)`, збережено `light`.
- Перезавантажив: світла тема залишилася, хоча ОС у темному режимі.
- Клікнув перемикач і перезавантажив: темна тема залишилася, перемикач увімкнений, збережено `dark`.
- Увів «zzzqqq» у темній темі: alert «No characters found» читається на темному фоні.
- Консоль: помилок немає; одне очікуване попередження `No characters found for name "zzzqqq" (HTTP 404: https://rickandmortyapi.com/api/character?name=zzzqqq)`.

Після виправлень 1 і 2:

- Script із `index.html` стоїть у `<head>` перед module scripts. Якщо виконати лише його з `mui-mode = dark`, на `<html>` з'являється клас `dark` і `color-scheme: dark`.
- Перезавантажив сторінку з `dark`: фон `rgb(18, 18, 18)`, перемикач увімкнений.
- Центри `h1` і перемикача збігаються (52.99 px); між заголовком і полем пошуку 16 px.
- Консоль: лише `[vite] connecting...` і `[vite] connected.`, помилок немає.

Не перевірено:

- Перший візит зі світлою темою ОС (покрито лише unit-тестами з підміненим `matchMedia`).
- Сам спалах на повільному завантаженні; перевірено лише, що script ставить клас до завантаження bundle.
- Вузька ширина вікна, коли рядок заголовка переноситься; скриншоти лише при ширині 1440 px.
- Контраст за WCAG не вимірювався.

## Feature 4

### Prompt

Додай модальне вікно з детальною інформацією про персонажа Rick and Morty, яке відкривається після кліку на картку.

Використовуй компоненти з Material UI, наявні компоненти проєкту та дані Rick and Morty REST API.

У модальному вікні покажи:

- Image
- Name
- Status
- Species
- Type
- Gender
- Origin
- Location

Готово, коли:

- Клік на картку відкриває модальне вікно з інформацією про вибраного персонажа.
- Модальне вікно закривається кнопкою Close, клавішею Escape та кліком поза вікном.
- У модальному вікні немає undefined, null та порожніх полів.
- Поля без значень не відображаються.
- Після закриття одного персонажа та відкриття іншого відображаються актуальні дані.
- Модальне вікно коректно відображається у світлій і темній темах.
- Пошук персонажів та перемикання теми продовжують працювати.
- Усі тексти інтерфейсу англійською мовою.

Використовуй наявну структуру src/components/CharacterCard/ як зразок для нового компонента CharacterDetailsDialog.

Використовуй уже отримані дані персонажа з API, якщо вони містять усю необхідну інформацію. Не роби зайвих API-запитів.

Додай автоматизовані тести для відкриття, закриття модального вікна, відображення даних та відсутності порожніх полів. Використовуй наявну тестову інфраструктуру.

Перевір результат у браузері: відкрий картку, перевір дані, закрий вікно кожним із трьох способів, відкрий іншого персонажа та перевір обидві теми. Покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.

Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 4 — Character details dialog

##### Context
Clicking a character card opens an MUI dialog with the character's details: Image, Name, Status, Species, Type, Gender, Origin, Location. The list response of `GET /api/character` already contains all these fields, so the dialog uses the loaded data and makes no extra API requests. At the moment, `Character` in `src/types.ts` and `isCharacter` in `src/api.ts` know only `id`, `name`, `status`, `species` and `image`. No new dependencies.

User decisions:
- The API value `"unknown"` is a real value. It is shown as "Unknown". Only empty strings, whitespace, `null` and missing values are hidden.
- Lenient validation of the new fields. The core fields stay strict. If a new field is missing or has the wrong type, the catalog still loads and the dialog hides that field.
- The card becomes clickable through `CardActionArea`.
- Browser check in Chrome (Claude in Chrome).

##### Step 0 — NOTES.md
Before any code change, add a `## Feature 4` section to `NOTES.md` after Feature 3. It has the subsections `### Prompt` (the prompt verbatim), `### Plan changes` (a Ukrainian list of requested plan changes, or `None`) and `### Plan` (this approved plan with headings shifted three levels down: `#` → `####`, `##` → `#####`).

##### Step 1 — Types (`src/types.ts`)
- Add `export interface CharacterPlace { name: string }`.
- Extend `Character` with the optional fields `type?: string`, `gender?: string`, `origin?: CharacterPlace` and `location?: CharacterPlace`. The fields keep the API shape. `url` is not stored because it is not used.

##### Step 2 — API parsing (`src/api.ts`)
- Replace the `isCharacter` type guard with `toCharacter(value: unknown): Character | null`. It checks the core fields exactly as now. It copies `type` and `gender` only if they are strings, and `origin` and `location` only if they are objects with a string `name`. Other API fields (`episode`, `url`, `created`) are dropped.
- If any result has invalid core fields, `fetchCharacters` still throws `Unexpected response format`, as it does now.

##### Step 3 — Shared status display
- Move `statusColor` and `statusLabel` from `CharacterCard.tsx` to `src/characterStatus.ts`, so the card and the dialog show the same chip. The card looks the same as before.

##### Step 4 — Card (`src/components/CharacterCard/CharacterCard.tsx`)
- New prop `onSelect: (character: Character) => void`.
- Wrap `CardMedia` and `CardContent` in `CardActionArea` with `onClick={() => onSelect(character)}` and `sx={{ height: '100%' }}`. `<Card component="article">` and `h2` do not change.
- `CharacterGrid` gets the `onSelect` prop and passes it to each card.

##### Step 5 — Dialog (`src/components/CharacterDetailsDialog/`)
- `CharacterDetailsDialog.tsx` and `index.ts`, following the `CharacterCard/` structure.
- Props: `character: Character | null`, `open: boolean`, `onClose: () => void`.
- MUI `Dialog` (`fullWidth`, `maxWidth="xs"`, `aria-labelledby` → title id). `onClose` handles Escape and backdrop clicks (MUI default).
- `DialogTitle` shows the name. `DialogContent` shows the image (`alt` = name, square) and a `<dl>` with the rows Status (chip), Species, Type, Gender, Origin (`origin.name`), Location (`location.name`). `DialogActions` has a "Close" button.
- A helper `hasValue(value?: string)` (`value?.trim()` is not empty) builds the row list. A row without a value is not rendered, so the text "undefined" or "null" and empty labels cannot appear.
- Colors come only from the theme (`Paper`, `text.secondary`), so the dialog follows the light and dark themes.

##### Step 6 — App state (`src/App.tsx`)
- `const [selected, setSelected] = useState<Character | null>(null)` and `const [dialogOpen, setDialogOpen] = useState(false)`.
- `onSelect` sets the character and opens the dialog. `onClose` sets only `dialogOpen = false`. The last character stays in place during the close animation, so the content does not flash empty. The next `onSelect` replaces it, so a second character always shows its own data.
- Search and theme code do not change.

##### Step 7 — Tests (Vitest + Testing Library, existing setup, no new deps)
- `src/testFixtures.ts`: add `type`, `gender`, `origin` and `location` to the fixtures. Include a character with an empty `type` and one with the value `unknown`.
- New `src/components/CharacterDetailsDialog/CharacterDetailsDialog.test.tsx`:
  1. Shows a dialog named after the character, with the image (`src`, `alt`) and all fields.
  2. Hides the Type row when `type` is `""` or whitespace. Hides rows for missing `gender`, `origin` and `location`. The dialog text contains no "undefined" or "null".
  3. Shows "Unknown" for status `unknown` and the `unknown` origin as it is.
  4. The Close button, Escape and a backdrop click each call `onClose`.
  5. `open={false}` renders no dialog.
- `src/api.test.ts`: the new fields are parsed. A missing or wrong-type new field does not break the response and is dropped. A broken core field still throws.
- `src/App.test.tsx`:
  1. A card click opens the dialog with that character's data, and `fetch` is still called only once.
  2. The dialog closes with Close, with Escape and with a backdrop click (three cases).
  3. Open character A, close it, open character B: the dialog shows B's data and no A data.
  4. Existing search and theme tests pass unchanged. If needed, I adjust only the queries that the card's new button role affects.

##### Step 8 — Verification
1. `pnpm test`, `pnpm build`.
2. Start `pnpm dev` in the background and open it in a new Chrome tab.
3. Click Rick Sanchez. Compare the dialog data with the API response. Check that Type is hidden (empty for Rick).
4. Close with Close, open again, close with Escape, open again, close with a backdrop click.
5. Open a character with a non-empty Type (for example, Abradolf Lincler) and one with origin `unknown` (Morty). Check that the data is current.
6. Repeat with the dialog open in the light and dark themes (screenshots).
7. Search "Rick", open a card from the results, and toggle the theme after the dialog closes.
8. Read the console messages and report errors and warnings verbatim.
9. Stop only the dev server I started.

##### Decisions / assumptions
- `CardActionArea` puts `h2` inside a `<button>`. This is the MUI demo pattern, but strict HTML does not allow headings inside buttons. The button's accessible name is the card text (name, status, species).
- The name appears once, in the dialog title. There is no separate "Name" row.
- Origin and Location show only `name`, without links.
- The dialog does not close itself when the search changes. The modal blocks the search field while it is open.
- No commit unless requested.

### Code review

`/code-review` перевірив незакомічені зміни і знайшов 1 проблему.

1. **Important.** `src/components/CharacterCard/CharacterCard.tsx:20`: `CardActionArea` рендериться як `<button>` і обгортає всю картку, разом із зображенням і `h2`. Вміст кнопки presentational, тому `h2` випадає з навігації screen reader по заголовках. Accessible name кнопки складається з alt зображення, заголовка, chip і species, тому ім'я персонажа звучить двічі. Reviewer запропонував два варіанти: (1) винести `h2` за межі кнопки; (2) дати кнопці короткий `aria-label` і `alt=""` на зображенні. Рішення: виправити варіантом 1.

### After review

- Виправити знахідку варіантом 1: `h2` не всередині кнопки.

### Browser check

Перевірку зроблено пізніше, після коміту фічі, в окремій сесії, на коді коміту `a56a8d2` у Chrome на `http://localhost:5173/`.

- У темній темі клікнув картку «Rick Sanchez»: вікно з назвою «Rick Sanchez», зображенням і рядками Status «Alive», Species «Human», Gender «Male», Origin «Earth (C-137)», Location «Citadel of Ricks»; рядка Type немає (у Rick він порожній); тексту «undefined» і «null» немає; фон вікна темний.
- Клікнув «Close»: вікно закрилося.
- Знову відкрив «Rick Sanchez» і натиснув Escape: вікно закрилося.
- Клікнув картку «Morty Smith»: вікно з назвою «Morty Smith», Origin «unknown», Location «Citadel of Ricks», тобто дані Morty, а не Rick.
- Клікнув поза вікном (на backdrop): вікно закрилося.
- Вимкнув «Dark mode» і клікнув картку «Abradolf Lincler»: вікно у світлій темі (фон `rgb(255, 255, 255)`, текст `rgba(0, 0, 0, 0.87)`), Status «Unknown», Type «Genetic experiment», Origin «Earth (Replacement Dimension)», Location «Testicle Monster Dimension».
- Натиснув Escape: вікно закрилося.
- Консоль: лише `[vite] connecting...` і `[vite] connected.`, помилок немає.

Не перевірено: відкриття вікна з результатів пошуку, вузька ширина вікна, навігація з клавіатури (Tab, Enter).
