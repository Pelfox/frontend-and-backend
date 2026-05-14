export type TaskPayload = Record<string, unknown>;

export type TaskMessage = {
	id: string;
	type: string;
	payload: TaskPayload;
	attempt: number;
	createdAt: string;
};

export type CreateTaskRequest = {
	type?: unknown;
	payload?: unknown;
};
