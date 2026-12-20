<script lang="ts">
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import Button from './Button.svelte';

  let { session }: { session: Session } = $props();
</script>

<svelte:head>
  <title>{t(session.titleKey)}{t('separator')}{t('site.title')}</title>
</svelte:head>

<section aria-labelledby="session-title">
  <p class="eyebrow">
    <span>
      {String(session.number).padStart(3, '0')}{t('separator')}{t(`band.${session.band}`)}
    </span>{t('separator')}{t(session.modeKey)}{t('separator')}{t('session.evidence')}
    {#if session.band === 'gamma'}{t('separator')}{t('session.experimental')}{/if}
  </p>
  <h1 id="session-title">{t(session.titleKey)}</h1>
  {#if session.number === 1}
    <Button disabled>{t('control.begin')}</Button>
    <p class="readout" aria-hidden="true">
      <span>{t('readout.left')}</span>
      <span>{t('readout.right')}</span>
      <span>{t('readout.difference')}</span>
    </p>
    <p class="sr-only">{t('readout.description')}</p>
  {/if}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--s-2);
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
    letter-spacing: calc(-1 * var(--tracking));
    text-wrap: balance;
  }

  .readout {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--x-2);
    font-variant-numeric: tabular-nums;
  }

  @media (width < 64rem) {
    .eyebrow,
    .readout {
      font-size: var(--fs-small);
    }
  }
</style>
