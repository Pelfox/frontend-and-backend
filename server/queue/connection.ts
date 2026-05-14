import amqp from "amqplib";
import { rabbitConfig } from "./config.ts";

export async function createRabbitConnection() {
	return amqp.connect(rabbitConfig.url);
}

export async function createRabbitChannel() {
	const connection = await createRabbitConnection();
	const channel = await connection.createChannel();
	return { channel, connection };
}
