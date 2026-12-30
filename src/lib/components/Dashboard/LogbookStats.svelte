<script lang="ts">

	type ActivityStreak = {
		from: string;
		to: string;
		length: number;
	};

	type ActivityDay = {
		day: string;
		value: number | boolean;
	};

	// interface BookData {
	// 	averages: number[];
	// 	highest: ActivityDay;
	// 	lowest: ActivityDay;
	// 	streaks: {
	// 		active: ActivityStreak;
	// 		inactive: ActivityStreak;
	// 	};
	// }

	let averages = $state<number[]>([]);
	let highest = $state<ActivityDay>({
		value: 0,
		day: '',
	});
	let lowest = $state<ActivityDay>({
		value: 0,
		day: '',
	});
	let activeStreak = $state<ActivityStreak>({
		from: '',
		to: '',
		length: 0,
	});
	let inactiveStreak = $state<ActivityStreak>({
		from: '',
		to: '',
		length: 0
	});

</script>



<div class="w-full">
  <div class="flex flex-wrap gap-4">
    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Active Streak</p>
      <p class="text-xs text-gray-500">{currentBookData.streaks.active.from}/{currentBookData.streaks.active.to}</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">3,1</span>
        <span class="text-xs text-green-700 bg-green-300/60 px-2 py-0.5 rounded-full">+524k</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Inactive Streak</p>
      <p class="text-xs text-gray-500">Transactions</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">23</span>
        <span class="text-xs text-gray-500 bg-white/60 px-2 py-0.5 rounded-full">-4k</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Highest</p>
      <p class="text-xs text-gray-500">Funds</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">19,2</span>
        <span class="text-xs text-green-700 bg-green-300/60 px-2 py-0.5 rounded-full">+21k</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Lowest</p>
      <p class="text-xs text-gray-500">Next to process</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">110</span>
        <span class="text-xs text-green-700 bg-green-300/60 px-2 py-0.5 rounded-full">+524k</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Average</p>
      <p class="text-xs text-gray-500">Statements</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">98,5k</span>
        <span class="text-xs text-green-700 bg-green-300/60 px-2 py-0.5 rounded-full">+25%</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Per day</p>
      <p class="text-xs text-gray-500">Reviews</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">42</span>
        <span class="text-xs text-gray-500 bg-white/60 px-2 py-0.5 rounded-full">-8%</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Per week</p>
      <p class="text-xs text-gray-500">This month</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">12,4k</span>
        <span class="text-xs text-green-700 bg-green-300/60 px-2 py-0.5 rounded-full">+3%</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Per month</p>
      <p class="text-xs text-gray-500">Risk checks</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">7</span>
        <span class="text-xs text-gray-500 bg-white/60 px-2 py-0.5 rounded-full">0%</span>
      </div>
    </div>

    <div class="flex-1 min-w-[140px] max-w-[calc(50%-0.5rem)] lg:max-w-[calc(25%-0.75rem)] bg-green-200/80 rounded-2xl p-4">
      <p class="text-sm text-gray-700">Per Year</p>
      <p class="text-xs text-gray-500">Risk checks</p>
      <div class="mt-4 flex items-end justify-between">
        <span class="text-2xl font-semibold text-gray-900">7</span>
        <span class="text-xs text-gray-500 bg-white/60 px-2 py-0.5 rounded-full">0%</span>
      </div>
    </div>
  </div>
</div>
