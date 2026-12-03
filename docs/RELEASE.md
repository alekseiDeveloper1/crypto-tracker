# Technical & Release Documentation: Crypto Live Dashboard

## 1. Обзор проекта (Project Overview)
**Crypto Live Dashboard** — высокопроизводительное веб-приложение для мониторинга криптовалютных котировок в реальном времени. Проект спроектирован как референсная реализация современного Frontend-стека с фокусом на отказоустойчивость, оптимизацию рендеринга при работе с потоковыми данными и строгую типизацию.

### Цели проекта
* Демонстрация гибридного рендеринга (SSR для первичной загрузки + CSR для лайв-обновлений).
* Изоляция бизнес-логики от UI-слоя по методологии Feature-Sliced Design (FSD).
* Обеспечение стабильности интерфейса при высокой частоте входящих WebSocket-сообщений.

---

## 2. Технологический стек (Tech Stack)

| Категория | Технологии | Обоснование выбора |
| :--- | :--- | :--- |
| **Core** | Next.js 15+ (App Router), React 19, TypeScript 5+ (Strict Mode) | Серверные компоненты (RSC) для мгновенного FCP, встроенный роутинг, строгая проверка типов на этапе сборки. |
| **Сборка** | Turbopack (dev), Webpack (prod) | Максимальная скорость холодного старта и HMR при разработке. |
| **Стейт-менеджмент** | Zustand (с middleware `persist`) | Минимальный бойлерплейт, отсутствие необходимости оборачивать дерево в провайдеры, атомарные подписки на изменения. |
| **Стилизация** | SCSS Modules, CSS Variables | Изоляция стилей на уровне компонентов, поддержка темизации и переменных без рантайм-оверхеда. |
| **Сеть** | Native `fetch` (с кэшированием Next.js), Native `WebSocket` | Полный контроль над жизненным циклом сокета, кастомная логика реконнекта и троттлинга без сторонних оберток. |
| **Тестирование** | Jest + React Testing Library, Playwright | Юнит-тесты для утилит и сторов; E2E-тесты для критических пользовательских сценариев. |
| **Инструменты и CI/CD** | Git, GitHub Actions, ESLint, Prettier, Vercel | Автоматическая проверка типов, линтера и прогон тестов перед деплоем. |

---

## 3. Архитектура приложения (FSD Lite)

Проект организован по адаптированной методологии **Feature-Sliced Design** с однонаправленным потоком зависимостей (`app` -> `widgets` -> `features` -> `entities` -> `shared`).

```text
src/
├── app/                        # Роутинг Next.js (App Router), глобальные стили, провайдеры
│   ├── coin/[symbol]/          # Динамическая страница монеты
│   │   ├── page.tsx
│   │   └── not-found.tsx
│   ├── layout.tsx              # Корневой layout (Header, StatusIndicator)
│   ├── page.tsx                # Главная страница (SSR загрузка начальных данных)
│   ├── loading.tsx             # Глобальный скелетон загрузки
│   └── error.tsx               # Error Boundary для перехвата ошибок сети
├── widgets/                    # Самостоятельные крупные блоки интерфейса
│   ├── CryptoTable/            # Таблица котировок с сортировкой и лайв-обновлениями
│   ├── CoinDetailsCard/        # Карточка детальной информации и графика монеты
│   └── Header/                 # Шапка с индикатором статуса WebSocket и навигацией
├── features/                   # Пользовательские сценарии и бизнес-действия
│   ├── SearchCrypto/           # Поисковая строка с debounce
│   ├── FilterTabs/             # Переключатель «Все монеты / Избранное»
│   └── ToggleWatchlist/        # Кнопка добавления/удаления из избранного
├── entities/                   # Бизнес-сущности и их модели
│   └── coin/
│       ├── api/                # REST-запросы к публичному API (CoinGecko / Binance)
│       ├── model/              # Zustand стор (useWatchlistStore, useMarketStore) и типы
│       └── ui/                 # Базовые представления (CoinRow, PriceChangeBadge)
└── shared/                     # Переиспользуемый код без привязки к бизнес-логике
    ├── api/                    # Базовый HTTP-клиент и кастомный хук useWebSocket
    ├── lib/                    # Утилиты (formatCurrency, throttle, debounce, safeStorage)
    └── ui/                     # UI-кит (Button, Input, Skeleton, EmptyState)
```

---

## 4. Контракты данных (TypeScript Interfaces)

### 4.1. Внешние API (DTO)
```typescript
// REST API: Начальный снимок рынка (Binance /api/v3/ticker/24hr)
export interface BinanceTicker24hrDTO {
  symbol: string;             // e.g., "BTCUSDT"
  lastPrice: string;          // e.g., "65432.10"
  priceChangePercent: string; // e.g., "2.45"
  highPrice: string;          // e.g., "66000.00"
  lowPrice: string;           // e.g., "64100.00"
  volume: string;             // e.g., "12345.67"
}

// WebSocket Stream: Мини-тикер в реальном времени (<symbol>@miniTicker)
export interface BinanceMiniTickerWSDTO {
  e: '24hrMiniTicker';        // Event type
  E: number;                  // Event time (timestamp)
  s: string;                  // Symbol ("BTCUSDT")
  c: string;                  // Close price (current price)
  o: string;                  // Open price
  h: string;                  // High price
  l: string;                  // Low price
  v: string;                  // Total traded base asset volume
}
```

### 4.2. Внутренняя доменная модель (Domain Model)
```typescript
export type PriceDirection = 'up' | 'down' | 'neutral';

export interface CoinEntity {
  symbol: string;             // Нормализованный тикер ("BTCUSDT")
  baseAsset: string;          // Базовый актив ("BTC")
  quoteAsset: string;         // Котируемый актив ("USDT")
  price: number;              // Текущая цена
  priceChangePercent: number; // Изменение за 24ч в %
  high24h: number;
  low24h: number;
  volume24h: number;
  lastDirection: PriceDirection; // Направление последнего тика для CSS-анимации
  updatedAt: number;          // Timestamp последнего обновления
}

export type SocketStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';
```

---

## 5. Ключевые инженерные решения

### 5.1. Оптимизация WebSocket и защита Main Thread
Поток данных от криптобиржи может генерировать десятки событий в секунду. Прямое обновление React-стейта на каждый тик приведет к деградации производительности (FPS drop).
* **Решение (Batching + Throttling):** Входящие сообщения из `ws.onmessage` складываются в мутабельный буфер (`Map<string, Partial<CoinEntity>>` внутри `useRef`).
* Раз в **500 мс** (по таймеру `setInterval`) накопленный батч сбрасывается в Zustand-стор одним вызовом, обновляя только изменившиеся записи.
* Строки таблицы обернуты в `React.memo` с кастомным компаратором (сравнение по `price`, `priceChangePercent` и `isFavorite`), что исключает ре-рендер строк, по которым не было торгов.

### 5.2. Отказоустойчивость соединения (Exponential Backoff)
При потере сети или разрыве соединения со стороны сервера хук `useCryptoSocket` переводит статус в `reconnecting` и планирует переподключение по формуле:
$$\text{Delay} = \min(1000 \times 2^{\text{attempt}}, 30000) + \text{jitter}$$
Где `jitter` — случайная добавка (0–500 мс) для предотвращения лавинообразных запросов при восстановлении сервера. При размонтировании компонента (`unmount`) все активные таймеры и сокет принудительно очищаются.

### 5.3. Безопасная работа с Storage
Для сохранения списка избранного используется кастомный адаптер поверх `localStorage`, оборачивающий `getItem` и `setItem` в блоки `try/catch`. Это предотвращает падение приложения в браузерах с отключенными куками/хранилищем (режим Инкогнито) или при превышении квоты памяти (`QuotaExceededError`).

---

## 6. План тестирования и критерии приемки (QA & Testing)

### 6.1. Unit-тесты (Jest)
Покрытие критической бизнес-логики и чистых функций:
1. `formatCurrency.test.ts`: корректное форматирование цен > $1 (2 знака после запятой), микро-цен < $0.01 (до 6 знаков) и обработка `NaN`/`Infinity`.
2. `watchlistStore.test.ts`: добавление монеты, удаление дубликатов, очистка списка.
3. `filterCoins.test.ts`: регистронезависимый поиск, обрезка пробелов, сортировка по возрастанию/убыванию.

### 6.2. E2E-тесты (Playwright)
Сценарий `watchlist-flow.spec.ts`:
1. Открыть главную страницу `/`. Убедиться, что таблица отрендерилась и содержит минимум 10 строк.
2. Ввести `ETH` в поле поиска. Проверить, что в таблице осталась строка `ETHUSDT`.
3. Кликнуть по иконке «Избранное» напротив `ETHUSDT`.
4. Очистить поиск, переключиться на вкладку «Избранное». Проверить наличие `ETHUSDT`.
5. Выполнить `page.reload()`. Проверить, что `ETHUSDT` сохранился в избранном.

---

## 7. Чек-лист релиза (Release Checklist)

### Pre-Release (Перед слиянием в `main`)
* [ ] Код проходит проверку `npm run type-check` (`tsc --noEmit`) без ошибок и `any`.
* [ ] Код проходит проверку `npm run lint` (ESLint) и отформатирован Prettier.
* [ ] Все юнит-тесты (`npm run test`) и E2E-тесты (`npx playwright test`) зеленые.
* [ ] Проверена адаптивность верстки на брейкпоинтах: `375px` (Mobile), `768px` (Tablet), `1440px` (Desktop).
* [ ] Проверены состояния `loading.tsx`, `error.tsx`, `not-found.tsx` и `EmptyState`.
* [ ] В коде отсутствуют `console.log`, закомментированные куски кода и хардкод секретов/URL (все эндпоинты вынесены в `.env.example`).

### Deployment & Post-Release
* [ ] Настроен CI-пайплайн в `.github/workflows/ci.yml` (запуск линтера и Jest на каждый Pull Request).
* [ ] Проект задеплоен на Vercel, переменные окружения (`NEXT_PUBLIC_REST_API_URL`, `NEXT_PUBLIC_WS_URL`) добавлены в настройки проекта.
* [ ] Проведен smoke-тест на production-URL: SSR отдает статус `200 OK`, WebSocket переходит в статус `connected`, данные обновляются.
* [ ] Оформлен `README.md` со ссылкой на живое демо, описанием архитектуры и инструкцией по локальному запуску.
