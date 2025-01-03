<script lang="ts">
	import { auth } from '../../stores/auth'
</script>

{#if $auth.isAuthenticated}
	<div class="space-y-10 text-center flex flex-col items-center">
		<h2 class="h2">Login successful</h2>
	</div>
{:else}
	<div class="fixed top-0 left-0 w-screen h-screen flex items-center justify-center">
		<div
			class="max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
		>
			<h5 class="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
				Authentication failed
			</h5>
			<p class="mb-3 font-normal text-gray-700 dark:text-gray-400">
				Login failed. Please check your credentials and try again.
			</p>
			<button type="button" class="btn btn-sm variant-filled-tertiary">
				<i class="fa fa-sign-in" aria-hidden="true" style="pointer-events: none;" /><span
					aria-hidden="true"
					style="pointer-events: none;">Login</span
				>
			</button>
		</div>
	</div>
{/if}
