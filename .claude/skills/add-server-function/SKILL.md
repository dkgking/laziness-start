---
name: add-server-function
description: Add a server function (createServerFn) that reads or changes data on the server, with zod-checked input, called from a route loader or an event handler; ends with a complete list page (add, toggle, delete) to copy. Use when a page needs data, a form must save something, or code must run only on the server (secrets, a database, another API).
---

# Add a server function

Server functions run only on the server; the client calls them through an RPC the framework makes.

## 1. Write it in `src/server/<feature>.ts`

```ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Read: GET, called from a loader.
export const listNotes = createServerFn({ method: "GET" }).handler(() =>
	notes.list(),
);

// Change: POST, its input checked with zod before the handler runs.
export const addNote = createServerFn({ method: "POST" })
	.validator(z.object({ text: z.string().trim().min(1).max(500) }))
	.handler(({ data }) => notes.add(data.text));
```

- Every input goes through `.validator(zod)`. Never trust what the browser sends: lengths, ids, enums are all checked there.
- Return only what the page renders (plain JSON values: no class instances, no functions, no secrets).
- Throw `notFound()` from `@tanstack/react-router` for a missing item.
- Secrets come from `process.env` and are read only inside server functions or `src/server/` modules. Never import them into a component, and never prefix them with `VITE_` (that ships them to the browser).
- Data kept in a module-level variable (as the example below does) is lost when the server restarts and is not shared between server instances. For data that must stay, use a database or an API, read in this module.

## 2. Call it

From a loader (the data is ready when the page renders, on the server and on navigation):

```tsx
export const Route = createFileRoute("/{-$locale}/notes")({
	loader: () => listNotes(),
	component: NotesPage,
});
```

From an event handler, then read the loader again:

```tsx
const router = useRouter();
await addNote({ data: { text } });
await router.invalidate();
```

## 3. A complete list page to copy

A list with a form to add, a checkbox to toggle (shown at once with `useOptimistic`), and a delete button, each change saved through a server function. Rename it for what the app keeps (bookings, expenses, ideas), and add its link to `navItems` in `src/layouts/AppLayout.tsx`.

`src/server/todos.ts`:

```ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Todo = {
	id: string;
	title: string;
	done: boolean;
	createdAt: string;
};

// Kept in the server's memory: it resets whenever the server restarts.
// Swap this module's body for a database when the app needs to keep data.
const todos = new Map<string, Todo>();

export const TODO_TITLE_MAX_CHARS = 200;

const sorted = () =>
	[...todos.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export const listTodos = createServerFn({ method: "GET" }).handler(() =>
	sorted(),
);

export const addTodo = createServerFn({ method: "POST" })
	.validator(
		z.object({ title: z.string().trim().min(1).max(TODO_TITLE_MAX_CHARS) }),
	)
	.handler(({ data }) => {
		const todo: Todo = {
			id: crypto.randomUUID(),
			title: data.title,
			done: false,
			createdAt: new Date().toISOString(),
		};
		todos.set(todo.id, todo);
		return todo;
	});

export const setTodoDone = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string(), done: z.boolean() }))
	.handler(({ data }) => {
		const todo = todos.get(data.id);
		if (todo) {
			todos.set(todo.id, { ...todo, done: data.done });
		}
	});

export const deleteTodo = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string() }))
	.handler(({ data }) => {
		todos.delete(data.id);
	});
```

`src/routes/{-$locale}/todos.tsx`:

```tsx
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { type FormEvent, useOptimistic, useState, useTransition } from "react";
import { buttonClass } from "#/components/ui";
import { AppLayout } from "#/layouts/AppLayout";
import { seo } from "#/libs/seo";
import {
	addTodo,
	deleteTodo,
	listTodos,
	setTodoDone,
	TODO_TITLE_MAX_CHARS,
	type Todo,
} from "#/server/todos";

const pageTitle = msg({ id: "Todos" });

export const Route = createFileRoute("/{-$locale}/todos")({
	loader: () => listTodos(),
	head: ({ match }) => ({
		meta: seo({
			title: match.context.i18n._(pageTitle),
			path: match.pathname,
		}),
	}),
	component: TodosPage,
});

/** Runs a change on the server, then has the loader read the list again. */
function useServerChange() {
	const router = useRouter();
	return async (change: () => Promise<unknown>) => {
		await change();
		await router.invalidate();
	};
}

function TodosPage() {
	const todos = Route.useLoaderData();
	const { i18n } = useLingui();
	const runChange = useServerChange();
	const [title, setTitle] = useState("");
	const [adding, startAdding] = useTransition();

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const text = title.trim();
		if (!text) return;
		startAdding(async () => {
			await runChange(() => addTodo({ data: { title: text } }));
			setTitle("");
		});
	};

	const left = todos.filter((todo) => !todo.done).length;

	return (
		<AppLayout>
			<h1 className="text-3xl">{i18n._(pageTitle)}</h1>
			<p className="mt-1 text-subtle">
				{i18n._(
					"{left} of {count, plural, one {# todo} other {# todos}} left",
					{ left, count: todos.length },
				)}
			</p>

			<form onSubmit={submit} className="mt-6 flex gap-2">
				<label className="sr-only" htmlFor="todo-title">
					{i18n._("New todo")}
				</label>
				<input
					id="todo-title"
					value={title}
					onChange={(event) => setTitle(event.target.value)}
					placeholder={i18n._("What needs doing?")}
					maxLength={TODO_TITLE_MAX_CHARS}
					className="flex-1"
				/>
				<button
					type="submit"
					disabled={adding || !title.trim()}
					className={buttonClass("primary")}
				>
					{i18n._("Add")}
				</button>
			</form>

			{todos.length === 0 ? (
				<p className="mt-8 text-subtle">{i18n._("Nothing to do yet.")}</p>
			) : (
				<ul className="mt-6 divide-y divide-border rounded-card border border-border bg-card">
					{todos.map((todo) => (
						<TodoRow key={todo.id} todo={todo} />
					))}
				</ul>
			)}
		</AppLayout>
	);
}

function TodoRow({ todo }: { todo: Todo }) {
	const { i18n } = useLingui();
	const runChange = useServerChange();
	// Each row waits on its own change, so the other rows stay usable.
	const [pending, startChange] = useTransition();
	// Shows the new state at once, until the server's list comes back.
	const [done, setShownDone] = useOptimistic(todo.done);
	return (
		<li className="flex items-center gap-3 px-4 py-3">
			<input
				type="checkbox"
				checked={done}
				disabled={pending}
				aria-label={i18n._("Done: {title}", { title: todo.title })}
				onChange={(event) => {
					const next = event.target.checked;
					startChange(async () => {
						setShownDone(next);
						await runChange(() =>
							setTodoDone({ data: { id: todo.id, done: next } }),
						);
					});
				}}
				className="size-4"
			/>
			<span className={done ? "flex-1 text-subtle line-through" : "flex-1"}>
				{todo.title}
			</span>
			<button
				type="button"
				disabled={pending}
				onClick={() =>
					startChange(() =>
						runChange(() => deleteTodo({ data: { id: todo.id } })),
					)
				}
				className="text-sm text-danger hover:underline disabled:opacity-50"
			>
				{i18n._("Delete")}
			</button>
		</li>
	);
}
```

## 4. Verify

`bun run verify`, then try the page: the change shows, and survives a reload while the server runs.
