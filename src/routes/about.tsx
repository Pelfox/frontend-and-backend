import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

export const Route = createFileRoute("/about")({
	component: AboutPage,
});

const AboutFacts = lazy(() => import("../components/about-facts"));

export function AboutPage() {
	return (
		<section className="space-y-8">
			<div className="max-w-3xl space-y-4">
				<p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
					О проекте
				</p>

				<h1 className="text-4xl font-bold">
					Простая база для дальнейшей разработки
				</h1>
				<p className="text-neutral-600">
					Проект собран как понятная отправная точка: две страницы, чистая
					структура папок, маршруты в одном месте и готовый инструмент для
					проверки размера сборки.
				</p>
			</div>

			<Suspense fallback={<FactsSkeleton />}>
				<AboutFacts />
			</Suspense>
		</section>
	);
}

function FactsSkeleton() {
	const placeholders = ["typing", "lazy-loading", "analytics"];

	return (
		<div className="grid gap-4 grid-cols-3">
			{placeholders.map((placeholder) => (
				<div
					key={placeholder}
					className="min-h-44 p-6 rounded-xl border border-neutral-200"
				>
					<div className="mb-8 size-6 rounded bg-neutral-200" />
					<div className="space-y-3">
						<div className="h-5 w-28 rounded bg-neutral-200" />
						<div className="h-4 w-full rounded bg-neutral-200" />
						<div className="h-4 w-3/4 rounded bg-neutral-200" />
					</div>
				</div>
			))}
		</div>
	);
}
