import { error } from '@sveltejs/kit';
import { sessions } from '$content/sessions';
import { t } from '$lib/i18n';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => sessions.map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
  const session = sessions.find(({ slug }) => slug === params.slug);
  if (!session) error(404, t('page.notFound'));
  return { session };
};
