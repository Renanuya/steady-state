<script lang="ts">
  import RefList from '$lib/ui/RefList.svelte';
  import SessionStage from '$lib/ui/SessionStage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<SessionStage session={data.session} />
<div id="sources"><RefList ids={data.session.evidence.refs} /></div>
