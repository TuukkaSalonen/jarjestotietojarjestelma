<script lang="ts">
	export let title: string
	export let infoText: string
	export let href: string
	// status can be 'accepted', 'todo' or 'waiting'
	export let status: string

	let badgeVariant: string
	let badgeText: string
	if (status === 'accepted') {
		badgeVariant = 'variant-filled-success'
		badgeText = 'Accepted'
	} else if (status === 'todo') {
		badgeVariant = 'variant-filled-error'
		badgeText = 'TODO'
	} else if (status === 'waiting') {
		badgeVariant = 'variant-filled-warning'
		badgeText = 'Waiting'
	} else {
		badgeVariant = ''
		badgeText = ''
	}
</script>

<li class="flex flex-col w-screen md:w-full">
	<a {href} class="justify-between">
		<div class="flex">
			<span>{title}</span>
		</div>
		<div class="flex">
			<span class="badge {badgeVariant} lg:w-36 md:mr-12">{badgeText}</span>
			<span class="hidden md:flex">{infoText}</span>
			<span class="badge fa fa-arrow-right" />
		</div>
	</a>
</li>
<hr class="solid" />

<style lang="postcss">
	hr:last-of-type {
		display: none;
	}
</style>
