<script lang="ts">
	import { createSearchStore, searchHandler } from '$stores/search'
	import { onDestroy } from 'svelte'
	import type { PageData } from './$types'
	import ListItem from '$components/ListItem.svelte'

	export let data: PageData

	type Application = {
		id: number
		application_name: string
		application_data: object
		send_date: string
		status: string
		association: {
			id: number
			name: string
		}
	}

	let searchApplications: Application[] = []

	function updateSearchApplications() {
		if (Array.isArray(data.applications)) {
			searchApplications = data.applications.map((application: Application) => ({
				...application,
				searchTerms: `${application.application_name} ${application.status}`,
			}))
		}
	}

	updateSearchApplications()

	$: if (data && Array.isArray(data.applications)) {
		updateSearchApplications()
	}

	const searchStore = createSearchStore(searchApplications)

	const unsubscribe = searchStore.subscribe((model) => searchHandler(model))

	onDestroy(() => {
		unsubscribe()
	})
</script>

<div class="h-full flex flex-col items-center">
	<div class="space-y-4 lg:space-y-8 text-end flex flex-col items-center w-screen lg:w-3/5">
		<h2 class="h2 mt-6">Applications</h2>
	</div>
	<div class="w-2/4 mt-6">
		<input class="input" type="search" placeholder="Search..." bind:value={$searchStore.search} />
	</div>
	<div class="pt-2 px-2 h-full md:w-4/5 lg:w-3/5">
		<h3 class="h3 mt-6 ml-4">TODO</h3>
		<div class="space-y-4 lg:space-y-6 mt-4 flex flex-col items-center w-full">
			<div class="card py-1 px-2 h-full w-full">
				<nav class="list-nav">
					{#if $searchStore.filtered.length === 0}
						<li class="flex flex-col w-screen md:w-full lg:mr-48 px-4 py-2">
							<span class="lg:mr-12">There are no applications</span>
						</li>
					{:else}
						<ul>
							{#each $searchStore.filtered as application}
								{#if application.status === 'Pending'}
									<ListItem
										href={'/applications'}
										title={application.application_name}
										status="todo"
										infoText={'Open Application'}
									/>
								{/if}
								{#if application.status === 'Returned'}
									<ListItem
										href={'/applications'}
										title={application.application_name}
										status="waiting"
										infoText={'Open Application'}
									/>
								{/if}
							{/each}
						</ul>
					{/if}
				</nav>
			</div>
		</div>
		<h3 class="h3 mt-6 ml-4">READY</h3>
		<div class="space-y-4 lg:space-y-6 mt-4 flex flex-col items-center lg:w-full">
			<div class="card py-1 px-2 h-full w-full">
				<nav class="list-nav">
					<ul>
						{#if $searchStore.filtered.length === 0}
							<li class="flex flex-col w-screen md:w-full lg:mr-48 px-4 py-2">
								<span class="lg:mr-12">There are no applications</span>
							</li>
						{:else}
							<ul>
								{#each $searchStore.filtered as application}
									{#if application.status === 'Accepted'}
										<ListItem
											href={'/applications'}
											title={application.application_name}
											status="accepted"
											infoText={'Open Application'}
										/>
									{/if}
								{/each}
							</ul>
						{/if}
					</ul>
				</nav>
			</div>
		</div>
	</div>
</div>
