import type { Reference } from '../schema';

// Cited only on /science and /science/myths, so session pages do not load them.
export const mythReferences = [
  {
    id: 'hohneck-2025',
    authors:
      'Hohneck A, Rodríguez ÁM, Weingärtner S, Merx K, Sarodnick F, von Gagern F, Mavratzas A, Burkholder I, Schumacher G, Hofmann WK, Hofheinz RD',
    year: 2025,
    title:
      'Differential effects of sound interventions tuned to 432 Hz or 443 Hz on cardiovascular parameters in cancer patients: a randomized cross-over trial',
    venue: 'BMC Complementary Medicine and Therapies',
    doi: '10.1186/s12906-025-04758-5',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11755923/'
  },
  {
    id: 'bozok-2026',
    authors: 'Bozok ÜG, Özcan GB, Bayraktar B, Özen D',
    year: 2026,
    title:
      'Acute Music-Frequency Exposure Modulates Salivary Stress and Neurotrophic Markers in Young Adults: A Randomized Controlled Trial',
    venue: 'Brain and Behavior',
    doi: '10.1002/brb3.71452',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13118393/'
  },
  {
    id: 'chatterjee-2017',
    authors: 'Chatterjee N, Walker GC',
    year: 2017,
    title: 'Mechanisms of DNA damage, repair, and mutagenesis',
    venue: 'Environmental and Molecular Mutagenesis',
    doi: '10.1002/em.22087',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5474181/'
  },
  {
    id: 'chaieb-2015',
    authors: 'Chaieb L, Wilpert EC, Reber TP, Fell J',
    year: 2015,
    title: 'Auditory Beat Stimulation and its Effects on Cognition and Mood States',
    venue: 'Frontiers in Psychiatry',
    doi: '10.3389/fpsyt.2015.00070',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4428073/'
  },
  {
    id: 'awada-2022',
    authors: 'Awada M, Becerik-Gerber B, Lucas G, Roll S',
    year: 2022,
    title:
      'Cognitive performance, creativity and stress levels of neurotypical young adults under different white noise levels',
    venue: 'Scientific Reports',
    doi: '10.1038/s41598-022-18862-w',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9418159/'
  },
  {
    id: 'dillard-2022',
    authors: 'Dillard LK, Arunda MO, Lopez-Perez L, Martinez RX, Jiménez L, Chadha S',
    year: 2022,
    title:
      'Prevalence and global estimates of unsafe listening practices in adolescents and young adults: a systematic review and meta-analysis',
    venue: 'BMJ Global Health',
    doi: '10.1136/bmjgh-2022-010501',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9723884/'
  },
  {
    id: 'klichowski-2023',
    authors: 'Klichowski M, Wicher A, Kruszwicka A, Golebiewski R',
    year: 2023,
    title: 'Reverse effect of home-use binaural beats brain stimulation',
    venue: 'Scientific Reports',
    doi: '10.1038/s41598-023-38313-4',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10329717/'
  },
  {
    id: 'ataei-2023',
    authors: 'Ataei S, Simo E, Bergers M, Schoch SF, Axmacher N, Dresler M',
    year: 2023,
    title: 'Learning during sleep in humans – A historical review',
    venue: 'Sleep Medicine Reviews',
    doi: '10.1016/j.smrv.2023.101852',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37778137/'
  },
  {
    id: 'schmidig-2024',
    authors: 'Schmidig FJ, Ruch S, Henke K',
    year: 2024,
    title: 'Episodic long-term memory formation during slow-wave sleep',
    venue: 'eLife',
    doi: '10.7554/eLife.89601',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11045222/'
  }
] satisfies Reference[];
