<script lang="ts">
  import { t } from '$lib/i18n';
  import { cycleTheme } from '$lib/player/theme';
  import Button from './Button.svelte';
</script>

<Button onclick={cycleTheme}>
  <span class="auto">{t('theme.auto')}</span>
  <span class="dark">{t('theme.dark')}</span>
  <span class="light">{t('theme.light')}</span>
</Button>

<style>
  /* Use the same pre-paint attribute as the palette, even before hydration. */
  :global(html[data-theme]) .auto,
  :global(html:not([data-theme='dark'])) .dark,
  :global(html:not([data-theme='light'])) .light {
    display: none;
  }
</style>
