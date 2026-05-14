export const rabbitConfig = {
	url: process.env.RABBITMQ_URL ?? "amqp://localhost:5672",
	taskExchange: "tasks.exchange",
	taskQueue: "tasks.queue",
	taskRoutingKey: "tasks.process",
	retryQueue: "tasks.retry.queue",
	deadLetterExchange: "tasks.dlx",
	deadLetterQueue: "tasks.dlq",
	deadLetterRoutingKey: "tasks.failed",
	maxRetries: Number.parseInt(process.env.MAX_RETRIES ?? "3", 10),
	apiPort: Number.parseInt(process.env.TASKS_API_PORT ?? "3001", 10),
	baseRetryDelayMs: Number.parseInt(
		process.env.BASE_RETRY_DELAY_MS ?? "1000",
		10,
	),
	maxRetryDelayMs: Number.parseInt(
		process.env.MAX_RETRY_DELAY_MS ?? "8000",
		10,
	),
} as const;
