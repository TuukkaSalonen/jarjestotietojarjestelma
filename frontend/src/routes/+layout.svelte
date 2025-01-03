<script lang="ts">
	import '../app.postcss'
	import Navigation from '$lib/components/Navigation.svelte'
	import { AppShell } from '@skeletonlabs/skeleton'

	// Floating UI for Popups
	import { computePosition, autoUpdate, flip, shift, offset, arrow } from '@floating-ui/dom'
	import { storePopup } from '@skeletonlabs/skeleton'
	import Toasts from '$components/Toasts.svelte'

	import { auth } from '$stores/auth'
	import { onMount } from 'svelte'

	storePopup.set({ computePosition, autoUpdate, offset, shift, flip, arrow })

	onMount(() => {
		auth.checkAuthStatus()
	})
</script>

<Toasts />

<!-- App Shell -->
<!-- Main.svelte -->
<AppShell>
	<svelte:fragment slot="header">
		<Navigation />
	</svelte:fragment>
	<!-- Page Route Content -->
	<slot />
	<!-- We may want to have a footer. -->
</AppShell>
