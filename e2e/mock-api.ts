// A stand-in for the Logbook API: the endpoints that src/lib/api uses, with the API's rules for
// input. It keeps its state in memory. Every email is an account of its own, with its own books, so
// that tests do not see each other's data.
import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage } from 'node:http';
import { API_URL, PASSWORD } from './settings.ts';

type Value = number | true;
type Book = { id: string; log_type: number; name: string; color: string | null };
type StoredBook = { book: Book; entries: Map<string, Value> }; // entries by day, DD-MM-YYYY
type Account = Map<string, StoredBook>;
type Answer = { status: number; body?: unknown };

const PER_PAGE = 15;
const LOG_TYPES = [10, 20, 30];
const COLOR = '#b3e6ff';

const accounts = new Map<string, Account>();
const tokens = new Map<string, Account>();

const ok = (body: unknown): Answer => ({ status: 200, body });
const noContent: Answer = { status: 204 };
const notFound: Answer = { status: 404, body: { message: 'Not Found' } };
const invalid = (field: string): Answer => ({
	status: 422,
	body: { message: `The ${field} field is invalid.`, errors: { [field]: ['Invalid.'] } }
});

function createToken({ email, password }: { email?: string; password?: string }): Answer {
	if (!email) return invalid('email');
	if (password !== PASSWORD) return { status: 401, body: { message: 'Invalid Credentials' } };

	const account = accounts.get(email) ?? new Map();
	const token = randomUUID();
	accounts.set(email, account);
	tokens.set(token, account);

	return ok({ token });
}

function listBooks(account: Account, page: number): Answer {
	const books = [...account.values()].map(({ book }) => book);

	return ok({
		current_page: page,
		items: books.slice((page - 1) * PER_PAGE, page * PER_PAGE),
		per_page: PER_PAGE,
		total: books.length
	});
}

function createBook(account: Account, input: Partial<Book>): Answer {
	if (input.id !== undefined) return invalid('id');
	if (!LOG_TYPES.includes(Number(input.log_type))) return invalid('log_type');
	if (!input.name) return invalid('name');

	const id = randomUUID();
	const book = {
		id,
		log_type: Number(input.log_type),
		name: input.name,
		color: input.color ?? null
	};
	account.set(id, { book, entries: new Map() });

	return noContent;
}

function updateBook(account: Account, { book }: StoredBook, input: Partial<Book>): Answer {
	if (!input.id || !account.has(input.id)) return invalid('id');
	if (input.log_type !== undefined && !LOG_TYPES.includes(Number(input.log_type))) {
		return invalid('log_type');
	}
	if (input.name !== undefined && !input.name) return invalid('name');

	book.log_type = Number(input.log_type ?? book.log_type);
	book.name = input.name ?? book.name;
	book.color = input.color ?? book.color;

	return noContent;
}

// The API keeps a book that has entries, and answers 500.
function deleteBook(account: Account, { book, entries }: StoredBook): Answer {
	if (entries.size > 0) return { status: 500, body: { message: 'Server Error' } };
	account.delete(book.id);

	return noContent;
}

function saveEntry({ entries }: StoredBook, day: string, { value }: { value?: unknown }): Answer {
	if (value !== true && !Number.isInteger(value)) return invalid('value');
	entries.set(day, value as Value);

	return noContent;
}

/** 2026-03-15 as 15 Mar 26. */
function shortDate(date: string): string {
	const [day, month, year] = new Date(date).toUTCString().slice(5, 16).split(' ');

	return `${day} ${month} ${year.slice(2)}`;
}

// The statistics are simpler than those of the API: only days that have an entry are listed, and
// there are no streaks.
function statistics({ entries }: StoredBook, path: string): Answer {
	const days = [...entries]
		.map(([day, value]) => ({ date: day.split('-').reverse().join('-'), value }))
		.sort((a, b) => a.date.localeCompare(b.date));
	const amounts = days.map(({ value }) => Number(value));

	if (path === 'averages') {
		const total = amounts.reduce((sum, amount) => sum + amount, 0);
		const average = days.length ? total / days.length : 0;
		const periods = ['all', 'daily', 'weekly', 'monthly', 'yearly'];

		return ok(periods.map((period) => [period, average, days.length]));
	}

	if (path === 'stats') {
		const extreme = (amount: number) => {
			const found = days[amounts.indexOf(amount)];
			return found ? { day: shortDate(found.date), value: amount } : null;
		};

		return ok({
			min: extreme(Math.min(...amounts)),
			max: extreme(Math.max(...amounts)),
			streaks: { active: null, inactive: null }
		});
	}

	if (days.length === 0) return noContent;

	if (path === 'activity') {
		return ok(
			days.map(({ date, value }) => ({
				day: date.split('-').reverse().join('/'),
				value,
				score: COLOR
			}))
		);
	}

	// activity/calendar: a year has months, a month has weeks, and here each month has one week.
	const months = Map.groupBy(days, ({ date }) => date.slice(0, 7));
	const years = Map.groupBy(months, ([month]) => month.slice(0, 4));

	return ok(
		[...years].map(([year, yearMonths]) => ({
			label: year,
			months: yearMonths.map(([month, monthDays]) => ({
				label: month,
				weeks: [
					{
						label: 'Week 1',
						days: monthDays.map(({ date, value }) => ({
							day: Number(date.slice(8)),
							label: date,
							isOwn: true,
							value,
							color: COLOR
						}))
					}
				]
			}))
		}))
	);
}

async function answer(request: IncomingMessage): Promise<Answer> {
	const { pathname, searchParams } = new URL(request.url ?? '/', API_URL);
	const chunks: Buffer[] = [];
	for await (const chunk of request) chunks.push(chunk);
	const input = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};

	if (pathname === '/up') return ok({});
	if (request.method === 'POST' && pathname === '/api/tokens/create') return createToken(input);

	const account = tokens.get(request.headers.authorization?.replace('Bearer ', '') ?? '');
	if (!account) return { status: 401, body: { message: 'Unauthenticated.' } };

	const match = /^\/api\/log\/books(?:\/([^/]+)(?:\/(.+))?)?$/.exec(pathname);
	if (!match) return notFound;
	const [, id, path] = match;

	if (!id) {
		if (request.method === 'GET') return listBooks(account, Number(searchParams.get('page') ?? 1));
		if (request.method === 'POST') return createBook(account, input);
		return notFound;
	}

	const stored = account.get(id);
	if (!stored) return notFound;

	if (!path) {
		if (request.method === 'PUT') return updateBook(account, stored, input);
		if (request.method === 'DELETE') return deleteBook(account, stored);
		return notFound;
	}

	const day = /^entries\/(\d{2}-\d{2}-\d{4})$/.exec(path)?.[1];
	if (day) {
		if (request.method === 'GET') return ok({ day, value: stored.entries.get(day) ?? 0 });
		if (request.method === 'PUT') return saveEntry(stored, day, input);
		return notFound;
	}

	if (
		request.method === 'GET' &&
		['activity', 'activity/calendar', 'averages', 'stats'].includes(path)
	) {
		return statistics(stored, path);
	}

	return notFound;
}

createServer(async (request, response) => {
	const { status, body } = await answer(request).catch((error) => {
		console.error(error);
		return { status: 500, body: { message: 'Server Error' } };
	});

	response.writeHead(status, { 'Content-Type': 'application/json' });
	response.end(body === undefined ? undefined : JSON.stringify(body));
}).listen(Number(new URL(API_URL).port), '127.0.0.1');
