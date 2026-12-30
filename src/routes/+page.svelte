<script lang="ts">
	import ActivityCalendar from '$lib/components/ActivityCalendar.svelte';
	import Averages from '$lib/components/Averages.svelte';
	import BooksDropdown from '$lib/components/BooksDropdown.svelte';
	import Calendar from '$lib/components/Calendar.svelte';
	import LogbookStats from '$lib/components/Dashboard/LogbookStats.svelte';
	import LogbookLogger from '$lib/components/Logger.svelte';
	import { preloaderStore } from '$lib/stores/preloader.js';
	import type { Book } from '$lib/types';
	import moment, { type Moment } from 'moment';
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';

	type ActivityStreak = {
		from: string;
		to: string;
		length: number;
	};

	type ActivityDay = {
		day: string;
		value: number | boolean;
	};

	interface BookData {
		averages: number[];
		activity: Record<string, number | boolean>;
		activityCalendar: Calendars.YearlyCalendar[];
		highest: ActivityDay;
		lowest: ActivityDay;
		streaks: {
			active: ActivityStreak;
			inactive: ActivityStreak;
		};
	}

	// Constants
	const DATE_FORMAT = 'DD-MM-YYYY';
	const API_ENDPOINTS = {
		logs: (bookId: string) => `/api/logs/${bookId}`,
		logEntry: (bookId: string, day: string) => `/api/logs/${bookId}/${day}`,
		selectBook: '?/selectCurrentBook'
	} as const;

	// Props and State
	let { data } = $props();
	let currentBookId = $state(data.currentBookId);
	let books = $derived(data.books);
	let currentBook = $state(data.currentBook);
	let currentBookData = $state<BookData>({
		averages: [],
		activity: {},
		activityCalendar: [],
		highest: {
			day: '',
			value: 0,
		},
		lowest: {
			value: 0,
			day: '',
		},
		streaks: {
			active: {
				from: '',
				to: '',
				length: 0,
			},
			inactive: {
				from: '',
				to: '',
				length: 0
			},
		},
	});
	let isLoading = $derived($preloaderStore.ongoing || false);
	let today = $state(moment());
	let logbookTypeId = $derived(currentBook?.log_type);
	const logbookEntryValue = writable<number | boolean>(0);

	// Track latest requests to prevent race conditions
	let latestBookId = $state<string | null>(null);
	let latestDayRequest = $state<string | null>(null);
	let latestSaveRequest = $state<string | null>(null);

	// Error handling
	async function handleError(error: Error, context: string) {
		console.error(`Error in ${context}:`, error);
		// Could add toast/notification system here
	}

	async function navigateDayWithArrowKeys(event: KeyboardEvent) {
		const key = event.code;

		if (key === 'ArrowLeft') {
			today = today.clone().subtract(1, 'day');
			await fetchLogbookEntryValue();
		} else if (key === 'ArrowRight') {
			today = today.clone().add(1, 'day');
			await fetchLogbookEntryValue();
		}
	}

	async function handleSelectCurrentDay(day: Moment) {
		today = day;
		await fetchLogbookEntryValue();
	}

	async function handleSelectCurrentBook(book: Book) {
		try {
			preloaderStore.start();
			const thisBookId = book.id;
			latestBookId = thisBookId; // Track this selection

			const formData = new URLSearchParams();
			Object.entries(book).forEach(([key, value]) => {
				formData.append(key, String(value));
			});

			// First, update the server
			const response = await fetch('?/selectCurrentBook', {
				method: 'POST',
				body: formData.toString(),
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				}
			});

			if (!response.ok) {
				throw new Error('Failed to update book selection');
			}

			// Check if this is still the latest selection
			if (thisBookId !== latestBookId) {
				return; // A newer selection was made, abort this one
			}

			// Atomic update of local state
			const newToday = moment();
			const updates = () => {
				currentBookId = thisBookId;
				currentBook = book;
				today = newToday;
			};
			updates();

			// Fetch data sequentially to ensure order
			await fetchCurrentBookData();

			// Check again if this is still the latest selection
			if (thisBookId !== latestBookId) {
				return; // A newer selection was made, abort this one
			}

			await fetchLogbookEntryValue();
		} catch (error) {
			console.error('Error updating book selection:', error);
		} finally {
			if (latestBookId === book.id) {
				preloaderStore.stop();
			}
		}
	}

	async function fetchCurrentBookData() {
		if (!currentBookId) return;

		try {
			const response = await fetch(API_ENDPOINTS.logs(currentBookId));

			if (!response.ok) throw new Error('Failed to load logbook data: ' + response.statusText);

			const data = await response.json();
			// Only update if the response is for the current book
			if (currentBookId === latestBookId) {
				currentBookData = data as BookData;
			}
		} catch (error) {
			handleError(error as Error, 'fetching book data: ' + error);
		}
	}

	async function fetchLogbookEntryValue() {
		if (!currentBookId) return;

		const day = today.format(DATE_FORMAT);
		const thisRequest = `${currentBookId}-${day}`;
		latestDayRequest = thisRequest;

		try {
			preloaderStore.start();
			const response = await fetch(API_ENDPOINTS.logEntry(currentBookId, day));
			if (!response.ok) throw new Error('Failed to load logbook entry: ' + response.statusText);

			const entryValue = (await response.json()) as LogEntry;
			// Only update if this is still the latest request for this book and day
			if (latestDayRequest === thisRequest && currentBookId === latestBookId) {
				logbookEntryValue.set(entryValue.value);
			}
		} catch (error) {
			handleError(error as Error, 'fetching log entry');
		} finally {
			preloaderStore.stop();
		}
	}

	async function saveLogbookEntryValue(newValue: number | boolean) {
		if (!currentBookId) return;

		const day = today.format(DATE_FORMAT);
		const thisRequest = `${currentBookId}-${day}-${moment().unix()}`;
		latestSaveRequest = thisRequest;

		try {
			preloaderStore.start();
			const response = await fetch(API_ENDPOINTS.logEntry(currentBookId, day), {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ value: newValue })
			});

			if (!response.ok) throw new Error('Failed to save logbook entry');

			// Only fetch new data if this is still the latest save request and book
			if (latestSaveRequest === thisRequest && currentBookId === latestBookId) {
				logbookEntryValue.set(newValue);

				await fetchCurrentBookData();
			}
		} catch (error) {
			handleError(error as Error, 'saving log entry');
		} finally {
			if (latestSaveRequest === thisRequest) {
				preloaderStore.stop();
			}
		}
	}

	onMount(async () => {
		try {
			if (currentBookId) {
				latestBookId = currentBookId;
				await Promise.all([fetchCurrentBookData(), fetchLogbookEntryValue()]);
			}
		} catch (error) {
			handleError(error as Error, 'initial load');
		}

		// Add keyboard event listener
		window.addEventListener('keydown', navigateDayWithArrowKeys);

		// Cleanup listener when component is destroyed
		return () => {
			window.removeEventListener('keydown', navigateDayWithArrowKeys);
		};
	});
</script>

<svelte:head>
	<title>Dashboard - Logbook</title>
</svelte:head>
<header class="bg-white shadow">
	<div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
		<div class="rounded-lg bg-white px-6 py-4">
			<BooksDropdown {books} {currentBookId} onSelect={handleSelectCurrentBook} />
		</div>
	</div>
</header>
<main>
	<div class="py-12">
		<div class="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
			{#if currentBook}
				<div class="grid columns-6 px-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
					<div class={'w-full col-span-2 md:col-span-1 p-2'}>
						<div class={'h-full rounded-lg bg-white p-6'}>
							<LogbookLogger
								{isLoading}
								{today}
								typeId={logbookTypeId}
								todayValue={logbookEntryValue}
								onSelect={handleSelectCurrentDay}
								onSave={saveLogbookEntryValue}
							/>
						</div>
					</div>


					<div class={'w-full col-span-2 p-2'}>
						<LogbookStats
							averages={currentBookData.averages}
							highest={currentBookData.highest}
							lowest={currentBookData.lowest}
							activeStreak={currentBookData.streaks.active}
							inactiveStreak={currentBookData.streaks.inactive}
						/>
					</div>

					<div class={'w-full col-span-2 p-2'}>

						<div class={'stats grid h-full grid-cols-1 md:grid-cols-4 rounded-lg bg-white p-6'}>





							<div class="flex flex-col items-center">
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									Active Streak
								</dd>
								<dt class="mb-2 text-3xl font-semibold">{currentBookData.streaks.active.length}</dt>
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									{#if currentBookData.streaks.active.from.length > 0}
									<span class="text-gray-500 dark:text-gray-400">{currentBookData.streaks.active.from}</span>
									{/if}
									{#if currentBookData.streaks.active.to.length > 0}
									<span class="text-gray-500 dark:text-gray-400"> / {currentBookData.streaks.active.to}</span>
									{/if}
								</dd>
							</div>
							<div class="flex flex-col items-center">
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									Inactive Streak
								</dd>
								<dt class="mb-2 text-3xl font-semibold">{currentBookData.streaks.inactive.length}</dt>
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									{#if currentBookData.streaks.inactive.from.length > 0}
									<span class="text-gray-500 dark:text-gray-400">{currentBookData.streaks.inactive.from}</span>
									{/if}
									{#if currentBookData.streaks.inactive.to.length > 0}
									<span class="text-gray-500 dark:text-gray-400"> / {currentBookData.streaks.inactive.to}</span>
									{/if}
								</dd>
							</div>
							<div class="flex flex-col items-center">
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									Highest
								</dd>
								<dt class="mb-2 text-3xl font-semibold">{currentBookData.highest.value}</dt>
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									{currentBookData.highest.day}
								</dd>
							</div>
							<div class="flex flex-col items-center">
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">Lowest</dd>
								<dt class="mb-2 text-3xl font-semibold">{currentBookData.lowest.value}</dt>
								<dd class="text-[11px] text-gray-500 uppercase dark:text-gray-400">
									{currentBookData.lowest.day}
								</dd>
							</div>

							<Averages averages={currentBookData.averages} {isLoading} />
						</div>
					</div>
					<div class={'w-full col-span-3 p-2'}>
						<div class={'calendar h-full rounded-lg bg-white p-6'}>
							<ActivityCalendar
								{isLoading}
								{today}
								activity={currentBookData.activity}
								onSelect={handleSelectCurrentDay}
							/>
						</div>
					</div>
					<div class={'w-full col-span-3 p-2'}>
						<div class={'calendar h-full rounded-lg bg-white p-6 overflow-hidden p-4 shadow-md md:p-6 grid gap-4'}>
							{#each currentBookData.activityCalendar as calendar}
							<Calendar {calendar} mode={'md'} />
							{/each}
						</div>
					</div>
				</div>
			{:else}
				<div class="h-full rounded-lg bg-white p-6">No book selected</div>
			{/if}
		</div>
	</div>
</main>
