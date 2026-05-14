import type { Channel, ConsumeMessage } from "amqplib";
import { rabbitConfig } from "./config.ts";
import type { TaskMessage } from "./types.ts";

export function getRetryDelayMs(attempt: number) {
	const exponentialDelay = rabbitConfig.baseRetryDelayMs * 2 ** (attempt - 1);
	const jitter = Math.floor(Math.random() * 250);
	return Math.min(exponentialDelay + jitter, rabbitConfig.maxRetryDelayMs);
}

export function parseTaskMessage(message: ConsumeMessage) {
	return JSON.parse(message.content.toString()) as TaskMessage;
}

export function publishTask(channel: Channel, task: TaskMessage) {
	channel.publish(
		rabbitConfig.taskExchange,
		rabbitConfig.taskRoutingKey,
		Buffer.from(JSON.stringify(task)),
		{
			contentType: "application/json",
			persistent: true,
			headers: {
				"x-task-id": task.id,
				"x-task-attempt": task.attempt,
			},
		},
	);
}

export function publishRetryTask(channel: Channel, task: TaskMessage) {
	const delayMs = getRetryDelayMs(task.attempt);
	channel.sendToQueue(
		rabbitConfig.retryQueue,
		Buffer.from(JSON.stringify(task)),
		{
			contentType: "application/json",
			expiration: String(delayMs),
			persistent: true,
			headers: {
				"x-task-id": task.id,
				"x-task-attempt": task.attempt,
			},
		},
	);
	return delayMs;
}
