<script lang="ts">
  import { t } from '$lib/i18n';
  import Button from './Button.svelte';
  import Slider from './Slider.svelte';

  let { noiseOnly }: { noiseOnly: boolean } = $props();
  const timers = ['timer.short', 'timer.medium', 'timer.long', 'timer.endless'] as const;
</script>

<div class="grid" class:stacked={noiseOnly} data-wired="false">
  <Slider label={t('control.volume')} value={35} display={t('control.defaultVolume')} />
  {#if !noiseOnly}
    <Slider
      label={t('control.tones')}
      min={-48}
      max={-12}
      value={-24}
      display={t('control.level')}
    />
  {/if}
  <Slider
    label={t('control.noise')}
    min={-48}
    max={-18}
    value={noiseOnly ? -30 : -48}
    display={noiseOnly ? t('control.defaultNoise') : t('control.off')}
  />

  <div class="timer" role="group" aria-label={t('control.timer')}>
    <span>{t('control.timer')}</span>
    {#each timers as timer (timer)}
      {@const endless = timer === 'timer.endless'}
      <Button
        disabled
        data-wired="false"
        aria-pressed={endless}
        aria-label={endless ? t('timer.unlimited') : [t(timer), t('timer.minutes')].join(' ')}
      >
        {t(timer)}
      </Button>
    {/each}
  </div>
</div>

<style>
  .grid {
    display: grid;
    column-gap: var(--x-3);
    border-block: var(--hairline) solid var(--c-faint);
  }

  .timer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: var(--x-1);
  }

  .timer :global(button:disabled) {
    color: var(--c-fg);
  }

  .timer :global(button[aria-pressed='true']) {
    font-weight: var(--fw-medium);
    color: var(--c-accent);
    text-decoration: underline;
    text-decoration-skip-ink: none;
    text-underline-offset: var(--focus-offset);
  }

  @media (min-width: 64rem) {
    @container (width >= 64ch) {
      .grid:not(.stacked) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }

  @container (width >= 48ch) {
    .stacked .timer {
      justify-content: start;
      column-gap: var(--x-3);
    }
  }

  @container (width < 26ch) {
    .timer span {
      inline-size: 100%;
    }
  }
</style>
