<script lang="ts">
  import { page } from '$app/state';
  import PageHeading from '$lib/ui/PageHeading.svelte';
</script>

<PageHeading titleKey={page.status === 404 ? 'page.notFound' : 'page.error'} />
