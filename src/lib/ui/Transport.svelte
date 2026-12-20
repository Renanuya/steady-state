<script lang="ts">
  import { t } from '$lib/i18n';
  import Button from './Button.svelte';

  let { number, title }: { number: string; title: string } = $props();
</script>

<div data-transport data-wired="false" class="transport">
  <Button aria-label={t('control.pause')} data-wired="false">{t('control.pauseSymbol')}</Button>
  <span class="session">{number} {title}</span>
  <span>{t('control.elapsed')}</span>
</div>

<style>
  .transport {
    display: none;
  }

  @media (width < 64rem) {
    .transport {
      position: fixed;
      z-index: 1;
      inset-inline: 0;
      inset-block-end: 0;
      display: flex;
      align-items: center;
      gap: var(--x-1);
      min-block-size: var(--transport-height);
      padding-inline: var(--x-1);
      padding-block-end: env(safe-area-inset-bottom);
      background: var(--c-raised);
      border-block-start: var(--hairline) solid var(--c-accent);
      color: var(--c-accent);
    }

    .session {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--c-fg);
    }
  }
</style>
