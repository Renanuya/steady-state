<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { science } from '$lib/i18n/en/science';

  addMessages(science);
</script>

<script lang="ts">
  import PageHeading from '$lib/ui/PageHeading.svelte';
</script>

<PageHeading titleKey="page.science" />
