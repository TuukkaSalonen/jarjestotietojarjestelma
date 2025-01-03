<script lang="ts">
	import { enhance } from '$app/forms'
	import { onMount } from 'svelte'

	/** @type {import('./$types').ActionData} */
	export let form: any

	onMount(() => {
		const form = document.querySelector('form')!

		form.addEventListener('submit', (e) => {
			e.preventDefault()
			let confirm_message = document.getElementById('confirm-message')!
			let form_div = document.getElementById('formDiv')!
			confirm_message.style.display = 'block'
			form_div.style.display = 'none'
		})
	})
</script>

<div class="container h-full mx-auto flex justify-center items-center">
	<div class="card p-8 px-10 space-y-10 text-center lg:mt-6 lg:min-w-max lg:w-5/12">
		<h2 class="text-3xl font-bold">Registration form</h2>
		<div class="space-y-5 text-left flex flex-col items-center" id="formDiv">
			<p class="px-5 pb-5">Register an association by filling out this form.</p>
			<form method="POST" id="association-application" class="w-full" use:enhance>
				<label class="label">
					<span>Association name:</span>
					<input
						class="input rounded-lg"
						id="association_name"
						name="association_name"
						type="text"
						maxlength="250"
						required
					/>
				</label>
				<label class="label pt-4">
					<span>Association website URL:</span>
					<input
						class="input rounded-lg"
						id="association_website_url"
						name="association_website_url"
						type="url"
						maxlength="250"
						required
					/>
				</label>
				<label class="label pt-4">
					<span>Contact person:</span>
					<input
						class="input rounded-lg"
						id="contact_person"
						name="contact_person"
						type="text"
						maxlength="250"
						required
					/>
				</label>
				<label class="label pt-4">
					<span>Email:</span>
					<input
						class="input rounded-lg"
						id="email"
						name="email"
						type="email"
						maxlength="250"
						required
					/>
				</label>
				<label class="label pt-4">
					<span>Reason for application and other information:</span>
					<textarea
						class="textarea"
						rows="6"
						id="information"
						name="information"
						maxlength="2000"
						required
					/>
				</label>
				<div class="flex justify-center">
					<button type="reset" class="mt-6 mx-6 btn variant-soft">Clear</button>
					<button type="submit" class="mt-6 mx-6 btn variant-filled-primary">Submit</button>
				</div>
			</form>
		</div>
		{#if form?.success}
			<p id="confirm-message" class="py-4" style="display: none">
				Application has been successfully submitted and is under review.
			</p>
		{:else}
			<p id="confirm-message" class="py-4" style="display: none">Failed to submit application!</p>
		{/if}
	</div>
</div>

<style lang="postcss">
</style>
