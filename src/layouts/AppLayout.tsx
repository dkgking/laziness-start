import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import type { PropsWithChildren } from "react";
import { LazinessMark } from "#/components/LazinessMark";
import { type Locale, LocalizedLink, locales, useLocale } from "#/libs/i18n";
import { MADE_WITH_LAZINESS, siteName } from "#/libs/site";

/** The header's links, in order. Add each of the app's pages here. */
const navItems = [{ to: "/", label: msg({ id: "Home" }) }] satisfies {
	to: string;
	label: MessageDescriptor;
}[];

const LAZINESS_URL = "https://laziness.ai";

/** The frame of every page: header with the nav, the page, footer. */
export function AppLayout({ children }: PropsWithChildren) {
	const { i18n } = useLingui();

	return (
		<div className="flex min-h-screen flex-col">
			<header className="border-b border-border">
				<div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
					<LocalizedLink to="/" className="font-medium">
						{siteName}
					</LocalizedLink>
					<div className="flex items-center gap-2">
						<nav className="flex items-center gap-1 text-sm">
							{navItems.map((item) => (
								<LocalizedLink
									key={item.to}
									to={item.to}
									className="rounded-full px-3 py-1.5 hover:text-foreground"
									activeProps={{ className: "bg-muted text-foreground" }}
									inactiveProps={{ className: "text-subtle" }}
									activeOptions={{ exact: item.to === "/" }}
								>
									{i18n._(item.label)}
								</LocalizedLink>
							))}
						</nav>
						{locales.length > 1 && <LanguageSwitcher />}
					</div>
				</div>
			</header>

			<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-10">
				{children}
			</main>

			<footer className="border-t border-border">
				<div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-subtle">
					<span>{siteName}</span>
					{MADE_WITH_LAZINESS && (
						<a
							href={LAZINESS_URL}
							className="inline-flex items-center gap-1.5 hover:text-foreground"
						>
							<LazinessMark className="size-4 text-foreground" />
							{i18n._("Made with Laziness")}
						</a>
					)}
				</div>
			</footer>
		</div>
	);
}

/** Shown once the app has a second locale (see .claude/skills/add-locale). */
function LanguageSwitcher() {
	const { i18n } = useLingui();
	const { currentLocale, switchLocale } = useLocale();

	return (
		<label className="flex items-center gap-2 text-sm">
			<span className="sr-only">{i18n._("Language")}</span>
			<select
				value={currentLocale}
				onChange={(event) => switchLocale(event.target.value as Locale)}
			>
				{locales.map((locale) => (
					<option key={locale.code} value={locale.code}>
						{locale.nativeName}
					</option>
				))}
			</select>
		</label>
	);
}
