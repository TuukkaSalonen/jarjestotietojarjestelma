<script lang="ts">
	import { createSearchStore, searchHandler } from '$stores/search'
	import { onDestroy } from 'svelte'
	import type { PageData } from './$types'
	import ListItem from '$components/ListItem.svelte'
	import { auth } from '../../stores/auth'
	export let data: PageData

	type Association = {
		id: number
		name: string
		description: string
	}

	let searchAssociations: Association[] = []

	function updateSearchAssociations() {
		if (Array.isArray(data.associations)) {
			searchAssociations = data.associations.map((association: Association) => ({
				...association,
				searchTerms: `${association.name} ${association.description}`,
			}))
		}
	}

	function sortAssociationsByName() {
		searchAssociations.sort((a, b) => a.name.localeCompare(b.name))
	}

	updateSearchAssociations()
	sortAssociationsByName()

	$: if (data && Array.isArray(data.associations)) {
		updateSearchAssociations()
		sortAssociationsByName()
	}

	const searchStore = createSearchStore(searchAssociations)

	const unsubscribe = searchStore.subscribe((model) => searchHandler(model))

	onDestroy(() => {
		unsubscribe()
	})
</script>

<div class="h-full flex flex-col items-center">
	<div class="space-y-4 lg:space-y-8 text-end flex flex-col items-center md:w-4/5 lg:w-3/5">
		{#if $auth.user?.roles.includes('union_admin')}
			<h2 class="h2 mt-6">Associations</h2>
			<div class="w-3/4">
				<input
					class="input"
					type="search"
					placeholder="Search..."
					bind:value={$searchStore.search}
				/>
			</div>
			<div class="card pt-2 px-2 h-full w-full">
				<nav class="list-nav">
					{#if data.associations && data.associations.length === 0}
						<li class="flex flex-col w-screen md:w-full lg:mr-48 px-4 py-2 items-center">
							<span class="lg:mr-12">There are no associations</span>
						</li>
						<hr class="solid" />
					{:else}
						<ul>
							{#each $searchStore.filtered as association}
								<ListItem
									href={`/associations/${association.id}`}
									title={association.name}
									status=""
									infoText={'View association info'}
								/>
							{/each}
						</ul>
					{/if}
				</nav>
			</div>
		{:else}
			<h2 class="h2 mt-6">Insufficient authorization</h2>
		{/if}
	</div>
</div>
