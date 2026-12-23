<script lang="ts">
  import { t } from '$lib/i18n';
  import { renderWave } from './wave';

  /** Slow enough that no point of the plot can flicker (DESIGN §8: at most 30 px/s). */
  const SPEED = 24;

  let { beatHz, playing = false }: { beatHz: number; playing?: boolean } = $props();
  let width = $state(0);

  // Keep a peak and trough in every displayed cycle, even on a narrow screen.
  let columns = $derived(Math.round(4 * beatHz * Math.max(2, Math.ceil(40 / beatHz))));
  let lines = $derived(renderWave(beatHz, columns, 5));
  // The wave repeats every cycle, so one extra cycle and a shift by exactly one
  // cycle make an endless scroll that costs no script and no repaint.
  let cycle = $derived(Math.round(columns / beatHz));
  let shown = $derived(playing ? columns + cycle : columns);

  function scroll(plot: HTMLElement) {
    const shift = width / beatHz;
    plot.style.setProperty('--column', `${width / columns}px`);
    plot.style.setProperty('--shift', `${-shift}px`);
    plot.style.setProperty('--period', `${shift / SPEED}s`);
  }
</script>

<figure>
  <div class="window" aria-hidden="true" bind:clientWidth={width}>
    <div
      class="plot"
      class:dense={columns > 200}
      class:scrolling={playing && width > 0}
      {@attach scroll}
    >
      {#each { length: shown }, i (i)}
        <span>{lines.map((line) => line[i % columns]).join('\n')}</span>
      {/each}
    </div>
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

  .window {
    overflow: hidden;
  }

  .scrolling {
    grid-auto-columns: var(--column);
    animation: scroll var(--period) linear infinite;
  }

  @keyframes scroll {
    to {
      transform: translateX(var(--shift));
    }
  }

  .plot {
    display: grid;
    grid-auto-flow: column;
    color: var(--c-accent);
    font-size: var(--fs-note);
    line-height: var(--lh-solid);
    white-space: pre;
    text-align: center;
    letter-spacing: normal;
    user-select: none;
  }

  .plot:not(.scrolling) {
    grid-auto-columns: minmax(0, 1fr);
  }

  span {
    overflow: hidden;
    border-inline-end: var(--hairline) solid var(--c-bg);
  }

  .dense span {
    border: 0;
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
</style>
