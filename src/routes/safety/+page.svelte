<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { resolve } from '$app/paths';
  import { t } from '$lib/i18n';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';
</script>

<PageHeading titleKey="page.safety" />

<Prose>
  <p>{t('safety.lead')}</p>

  <h2>{t('safety.doctorTitle')}</h2>
  <p>{t('safety.doctorLead')}</p>
  <ul>
    <li>{t('safety.seizures')}</li>
    <li>{t('safety.hearing')}</li>
    <li>{t('safety.implant')}</li>
  </ul>
  <p>{t('safety.doctorNote')}</p>

  <h2>{t('safety.stopTitle')}</h2>
  <p>{t('safety.stopText')}</p>

  <h2>{t('safety.drivingTitle')}</h2>
  <p>{t('safety.drivingText')}</p>

  <h2>{t('safety.volumeTitle')}</h2>
  <p>{t('notice.volume')}</p>
  <p>{t('safety.volumeText')}</p>

  <h2>{t('safety.screenTitle')}</h2>
  <p>{t('safety.screenText')}</p>
  <p>{t('safety.screenSound')}</p>

  <p class="links">
    <a tabindex="0" href={resolve('/science/')}>{t('safety.science')}</a>
  </p>
</Prose>
