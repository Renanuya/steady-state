<script lang="ts">
  import { t } from '$lib/i18n';
  import { player } from '$lib/player/controller.svelte';
  import { clock } from '$lib/player/time';
  import Button from './Button.svelte';

  /** `away`: no stage on this page, so wide screens need the bar as well. */
  let { away }: { away: boolean } = $props();
  let title = $derived(t(player.session.titleKey));
  let time = $derived(
    player.remaining === null
      ? clock(player.elapsed)
      : t('control.left', { time: clock(player.remaining) })
  );
</script>

<section
  data-transport
  class="transport"
  class:away
  data-band={player.session.band}
  aria-label={t('control.session')}
>
  <Button
    aria-label={player.active ? t('control.pauseName') : t('control.beginName')}
    onclick={() => player.toggle()}
  >
    {player.active ? t('control.pauseSymbol') : t('control.beginSymbol')}
  </Button>
  <span class="session">{String(player.session.number).padStart(3, '0')} {title}</span>
  <span class="time">{time}</span>
</section>

<style>
  .transport {
    display: none;
    align-items: center;
    gap: var(--x-1);
    min-block-size: var(--transport-height);
    padding-inline: var(--x-1);
    background: var(--c-raised);
    border-block-start: var(--hairline) solid var(--c-accent);
    color: var(--c-accent);
  }

  .away {
    display: flex;
  }

  .session {
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--c-fg);
  }

  .time {
    white-space: nowrap;
  }

  @media (width < 64rem) {
    .transport {
      position: fixed;
      z-index: 1;
      inset-inline: 0;
      inset-block-end: 0;
      display: flex;
      padding-block-end: env(safe-area-inset-bottom);
    }
  }
</style>
