# Где подключён React и где находятся 8 функций KR-5

## Подключение React

1. `package.json` — зависимости `react` и `react-dom`.
2. В HTML-страницах есть контейнер `<div id="kr5-react-root"></div>` и подключение `<script type="module" src="./src/main.jsx"></script>`.
3. `src/main.jsx` импортирует `createRoot` из `react-dom/client`, находит контейнер `kr5-react-root` и запускает `<App />`.
4. `src/App.jsx` выбирает компоненты в зависимости от `data-page` текущей HTML-страницы.

## Где показывать каждую функцию преподавателю

| № | Функция | Файл |
|---|---|---|
| 1 | Сравнение до 3 товаров | `components/Compare.jsx` |
| 2 | Недавно просмотренные | `components/RecentlyViewed.jsx`; запись истории — `components/ProductFeatures.jsx` |
| 3 | Быстрый просмотр | `components/QuickView.jsx` |
| 4 | Выбор цвета/отделки и пересчёт цены | `components/ProductFeatures.jsx` |
| 5 | Калькулятор доставки | `components/DeliveryCalculator.jsx` |
| 6 | Отзывы и оценки | `components/ProductFeatures.jsx` |
| 7 | Пагинация | `components/Pagination.jsx`; логика каталога — `components/CatalogFeatures.jsx` |
| 8 | Отслеживание заказа | `components/OrderTracking.jsx` |

Общие функции чтения и записи LocalStorage находятся в `utils/storage.js`.

## React Hooks

- `useState` хранит состояние компонентов (например, выбранный вариант, отзывы, текущую страницу).
- `useEffect` выполняет действия при загрузке компонента и изменении состояния (например, подписка на события и сохранение истории).
