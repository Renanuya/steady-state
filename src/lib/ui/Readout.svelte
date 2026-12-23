<script lang="ts">
  import { t } from '$lib/i18n';

  let {
    left,
    right,
    beatHz,
    status
  }: {
    left?: string;
    right?: string;
    beatHz: number;
    /** Leads the spoken sentence, which changes only when one of these does. */
    status: string;
  } = $props();

  let values = $derived([
    [t('readout.left'), left],
    [t('readout.right'), right],
    [t('readout.beat'), beatHz.toFixed(2)]
  ]);
</script>

<span class="readout" aria-hidden="true">
  {#each values as [label, value] (label)}
    <span class="item">
      <span>{label}</span>
      <span class="value">{value ?? t('readout.unavailable')}</span>
      {#if value}<span class="unit">{t('readout.hz')}</span>{/if}
    </span>
  {/each}
</span>
<span class="sr-only" aria-live="polite" aria-atomic="true">
  {status}{t('separator')}{values
    .filter(([, value]) => value)
    .map(([label, value]) => [label, value, t('readout.hz')].join(' '))
    .join(t('separator'))}
</span>

<style>
  .readout {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--x-2);
  }

  .item {
    white-space: nowrap;
  }

  .value {
    color: var(--c-fg);
  }

  /* One line on a phone: the last unit speaks for all three. */
  @container (width < 48ch) {
    .readout {
      column-gap: var(--x-1);
    }

    .item:not(:last-child) .unit {
      display: none;
    }
  }
</style>
