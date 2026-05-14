import { createRootRoute, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
	component: RootComponent,
});

function RootComponent() {
	return (
		<main className="p-8 text-black bg-white antialiased">
			<Outlet />
		</main>
	);
}
