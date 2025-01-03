<script>
	import { auth } from '$stores/auth'

	const user = $auth.user
</script>

<div class="container my-24 mx-auto flex justify-center">
	<div class="card p-8">
		<section class="p-10">
			<div class="space-y-6 flex flex-col max-w-md">
				<h2 class="h3 text-primary-900">Your information</h2>
				<hr />
				{#if user}
					<div class="grid grid-cols-2 gap-4">
						<p class="text-secondary-600">Name:</p>
						<p class="text-primary-900">{user.firstName} {user.lastName}</p>
						<p class="text-secondary-600">Username:</p>
						<p class="text-primary-900">{user.username}</p>
						<p class="text-secondary-600">Email:</p>
						<p class="text-primary-900">{user.email}</p>
						{#if !user?.roles.includes('union_admin')}
						<p class="text-secondary-600">Association:</p>
						<p class="text-primary-900">{user.association?.name}</p>
						{/if}
					</div>
				{/if}
			</div>
		</section>
	</div>
</div>
