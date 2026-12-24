<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { EngineParams, Noise, Tone } from '$lib/audio';
  import { DEFAULT_VOLUME, NOISE_DEFAULT, TONE_DEFAULT } from '$lib/audio/levels';
  import {
    BEAT_MAX,
    BEAT_MIN,
    CARRIER_DEFAULT,
    CARRIER_MIN,
    CARRIER_MAX
  } from '$lib/audio/protocol';
  import { t } from '$lib/i18n';
  import { EngineHarness } from '$lib/player/engine-harness.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Notice from '$lib/ui/Notice.svelte';
  import PageHeading from '$lib/ui/PageHeading.svelte';

  const harness = new EngineHarness();
  onDestroy(() => harness.dispose());

  // Diagnostic defaults from AUDIO §6 T1. No catalog or protocol data.
  let mode = $state<Tone['mode'] | 'off'>('binaural');
  let carrierHz = $state<number>(CARRIER_DEFAULT);
  let beatHz = $state(10);
  let noise = $state<Noise['type'] | 'off'>('off');
  let volume = $state<number>(DEFAULT_VOLUME);
  let maxBeat = $derived(mode === 'off' ? BEAT_MAX.binaural : BEAT_MAX[mode]);
  let busy = $derived(harness.status === 'starting' || harness.status === 'stopping');
  let valid = $derived(
    mode === 'off' ? noise !== 'off' : Number.isFinite(carrierHz) && Number.isFinite(beatHz)
  );
  let params = $derived<EngineParams>({
    tone:
      mode === 'off'
        ? undefined
        : {
            mode,
            carrierHz,
            timeline: [{ atSec: 0, beatHz }],
            levelDb: TONE_DEFAULT
          },
    noise: noise === 'off' ? undefined : { type: noise, levelDb: NOISE_DEFAULT }
  });
  let reading = $derived(harness.reading);
  let announcement = $derived(
    !reading
      ? t('engine.idle')
      : mode === 'off' || reading.beatHz === null
        ? t('engine.noiseOnly')
        : t('engine.playing')
            .replace('{mode}', t(`mode.${mode}`))
            .replace('{beat}', reading.beatHz.toFixed(2))
  );

  $effect(() => {
    if (valid) harness.update(params);
  });
  $effect(() => harness.setVolume(volume));

  function time(seconds: number) {
    return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
      .map((value) => String(value).padStart(2, '0'))
      .join(t('engine.timeSeparator'));
  }
</script>

<svelte:head>
  <meta name="robots" content="noindex" />
</svelte:head>

<PageHeading titleKey="page.engine" />

<div class="harness">
  <Notice>
    {t('notice.volume')}
    {#if mode === 'binaural'}{t('notice.headphones')}{/if}
  </Notice>
  <div class="settings">
    <label>
      {t('engine.mode')}
      <select bind:value={mode} disabled={busy}>
        {#each ['binaural', 'isochronic', 'monaural'] as const as option (option)}
          <option value={option}>{t(`mode.${option}`)}</option>
        {/each}
        <option value="off" disabled={noise === 'off'}>{t('engine.off')}</option>
      </select>
    </label>
    <label>
      {t('engine.carrier')}
      <input
        type="number"
        bind:value={carrierHz}
        min={CARRIER_MIN}
        max={CARRIER_MAX}
        required
        disabled={busy || mode === 'off'}
      />
    </label>
    <label>
      {t('engine.beat')}
      <input
        type="number"
        bind:value={beatHz}
        min={BEAT_MIN}
        max={maxBeat}
        step={BEAT_MIN}
        required
        disabled={busy || mode === 'off'}
      />
    </label>
    <label>
      {t('engine.noise')}
      <select bind:value={noise} disabled={busy}>
        <option value="off" disabled={mode === 'off'}>{t('engine.off')}</option>
        {#each ['white', 'pink', 'brown'] as const as option (option)}
          <option value={option}>{t(`engine.${option}`)}</option>
        {/each}
      </select>
    </label>
    <label>
      {t('engine.volume')}
      <span class="volume">
        <span class="slider">
          <span
            class="fill"
            {@attach (node) => {
              node.style.setProperty('inline-size', `${volume}%`);
            }}
          ></span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            bind:value={volume}
            disabled={busy}
            aria-valuetext={volume + t('engine.percent')}
          />
        </span>
        <span aria-hidden="true">{volume}{t('engine.percent')}</span>
      </span>
    </label>
  </div>

  <div class="controls">
    <Button
      onclick={() => harness.begin(params, volume)}
      disabled={!valid || !!reading}
      loading={harness.status === 'starting'}
    >
      {t('control.begin')}
    </Button>
    <Button
      onclick={() => harness.stop()}
      disabled={!reading}
      loading={harness.status === 'stopping'}
    >
      {t('control.stop')}
    </Button>
    <span aria-hidden="true">{time(reading?.tSec ?? 0)}</span>
  </div>
  <p class="readout" aria-hidden="true">
    {#if !reading}
      {t('engine.idle')}
    {:else if reading.beatHz === null}
      {t('engine.noiseOnly')}
    {:else}
      <span>
        {t(mode === 'monaural' ? 'engine.first' : 'engine.left')}
        {reading.leftHz?.toFixed(2)}{t('engine.hz')}
      </span>
      <span>
        {t(mode === 'monaural' ? 'engine.second' : 'engine.right')}
        {reading.rightHz?.toFixed(2)}{t('engine.hz')}
      </span>
      <span>
        {t(mode === 'isochronic' ? 'engine.modulation' : 'engine.difference')}
        {reading.beatHz.toFixed(2)}{t('engine.hz')}
      </span>
    {/if}
  </p>
  <p class="sr-only" aria-live="polite">{announcement}</p>
  {#if harness.clamped}<Notice>{t('engine.clamped')}</Notice>{/if}
  {#if harness.status === 'error'}<p role="alert">{t('engine.error')}</p>{/if}
</div>

<style>
  .harness,
  .settings {
    display: grid;
    gap: var(--s-2);
  }

  .harness {
    padding-block-start: var(--s-2);
  }

  .settings {
    gap: var(--s-1);
  }

  label {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    align-items: center;
    column-gap: var(--x-1);
  }

  input,
  select {
    font: inherit;
    color: inherit;
    background: var(--c-raised);
    border: var(--hairline) solid var(--c-dim);
    border-radius: var(--radius);
    padding-inline: var(--x-1);
    min-block-size: var(--target-size);
    min-inline-size: var(--target-size);
    inline-size: 100%;
    margin: 0;
  }

  select {
    block-size: max(var(--target-size), var(--s-2));
  }

  :is(input, select):disabled {
    color: var(--c-dim);
  }

  :is(input, select):enabled:hover {
    border-color: var(--c-accent);
  }

  .volume,
  .controls,
  .readout {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    column-gap: var(--x-2);
  }

  .controls span {
    margin-inline-start: auto;
  }

  .readout {
    color: var(--c-accent);
  }

  .slider {
    display: grid;
    flex: 1;
    align-items: center;
    min-inline-size: var(--target-size);
  }

  .slider::before,
  .fill,
  input[type='range'] {
    grid-area: 1 / 1;
  }

  .slider::before,
  .fill {
    content: '';
    block-size: var(--hairline);
    background: var(--c-dim);
  }

  .fill {
    background: var(--c-accent);
  }

  input[type='range'] {
    appearance: none;
    cursor: pointer;
    background: transparent;
    padding: 0;
    border: 0;
  }

  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    inline-size: var(--x-2);
    block-size: var(--x-2);
    background: var(--c-accent);
  }

  input[type='range']::-moz-range-thumb {
    inline-size: var(--x-2);
    block-size: var(--x-2);
    background: var(--c-accent);
    border: 0;
    border-radius: var(--radius);
  }

  [role='alert'] {
    color: var(--c-danger);
  }
</style>
