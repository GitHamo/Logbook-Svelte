<script lang="ts">
	import Calendar from '$lib/components/Calendar.svelte';
	import componentDataJson from '$lib/samples/activity-calendar.json';
	import { onMount } from 'svelte';

	let calendars: Calendars.YearlyCalendar[] = [];
	let loading: boolean = true;
	let error: string = '';
	const calendarMode: Calendars.Mode = 'mini';

	onMount(async () => {
		try {
			calendars = componentDataJson;
		} catch (e) {
			error = `Failed to load component data: ${e instanceof Error ? e.message : 'Unknown error'}`;
			console.error(e);
		} finally {
			loading = false;
		}
	});
</script>

<main class="mx-auto max-w-6xl p-4 md:p-6">
	<h1 class="mb-6 text-2xl font-bold text-gray-800">Activity Calendar</h1>

	<div class="overflow-hidden rounded-lg bg-white p-4 shadow-md md:p-6 grid gap-4">
		{#each calendars as calendar}
		<Calendar {calendar} mode={calendarMode} />
		{/each}
	</div>
</main>
