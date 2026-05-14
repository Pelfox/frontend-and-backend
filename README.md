# Фронтенд и бэкенд разработка

В данной ветке собрана реализация трёх практических работ (25-27) по данной
дисциплине.

## Практика 25: Vite + React + TailwindCSS

В рамках практики создано базовое клиентское-приложение:

- Vite + React + TypeScript;
- TailwindCSS;
- TanStack Router;
- две страницы: главная и `/about`;
- "lazy loading" блока фактов через `React.lazy` и `Suspense`;
- команда анализа bundle.

## Практика 26: GraphQL и Apollo Server

Реализован GraphQL API для каталога книг. В схеме есть типы `Book` и `Author`
со связью "один ко многим": у одного автора может быть много книг.

Реализованные запросы:

- `Query.books` - получить все книги;
- `Query.book(id)` - получить одну книгу по id;
- `Query.authors` - получить всех авторов;
- `Mutation.createAuthor` - создать автора;
- `Mutation.createBook` - создать книгу;
- вложенный обработчик `Book.author`;
- вложенный обработчик `Author.books`.

Примеры запросов находятся в `server/examples.graphql`.

## Практика 27: RabbitMQ task queue

Реализована система асинхронной обработки задач:

- RabbitMQ запускается через Docker Compose;
- Express Producer API с маршрутом `POST /tasks`;
- основная очередь `tasks.queue`;
- retry-очередь `tasks.retry.queue`;
- Dead Letter Queue `tasks.dlq`;
- worker-процессы с `prefetch(1)`;
- retry logic с экспоненциальной задержкой;
- проверка распределения задач между минимум двумя workers.

### Ручной запуск

Запустить RabbitMQ:

```bash
docker compose up -d rabbitmq
```

Настроить очереди:

```bash
pnpm rabbit:setup
```

Запустить Producer API:

```bash
pnpm tasks:api
```

Producer API будет доступен по адресу:

```text
http://127.0.0.1:3001
```

Проверка API:

```bash
curl -sS http://127.0.0.1:3001/health
```

Запустить два worker-процесса в отдельных терминалах:

```bash
WORKER_ID=1 pnpm worker
```

```bash
WORKER_ID=2 pnpm worker
```

Отправить обычную задачу:

```bash
curl -sS http://127.0.0.1:3001/tasks \
  -H 'content-type: application/json' \
  --data '{"type":"email","payload":{"to":"student@example.com","subject":"Hello","durationMs":500}}'
```

Отправить задачу для проверки retry и DLQ:

```bash
curl -sS http://127.0.0.1:3001/tasks \
  -H 'content-type: application/json' \
  --data '{"type":"fail","payload":{"forceFail":true,"durationMs":100}}'
```

Проверить очереди:

```bash
docker exec frontend-backend-rabbitmq \
  rabbitmqctl list_queues name messages messages_ready messages_unacknowledged
```

RabbitMQ Management UI:

```text
http://localhost:15672
```

Логин и пароль:

```text
guest / guest
```

Остановить RabbitMQ:

```bash
docker compose stop rabbitmq
```

### Автоматический тест

```bash
sh scripts/test-rabbitmq.sh
```

- поднимает RabbitMQ;
- создает и очищает очереди;
- запускает Producer API и двух обработчиков;
- отправляет обычные задачи;
- проверяет, что оба обработчики обработали задачи;
- отправляет failing-задачу;
- проверяет, что после повтора она попала в `tasks.dlq`;
- останавливает фоновые Node-процессы.
