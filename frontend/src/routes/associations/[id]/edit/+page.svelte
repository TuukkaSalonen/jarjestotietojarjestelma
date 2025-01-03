<script lang="ts">
	import { goto } from '$app/navigation'
	import { enhance } from '$app/forms'
	import type { SubmitFunction } from '@sveltejs/kit'
	import { slide } from 'svelte/transition'
	import { addToast } from '$stores/notifications'
	import { auth } from '$stores/auth'

	type FormData = {
		success: boolean
		message: Record<string, string>
	}

	type Data = {
		association: {
			id: string
			name: string
			description: string
			chairperson: string
			address: string
			email: string
			website: string
			management: {
				name: string
				role: string
				email: string
			}[]
		}
	}

	/** @type {import('./$types').PageData} */
	export let data: Data
	/** @type {import('./$types').ActionData} */
	export let form: FormData

	let loading = false

	const editAssociation: SubmitFunction = () => {
		loading = true

		return async ({ update, result }) => {
			loading = false
			await update({ reset: false })

			if ('data' in result && result.data?.success) {
				goto(`/associations/${data.association.id}`)
				addToast({
					message: 'Association updated successfully',
					type: 'success',
					dismissible: true,
					timeout: 5000,
				})
			} else if ('data' in result && result.data?.success === false) {
				addToast({ message: result.data.message, type: 'error', dismissible: true, timeout: 5000 })
			}
		}
	}

	let name = data.association.name ?? ''
	let description = data.association.description ?? ''
	let address = data.association.address ?? ''
	let email = data.association.email ?? ''
	let website = data.association.website ?? ''
	let management = data.association.management ?? []

	const handleDeleteMember = (index: number) => {
		management.splice(index, 1)
		management = management
	}

	const handleAddMember = () => {
		management = [...management, { name: '', role: '', email: '' }]
	}
</script>

<div class="container h-full mx-auto flex justify-center items-center">
	{#if $auth.user?.roles && ($auth.user?.roles.includes('union_admin') || ($auth.user?.roles.includes('association_admin') && $auth.user?.association.id === parseInt(data.association.id)))}
		<div class="card my-24 p-8 px-10 space-y-10 text-center lg:mt-6 lg:min-w-max lg:w-5/12">
			<header class="card-header flex justify-start p-0">
				<a
					href="/associations/{data.association.id}"
					type="button"
					class="btn variant-soft-secondary"
					><i class="fa-solid fa-arrow-left fa-sm" />
					<span>Back</span></a
				>
			</header>
			<h2 class="text-3xl font-bold">Edit Association</h2>
			<div class="space-y-5 text-left flex flex-col items-center">
				<form method="POST" use:enhance={editAssociation} class="w-full">
					<div class="space-y-4">
						<label class="label pt-4">
							<span>Association name:</span>
							<input
								class="input rounded-lg"
								type="text"
								placeholder="Association name"
								required
								name="name"
								bind:value={name}
							/>
						</label>
						<label class="label pt-4">
							<span>Description:</span>
							<textarea
								class="textarea"
								rows="4"
								placeholder="Description"
								required
								name="description"
								bind:value={description}
							/>
						</label>
						<label class="label pt-4">
							<span>Address:</span>
							<input
								class="input rounded-lg"
								type="text"
								placeholder="Address"
								required
								name="address"
								bind:value={address}
							/>
						</label>
						<label class="label pt-4">
							<span>Email:</span>
							<input
								class="input rounded-lg"
								type="email"
								placeholder="Email"
								required
								name="email"
								bind:value={email}
							/>
						</label>
						<label class="label pt-4">
							<span>Website:</span>
							<input
								class="input rounded-lg"
								placeholder="Website"
								required
								name="website"
								bind:value={website}
							/>
						</label>
						<div class="pt-4 space-y-6">
							<h3 class="h3 text-primary-900">Board Members and Functionaries:</h3>
							{#each management as member, index}
								<div class="grid grid-col p-4 rounded-md border border-primary-200">
									<button
										on:click={() => handleDeleteMember(index)}
										type="button"
										class="btn variant-soft-secondary justify-self-end"
										><i class="fa-solid fa-trash" /></button
									>
									<div transition:slide>
										<label class="label pt-4">
											<span>Name:</span>
											<input
												class="input rounded-lg"
												type="text"
												placeholder="Name"
												required
												name={`management[${index}].name`}
												bind:value={member.name}
											/>
										</label>
										<label class="label pt-4">
											<span>Position:</span>
											<input
												class="input rounded-lg"
												type="text"
												placeholder="Position"
												required
												name={`management[${index}].role`}
												bind:value={member.role}
											/>
										</label>
										<label class="label pt-4">
											<span>Email:</span>
											<input
												class="input rounded-lg"
												type="email"
												placeholder="Email"
												required
												name={`management[${index}].email`}
												bind:value={member.email}
											/>
										</label>
									</div>
								</div>
							{/each}
							<button on:click={handleAddMember} type="button" class="btn variant-soft-secondary">
								<span><i class="fa-solid fa-plus" /></span>
								<span>Add</span>
							</button>
						</div>
						<div class="flex justify-center">
							<button
								aria-busy={loading}
								disabled={loading}
								type="submit"
								class="mt-6 mx-6 btn variant-filled-primary"
								>Save changes
							</button>
						</div>
					</div>
				</form>
			</div>
		</div>
	{:else}
		<h2 class="h2 mt-6">Insufficient authorization</h2>
	{/if}
</div>
