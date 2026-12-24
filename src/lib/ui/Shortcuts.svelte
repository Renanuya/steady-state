<script lang="ts">
  import { tick } from 'svelte';
  import { t } from '$lib/i18n';
  import { shortcuts } from '$lib/player/shortcuts.svelte';
  import Button from './Button.svelte';
  import type ShortcutsDialog from './ShortcutsDialog.svelte';

  // Most visits never open the list, so its code loads on the first request.
  let Dialog = $state.raw<typeof ShortcutsDialog>();
  let dialog = $state<ShortcutsDialog>();

  async function open() {
    try {
      Dialog ??= (await import('./ShortcutsDialog.svelte')).default;
    } catch {
      return; // Offline before the first full load. The next press tries again.
    }
    await tick();
    dialog?.open();
  }

  $effect(() => {
    shortcuts.openHelp = () => void open();
  });
</script>

<Button
  aria-label={t('shortcuts.title')}
  aria-haspopup="dialog"
  onclick={(event: MouseEvent & { currentTarget: HTMLButtonElement }) => {
    event.currentTarget.focus();
    void open();
  }}
>
  {t('key.help')}
</Button>

{#if Dialog}<Dialog bind:this={dialog} />{/if}
