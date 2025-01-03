<script lang="ts">
	import type { PageData } from './$types'
	import { auth } from '../../stores/auth'

	export let data: PageData

	type User = {
		username: string
		firstName: string
		lastName: string
		email: string
	}

	const users: User[] = data.users.map((user: User) => ({
		...user,
	}))

	//TODO: Implement user editing and deletion
	export let editUser: (event: MouseEvent) => void
	export let deleteUser: (event: MouseEvent) => void
</script>

<div class="h-full flex flex-col items-center">
	<div class="space-y-4 lg:space-y-6 flex flex-col items-center lg:w-2/5">
		{#if $auth.user?.roles.includes('association_admin')}
			<h2 class="h2 mt-6">Association Users</h2>
			<div class="flex mt-8 space-x-4">
				<a href="/association-users/new-user-form">
					<div role="button" tabindex="0" class="btn btn-sm variant-filled-primary flex">
						<i class="fa fa-user-plus" />
						<span class="transition-colors" style="pointer-events: none;">Add new user</span>
					</div>
				</a>
			</div>
			<div class="card h-full w-full">
				<ul class="list mt-1">
					{#each users as user}
						<li class="flex w-screen md:w-full space-x-4 px-4">
							<span class="flex w-full justify-self-center ml-2">{user.username}</span>
							<span class="flex w-full justify-self-center ml-2"
								>{user.firstName} {user.lastName}</span
							>
							<span class="flex w-full justify-self-center ml-2">{user.email}</span>
							<div class="btn-group variant-filled-primary min-w-min">
								<button on:click={editUser} class="fa fa-user-pen variant-filled-primary" />
								<button on:click={deleteUser} class="fa fa-user-xmark variant-soft-error" />
							</div>
						</li>
						<hr class="solid" />
					{/each}
					<li />
				</ul>
			</div>
		{:else if $auth.user?.roles.includes('union_admin')}
			<h2 class="h2 mt-6">Admin user not in an association</h2>
		{:else}
			<h2 class="h2 mt-6">Insufficient authorization</h2>
		{/if}
	</div>
</div>

<style lang="postcss">
	hr:last-of-type {
		display: none;
	}
</style>
