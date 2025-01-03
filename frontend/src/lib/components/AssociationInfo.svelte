<script lang="ts">
	import { auth } from '$stores/auth'

	export let data: any
</script>

<div class="container my-24 mx-auto flex justify-center">
	{#if $auth.user?.roles && ($auth.user?.roles.includes('union_admin') || $auth.user?.association.id === data.association.id)}
		<div class="card p-8">
			<header class="card-header flex justify-between">
				{#if $auth.user?.roles && $auth.user?.roles.includes('union_admin')}
					<a href="/associations" type="button" class="btn variant-soft-secondary"
						><i class="fa-solid fa-arrow-left fa-sm" />
						<span>Back</span></a
					>
					<a
						href="/associations/{data.association.id}/edit"
						type="button"
						class="btn variant-filled-primary"
					>
						<i class="fa-regular fa-pen-to-square fa-sm" />
						<span>Edit</span>
					</a>
					<a
						href="/association-users/{data.association.id}"
						type="button"
						class="btn variant-filled-primary"
					>
						<i class="fa-regular fa-address-book fa-sm" />
						<span>Users</span>
					</a>
				{:else}
					<a href="/" type="button" class="btn variant-soft-secondary"
						><i class="fa-solid fa-arrow-left fa-sm" />
						<span>Back</span></a
					>
					{#if $auth.user?.roles && $auth.user?.roles.includes('association_admin')}
						<a
							href="/associations/{data.association.id}/edit"
							type="button"
							class="btn variant-filled-primary"
						>
							<i class="fa-regular fa-pen-to-square fa-sm" />
							<span>Edit</span>
						</a>
						<a href="/association-users" type="button" class="btn variant-filled-primary">
							<i class="fa-regular fa-address-book fa-sm" />
							<span>Users</span>
						</a>
					{/if}
				{/if}
			</header>
			<section class="p-10">
				<div class="space-y-6 flex flex-col max-w-md">
					<hr />
					<h2 class="h2 text-primary-900">{data.association.name}</h2>
					<div class="grid grid-cols-2 gap-4">
						<p class="text-secondary-600">Description:</p>
						<p class="text-primary-900">{data.association.description}</p>
						<p class="text-secondary-600">Address:</p>
						<p class="text-primary-900">{data.association.address}</p>
						<p class="text-secondary-600">Email:</p>
						<p class="text-primary-900">{data.association.email}</p>
						<p class="text-secondary-600">Website:</p>
						<a href={data.association.website} target="_blank">{data.association.website}</a>
					</div>
					{#if data?.association?.management && data?.association?.management.length !== 0}
						<hr />
						<div>
							<h3 class="h3 text-primary-900">Board Members and Functionaries:</h3>
							<ul class="mt-4 space-y-4">
								{#each data?.association?.management as member}
									<li class="grid grid-cols-2 gap-4">
										<span class="flex-auto">
											<dt>{member.name}</dt>
											<dd class="text-secondary-600">{member.role}</dd>
										</span>
										<span>
											<a href="mailto:{member.email}">{member.email}</a>
										</span>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</div>
			</section>
		</div>
	{:else}
		<h2 class="h2 mt-6">Insufficient authorization</h2>
	{/if}
</div>
