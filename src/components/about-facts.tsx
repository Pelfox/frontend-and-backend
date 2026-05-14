import type { LucideIcon } from "lucide-react";
import { Code2, Layers3, PieChart } from "lucide-react";

type Fact = {
	icon: LucideIcon;
	title: string;
	text: string;
};

const facts: Fact[] = [
	{
		icon: Code2,
		title: "Типизация",
		text: "TypeScript помогает держать компоненты и маршруты предсказуемыми.",
	},
	{
		icon: Layers3,
		title: "Lazy loading",
		text: "Факты на этой странице загружаются отдельным чанком через React.lazy.",
	},
	{
		icon: PieChart,
		title: "Аналитика",
		text: "Команда analyze строит интерактивный отчет по составу bundle.",
	},
];

export default function AboutFacts() {
	return (
		<div className="grid gap-4 grid-cols-3">
			{facts.map(({ icon: Icon, title, text }) => (
				<article
					key={title}
					className="p-6 flex gap-4 flex-col justify-between rounded-xl border border-neutral-200"
				>
					<Icon />
					<div className="space-y-1">
						<h2 className="text-lg font-semibold">{title}</h2>
						<p className="text-sm text-neutral-600">{text}</p>
					</div>
				</article>
			))}
		</div>
	);
}
