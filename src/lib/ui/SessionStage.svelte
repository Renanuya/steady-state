<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { player } from '$lib/player/controller.svelte';
  import { MIX_OFF } from '$lib/player/params';
  import { step } from '$lib/player/shortcuts.svelte';
  import { clock } from '$lib/player/time';
  import BeatMeter from './BeatMeter.svelte';
  import Button from './Button.svelte';
  import Controls from './Controls.svelte';
  import Dial from './Dial.svelte';
  import Meta from './Meta.svelte';
  import Notice from './Notice.svelte';
  import Readout from './Readout.svelte';

  /** `home`: the front page describes the site, not the session it happens to show. */
  let { session, home = false }: { session: Session; home?: boolean } = $props();

  // Opening a session page selects it: silent when idle, a crossfade when playing.
  $effect(() => player.select(session.slug));

  let title = $derived(t(session.titleKey));

  // The engine reports what it is really producing. Before that, show the plan.
  let planned = $derived.by(() => {
    if (!session.tone) return { leftHz: null, rightHz: null, beatHz: null };
    const { mode, carrierHz, timeline } = session.tone;
    const beatHz = timeline[0].beatHz;
    return {
      leftHz: carrierHz,
      rightHz: mode === 'binaural' ? carrierHz + beatHz : carrierHz,
      beatHz
    };
  });
  let live = $derived(
    player.session === session && player.reading?.beatHz ? player.reading : planned
  );
  let status = $derived.by(() => {
    if (player.status === 'playing') return t('readout.playing', { title });
    if (player.status === 'fading-out') return t('readout.fading');
    if (player.status === 'starting') return t('readout.starting');
    return t('readout.preview');
  });
  let air = $derived(
    t(
      player.status === 'playing'
        ? 'air.on'
        : player.status === 'starting'
          ? 'air.starting'
          : player.status === 'fading-out'
            ? 'air.fading'
            : 'air.off'
    )
  );
  let time = $derived(
    player.remaining === null
      ? [clock(player.elapsed), t('timer.endless')].join(t('control.timeSeparator'))
      : t('control.left', { time: clock(player.remaining) })
  );
</script>

<Meta
  title={home ? t('home.title') : title}
  description={home ? t('home.description') : t(session.evidence.summaryKey)}
/>

<section aria-labelledby="session-title">
  <div class="promise">
    <p>{t(session.pitchKey)}</p>
    <p>{t(session.whenKey)}</p>
  </div>

  <div class="display">
    <p class="status">
      <span class="lamp" class:lit={player.status === 'playing'}>
        <span aria-hidden="true">
          {player.status === 'idle' ? t('air.lampOff') : t('air.lampOn')}
        </span>
        <span>{air}</span>
      </span>
      <span class="time">{time}</span>
    </p>

    <Dial {session} />

    <div>
      <h1 id="session-title">{title}</h1>
      <p class="sound">{t(session.soundKey)}</p>
    </div>

    <BeatMeter {session} playing={player.status === 'playing'}>
      {#if live.beatHz}
        <Readout
          left={live.leftHz?.toFixed(2)}
          right={live.rightHz?.toFixed(2)}
          beatHz={live.beatHz}
          {status}
        />
      {:else}
        <span class="sr-only" aria-live="polite">{player.status === 'idle' ? '' : status}</span>
      {/if}
    </BeatMeter>
  </div>

  <div class="deck">
    <Button aria-label={t('control.previousName')} onclick={() => step(-1)}>
      {t('control.previous')}
    </Button>
    <Button prominent onclick={() => player.toggle()}>
      {player.active ? t('control.pause') : t('control.begin')}
    </Button>
    <Button aria-label={t('control.nextName')} onclick={() => step(1)}>
      {t('control.next')}
    </Button>
  </div>

  {#if player.error}
    <div class="error" role="alert">
      <span>{t(`error.${player.error}`)}</span>
      {#if player.error !== 'unsupported'}
        <Button onclick={() => player.begin()}>{t('error.retry')}</Button>
      {/if}
    </div>
  {/if}

  <div>
    <Controls {session} />
  </div>

  <div class="notices">
    {#if !player.used}
      <Notice>{t('notice.volume')}</Notice>
    {/if}
    {#if session.needs.headphones && player.headphonesAcknowledged}
      <Notice>{t('notice.headphonesShort')}</Notice>
    {:else if session.needs.headphones}
      <Notice>
        {t('notice.headphones')}
        {#snippet action()}
          <Button onclick={() => player.acknowledgeHeadphones()}>{t('notice.gotIt')}</Button>
        {/snippet}
      </Notice>
    {/if}
    {#if session.tone && player.levels.mix > MIX_OFF}
      <Notice>{t('notice.addedNoise')}</Notice>
    {/if}
  </div>

  <p class="evidence">
    {t('session.evidence', { grade: session.evidence.grade })}{t('separator')}{t(
      session.evidence.summaryKey
    )}
    {#if session.band === 'gamma'}{t('session.experimental')}{/if}
    <a tabindex="0" href="{resolve('/s/[slug]', { slug: session.slug })}/#sources">
      {t('session.sources')}
    </a>
  </p>
</section>

<style>
  section {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-1);
  }

  .promise p {
    max-inline-size: none;
  }

  .promise p:first-child {
    font-size: var(--fs-promise);
    font-weight: var(--fw-medium);
    line-height: var(--lh-tight);
  }

  .display {
    display: grid;
    /* The moving wave is wider than its window and must not stretch the panel. */
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s-1);
    padding: var(--s-1) var(--x-2);
    background: var(--c-raised);
    border: var(--hairline) solid var(--c-dim);
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    column-gap: var(--x-2);
    max-inline-size: none;
  }

  .lamp {
    color: var(--c-dim);
    text-transform: uppercase;
  }

  .lamp.lit {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  h1 {
    font-size: var(--fs-display);
    font-weight: var(--fw-regular);
    line-height: var(--lh-tight);
    letter-spacing: calc(-2 * var(--tracking));
    text-wrap: balance;
  }

  .sound {
    font-size: var(--fs-rail);
  }

  .deck {
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: var(--x-2);
  }

  .deck :global(button) {
    white-space: nowrap;
  }

  .deck :global(button:not(.prominent)) {
    font-size: var(--fs-rail);
  }

  .error {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--x-1);
    color: var(--c-danger);
  }

  .notices {
    display: grid;
    gap: var(--s-1) var(--x-2);
  }

  .evidence {
    max-inline-size: none;
    color: var(--c-dim);
    font-size: var(--fs-note);
  }

  .evidence a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--target-size);
    white-space: nowrap;
  }

  @container (width >= 64ch) {
    .notices {
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
    }
  }

  @container (width < 40ch) {
    .display {
      padding-inline: var(--x-1);
    }

    .deck {
      justify-content: space-between;
      column-gap: 0;
    }
  }

  @container (width < 38ch) {
    .deck :global(button:is(.prominent:enabled, :not(.prominent))) {
      font-size: inherit;
    }
  }

  @container (width < 30ch) {
    .deck {
      flex-wrap: wrap;
    }
  }

  @media (min-width: 64rem) {
    section {
      min-block-size: 100%;
    }
  }

  @media (min-width: 64rem) and (max-height: 50rem) {
    section,
    .display {
      gap: 0;
    }

    .display {
      padding-block: 0;
    }

    .evidence a {
      min-block-size: 0;
    }

    h1 {
      font-size: var(--fs-readout);
    }

    .notices :global(.notice) {
      padding-block: 0;
    }
  }
</style>
