<script lang="ts">
  import { sessions } from '$content/sessions';
  import SessionStage from '$lib/ui/SessionStage.svelte';
</script>

<svelte:head>
  <meta name="robots" content="noindex" />
</svelte:head>

<SessionStage session={sessions[0]} playing />
