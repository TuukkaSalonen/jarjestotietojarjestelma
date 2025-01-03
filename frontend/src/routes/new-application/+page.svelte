<script lang="ts">
	import ListItem from '$components/ListItem.svelte'
</script>

<div class="h-full flex flex-col items-center">
	<div class="space-y-4 lg:space-y-8 text-end flex flex-col items-center md:w-4/5 lg:w-3/5">
		<h2 class="h2 mt-6">Select Application Type</h2>
		<p class="px-5 pb-5">
			Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce dignissim vel risus in tempor.
		</p>
		<div class="card py-1 px-2 h-full w-full">
			<nav class="list-nav">
				<ul>
					<ListItem
						href={'/new-application/application-form'}
						title="Default Application"
						status=""
						infoText={'New Default Application'}
					/>
					<ListItem
						href={'/new-application'}
						title="Type X Application"
						status=""
						infoText={'New Type X Application'}
					/>
				</ul>
			</nav>
		</div>
	</div>
</div>
