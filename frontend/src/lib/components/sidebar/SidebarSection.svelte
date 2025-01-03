<script lang="ts">
	import { getDrawerStore } from '@skeletonlabs/skeleton'

	const drawerStore = getDrawerStore()

	function drawerClose(): void {
		drawerStore.close()
	}

	// See usage example in frontend\src\routes\register\+layout.svelte
	export let listItems: any[] = []
</script>

<slot />
<nav class="list-nav w-full">
	<ul class="pb-4">
		{#each listItems as listItem}
			<li>
				<a href={listItem.href} on:click={drawerClose}>
					<i class="fa {listItem.icon} text-primary-600 w-4 text-start" />
					<span class="flex-auto text-primary-900 hover:text-primary-700 transition-colors"
						>{listItem.title}</span
					>
				</a>
			</li>
		{/each}
	</ul>
</nav>
<hr class="pb-4" />

<style lang="postcss">
</style>
