<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { SITE } from '$lib/config';
  import { t, type MessageKey } from '$lib/i18n';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';

  // The strings name these in braces, so a translation can place them anywhere in a sentence.
  const files: Record<string, string> = {
    contributing: 'CONTRIBUTING.md',
    protocols: 'docs/PROTOCOLS.md',
    content: 'docs/CONTENT.md',
    sessions: 'src/content/sessions.ts',
    references: 'src/content/references/sessions.ts',
    strings: 'src/lib/i18n'
  };
  const commands: Record<string, string> = {
    validate: 'npm run validate:content',
    verify: 'npm run verify:refs',
    check: 'npm run check'
  };

  const guides = [
    {
      title: 'contribute.sessionTitle',
      steps: [
        'contribute.sessionFind',
        'contribute.sessionDescribe',
        'contribute.sessionAdd',
        'contribute.sessionCheck'
      ]
    },
    {
      title: 'contribute.referenceTitle',
      steps: ['contribute.referenceOpen', 'contribute.referenceAdd', 'contribute.referenceCheck']
    },
    {
      title: 'contribute.translationTitle',
      steps: [
        'contribute.translationCopy',
        'contribute.translationHedge',
        'contribute.translationCheck'
      ]
    }
  ] as const satisfies { title: MessageKey; steps: MessageKey[] }[];
</script>

{#snippet filled(key: MessageKey)}
  <!-- Splitting on a captured name leaves the names at the odd positions. -->
  {#each t(key).split(/\{(\w+)\}/) as part, i (i)}
    {#if i % 2 === 0}
      {part}
    {:else if files[part]}
      <a
        tabindex="0"
        href="{SITE.repoUrl}/blob/main/{files[part]}"
        target="_blank"
        rel="external noreferrer"
      >
        {files[part]}
      </a>
    {:else}
      <code>{commands[part]}</code>
    {/if}
  {/each}
{/snippet}

<PageHeading titleKey="page.contribute" />

<Prose>
  <p>{@render filled('contribute.lead')}</p>

  {#each guides as { title, steps } (title)}
    <h2>{t(title)}</h2>
    <ol>
      {#each steps as step (step)}
        <li>{@render filled(step)}</li>
      {/each}
    </ol>
  {/each}

  <h2>{t('contribute.mistakeTitle')}</h2>
  <p>{t('contribute.mistakeText')}</p>
  <p class="links">
    <a tabindex="0" href="{SITE.repoUrl}/issues" target="_blank" rel="external noreferrer">
      {t('contribute.mistakeLink')}
    </a>
  </p>
</Prose>
