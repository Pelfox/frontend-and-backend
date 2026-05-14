import type { ConsumeMessage } from "amqplib";
import { rabbitConfig } from "./config.ts";
import { createRabbitChannel } from "./connection.ts";
import { parseTaskMessage, publishRetryTask } from "./retry.ts";
import { setupQueues } from "./setup.ts";
import type { TaskMessage } from "./types.ts";

const workerId = process.env.WORKER_ID ?? "1";
const failureRate = Number.parseFloat(process.env.WORKER_FAIL_RATE ?? "0");

function wait(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldForceFailure(task: TaskMessage) {
	return task.payload.forceFail === true || task.type === "fail";
}

async function processTask(task: TaskMessage) {
	const durationMs =
		typeof task.payload.durationMs === "number"
			? task.payload.durationMs
			: 1000;

	console.log(
		`[Worker ${workerId}] Processing task ${task.id} (${task.type}), attempt ${task.attempt + 1}`,
	);

	await wait(durationMs);
	if (shouldForceFailure(task) || Math.random() < failureRate) {
		throw new Error("Simulated task processing failure.");
	}

	console.log(`[Worker ${workerId}] Task ${task.id} completed.`);
}

async function handleMessage(message: ConsumeMessage | null) {
	if (!message) {
		return;
	}

	const task = parseTaskMessage(message);
	try {
		await processTask(task);
		channel.ack(message);
	} catch (error) {
		const nextAttempt = task.attempt + 1;
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";
		console.error(
			`[Worker ${workerId}] Task ${task.id} failed: ${errorMessage}`,
		);

		if (nextAttempt <= rabbitConfig.maxRetries) {
			const retryTask = { ...task, attempt: nextAttempt };
			const delayMs = publishRetryTask(channel, retryTask);

			channel.ack(message);
			console.warn(
				`[Worker ${workerId}] Retrying task ${task.id} in ${delayMs} ms (${nextAttempt}/${rabbitConfig.maxRetries}).`,
			);
			return;
		}

		channel.nack(message, false, false);
		console.error(`[Worker ${workerId}] Task ${task.id} sent to DLQ.`);
	}
}

const { channel, connection } = await createRabbitChannel();
await setupQueues(channel);
await channel.prefetch(1);

await channel.consume(rabbitConfig.taskQueue, handleMessage, {
	noAck: false,
});

console.log(
	`[Worker ${workerId}] Started. Queue: ${rabbitConfig.taskQueue}. Max retries: ${rabbitConfig.maxRetries}.`,
);

async function closeQuietly(action: () => Promise<unknown>) {
	try {
		await action();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);

		if (!message.toLowerCase().includes("closing")) {
			console.warn(`[Worker ${workerId}] Shutdown warning: ${message}`);
		}
	}
}

async function shutdown() {
	await closeQuietly(() => channel.close());
	await closeQuietly(() => connection.close());
}

process.on("SIGINT", async () => {
	await shutdown();
	process.exit(0);
});

process.on("SIGTERM", async () => {
	await shutdown();
	process.exit(0);
});
