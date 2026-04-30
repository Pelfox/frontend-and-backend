# Фронтенд и бекенд

Данный репозиторий содержит реализации практических заданий и контрольных работ
по дисциплине. Каждая реализация находится на отдельной ветке.

В ветке `main` представлена типовая реализация проекта с TypeScript
зависимостью и утилитами для сборки кода, основной пакетный менеджер - `pnpm`.

## Состав проекта

Backend написан на Express и TypeScript. Для хранения данных используется
MongoDB, для кеширования GET-запросов используется Redis. Приложение читает
настройки из переменных окружения:

- `LISTEN_PORT` - порт, на котором запускается конкретный backend-инстанс;
- `INSTANCE_ID` - идентификатор инстанса, например `backend-1`;
- `DATABASE_DSN` - строка подключения к MongoDB;
- `REDIS_URL` - строка подключения к Redis.

Каждый ответ backend-сервера получает заголовок `X-Backend-Instance`. Конечная
точка `/health` также возвращает `instanceId`, `listenPort`, `pid` и `uptime`,
поэтому её удобно использовать для проверки балансировки.

## Redis и TTL-кеш

Кеширование реализовано через middleware `cache(ttl)` в `src/cache.ts`.
Middleware формирует ключ Redis в формате `cache:${req.originalUrl}` и
сохраняет JSON-ответ с TTL через опцию Redis `EX`.

POST, PATCH и DELETE запросы не кешируются. В текущей учебной реализации они
также не инвалидируют уже сохраненный Redis-кеш, поэтому после изменения данных
GET-ответ может оставаться устаревшим до истечения TTL.

Проверить ключи и остаток TTL можно так:

```sh
docker compose exec redis redis-cli KEYS 'cache:*'
docker compose exec redis redis-cli TTL 'cache:/users'
```

## Балансировка нагрузки

В проект добавлен пример с двумя backend-серверами, Nginx и HAProxy. Все
инфраструктурные сервисы запускаются через `docker-compose.yml`.

Запуск:

```sh
docker compose up --build
```

После запуска доступны:

- `http://localhost:3001/health` - первый backend-сервер;
- `http://localhost:3002/health` - второй backend-сервер;
- `http://localhost:8080/health` - балансировка через Nginx;
- `http://localhost:8081/health` - альтернативная балансировка через HAProxy.
- `http://localhost:8404/stats` - статистика HAProxy.

Проверка распределения запросов:

```sh
pnpm test:balance
```

Скрипт отправляет несколько запросов к Nginx и HAProxy и группирует ответы по
`instanceId`. Количество запросов можно изменить переменной `REQUESTS`:

```sh
REQUESTS=20 pnpm test:balance
```

Для Nginx отказоустойчивость задана в `nginx/nginx.conf` параметрами
`max_fails=2` и `fail_timeout=10s`. Для HAProxy аналогичная логика настроена в
`haproxy/haproxy.cfg` через health-check `/health`, `fall 2`, `rise 1`,
`inter 5s`, `retries 2` и `option redispatch`.

Проверка отказоустойчивости:

```sh
docker compose stop backend-1
pnpm test:balance
docker compose start backend-1
```
