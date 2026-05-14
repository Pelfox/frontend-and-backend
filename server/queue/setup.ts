import type { Channel } from "amqplib";
import { rabbitConfig } from "./config.ts";
import { createRabbitChannel } from "./connection.ts";

export async function setupQueues(channel: Channel) {
	await channel.assertExchange(rabbitConfig.taskExchange, "direct", {
		durable: true,
	});

	await channel.assertExchange(rabbitConfig.deadLetterExchange, "direct", {
		durable: true,
	});

	await channel.assertQueue(rabbitConfig.deadLetterQueue, {
		durable: true,
	});

	await channel.bindQueue(
		rabbitConfig.deadLetterQueue,
		rabbitConfig.deadLetterExchange,
		rabbitConfig.deadLetterRoutingKey,
	);

	await channel.assertQueue(rabbitConfig.taskQueue, {
		durable: true,
		arguments: {
			"x-dead-letter-exchange": rabbitConfig.deadLetterExchange,
			"x-dead-letter-routing-key": rabbitConfig.deadLetterRoutingKey,
		},
	});

	await channel.bindQueue(
		rabbitConfig.taskQueue,
		rabbitConfig.taskExchange,
		rabbitConfig.taskRoutingKey,
	);

	await channel.assertQueue(rabbitConfig.retryQueue, {
		durable: true,
		arguments: {
			"x-dead-letter-exchange": rabbitConfig.taskExchange,
			"x-dead-letter-routing-key": rabbitConfig.taskRoutingKey,
		},
	});
}

async function main() {
	const { channel, connection } = await createRabbitChannel();

	try {
		await setupQueues(channel);
		console.log("RabbitMQ queues are ready:");
		console.log(`- main: ${rabbitConfig.taskQueue}`);
		console.log(`- retry: ${rabbitConfig.retryQueue}`);
		console.log(`- dead letter: ${rabbitConfig.deadLetterQueue}`);
	} finally {
		await channel.close();
		await connection.close();
	}
}

if (import.meta.url === `file://${process.argv[1]}`) {
	await main();
}
