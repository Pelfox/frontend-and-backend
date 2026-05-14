import { randomUUID } from "node:crypto";
import express from "express";
import { rabbitConfig } from "./config.ts";
import { createRabbitChannel } from "./connection.ts";
import { publishTask } from "./retry.ts";
import { setupQueues } from "./setup.ts";
import type { CreateTaskRequest, TaskMessage, TaskPayload } from "./types.ts";

function isObject(value: unknown): value is TaskPayload {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createTask(body: CreateTaskRequest): TaskMessage {
	if (typeof body.type !== "string" || !body.type.trim()) {
		throw new Error("Field 'type' must be a non-empty string.");
	}

	if (!isObject(body.payload)) {
		throw new Error("Field 'payload' must be an object.");
	}

	return {
		id: randomUUID(),
		type: body.type.trim(),
		payload: body.payload,
		attempt: 0,
		createdAt: new Date().toISOString(),
	};
}

const { channel, connection } = await createRabbitChannel();
await setupQueues(channel);

const app = express();
app.use(express.json());

app.get("/health", (_, response) => {
	response.json({
		status: "ok",
		queue: rabbitConfig.taskQueue,
		rabbitmq: rabbitConfig.url,
	});
});

app.post("/tasks", (request, response) => {
	try {
		const task = createTask(request.body);
		publishTask(channel, task);

		response.status(202).json({
			status: "queued",
			task,
		});
	} catch (error) {
		response.status(400).json({
			error: error instanceof Error ? error.message : "Invalid task payload.",
		});
	}
});

const server = app.listen(rabbitConfig.apiPort, "127.0.0.1", () => {
	console.log(
		`Task Producer API is ready: http://127.0.0.1:${rabbitConfig.apiPort}`,
	);
	console.log("POST /tasks to enqueue work.");
});

async function closeQuietly(action: () => Promise<unknown>) {
	try {
		await action();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		if (!message.toLowerCase().includes("closing")) {
			console.warn(`Shutdown warning: ${message}`);
		}
	}
}

async function shutdown() {
	server.close();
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
