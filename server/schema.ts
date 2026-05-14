export const typeDefs = `#graphql
	type Book {
		id: ID!
		title: String!
		description: String
		publishedYear: Int
		author: Author!
	}

	type Author {
		id: ID!
		name: String!
		bio: String
		books: [Book!]!
	}

	type Query {
		books: [Book!]!
		book(id: ID!): Book
		authors: [Author!]!
	}

	input CreateAuthorInput {
		name: String!
		bio: String
	}

	input CreateBookInput {
		title: String!
		description: String
		publishedYear: Int
		authorId: ID!
	}

	type Mutation {
		createAuthor(input: CreateAuthorInput!): Author!
		createBook(input: CreateBookInput!): Book!
	}
`;
