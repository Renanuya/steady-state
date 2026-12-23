<script lang="ts">
  import { t } from '$lib/i18n';
  import { SHORTCUTS, shortcuts } from '$lib/player/shortcuts.svelte';
  import Button from './Button.svelte';
  import Kbd from './Kbd.svelte';

  let dialog: HTMLDialogElement;

  function open(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
    event.currentTarget.focus();
    dialog.showModal();
  }

  $effect(() => {
    shortcuts.openHelp = () => dialog.showModal();
  });
</script>

<Button aria-label={t('shortcuts.title')} aria-haspopup="dialog" onclick={open}>
  {t('key.help')}
</Button>

<dialog bind:this={dialog} aria-labelledby="shortcuts-title">
  <h2 id="shortcuts-title">{t('shortcuts.title')}</h2>
  <p>{t('shortcuts.hint')}</p>
  <dl>
    {#each SHORTCUTS as { label, action } (label)}
      <dt><Kbd>{t(label)}</Kbd></dt>
      <dd>{t(action)}</dd>
    {/each}
  </dl>
  <Button aria-pressed={shortcuts.enabled} onclick={() => shortcuts.toggle()}>
    {shortcuts.enabled ? t('shortcuts.on') : t('shortcuts.off')}
  </Button>
  <Button onclick={() => dialog.close()}>{t('shortcuts.close')}</Button>
</dialog>

<style>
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
