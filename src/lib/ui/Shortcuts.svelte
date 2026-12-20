<script lang="ts">
  import { t } from '$lib/i18n';
  import Button from './Button.svelte';
  import Kbd from './Kbd.svelte';

  const shortcuts = [
    ['key.space', 'action.play'],
    ['key.volume', 'action.volume'],
    ['key.session', 'action.session'],
    ['key.mute', 'action.mute'],
    ['key.theme', 'action.theme'],
    ['key.timer', 'action.timer'],
    ['key.help', 'action.help']
  ] as const;

  let dialog: HTMLDialogElement;

  function open(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
    event.currentTarget.focus();
    dialog.showModal();
  }
</script>

<Button aria-label={t('shortcuts.title')} aria-haspopup="dialog" onclick={open}>
  {t('key.help')}<span class="label">{t('shortcuts.label')}</span>
</Button>

<dialog bind:this={dialog} aria-labelledby="shortcuts-title">
  <h2 id="shortcuts-title">{t('shortcuts.title')}</h2>
  <p>{t('shortcuts.pending')}</p>
  <dl>
    {#each shortcuts as [key, action] (key)}
      <dt><Kbd>{t(key)}</Kbd></dt>
      <dd>{t(action)}</dd>
    {/each}
  </dl>
  <Button onclick={() => dialog.close()}>{t('shortcuts.close')}</Button>
</dialog>

<style>
  .label {
    display: none;
  }

  @media (min-width: 64rem) {
    .label {
      display: inline;
    }
  }

  dialog {
    font-size: var(--fs-base);
    padding: var(--s-2) var(--x-2);
    border: var(--hairline) solid var(--c-dim);
    background: var(--c-raised);
    color: var(--c-fg);
    max-inline-size: calc(100% - var(--x-3));
  }

  dialog::backdrop {
    background: var(--c-bg);
    opacity: 0.8;
  }

  p {
    color: var(--c-dim);
  }

  dl {
    margin-block: var(--s-2);
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--s-1) var(--x-2);
  }

  @media (width < 64rem) {
    dialog {
      padding-inline: var(--x-1);
      max-inline-size: calc(100% - var(--x-2));
    }

    dl {
      display: block;
    }

    dd {
      margin-block-end: var(--s-1);
    }
  }
</style>
