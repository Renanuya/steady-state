<script lang="ts">
  import type { Session } from '$content/sessions';
  import { NOISE_MAX, TONE_MAX } from '$lib/audio/levels';
  import { t } from '$lib/i18n';
  import { player, TIMERS } from '$lib/player/controller.svelte';
  import { MIX_OFF } from '$lib/player/params';
  import { wakeLock } from '$lib/player/wake-lock.svelte';
  import Button from './Button.svelte';
  import Slider from './Slider.svelte';

  let { session }: { session: Session } = $props();

  function level(db: number) {
    return t('control.level', { db: String(db).replace('-', '−') });
  }
</script>

<div class="grid">
  <Slider
    label={t('control.volume')}
    value={player.volume}
    display={player.muted
      ? t('control.muted')
      : t('control.percent', { value: String(player.volume) })}
    oninput={(value) => player.setVolume(value)}
  />
  <div class="timer" role="group" aria-label={t('control.timer')}>
    <span>{t('control.timer')}</span>
    {#each TIMERS as minutes (minutes)}
      <Button
        aria-pressed={player.timer === minutes}
        aria-label={minutes ? `${minutes} ${t('timer.minutes')}` : t('timer.unlimited')}
        onclick={() => player.setTimer(minutes)}
      >
        {minutes ?? t('timer.endless')}
      </Button>
    {/each}
  </div>
</div>

<details>
  <summary>{t('control.tuning')}</summary>
  <div class="layers">
    {#if session.tone}
      <Slider
        label={t('control.tones')}
        min={MIX_OFF}
        max={TONE_MAX}
        value={player.levels.tone}
        display={level(player.levels.tone)}
        oninput={(value) => player.setLayerLevel('tone', value)}
      />
    {/if}
    {#if session.noise}
      <Slider
        label={t('control.noise')}
        min={MIX_OFF}
        max={NOISE_MAX}
        value={player.levels.noise}
        display={level(player.levels.noise)}
        oninput={(value) => player.setLayerLevel('noise', value)}
      />
    {:else}
      <Slider
        label={t('control.noise')}
        name={t('control.addNoiseLabel')}
        min={MIX_OFF}
        max={NOISE_MAX}
        value={player.levels.mix}
        display={player.levels.mix > MIX_OFF ? level(player.levels.mix) : t('control.off')}
        oninput={(value) => player.setLayerLevel('mix', value)}
      />
    {/if}

    {#if wakeLock.supported}
      <div class="awake">
        <Button aria-pressed={wakeLock.wanted} onclick={() => wakeLock.toggle()}>
          {t('control.awake')}
        </Button>
      </div>
    {/if}
  </div>
</details>

<style>
  .grid,
  .layers {
    display: grid;
    column-gap: var(--x-3);
  }

  .timer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: var(--x-1);
  }

  .grid :global(button[aria-pressed='true']),
  .layers :global(button[aria-pressed='true']) {
    font-weight: var(--fw-medium);
    color: var(--c-accent);
    text-decoration: underline;
    text-decoration-skip-ink: none;
    text-underline-offset: var(--focus-offset);
  }

  @media (min-width: 64rem) {
    /* Screens that sleep mid-session are a phone and tablet problem. */
    .awake {
      display: none;
    }
  }

  @container (width >= 64ch) {
    .grid,
    .layers {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    /* The timer needs its full line; the slider can give way. */
    .grid {
      grid-template-columns: minmax(0, 1fr) max-content;
    }

    .timer {
      flex-wrap: nowrap;
    }
  }

  @container (width < 26ch) {
    .timer span {
      inline-size: 100%;
    }
  }
</style>
