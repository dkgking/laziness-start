// laziness:starter — the template's starter page. Replace this whole file
// with the app's own home page in the first round (see AGENTS.md).
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { createFileRoute } from "@tanstack/react-router";
import { LazinessMark } from "#/components/LazinessMark";
import { Card } from "#/components/ui";
import { AppLayout } from "#/layouts/AppLayout";
import { seo } from "#/libs/seo";
import { siteName } from "#/libs/site";

const description = msg({
	id: "Describe your app in the prompt bar: who uses it and what they do. The first change builds its screens and their data, and this page goes.",
});

const firstRound = [
	msg({ id: "Each screen, with its own route" }),
	msg({ id: "Its data, read and saved on the server" }),
	msg({ id: "Loading, empty, and error states" }),
	msg({ id: "Every word ready for translation" }),
];

export const Route = createFileRoute("/{-$locale}/")({
	head: ({ match }) => ({
		meta: seo({
			title: siteName,
			description: match.context.i18n._(description),
			path: match.pathname,
		}),
	}),
	component: Starter,
});

function Starter() {
	const { i18n } = useLingui();

	return (
		<AppLayout>
			<section
				data-starter="laziness:starter"
				className="mx-auto w-full max-w-2xl py-12 text-center"
			>
				<div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
					<LazinessMark className="size-8" />
				</div>
				<h1 className="mt-7 text-4xl leading-tight sm:text-5xl">
					{i18n._("Your app starts here.")}{" "}
					<span className="text-subtle">{i18n._("Tell me what it does.")}</span>
				</h1>
				<p className="mx-auto mt-5 max-w-xl text-lg text-subtle">
					{i18n._(description)}
				</p>

				<Card className="mt-12 text-left">
					<h2 className="text-base">{i18n._("What the first round builds")}</h2>
					<ul className="mt-4 flex flex-wrap gap-2">
						{firstRound.map((item) => (
							<li
								key={item.id}
								className="rounded-full border border-border bg-background px-3.5 py-2 text-sm"
							>
								{i18n._(item)}
							</li>
						))}
					</ul>
					<p className="mt-5 border-t border-border pt-4 font-mono text-xs text-subtle">
						{i18n._("React Start app · server functions, zod, Tailwind CSS")}
					</p>
				</Card>
			</section>
		</AppLayout>
	);
}
