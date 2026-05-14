import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
	component: HomePage,
});

export function HomePage() {
	return (
		<section className="space-y-8">
			<div className="w-fit px-3 py-2 flex items-center gap-2 rounded-lg bg-white border border-neutral-200 text-sm font-medium">
				<Sparkles size={16} className="text-amber-500" />
				Учебный стартовый шаблон
			</div>

			<div className="space-y-4">
				<h1 className="max-w-3xl text-5xl font-bold">
					Типовое приложение на современном React-стеке
				</h1>
				<p className="max-w-2xl text-lg text-neutral-600">
					Минимальный, но полноценный проект с двумя страницами, роутингом,
					TailwindCSS и отдельной командой для анализа итогового bundle.
				</p>
			</div>

			<div className="mt-8 flex flex-wrap gap-3">
				<Link
					to="/about"
					className="h-9 px-4 flex items-center gap-2 rounded-lg bg-neutral-900 text-sm font-semibold text-white transition hover:bg-neutral-800"
				>
					Подробнее
					<ArrowRight className="size-4" />
				</Link>
				<a
					href="https://tanstack.com/router"
					target="_blank"
					rel="noreferrer"
					className="h-9 px-4 flex items-center gap-2 rounded-lg border border-neutral-200 text-sm font-semibold transition hover:bg-neutral-100"
				>
					О TanStack Router
				</a>
			</div>
		</section>
	);
}
