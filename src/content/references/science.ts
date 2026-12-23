import type { Reference } from '../schema';

// Cited by the evidence pages only.
export const scienceReferences = [
  {
    id: 'kanzler-2023',
    authors: 'Kanzler SA, Cidral-Filho FJ, Kuerten B, Prediger RD',
    year: 2023,
    title:
      'Effects of acoustic neurostimulation in healthy adults on symptoms of depression, anxiety, stress and sleep quality: a randomized clinical study',
    venue: 'Explor Neuroprot Ther.',
    doi: '10.37349/ent.2023.00064',
    url: 'https://www.explorationpub.com/Journals/ent/Article/100464'
  },
  {
    id: 'han-2023',
    authors: 'Han C, Zhao X, Li M, Haihambo N, Teng J, Li S, Qiu J, Feng X, Gao M',
    year: 2023,
    title:
      'Enhancement of the neural response during 40 Hz auditory entrainment in closed-eye state in human prefrontal region',
    venue: 'Cognitive Neurodynamics',
    doi: '10.1007/s11571-022-09834-x',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10050539/'
  },
  {
    id: 'lahijanian-2024',
    authors: 'Lahijanian M, Aghajan H, Vahabi Z',
    year: 2024,
    title:
      'Auditory gamma-band entrainment enhances default mode network connectivity in dementia patients',
    venue: 'Scientific Reports',
    doi: '10.1038/s41598-024-63727-z',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11161471/'
  }
] satisfies Reference[];
