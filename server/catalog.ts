export type Author = {
	id: string;
	name: string;
	bio: string | null;
};

export type Book = {
	id: string;
	title: string;
	description: string | null;
	publishedYear: number | null;
	authorId: string;
};

export const authors: Author[] = [
	{
		id: "1",
		name: "Михаил Булгаков",
		bio: "Русский писатель, драматург и театральный режиссер.",
	},
	{
		id: "2",
		name: "Джордж Оруэлл",
		bio: "Британский писатель и публицист, автор антиутопий.",
	},
	{
		id: "3",
		name: "Урсула Ле Гуин",
		bio: "Американская писательница, известная фантастикой и фэнтези.",
	},
];

export const books: Book[] = [
	{
		id: "1",
		title: "Мастер и Маргарита",
		description:
			"Роман о любви, свободе и столкновении мира искусства с властью.",
		publishedYear: 1967,
		authorId: "1",
	},
	{
		id: "2",
		title: "1984",
		description: "Антиутопия о тотальном контроле, языке и личной свободе.",
		publishedYear: 1949,
		authorId: "2",
	},
	{
		id: "3",
		title: "Левая рука Тьмы",
		description:
			"Научно-фантастический роман о культуре, политике и идентичности.",
		publishedYear: 1969,
		authorId: "3",
	},
];

export function getNextId(items: Array<{ id: string }>) {
	return String(Math.max(0, ...items.map((item) => Number(item.id))) + 1);
}
