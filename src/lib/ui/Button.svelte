<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import { t } from '$lib/i18n';

  let {
    children,
    prominent = false,
    disabled = false,
    loading = false,
    ...attributes
  }: HTMLButtonAttributes & {
    children: Snippet;
    loading?: boolean;
    prominent?: boolean;
  } = $props();
</script>

<button
  type="button"
  tabindex="0"
  {...attributes}
  class:prominent
  disabled={disabled || loading}
  aria-disabled={disabled || loading}
  aria-busy={loading}
>
  <span aria-hidden="true">{t('control.open')}</span>
  {#if loading}
    {t('control.loading')}
  {:else}
    {@render children()}
  {/if}
  <span aria-hidden="true">{t('control.close')}</span>
</button>

<style>
  button {
    min-block-size: var(--target-size);
    min-inline-size: var(--target-size);
    padding: 0;
    border: 0;
    border-radius: var(--radius);
    background: transparent;
    cursor: pointer;
    transition: background-color var(--dur-fast) var(--ease);
  }

  button:enabled:hover,
  button:focus-visible,
  button:enabled:active {
    background: var(--c-accent-wash);
    text-decoration: underline;
  }

  button:disabled {
    color: var(--c-dim);
    cursor: default;
  }

  .prominent:enabled {
    font-size: var(--fs-begin);
    font-weight: var(--fw-medium);
    line-height: var(--lh-display);
    color: var(--c-accent);
    transition: none;
  }

  .prominent:enabled:is(:hover, :focus-visible, :active) {
    color: var(--c-bg);
    background: var(--c-accent);
    text-decoration-thickness: var(--hairline);
  }
</style>
