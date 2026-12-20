<script lang="ts">
  import { sessions } from '$content/sessions';
  import SessionStage from '$lib/ui/SessionStage.svelte';
</script>

<SessionStage session={sessions[0]} />
