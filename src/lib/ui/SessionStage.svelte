<script lang="ts">
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import BeatMeter from './BeatMeter.svelte';
  import Button from './Button.svelte';
  import Controls from './Controls.svelte';
  import Notice from './Notice.svelte';
  import Readout from './Readout.svelte';
  import Transport from './Transport.svelte';

  let {
    session,
    playing = false,
    onbegin
  }: {
    session: Session;
    playing?: boolean;
    onbegin?: () => void;
  } = $props();

  let title = $derived(t(session.titleKey));
  let number = $derived(String(session.number).padStart(3, '0'));
  let binaural = $derived(session.modeKey === 'mode.binaural');
  let noiseOnly = $derived(session.band === 'noise');
  let summary = $derived(
    t(noiseOnly ? 'summary.noise' : binaural ? 'summary.binaural' : 'summary.pulses')
  );

  // Until the player supplies real values, preview only what's already printed
  // in the shell. Only the first session has a pair of channel labels.
  let beatHz = $derived(Number(title.match(/([\d.]+) Hz$/)?.[1]));
  let hasPair = $derived(session.slug === 'alpha-10');

  function begin() {
    // Intentionally a no-op until the player supplies onbegin in task 04.
    onbegin?.();
  }
</script>

<svelte:head>
  <title>{title}{t('separator')}{t('site.title')}</title>
</svelte:head>

<section aria-labelledby="session-title">
  <div>
    <p class="eyebrow">
      <span>{number}{t('separator')}{t(`band.${session.band}`)}</span>{t('separator')}{t(
        session.modeKey
      )}{t('separator')}{t('session.evidence')}
      {#if session.band === 'gamma'}{t('separator')}{t('session.experimental')}{/if}
    </p>
    <h1 id="session-title">{title}</h1>
    <p class="summary">{summary}</p>
  </div>

  <div class="begin">
    <Button prominent onclick={begin} data-wired={Boolean(onbegin)}>
      {playing ? t('control.pause') : t('control.begin')}
    </Button>
    <span>{t('control.elapsed')}{t('control.timeSeparator')}{t('timer.endless')}</span>
  </div>

  {#if beatHz}
    <Readout
      left={hasPair ? t('preview.left') : undefined}
      right={hasPair ? t('preview.right') : undefined}
      {beatHz}
    />
    <BeatMeter {beatHz} />
  {:else}
    <p class="no-beat">{t('meter.noBeat')}</p>
  {/if}

  <Controls {noiseOnly} />

  <div class="notices">
    <Notice>{t('notice.volume')}</Notice>
    {#if binaural}
      <Notice>{t('notice.headphones')}</Notice>
    {/if}
  </div>
</section>

{#if playing}
  <Transport {number} {title} />
{/if}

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
    .summary {
      margin-block-start: 0;
    }
  }
</style>
