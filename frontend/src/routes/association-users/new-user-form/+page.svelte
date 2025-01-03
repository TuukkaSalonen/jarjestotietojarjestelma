<script lang="ts">
	import { onMount } from 'svelte'

	/** @type {import('./$types').ActionData} */
	export let form: any

	onMount(() => {
		const form = document.querySelector('form')!

		form.addEventListener('submit', (e) => {
			e.preventDefault()
			let confirm_message = document.getElementById('confirm-message')!
			confirm_message.style.display = 'block'
			form.reset()
			window.setTimeout(() => (confirm_message.style.display = 'none'), 4000)
		})
	})
</script>

<div class="container h-full mx-auto flex justify-center items-center">
	<div class="card p-8 px-10 space-y-10 text-center lg:mt-6 lg:min-w-max lg:w-5/12">
		<div class="flex flex-row">
			<a href="/association-users" type="button" class="btn variant-filled-secondary"
				><i class="fa-solid fa-arrow-left fa-sm" />
				<span>Back</span></a
			>
			<h2 class="text-3xl font-bold ml-4">Add a new association user</h2>
		</div>
		<div class="space-y-5 text-left flex flex-col items-center" id="formDiv">
			<form method="POST" id="new-association-user" class="w-full">
				<label class="label">
					<span>Username:</span>
					<input class="input rounded-lg" id="username" name="username" type="text" required />
				</label>
				<label class="label pt-4">
					<span>Email:</span>
					<input class="input rounded-lg" id="email" name="email" type="email" required />
				</label>
				<label class="label pt-4">
					<span>First name:</span>
					<input class="input rounded-lg" id="firstName" name="firstName" type="text" required />
				</label>
				<label class="label pt-4">
					<span>Last name:</span>
					<input class="input rounded-lg" id="lastName" name="lastName" type="text" required />
				</label>
				<div class="flex justify-center">
					<button type="reset" class="mt-6 mx-6 btn variant-soft">Clear</button>
					<button type="submit" class="mt-6 mx-6 btn variant-filled-primary">Add user</button>
				</div>
			</form>
		</div>
		<p id="confirm-message" class="py-4" style="display: none">
			User has been successfully added to the association.
		</p>
	</div>
</div>

<style lang="postcss">
</style>
