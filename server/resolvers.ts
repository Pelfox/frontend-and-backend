import { GraphQLError } from "graphql";
import {
	type Author,
	authors,
	type Book,
	books,
	getNextId,
} from "./catalog.ts";

type CreateAuthorInput = {
	name: string;
	bio?: string | null;
};

type CreateBookInput = {
	title: string;
	description?: string | null;
	publishedYear?: number | null;
	authorId: string;
};

function findAuthorById(id: string) {
	return authors.find((author) => author.id === id);
}

function findBookById(id: string) {
	return books.find((book) => book.id === id);
}

export const resolvers = {
	Query: {
		books: () => books,
		book: (_: unknown, { id }: { id: string }) => findBookById(id) ?? null,
		authors: () => authors,
	},
	Mutation: {
		createAuthor: (_: unknown, { input }: { input: CreateAuthorInput }) => {
			const author: Author = {
				id: getNextId(authors),
				name: input.name.trim(),
				bio: input.bio?.trim() || null,
			};

			if (!author.name) {
				throw new GraphQLError("Имя автора не может быть пустым.");
			}

			authors.push(author);
			return author;
		},
		createBook: (_: unknown, { input }: { input: CreateBookInput }) => {
			const author = findAuthorById(input.authorId);

			if (!author) {
				throw new GraphQLError(`Автор с id ${input.authorId} не найден.`);
			}

			const book: Book = {
				id: getNextId(books),
				title: input.title.trim(),
				description: input.description?.trim() || null,
				publishedYear: input.publishedYear ?? null,
				authorId: input.authorId,
			};

			if (!book.title) {
				throw new GraphQLError("Название книги не может быть пустым.");
			}

			books.push(book);
			return book;
		},
	},
	Book: {
		author: (book: Book) => findAuthorById(book.authorId),
	},
	Author: {
		books: (author: Author) =>
			books.filter((book) => book.authorId === author.id),
	},
};
