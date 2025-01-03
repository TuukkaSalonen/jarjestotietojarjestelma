<script lang="ts">
	import { auth } from '$stores/auth'
	import { popup } from '@skeletonlabs/skeleton'
	import type { PopupSettings } from '@skeletonlabs/skeleton'

	let popupSettings: PopupSettings = {
		event: 'click',
		target: 'profilePopup',
		placement: 'bottom',
	}

	export let logout: (event: MouseEvent) => void
	export let closeMenu: () => void

	let user = $auth.user ?? {
		firstName: 'Firstname',
		lastName: 'Lastname',
		email: 'user@example.com',
	}
</script>

<button class="btn py-0 px-2 md:px-0 md:pl-4 w-5" use:popup={popupSettings} on:click={closeMenu}>
	<i
		class="fa fa-user-circle text-primary-600 text-2xl"
		aria-hidden="true"
		style="pointer-events: none;"
	/>
</button>

<div class="card p-4 bg-surface shadow-lg" data-popup="profilePopup">
	<div class="space-y-4">
		<div class="flex flex-row gap-4 px-4 py-2">
			<div class="self-center">
				<i
					class="fa fa-user-circle fa-2x text-primary-600"
					aria-hidden="true"
					style="pointer-events: none;"
				/>
			</div>
			<div class="flex flex-col">
				<span class="text-primary-900">{user.firstName} {user.lastName}</span>
				<span class="text-primary-400">{user.email}</span>
			</div>
		</div>
		<hr class="opacity-50" />
		<nav class="list-nav">
			<ul>
				<li>
					<a href="/profile/{$auth.user?.id}">
						<i class="fa fa-cog text-primary-600 w-6 text-center" aria-hidden="true" />
						<span class="flex-auto text-primary-900 hover:text-primary-700 transition-colors"
							>Profile Settings</span
						>
					</a>
				</li>
				{#if !user.roles.includes("union_admin")}
				<li>
					<a href="/associations/{$auth?.user?.association?.id}">
						<i class="fa fa-users text-primary-600 w-6 text-center" aria-hidden="true" />
						<span class="flex-auto text-primary-900 transition-colors">Association</span>
					</a>
				</li>
				{#if user.roles.includes("association_admin")}
					<li>
						<a href="/association-users">
							<i class="fa fa-address-book text-primary-600 w-6 text-center" aria-hidden="true" />
							<span class="flex-auto text-primary-900 transition-colors">Association Users</span>
						</a>
					</li>
				{/if}
				{/if}
			</ul>
		</nav>
		<hr class="opacity-50" />
		<div>
			<a href="/">
				<div
					role="button"
					tabindex="0"
					on:click={logout}
					on:keydown={(e) => {
						if (e.key === 'Enter') logout(e)
					}}
					class="btn btn-sm variant-soft-error flex"
				>
					<i class="fa fa-sign-out" aria-hidden="true" style="pointer-events: none;" />
					<span class="transition-colors" style="pointer-events: none;">Sign out</span>
				</div>
			</a>
		</div>
	</div>
</div>
