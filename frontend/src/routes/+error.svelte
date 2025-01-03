<script lang="ts">
	import { page } from '$app/stores'
</script>

<div class="flex items-center justify-center mt-20">
	<h1 class="h1">{$page?.error?.message}</h1>
</div>
