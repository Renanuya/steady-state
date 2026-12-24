<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { sessionText } from '$lib/i18n/en/sessions';

  addMessages(sessionText);
</script>

<script lang="ts">
  import { page } from '$app/state';
  import { tick } from 'svelte';
  import { sessionReferences } from '$content/references/sessions';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { hasText } from '$lib/i18n/en/sessions';
  import RefList from './RefList.svelte';

  let { session }: { session: Session } = $props();

  // How to listen comes first. The studies wait in a closed section.
  const parts = ['use', 'what'] as const;
  const studies = ['research', 'differs'] as const;

  // The numbers in the text come from the session, so they match what the engine plays.
  let values = $derived.by(() => {
    const { tone, noise, evidence } = session;
    const numbers: Record<string, string> = { grade: evidence.grade };
    if (tone) {
      const { beatHz } = tone.timeline[0];
      numbers.left = String(tone.carrierHz);
      numbers.right = String(tone.carrierHz + beatHz);
      numbers.beat = String(beatHz);
    }
    if (noise) numbers.level = String(-noise.levelDb);
    return numbers;
  });

  let more: HTMLDetailsElement;
  let open = $state(false);
  // The stage links to the sources, which must not lead to a closed section.
  $effect(() => {
    if (page.url.hash !== '#sources') return;
    open = true;
    void tick().then(() => more.scrollIntoView());
  });

  function read(names: readonly ('use' | 'what' | 'research' | 'differs')[]) {
    const { slug } = session;
    // Session pages are prerendered, so this stops the build.
    if (!hasText(slug)) throw new Error(`Session ${slug} has no text in i18n/en/sessions.ts`);
    return names.map((part) => ({
      heading: t(`text.${part}`),
      // Keep a number and its unit on the same line.
      body: t(`text.${slug}.${part}`, values).replace(/(\d) (Hz|dB)/g, '$1\u00a0$2')
    }));
  }
</script>

{#snippet passages(names: readonly ('use' | 'what' | 'research' | 'differs')[])}
  {#each read(names) as { heading, body } (heading)}
    <h2><span aria-hidden="true">{t('text.marker')}</span> {heading}</h2>
    <p>{body}</p>
  {/each}
{/snippet}

<div>
  {@render passages(parts)}

  <details id="sources" bind:this={more} bind:open>
    <summary>{t('text.more')}</summary>
    {@render passages(studies)}
    <h2><span aria-hidden="true">{t('text.marker')}</span> {t('text.sources')}</h2>
    <RefList ids={session.evidence.refs} from={sessionReferences} />
  </details>
</div>

<style>
  div {
    margin-block-start: var(--s-3);
    padding-block-end: var(--s-2);
    border-block-start: var(--hairline) solid var(--c-faint);
  }

  h2 {
    margin-block: var(--s-3) var(--s-1);
  }

  h2 span {
    color: var(--c-accent);
  }

  details {
    margin-block-start: var(--s-3);
    border-block-start: var(--hairline) solid var(--c-faint);
  }
</style>
