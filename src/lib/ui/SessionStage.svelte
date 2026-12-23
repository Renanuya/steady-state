<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { player } from '$lib/player/controller.svelte';
  import { MIX_OFF } from '$lib/player/params';
  import { clock } from '$lib/player/time';
  import BeatMeter from './BeatMeter.svelte';
  import Button from './Button.svelte';
  import Controls from './Controls.svelte';
  import Meta from './Meta.svelte';
  import Notice from './Notice.svelte';
  import Readout from './Readout.svelte';

  /** `home`: the front page describes the site, not the session it happens to show. */
  let { session, home = false }: { session: Session; home?: boolean } = $props();

  // Opening a session page selects it: silent when idle, a crossfade when playing.
  $effect(() => player.select(session.slug));

  let title = $derived(t(session.titleKey));
  let number = $derived(String(session.number).padStart(3, '0'));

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
  <div>
    <p class="eyebrow">
      <span>{number}{t('separator')}{t(`band.${session.band}`)}</span>{t('separator')}{t(
        session.modeKey
      )}{t('separator')}{t('session.evidence', { grade: session.evidence.grade })}
      {#if session.band === 'gamma'}{t('separator')}{t('session.experimental')}{/if}
      {t('separator')}
      <a tabindex="0" href="{resolve('/s/[slug]', { slug: session.slug })}/#sources">
        {t('session.sources')}
      </a>
    </p>
    <h1 id="session-title">{title}</h1>
    <p class="summary">
      {t(session.evidence.summaryKey)}
      {#if session.provenance.adaptedFrom}
        {t(session.provenance.adaptedFrom)}
      {/if}
    </p>
  </div>

  <div class="begin">
    <Button prominent onclick={() => player.toggle()}>
      {player.active ? t('control.pause') : t('control.begin')}
    </Button>
    <span class="time">{time}</span>
  </div>

  {#if player.error}
    <div class="error" role="alert">
      <span>{t(`error.${player.error}`)}</span>
      {#if player.error !== 'unsupported'}
        <Button onclick={() => player.begin()}>{t('error.retry')}</Button>
      {/if}
    </div>
  {/if}

  {#if live.beatHz && planned.beatHz}
    <Readout
      left={live.leftHz?.toFixed(2)}
      right={live.rightHz?.toFixed(2)}
      beatHz={live.beatHz}
      {status}
    />
    <!-- The engine glides between beats for a moment. The plot shows where it settles. -->
    <BeatMeter beatHz={planned.beatHz} playing={player.status === 'playing'} />
  {:else}
    <p class="no-beat">{t('meter.noBeat')}</p>
    <p class="sr-only" aria-live="polite">{player.status === 'idle' ? '' : status}</p>
  {/if}

  <Controls {session} />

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
</section>

<style>
  section {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-1);
  }

  .eyebrow {
    color: var(--c-dim);
    text-transform: uppercase;
  }

  .eyebrow span {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  h1 {
    font-size: var(--fs-display);
    font-weight: var(--fw-light);
    line-height: var(--lh-display);
    letter-spacing: calc(-2 * var(--tracking));
    text-wrap: balance;
    border-block-end: var(--title-rule) solid var(--c-accent);
  }

  .summary {
    margin-block-start: var(--s-1);
  }

  .begin {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: var(--x-1);
  }

  .begin > span {
    font-size: var(--fs-rail);
  }

  .eyebrow a {
    white-space: nowrap;
  }

  .error {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--x-1);
    color: var(--c-danger);
  }

  .no-beat {
    font-size: var(--fs-readout);
    color: var(--c-accent);
  }

  .notices {
    display: grid;
    gap: var(--s-1) var(--x-2);
  }

  @container (width >= 64ch) {
    .notices {
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
    }
  }

  @media (width < 64rem) {
    .eyebrow {
      font-size: var(--fs-small);
    }
  }

  @media (min-width: 64rem) {
    section {
      min-block-size: 100%;
      gap: 0;
    }
  }

  @media (min-width: 64rem) and (max-height: 50rem) {
    h1 {
      line-height: var(--lh-tight);
    }

    .summary {
      margin-block-start: 0;
    }
  }
</style>
