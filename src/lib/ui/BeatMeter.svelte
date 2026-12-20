<script lang="ts">
  import { t } from '$lib/i18n';
  import { renderWave } from './wave';

  let { beatHz }: { beatHz: number } = $props();

  // Keep a peak and trough in every displayed cycle, even on a narrow screen.
  let columns = $derived(Math.round(4 * beatHz * Math.max(2, Math.ceil(40 / beatHz))));
  let lines = $derived(renderWave(beatHz, columns, 5));
</script>

<figure>
  <div class="plot" class:dense={columns > 200} aria-hidden="true">
    {#each { length: columns }, i (i)}
      <span>{lines.map((line) => line[i]).join('\n')}</span>
    {/each}
  </div>
  <figcaption>
    {t('meter.window')}{t('separator')}{beatHz.toFixed(2)}
    {t('readout.hz')}
  </figcaption>
</figure>

<style>
  figure {
    margin: 0;
  }

  .plot {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    color: var(--c-accent);
    font-size: var(--fs-note);
    line-height: var(--lh-solid);
    white-space: pre;
    text-align: center;
    letter-spacing: normal;
    user-select: none;
  }

  span {
    overflow: hidden;
  }

  figcaption {
    border-block-start: var(--hairline) solid var(--c-faint);
    color: var(--c-dim);
    font-size: var(--fs-note);
    text-align: end;
  }

  @media (min-height: 50rem) and (min-width: 64rem) {
    .plot {
      font-size: var(--fs-rail);
    }
  }

  @container (width >= 46ch) {
    .plot:not(.dense) {
      column-gap: var(--hairline);
    }
  }
</style>
