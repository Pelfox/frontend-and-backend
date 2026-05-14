import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { resolvers } from "./resolvers.ts";
import { typeDefs } from "./schema.ts";

const server = new ApolloServer({
	typeDefs,
	resolvers,
});

const port = Number.parseInt(process.env.PORT ?? "4000", 10);
const { url } = await startStandaloneServer(server, {
	listen: { host: "127.0.0.1", port },
});

console.log(`GraphQL API для каталога книг запущен: ${url}`);
console.log("Apollo Sandbox доступен по этому же адресу.");
