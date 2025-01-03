<script lang="ts">
	import '../../app.postcss'
	import { AppShell, initializeStores, Drawer, getDrawerStore } from '@skeletonlabs/skeleton'
	import Sidebar from '$components/sidebar/Sidebar.svelte'
	import SidebarSection from '$lib/components/sidebar/SidebarSection.svelte'

	let listItems = [
		{ title: 'General information', href: '/applications', icon: 'fa-info' },
		{ title: 'Applications', href: '/applications/application-list', icon: 'fa-list' },
	]

	initializeStores()

	const drawerStore = getDrawerStore()

	function drawerOpen(): void {
		drawerStore.open({})
	}
</script>

<Drawer width="300">
	<Sidebar>
		<SidebarSection {listItems}>
			<h5 class="ml-4 mb-3 font-semibold">Applications</h5>
		</SidebarSection>
	</Sidebar>
</Drawer>
<AppShell slotSidebarLeft="w-0 lg:w-64">
	<svelte:fragment slot="pageHeader">
		<div class="flex items-start">
			<button
				type="button"
				class="lg:hidden btn btn-sm fa fa-arrow-right variant-filled-primary m-2 mr-4"
				on:click={drawerOpen}
			>
				<span />
			</button>
		</div>
	</svelte:fragment>
	<svelte:fragment slot="sidebarLeft">
		<Sidebar>
			<SidebarSection {listItems}>
				<h5 class="ml-4 mb-3 font-semibold">Applications</h5>
			</SidebarSection>
		</Sidebar>
	</svelte:fragment>
	<slot />
</AppShell>

<style lang="postcss">
</style>
