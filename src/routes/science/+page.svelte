<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { science } from '$lib/i18n/en/science';

  addMessages(science);
</script>

<script lang="ts">
  import { references } from '$content/references';
  import { resolve } from '$app/paths';
  import { sessions, type Session } from '$content/sessions';
  import { t } from '$lib/i18n';
  import Graded from '$lib/ui/Graded.svelte';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';
  import RefList from '$lib/ui/RefList.svelte';
  import Cites from './Cites.svelte';

  // Null and negative results come first.
  const findings = [
    { id: 'beta', refs: ['mujib-2021'] },
    { id: 'white', refs: ['nigg-2024'] },
    { id: 'brown', refs: ['de-francesco-2025'] },
    { id: 'focus', refs: ['kim-2023', 'jirakittayakorn-2017'] },
    { id: 'reviews', refs: ['garcia-argibay-2019', 'ingendoh-2023'] },
    { id: 'home', refs: ['klichowski-2023'] }
  ] as const;
  const grades = ['A', 'B', 'C', 'D'] as const;
  const advice = ['people', 'eeg', 'lower', 'vary'] as const;
  const facts = ['tested', 'found', 'open'] as const;
  const dropped = [
    { id: 'speakers', refs: ['kanzler-2023'] },
    { id: 'gamma', refs: ['han-2023', 'lahijanian-2024'] }
  ] as const;
  const limits = ['eeg', 'groups', 'noise', 'lab', 'more'] as const;

  const cited = [
    ...new Set<string>([
      ...findings.flatMap(({ refs }) => refs),
      ...sessions.flatMap(({ evidence }) => evidence.refs),
      ...dropped.flatMap(({ refs }) => refs)
    ])
  ].sort();

  // Typed from the title keys, so a new session title without evidence text fails the type check.
  type Name<Key> = Key extends `title.${infer Rest}` ? Rest : never;
  function nameOf({ titleKey }: Session) {
    return titleKey.replace('title.', '') as Name<Session['titleKey']>;
  }
</script>

{#snippet sessionLink(session: Session)}
  <a tabindex="0" href="{resolve('/s/[slug]', { slug: session.slug })}/" data-band={session.band}>
    {t(session.titleKey)}
  </a>
{/snippet}

<PageHeading titleKey="page.science" />

<Prose>
  <p class="lead">{t('science.lead')}</p>

  <section>
    <h2>{t('science.short.title')}</h2>
    <ul class="findings">
      {#each findings as { id, refs } (id)}
        <li>
          <strong>{t(`science.short.${id}.title`)}</strong>
          <p>{t(`science.short.${id}.text`)}</p>
          <Cites ids={refs} />
        </li>
      {/each}
    </ul>
  </section>

  <section id="grades">
    <h2>{t('science.grades.title')}</h2>
    <p>{t('science.grades.intro')}</p>
    <dl class="scale">
      {#each grades as grade (grade)}
        {@const graded = sessions.filter(({ evidence }) => evidence.grade === grade)}
        <div>
          <dt><span class="sr-only">{t('science.grades.letter')}</span> {grade}</dt>
          <dd>
            <p>{t(`science.grades.${grade}`)}</p>
            <p class="note">
              {#if grade === 'D'}
                {t('science.grades.never')}
                <a tabindex="0" href={resolve('/science/myths/')}>
                  {t('science.myths.link')}
                </a>
              {:else}
                {#each graded as session, i (session.slug)}
                  {#if i}{t('separator')}{/if}
                  {@render sessionLink(session)}
                {:else}
                  {t('science.grades.none')}
                {/each}
              {/if}
            </p>
          </dd>
        </div>
      {/each}
    </dl>
  </section>

  <section>
    <h2>{t('science.read.title')}</h2>
    <ul>
      {#each advice as id (id)}
        <li>{t(`science.read.${id}`)}</li>
      {/each}
    </ul>
  </section>

  <section>
    <h2>{t('science.sessions.title')}</h2>
    <p>{t('science.sessions.intro')}</p>
    {#each sessions as session (session.slug)}
      <article>
        <Graded grade={session.evidence.grade}>
          <h3>{@render sessionLink(session)}</h3>
        </Graded>
        <dl class="facts">
          {#each facts as fact (fact)}
            <dt>{t(`science.${fact}`)}</dt>
            <dd>{t(`science.${nameOf(session)}.${fact}`)}</dd>
          {/each}
          <dt>{t('science.sources')}</dt>
          <dd><Cites ids={session.evidence.refs} /></dd>
        </dl>
      </article>
    {/each}
  </section>

  <section>
    <h2>{t('science.dropped.title')}</h2>
    {#each dropped as { id, refs } (id)}
      <article>
        <h3>{t(`science.dropped.${id}.title`)}</h3>
        <p>{t(`science.dropped.${id}.text`)}</p>
        <Cites ids={refs} />
      </article>
    {/each}
  </section>

  <section>
    <h2>{t('science.limits.title')}</h2>
    <p>{t('science.limits.intro')}</p>
    <ul class="limits">
      {#each limits as id (id)}
        <li>
          {t(`science.limits.${id}`)}
          {#if id === 'groups'}<em>{t('science.limits.groupsNote')}</em>{/if}
        </li>
      {/each}
    </ul>
  </section>

  <section>
    <h2>{t('science.myths.title')}</h2>
    <p>{t('science.myths.text')}</p>
    <p class="links">
      <a tabindex="0" href={resolve('/science/myths/')}>{t('science.myths.link')}</a>
    </p>
  </section>

  <section class="references">
    <h2>{t('science.references.title')}</h2>
    <p>{t('science.references.intro')}</p>
    <RefList ids={cited} from={references} />
  </section>
</Prose>

<style>
  .lead {
    font-size: var(--fs-rail);
  }

  p,
  li,
  dd {
    text-wrap: pretty;
  }

  section,
  article {
    display: grid;
    gap: var(--s-1);
  }

  section,
  article + article {
    margin-block-start: var(--s-1);
  }

  article,
  .findings li,
  .scale div {
    padding-block-start: var(--s-1);
    border-block-start: var(--hairline) solid var(--c-faint);
  }

  h3 {
    margin: 0;
    font-size: inherit;
    font-weight: var(--fw-medium);
  }

  h3 a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--target-size);
    color: var(--c-accent);
  }

  strong {
    font-weight: var(--fw-medium);
  }

  .findings,
  .limits {
    padding: 0;
    list-style: none;
  }

  .findings {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 32ch), 1fr));
    column-gap: var(--x-3);
  }

  .scale {
    display: grid;
    gap: var(--s-1);
  }

  .scale div {
    display: grid;
    grid-template-columns: var(--x-3) minmax(0, 1fr);
    column-gap: var(--x-2);
  }

  .scale dt {
    /* Keeps the screen reader label inside the scrolling column. */
    position: relative;
    color: var(--c-accent);
    font-size: var(--fs-readout);
    font-weight: var(--fw-light);
    line-height: var(--lh-tight);
  }

  .note,
  .facts dt,
  em {
    color: var(--c-dim);
  }

  .facts {
    display: grid;
    grid-template-columns: fit-content(50%) minmax(0, 1fr);
    align-items: baseline;
    gap: var(--s-1) var(--x-2);
  }

  .limits li {
    padding-inline-start: var(--x-2);
    text-indent: calc(-1 * var(--x-2));
  }

  .limits li::before {
    content: '× ' / '';
    color: var(--c-accent);
  }

  /* Prose indents lists for their markers. References have none. */
  .references :global(ul) {
    padding: 0;
  }
</style>
