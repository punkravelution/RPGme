# Life RPG — Полный контекст проекта

> Этот файл предназначен для AI-помощника, чтобы он мог прочитать его и
> полностью понять проект, его архитектуру, текущее состояние и продолжить
> работу с того места, где она остановилась.

Дата последнего обновления: 2026-03-08

---

## 1. Что это за проект

**Life RPG** — PWA-приложение, которое геймифицирует реальную жизнь с помощью
RPG-механик. Пользователь логирует ежедневные результаты (отжимания, приседания,
спринт и т.д.), получает XP, прокачивает скиллы, атрибуты и общий уровень
персонажа.

Целевая платформа: мобильный браузер (PWA), тёмная тема.

---

## 2. Технический стек

| Слой | Технология | Версия |
|---|---|---|
| UI фреймворк | React | 19 |
| Язык | TypeScript | ~5.7 |
| Сборщик | Vite | 6.2 |
| Стили | Tailwind CSS | v4 (через `@tailwindcss/vite`) |
| Хранение данных | Dexie (IndexedDB) | 4 |
| Reactive hooks | dexie-react-hooks | 1.1 |
| Роутинг | react-router-dom | 7.3 |
| Графики | Recharts | 3.8 |
| PWA | vite-plugin-pwa | 0.21 |

### Конфигурация

- **Path alias**: `@/*` → `src/*` (в `tsconfig.json` и `vite.config.ts`)
- **Tailwind**: импортируется как `@import "tailwindcss"` в `src/index.css`
- **PWA**: autoUpdate, SVG-иконки в `public/`
- **Strict mode**: `tsconfig.json` → `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`

### Команды

```bash
npm run dev      # Vite dev-server → localhost:5173
npm run build    # tsc -b && vite build
npm run preview  # preview production build
```

---

## 3. Структура файлов

```
d:\RPGme\RPGme\
├── specs/
│   ├── life_rpg_system_spec_v0.1.md      # Спека v0.1 (базовая система)
│   └── life_rpg_system_spec_v0.1.1.md    # Спека v0.1.1 (fitness progress)
├── CHANGES.md                             # История изменений (на русском)
├── PROJECT_CONTEXT.md                     # ← этот файл
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── public/
│   ├── favicon.svg
│   └── icon-192.svg
└── src/
    ├── main.tsx                           # Entry point (BrowserRouter + App)
    ├── App.tsx                            # Routes
    ├── index.css                          # @import "tailwindcss"
    ├── vite-env.d.ts
    ├── db/
    │   ├── index.ts                       # Dexie DB, типы (Character, Skill, LogEvent)
    │   └── seed.ts                        # Seed 6 скиллов при первом запуске
    ├── engine/
    │   ├── xp.ts                          # XP-расчёты, уровни, кривая
    │   ├── attributes.ts                  # Конфиг атрибутов (Strength, Agility, Intelligence)
    │   ├── validation.ts                  # Min/max валидация для каждого скилла
    │   └── index.ts                       # Barrel exports
    ├── hooks/
    │   ├── useInitData.ts                 # Seed-инициализация, возвращает ready: boolean
    │   └── useCharacterStats.ts           # Реактивные stats (SkillStat, AttributeStat, CharacterStats)
    ├── components/
    │   ├── Layout.tsx                     # Нижняя навигация (⌂ ⚔ ＋ ☰)
    │   ├── CharacterCard.tsx              # Карточка персонажа + Best Results
    │   └── CharacterForm.tsx              # Форма создания/редактирования персонажа
    └── pages/
        ├── HomePage.tsx                   # Создание или отображение персонажа
        ├── SkillsPage.tsx                 # Список скиллов (кликабельны → Detail)
        ├── SkillDetailPage.tsx            # Детальный экран скилла (граф, история, Quick Add)
        ├── AddRecordPage.tsx              # Форма логирования события
        └── HistoryPage.tsx                # Глобальная история с PB-маркерами и inline edit
```

---

## 4. Модель данных (IndexedDB через Dexie)

### Таблица `characters`
Индексы: `id`

```ts
interface Character {
  id: string;          // Фиксированный "main" (один персонаж)
  name: string;
  age: number;
  height: number;      // см
  weight: number;      // кг
  createdAt: string;   // ISO date
}
```

### Таблица `skills`
Индексы: `id, attributeId`

```ts
type MetricDirection = "higher_is_better" | "lower_is_better";

interface Skill {
  id: string;          // напр. "pushups", "sprint100m"
  name: string;        // напр. "Push-ups", "100m Sprint"
  attributeId: string; // "strength" | "agility" | "intelligence"
  metricName: string;  // "Repetitions", "Time" и т.д.
  metricUnit: string;  // "reps", "sec", "wpm" и т.д.
  direction: MetricDirection;
}
```

**Начальные скиллы** (seed при первом запуске):

| ID | Название | Атрибут | Единица | Направление |
|---|---|---|---|---|
| pushups | Push-ups | strength | reps | higher_is_better |
| squats | Squats | strength | reps | higher_is_better |
| sprint100m | 100m Sprint | agility | sec | lower_is_better |
| jumprope | Jump Rope Speed | agility | jpm | higher_is_better |
| reading_speed | Reading Speed | intelligence | wpm | higher_is_better |
| books_read | Books Read | intelligence | books | higher_is_better |

### Таблица `logEvents`
Индексы: `id, skillId, date`

```ts
interface LogEvent {
  id: string;          // UUID (crypto.randomUUID())
  skillId: string;
  value: number;
  date: string;        // ISO date-time
}
```

Правило: **один LogEvent на скилл в день** (one-per-day). Если запись существует,
предлагается обновить, а не создать дубль.

---

## 5. Игровой движок (engine)

### XP система (`engine/xp.ts`)

Каждое событие (LogEvent) даёт XP двумя способами:

1. **Base XP** = 10 (за факт записи)
2. **Progress XP** = `round(improvement × 100)` — только если побит личный рекорд

`improvement` = относительное улучшение:
- `higher_is_better`: `(new - old) / old`
- `lower_is_better`: `(old - new) / old`

### Кривая уровней (10 уровней)

```
Level  1: 0 XP
Level  2: 100 XP
Level  3: 250 XP
Level  4: 450 XP
Level  5: 700 XP
Level  6: 1000 XP
Level  7: 1400 XP
Level  8: 1900 XP
Level  9: 2500 XP
Level 10: 3200 XP
```

### Уровни атрибутов и персонажа

```
Уровень атрибута = floor(среднее уровней его скиллов)
Уровень персонажа = floor(среднее уровней атрибутов)
```

### Атрибуты (`engine/attributes.ts`)

Определены как конфиг (НЕ в БД):

```ts
const ATTRIBUTES = [
  { id: "strength",     name: "Strength",     skillIds: ["pushups", "squats"] },
  { id: "agility",      name: "Agility",      skillIds: ["sprint100m", "jumprope"] },
  { id: "intelligence", name: "Intelligence",  skillIds: ["reading_speed", "books_read"] },
];
```

### Валидация (`engine/validation.ts`)

Min/max границы для ввода:

| Скилл | Min | Max |
|---|---|---|
| pushups | 1 | 500 |
| squats | 1 | 500 |
| sprint100m | 5 | 60 |
| jumprope | 10 | 300 |
| reading_speed | 50 | 2000 |
| books_read | 1 | 1000 |

Дефолт для неизвестных скиллов: 0.01–99999.

### Personal Best

PB вычисляется автоматически (НЕ хранится как флаг).
Алгоритм: пройти события в хронологическом порядке, каждое событие
которое улучшает лучший результат — является PB.
Используется `computePBSet()` → `Set<eventId>`.

---

## 6. Ключевые хуки

### `useInitData()` → `boolean`
Запускает `seedSkills()` при первом маунте. Возвращает `ready` —
пока `false`, App показывает "Loading…".

### `useCharacterStats()` → `CharacterStats | undefined`
Реактивный хук (через `useLiveQuery`), пересчитывает все данные при
изменении `skills` или `logEvents`.

```ts
interface SkillStat {
  skill: Skill;
  totalXp: number;
  level: number;
  bestValue: number | null;
}

interface AttributeStat {
  config: AttributeConfig;
  level: number;
  skillStats: SkillStat[];
}

interface CharacterStats {
  attributes: AttributeStat[];
  characterLevel: number;
}
```

---

## 7. Роутинг

```
/                → HomePage
/skills          → SkillsPage
/skills/:skillId → SkillDetailPage
/add             → AddRecordPage
/history         → HistoryPage
*                → Navigate to /
```

Все маршруты обёрнуты в `<Layout />` с нижней навигацией.

---

## 8. Экраны (Pages)

### HomePage
- Если персонажа нет → `CharacterForm` (создание)
- Если есть → `CharacterCard` (аватар, уровень, характеристики)
- Кнопка Edit → переход в режим редактирования
- Секция «Best Results» — лучший результат по каждому скиллу

### SkillsPage
- Скиллы сгруппированы по атрибутам
- Каждый скилл — кликабельная карточка (Link → /skills/:id)
- Показывает: уровень, XP, прогресс-бар, лучший результат
- Цвета: красный (str), зелёный (agi), синий (int)

### SkillDetailPage (`/skills/:skillId`)
- **Header**: название, атрибут, уровень, XP-бар, до следующего уровня
- **Best / Last**: две карточки с текущими значениями
- **Progress Graph**: Recharts LineChart, X=дата Y=значение
  - `lower_is_better` → ось Y инвертирована (`reversed={true}`)
- **Quick Add**: инпут + Save с валидацией + one-per-day проверкой
- **History**: список событий (новые сверху), ⭐ PB маркеры
  - Inline edit (✎ → поле ввода → ✓/✕)
  - Delete (✕)

### AddRecordPage
- Select скилла (группировка по атрибутам)
- Ввод значения с валидацией (красная рамка + ошибка)
- Placeholder: диапазон min–max
- One-per-day: confirm-диалог при повторе
- После сохранения → redirect на /history

### HistoryPage
- Все события, новые сверху, группировка по дням
- Для каждого события: скилл, значение, время, ⭐ PB маркер
- Inline edit (✎) с валидацией
- Delete (✕)
- PB-записи подсвечены жёлтой рамкой

---

## 9. Компоненты

### Layout
Нижняя навигация: ⌂ Home, ⚔ Skills, ＋ Add, ☰ History.
Активный таб = indigo-400. Обёртка через `<Outlet />`.

### CharacterCard
Аватар (первая буква имени), уровень, инфо-плитки (возраст/рост/вес),
атрибуты с прогресс-барами, секция Best Results.

### CharacterForm
Единый компонент для создания и редактирования.
Проп `existing?` определяет режим. Кнопка Cancel в режиме редактирования.

---

## 10. Стилевые конвенции

- Тёмная тема: `bg-slate-900` фон, `text-slate-100` текст
- Карточки: `bg-slate-800 border border-slate-700 rounded-lg`
- Акцент: `indigo-600` (кнопки), `indigo-400` (ссылки), `indigo-500` (XP-бары)
- Атрибуты: красный (strength), зелёный (agility), синий (intelligence)
- PB-маркеры: `text-yellow-400`, `border-yellow-500/40`
- Max width: `max-w-sm mx-auto` (мобильный фокус)
- Шрифты: системные (через Tailwind defaults)

---

## 11. Важные паттерны в коде

### useLiveQuery + null vs undefined
`useLiveQuery` возвращает `undefined` пока запрос выполняется.
Для различения «загрузка» и «не найдено» используется паттерн:
```ts
useLiveQuery(() => db.characters.get("main").then((c) => c ?? null));
// undefined = loading, null = not found
```

### Dexie version
БД на версии 1. При добавлении новых полей или таблиц нужно
увеличить версию через `this.version(N).stores(...)`.

### Reactive data flow
Все данные derived: XP, уровни, PB — вычисляются из `logEvents`.
Редактирование или удаление события автоматически пересчитывает
всё через `useLiveQuery`.

### One-per-day enforcement
Перед сохранением события проверяется:
```ts
db.logEvents.where("skillId").equals(id).filter(ev => ev.date.slice(0, 10) === today)
```
Если найдено — `window.confirm()` на обновление.

---

## 12. Текущее состояние

### Реализовано
- **v0.1** — полностью: 4 экрана, БД, движок, PWA, тёмная тема
- **v0.1.1** — полностью: Skill Detail, графики, PB-маркеры, валидация,
  inline edit, Best Results, one-per-day

### Репозиторий
- GitHub: `https://github.com/punkravelution/RPGme`
- Ветка: `main`
- Последний коммит: `05bba3a` (2026-03-08)

### Что НЕ реализовано (запланировано на v0.2+)
- Стрики / серии
- Достижения / ачивки
- Цели
- Кастомные скиллы
- Бэкенд / облачный синк
- Социальные функции
- Финансовый трекинг
- Другие жизненные домены (помимо фитнеса)

---

## 13. Рабочие конвенции

### CHANGES.md
- Пишется на **русском** языке
- Структура: `## v0.X` → `### Название — дата` → список изменений
- Хронологический порядок (новые записи **внизу**, а не вверху)
- Разделители `---` между записями
- Обновлять после каждого значимого шага

### Спеки
- Хранятся в `specs/`
- Формат: `life_rpg_system_spec_vX.Y.md`
- Пишутся пользователем, AI уточняет и дополняет

### Стиль разработки
- Инкрементально, пошагово («не делаем всё за раз»)
- После каждого шага — проверка `npx tsc --noEmit`
- Код должен быть чистым и идиоматичным
- Пользователь — новичок (explicit инструкции для ручных действий)

---

## 14. Как продолжить работу

1. Прочитать этот файл для полного контекста
2. Прочитать `CHANGES.md` для истории изменений
3. Прочитать спеку новой версии в `specs/` (если она создана пользователем)
4. Запустить `npm run dev` для dev-сервера
5. Реализовывать пошагово, обновлять `CHANGES.md` после каждого шага
6. Проверять типы: `npx tsc --noEmit`
7. Коммитить и пушить по запросу пользователя
