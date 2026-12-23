<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { resolve } from '$app/paths';
  import { SITE } from '$lib/config';
  import { t } from '$lib/i18n';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';

  const licenses = [
    ['about.code', 'about.codeLicense', `${SITE.repoUrl}/blob/main/LICENSE`],
    ['about.text', 'about.textLicense', 'https://creativecommons.org/licenses/by-sa/4.0/'],
    ['about.presets', 'about.presetsLicense', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    ['about.font', 'about.fontLicense', `${SITE.repoUrl}/blob/main/docs/ASSETS.md`]
  ] as const;
</script>

<PageHeading titleKey="page.about" />

<Prose>
  <p>{t('about.lead')}</p>

  <h2>{t('about.whyTitle')}</h2>
  <p>{t('about.whyText')}</p>
  <p>{t('about.whyYou')}</p>

  <h2>{t('about.howTitle')}</h2>
  <ol>
    <li>{t('about.howBegin')}</li>
    <li>{t('about.howSound')}</li>
    <li>{t('about.howBeat')}</li>
    <li>{t('about.howLevel')}</li>
    <li>{t('about.howOffline')}</li>
  </ol>

  <h2>{t('about.privacyTitle')}</h2>
  <p>{t('about.privacyText')}</p>
  <p>{t('about.privacyHost')}</p>

  <h2>{t('about.sourceTitle')}</h2>
  <p>{t('about.sourceText')}</p>
  <dl>
    {#each licenses as [subject, license, href] (subject)}
      <dt>{t(subject)}</dt>
      <dd><a tabindex="0" {href} target="_blank" rel="external noreferrer">{t(license)}</a></dd>
    {/each}
  </dl>
  <ul class="links">
    <li>
      <a tabindex="0" href={SITE.repoUrl} target="_blank" rel="external noreferrer">
        {t('about.repo')}
      </a>
    </li>
    <li><a tabindex="0" href={resolve('/contribute/')}>{t('about.contribute')}</a></li>
  </ul>
</Prose>

<style>
  dl {
    display: grid;
    grid-template-columns: fit-content(45%) minmax(0, 1fr);
    align-items: center;
    column-gap: var(--x-3);
  }

  dt {
    color: var(--c-dim);
  }
</style>
