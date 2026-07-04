# Конструктор интерактивных панелей для выставок

React + TailwindCSS приложение для сборки выставочного экрана из JSON-конфига. Виджеты добавляются drag-and-drop, редактируются на сетке и могут подписываться на live-данные через WebSocket `/live`.

## Архитектура

- `src/app` - сборка приложения, импорт/экспорт JSON, пресеты, KPI-замер.
- `src/entities/panel` - типы панели, топики, дефолтный конфиг, нормализация и валидация.
- `src/entities/widget` - плагинный реестр виджетов: метаданные, поля инспектора, React-renderer.
- `src/features/editor` - палитра, canvas, инспектор, toolbar и операции редактора.
- `src/features/live-data` - WebSocket-клиент и локальная симуляция live-снимков.
- `src/shared` - маленькие общие утилиты.
- `public/panel.schema.json` - JSON Schema конфига.
- `scripts/panel-server.cjs` - статический сервер и WebSocket-демо без внешних зависимостей.

## Запуск

```powershell
npm install
npm run dev
```

Для проверки production-сценария с WebSocket:

```powershell
npm run build
npm run serve:panel
```

Открыть: `http://127.0.0.1:4173`

## Проверка

```powershell
npm run smoke
npm run build
npm run test:e2e
```

Критерий KPI отображается в верхней панели через кнопку замера. Демо-конфиг содержит 24 виджета и сохраняется/экспортируется как стабильный JSON.

`npm run test:e2e` запускает Playwright-проверку: открывает редактор, проверяет 20+ виджетов, нажимает KPI-замер, требует рендер быстрее 300 мс, проверяет, что виджеты не выходят за canvas, и валидирует JSON round-trip демо-пресета.
