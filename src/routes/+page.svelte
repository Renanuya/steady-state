<script lang="ts">
  import { player } from '$lib/player/controller.svelte';
  import SessionStage from '$lib/ui/SessionStage.svelte';
</script>

<SessionStage session={player.session} home />
