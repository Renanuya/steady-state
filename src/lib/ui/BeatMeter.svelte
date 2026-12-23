<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { renderNoise, renderWave } from './wave';

  /** Slow enough that no point of the plot can flicker (DESIGN §8: at most 30 px/s). */
  const SPEED = 24;

  const ROWS = 4;
  const NOISE_COLUMNS = 160;

  let {
    session,
    playing = false,
    children
  }: { session: Session; playing?: boolean; children?: Snippet } = $props();
  let width = $state(0);
  // Without a beat the example wave repeats once per window.
  let beatHz = $derived(session.tone?.timeline[0].beatHz ?? 1);

  // Keep a peak and trough in every displayed cycle, even on a narrow screen.
  let columns = $derived(
    session.tone ? Math.round(4 * beatHz * Math.max(2, Math.ceil(40 / beatHz))) : NOISE_COLUMNS
  );
  let lines = $derived(
    session.tone
      ? renderWave(beatHz, columns, ROWS)
      : renderNoise(session.noise!.type, columns, ROWS)
  );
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
    <span>{@render children?.()}</span>
    <span>{session.tone ? t('meter.window') : t('meter.sample')}</span>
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

  .plot span {
    overflow: hidden;
    border-inline-end: var(--hairline) solid var(--c-raised);
  }

  .plot.dense span {
    border: 0;
  }

  figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    column-gap: var(--x-2);
    border-block-start: var(--hairline) solid var(--c-faint);
    color: var(--c-dim);
    font-size: var(--fs-note);
  }

  @media (min-height: 50rem) and (min-width: 64rem) {
    .plot {
      font-size: var(--fs-meter);
    }
  }
</style>
