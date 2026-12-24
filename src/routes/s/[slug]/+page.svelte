<script lang="ts">
  import SessionStage from '$lib/ui/SessionStage.svelte';
  import SessionText from '$lib/ui/SessionText.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<SessionStage session={data.session} />
<SessionText session={data.session} />
