<script lang="ts">
  import { sessions, type Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { tune } from '$lib/player/shortcuts.svelte';
  import { nearest, position, SCALE, scalePosition } from './dial';

  let { session }: { session: Session } = $props();

  const [low, high] = SCALE;
  const numbers = Array.from({ length: (high - low) / 2 + 1 }, (_, i) => low + i * 2);
  const mark = (x: number, top: number, bottom: number) => `M${x} ${top}V${bottom}`;
  const major = numbers.map((hz) => mark(scalePosition(hz), 40, 66)).join('');
  // Half steps, then uneven marks where there is no frequency to print.
  const minor =
    Array.from({ length: (high - low) * 2 }, (_, i) =>
      mark(scalePosition(low + i / 2), 40, 54)
    ).join('') +
    Array.from({ length: 30 }, (_, i) => mark(68 + i, 38 + ((i * 7) % 5) * 4, 66)).join('');

  let dragging = $state(false);

  function follow(event: PointerEvent & { currentTarget: Element }) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const next = nearest(sessions, ((event.clientX - left) / width) * 100);
    if (next !== session) tune(next);
  }
</script>

<!-- A pointer shortcut. The station list, previous and next do the same for keys and screen readers. -->
<svg
  aria-hidden="true"
  class="dial"
  class:dragging
  onpointerdown={(event) => {
    if (event.button !== 0) return;
    dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    follow(event);
  }}
  onpointermove={(event) => {
    if (dragging) follow(event);
  }}
  onpointerup={() => (dragging = false)}
  onpointercancel={() => (dragging = false)}
>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d={minor} />
    <path class="major" d={major} />
  </svg>
  {#each numbers as hz (hz)}
    <text class="hz" x="{scalePosition(hz)}%" y="92%">
      {hz}{#if hz === high}<tspan>&nbsp;{t('readout.hz')}</tspan>{/if}
    </text>
  {/each}
  <text class="hz" x="{(position(sessions[3]) + position(sessions[4])) / 2}%" y="92%">
    {t('control.noise')}
  </text>

  {#each sessions as station (station.slug)}
    <text class="name" class:current={station === session} x="{position(station)}%" y="24%">
      {station.noise ? t(`dial.${station.noise.type}`) : t(`band.${station.band}`)}
    </text>
  {/each}
  <rect class="needle" x="{position(session)}%" y="32%" width="3" height="42%" />
</svg>

<style>
  .dial {
    display: block;
    inline-size: 100%;
    block-size: 3lh;
    font-size: var(--fs-note);
    cursor: ew-resize;
    touch-action: pan-y;
    user-select: none;
  }

  path {
    vector-effect: non-scaling-stroke;
    stroke: var(--c-dim);
    stroke-width: var(--hairline);
  }

  .major {
    stroke: var(--c-fg);
  }

  text {
    fill: var(--c-dim);
    text-anchor: middle;
    letter-spacing: normal;
  }

  .name {
    fill: var(--c-fg);
  }

  .name.current {
    fill: var(--c-accent);
    font-weight: var(--fw-medium);
    text-decoration: underline;
    text-underline-offset: var(--focus-offset);
  }

  .needle {
    fill: var(--c-accent);
    transform: translateX(-1.5px);
    transition: x var(--dur-base) var(--ease);
  }

  @container (width < 48ch) {
    tspan {
      display: none;
    }
  }

  @container (width < 36ch) {
    .dial {
      font-size: var(--fs-small);
    }
  }

  /* Very large text: the list below still names every station. */
  @container (width < 28ch) {
    .name:not(.current) {
      display: none;
    }
  }

  @media (forced-colors: active) {
    .needle {
      fill: Highlight;
    }
  }
</style>
