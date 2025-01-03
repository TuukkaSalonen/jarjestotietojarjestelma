<script lang="ts">
	export let closeMenu: () => void
	import { auth } from '$stores/auth'
</script>

<div
	class="flex gap-4 flex-col md:flex-row bg-surface-100 pb-6 px-6 md:p-0 md:bg-transparent justify-center items-center"
>
	<!-- When logged in this should show My Applications etc -->
	<!-- Now this is only showing items when not logged in -->
	{#if $auth.isAuthenticated && $auth.user?.roles?.includes('union_admin')}
		<a
			on:click={closeMenu}
			class="btn p-0 text-primary-900 hover:text-primary-700 transition-colors"
			href="/associations">Associations</a
		>
		<a
			on:click={closeMenu}
			class="btn p-0 text-primary-900 hover:text-primary-700 transition-colors"
			href="/applications">Applications</a
		>
	{/if}
	{#if $auth.isAuthenticated}
		<a
		on:click={closeMenu}
		class="btn p-0 text-primary-900 hover:text-primary-700 transition-colors"
		href="/new-application">New Application</a
		>
	{/if}
	{#if !$auth.isAuthenticated}
		<a
			on:click={closeMenu}
			class="btn p-0 text-primary-900 hover:text-primary-700 transition-colors"
			href="/register">Register</a
		>
	{/if}
	<a
		on:click={closeMenu}
		class="btn p-0 text-primary-900 hover:text-primary-700 transition-colors"
		href="/about-us">About Us</a
	>
</div>
