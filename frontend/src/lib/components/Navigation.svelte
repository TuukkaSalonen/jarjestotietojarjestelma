<script lang="ts">
	import { onMount } from 'svelte'
	import MenuItems from '$components/MenuItems.svelte'
	import ProfileMenu from './ProfileMenu.svelte'
	import { AppBar } from '@skeletonlabs/skeleton'
	import { auth } from '$stores/auth'

	let showMenu: boolean = false

	function toggleMenu(event: MouseEvent): void {
		event.stopPropagation() // Prevent the click from reaching the global click listener
		showMenu = !showMenu
	}

	function closeMenu(): void {
		showMenu = false
	}

	function handleLogin(): void {
		auth.login()
	}

	function handleLogout(): void {
		auth.logout()
	}

	onMount(() => {
		function handleClickOutside(event: MouseEvent): void {
			if (!(event.target instanceof Element && event.target.closest('nav'))) {
				showMenu = false
			}
		}

		window.addEventListener('click', handleClickOutside)

		return () => {
			window.removeEventListener('click', handleClickOutside)
		}
	})
</script>

<AppBar class="px-6 md:px-10 shadow-xl">
	<svelte:fragment slot="lead">
		<!-- Logo -->
		<div class="navbar__title text-primary-600 text-2xl font-bold"><a href="/">JTJ.fi</a></div>
	</svelte:fragment>
	<svelte:fragment slot="trail">
		<!-- Menu for mobile -->
		<div
			class={`${
				showMenu ? 'slide-down-show' : 'slide-down'
			} md:hidden absolute top-16 left-0 w-full shadow-xl`}
		>
			<MenuItems {closeMenu} />
		</div>
		<nav>
			<!-- Menu for desktop -->
			<div class="flex gap-2 md:gap-3">
				<div class="hidden md:flex">
					<MenuItems {closeMenu} />
				</div>
				{#if $auth.loading && !$auth.isAuthenticated}
					<div class="btn py-0 px-2 md:px-0 md:pl-4 w-3">
						<i class="fa fa-spinner fa-spin" aria-hidden="true" style="pointer-events: none;" />
					</div>
				{:else if $auth.isAuthenticated}
					<ProfileMenu logout={handleLogout} {closeMenu} />
				{:else}
					<!--"/login"-->
					<div
						role="button"
						tabindex="0"
						on:click={handleLogin}
						on:keydown={(e) => {
							if (e.key === 'Enter') handleLogin()
						}}
						class="btn btn-sm variant-filled-primary ml-4"
					>
						<i class="fa fa-sign-in" aria-hidden="true" style="pointer-events: none;" /><span
							aria-hidden="true"
							style="pointer-events: none;">Login</span
						>
					</div>
				{/if}
				<!-- Button for mobile -->
				<button on:click={toggleMenu} class="md:hidden px-3 w-12 mt-[2px]">
					{#if showMenu}
						<i class="fa fa-times text-secondary-900 text-2xl" aria-hidden="true" />
					{:else}
						<i class="fa fa-bars text-secondary-900 text-2xl" aria-hidden="true" />
					{/if}
				</button>
			</div>
		</nav>
	</svelte:fragment>
</AppBar>

<style>
	.slide-down {
		transition: max-height 0.2s ease;
		max-height: 0;
		overflow: hidden;
	}
	.slide-down-show {
		transition: max-height 0.4s ease;
		max-height: 500px;
		overflow: hidden;
	}
</style>
