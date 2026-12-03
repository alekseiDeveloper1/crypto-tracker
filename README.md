# Crypto Live Dashboard 🚀

Высокопроизводительное веб-приложение для мониторинга криптовалютных котировок в реальном времени, построенное на современном стекe технологий с фокусом на отказоустойчивость, плавность интерфейса и строгую типизацию.

---

## 🛠 Технологический стек

- **Core:** Next.js 16+ (App Router), React 19, TypeScript 5+ (Strict Mode)
- **Стейт-менеджмент:** Zustand (с middleware `persist` для сохранения избранного)
- **Стилизация:** SCSS Modules, CSS Variables
- **Сеть:** Native `fetch` (SSR/ISR) + Native `WebSocket` (Binance MiniTicker stream)
- **Тестирование:** Jest & React Testing Library (Unit), Playwright (E2E)
- **Инструменты качества:** ESLint, Prettier, GitHub Actions CI

---

## 📂 Архитектура (FSD Lite)

Проект организован по принципам **Feature-Sliced Design (FSD Lite)** с однонаправленным потоком зависимостей:

```text
src/
├── app/                        # Next.js App Router (страницы, layout, error, loading)
│   ├── coin/[symbol]/          # Динамическая страница детальной информации о монете
│   └── page.tsx                # Главная страница (SSR загрузка начальных котировок)
├── widgets/                    # Крупные композитные блоки интерфейса (CryptoTable, Header)
├── features/                   # Бизнес-действия и пользовательские интерактивные сценарии
│   ├── SearchCrypto/           # Поиск по тикеру/названию с debounce
│   ├── FilterTabs/             # Переключатель «Все монеты / Избранное»
│   └── ToggleWatchlist/        # Кнопка управления избранным (★/☆)
├── entities/                   # Доменные сущности (coin: api, model, lib)
└── shared/                     # Переиспользуемая инфраструктура (api хуки, утилиты, ui-компоненты)
```

---

## 💡 Инженерные решения

1. **WebSocket 500ms Batching & Throttling:**
   Поток котировок биржи может содержать десятки тиков в секунду. Чтобы избежать зависаний главного потока (Main Thread) и избыточных ре-рендеров React, входящие сообщения аккумулируются в `useRef` буфере, который сбрасывается в Zustand стор раз в 500 мс. Строки таблицы мемоизированы (`React.memo`).
2. **Exponential Backoff Reconnection:**
   При разрыве WebSocket соединения (`disconnect`, сетевой сбой) хук `useCryptoSocket` автоматически планирует переподключение с экспоненциально растущей задержкой ($1s \to 2s \to 4s \dots \text{max } 30s$) и случайным `jitter`, освобождая ресурсы при размонтировании.
3. **O(1) Zustand Store & Safe Storage:**
   Стейт избранного оптимизирован для мгновенного доступа O(1) и защищен кастомным `safeStorage` адаптером, предотвращающим падения в режиме Инкогнито или при переполнении `localStorage`.
4. **SSR + Hydration:**
   Начальный снимок рынка запрашивается на сервере через REST API (`fetchTopCoins`) при первом рендере, гарантируя мгновенный First Contentful Paint (FCP) без пустых экранов загрузки.

---

## 🚀 Команды для запуска

### Установка зависимостей
```bash
npm ci
```

### Режим разработки (Dev)
```bash
npm run dev
```
Откройте [http://localhost:3000](http://localhost:3000) в браузере.

### Сборка production
```bash
npm run build
npm run start
```

### Проверка типов
```bash
npm run type-check
```

### Линтинг
```bash
npm run lint
```

### Запуск Unit-тестов (Jest)
```bash
npm test
```

### Запуск E2E-тестов (Playwright)
```bash
npx playwright test
```
