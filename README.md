# Фронтенд и бекенд

Данный репозиторий содержит реализации практических заданий и контрольных работ
по дисциплине. Каждая реализация находится на отдельной ветке.

В ветке `main` представлена типовая реализация проекта с TypeScript
зависимостью и утилитами для сборки кода, основной пакетный менеджер - `pnpm`.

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
