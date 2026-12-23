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

<div class="readout" aria-hidden="true">
  {#each values as [label, value] (label)}
    <div>
      <span class="label">{label}</span>
      <span class="value">{value ?? t('readout.unavailable')}</span>
      {#if value}<span class="unit">{t('readout.hz')}</span>{/if}
    </div>
  {/each}
</div>
<p class="sr-only" aria-live="polite" aria-atomic="true">
  {status}{t('separator')}{values
    .filter(([, value]) => value)
    .map(([label, value]) => [label, value, t('readout.hz')].join(' '))
    .join(t('separator'))}
</p>

<style>
  .readout {
    display: flex;
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
  }

  .readout div {
    display: grid;
    grid-template-columns: auto auto;
    align-items: baseline;
    column-gap: var(--x-1);
  }

  .label {
    grid-column: 1 / -1;
    text-transform: uppercase;
    font-weight: var(--fw-medium);
    line-height: var(--lh-tight);
  }

  .value {
    font-size: var(--fs-readout);
    color: var(--c-accent);
    line-height: var(--lh-tight);
    letter-spacing: normal;
  }

  .label,
  .unit {
    color: var(--c-dim);
  }

  @container (width < 40ch) {
    .label {
      grid-column: 1;
    }

    .unit {
      grid-row: 1;
      grid-column: 2;
      text-align: end;
    }

    .value {
      grid-column: 1 / -1;
    }
  }

  @container (width < 30ch) {
    .readout {
      flex-direction: column;
    }

    .readout div {
      grid-template-columns: 1fr auto var(--x-2);
    }

    .value,
    .unit {
      grid-area: auto;
    }
  }
</style>
