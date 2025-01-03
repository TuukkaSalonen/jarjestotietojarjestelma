<script lang="ts">
	import { enhance } from '$app/forms'
	import { FileDropzone } from '@skeletonlabs/skeleton'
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
		<div class="flex flex-row">
			<a href="/new-application" type="button" class="btn variant-filled-secondary"
				><i class="fa-solid fa-arrow-left fa-sm" />
				<span>Back</span></a
			>
			<h2 class="text-3xl font-bold ml-4 lg:pl-8">Default Application</h2>
		</div>
		<div class="space-y-5 text-left flex flex-col items-center" id="formDiv">
			<p class="px-5 pb-5">Example info text.</p>
			<form method="POST" id="association-account-application" class="w-full" use:enhance>
				<label class="label">
					<span>Title:</span>
					<input class="input rounded-lg" id="name" name="name" type="text" required />
				</label>
				<label class="label pt-4">
					<span>Free Word:</span>
					<textarea
						class="textarea"
						rows="6"
						id="free_word"
						name="reason-for-application"
						required
					/>
				</label>
				<span>Attachment(s):</span>
				<FileDropzone name="files" id="files" type="file">
					<svelte:fragment slot="lead"
						><i class="fa-solid fa-file-arrow-up fa-2xl" /></svelte:fragment
					>
					<svelte:fragment slot="message"
						>Supported formats: JPEG, PNG, PDF, PSD, Word</svelte:fragment
					>
				</FileDropzone>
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
