<script lang="ts">
  import SessionStage from '$lib/ui/SessionStage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<SessionStage session={data.session} />
