<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { sessionText } from '$lib/i18n/en/sessions';

  addMessages(sessionText);
</script>

<script lang="ts">
  import { sessionReferences } from '$content/references/sessions';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import { hasText } from '$lib/i18n/en/sessions';
  import RefList from './RefList.svelte';

  let { session }: { session: Session } = $props();

  const parts = ['what', 'research', 'differs', 'use'] as const;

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

  let texts = $derived.by(() => {
    const { slug } = session;
    // Session pages are prerendered, so this stops the build.
    if (!hasText(slug)) throw new Error(`Session ${slug} has no text in i18n/en/sessions.ts`);
    return parts.map((part) => ({
      heading: t(`text.${part}`),
      // Keep a number and its unit on the same line.
      body: t(`text.${slug}.${part}`, values).replace(/(\d) (Hz|dB)/g, '$1\u00a0$2')
    }));
  });
</script>

<div>
  {#each texts as { heading, body } (heading)}
    <h2><span aria-hidden="true">{t('text.marker')}</span> {heading}</h2>
    <p>{body}</p>
  {/each}

  <!-- The stage links here. -->
  <h2 id="sources"><span aria-hidden="true">{t('text.marker')}</span> {t('text.sources')}</h2>
  <RefList ids={session.evidence.refs} from={sessionReferences} />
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

  span {
    color: var(--c-accent);
  }
</style>
