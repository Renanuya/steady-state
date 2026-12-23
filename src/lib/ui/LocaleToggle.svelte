<script lang="ts">
  import { LOCALES, t } from '$lib/i18n';
  import { locale } from '$lib/player/locale.svelte';
</script>

<div role="group" aria-label={t('locale.label')}>
  <span aria-hidden="true">{t('control.open')}</span>
  {#each LOCALES as code, i (code)}
    {#if i > 0}<span class="divider" aria-hidden="true">{t('locale.divider')}</span>{/if}
    <button
      type="button"
      tabindex="0"
      lang={code}
      aria-label={t(`locale.${code}Name`)}
      aria-pressed={locale.current === code}
      onclick={() => locale.set(code)}
    >
      {t(`locale.${code}`)}
    </button>
  {/each}
  <span aria-hidden="true">{t('control.close')}</span>
</div>

<style>
  div {
    display: flex;
    align-items: center;
    white-space: pre;
  }

  .divider {
    color: var(--c-dim);
  }

  button {
    min-block-size: var(--target-size);
    min-inline-size: var(--target-size);
    padding: 0;
    border: 0;
    border-radius: var(--radius);
    background: transparent;
    cursor: pointer;
  }

  button:is(:hover, :focus-visible, :active) {
    background: var(--c-accent-wash);
    text-decoration: underline;
  }

  /* Narrow headers have room for one word: the language you can switch to. */
  @media (width < 30rem) {
    .divider,
    button[aria-pressed='true'] {
      display: none;
    }
  }

  button[aria-pressed='true'] {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
    text-decoration: underline;
    text-underline-offset: var(--focus-offset);
  }
</style>
