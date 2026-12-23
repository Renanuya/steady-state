import type { Reference } from '../schema';

// Cited by the stations. Every station page loads this list, so nothing else belongs in it.
export const sessionReferences = [
  {
    id: 'kim-2023',
    authors:
      'Kim K-B, Jung J-J, Lee J-H, Kim Y-J, Kim J-S, Choi M-H, Kim H-S, Yi J-H, Min B-C, Chung S-C',
    year: 2023,
    title:
      'Frequency-following response effect according to gender using a 10-Hz binaural beat stimulation',
    venue: 'Technology and Health Care',
    doi: '10.3233/THC-236001',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10200219/'
  },
  {
    id: 'jirakittayakorn-2017',
    authors: 'Jirakittayakorn N, Wongsawat Y',
    year: 2017,
    title:
      'Brain Responses to a 6-Hz Binaural Beat: Effects on General Theta Rhythm and Frontal Midline Theta Activity',
    venue: 'Frontiers in Neuroscience',
    doi: '10.3389/fnins.2017.00365',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5487409/'
  },
  {
    id: 'mujib-2021',
    authors: 'Mujib MD, Hasan MA, Qazi SA, Vuckovic A',
    year: 2021,
    title:
      'Understanding the neurological mechanism involved in enhanced memory recall task following binaural beat: a pilot study',
    venue: 'Experimental Brain Research',
    doi: '10.1007/s00221-021-06132-6',
    url: 'https://link.springer.com/article/10.1007/s00221-021-06132-6'
  },
  {
    id: 'de-francesco-2025',
    authors: 'De Francesco L, Schintu S, Mazza A, Ricci R, Dal Monte O',
    year: 2025,
    title: 'What you listen to makes a difference: The impact of music on attention and well‐being',
    venue: 'Annals of the New York Academy of Sciences',
    doi: '10.1111/nyas.70049',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12576875/'
  },
  {
    id: 'nigg-2024',
    authors: 'Nigg JT, Bruton A, Kozlowski MB, Johnstone JM, Karalunas SL',
    year: 2024,
    title:
      'Systematic Review and Meta-Analysis: Do White Noise or Pink Noise Help With Task Performance in Youth With Attention-Deficit/Hyperactivity Disorder or With Elevated Attention Problems?',
    venue: 'Journal of the American Academy of Child & Adolescent Psychiatry',
    doi: '10.1016/j.jaac.2023.12.014',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38428577/'
  },
  {
    id: 'egeland-2023',
    authors: 'Egeland J, Lund O, Kowalik-Gran I, Aarlien AK, Söderlund GBW',
    year: 2023,
    title:
      'Effects of auditory white noise stimulation on sustained attention and response time variability',
    venue: 'Frontiers in Psychology',
    doi: '10.3389/fpsyg.2023.1301771',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10748431/'
  },
  {
    id: 'helps-2014',
    authors: 'Helps SK, Bamford S, Sonuga-Barke EJS, Söderlund GBW',
    year: 2014,
    title:
      'Different Effects of Adding White Noise on Cognitive Performance of Sub-, Normal and Super-Attentive School Children',
    venue: 'PLOS ONE',
    doi: '10.1371/journal.pone.0112768',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4231104/'
  },
  {
    id: 'garcia-argibay-2019',
    authors: 'Garcia-Argibay M, Santed MA, Reales JM',
    year: 2019,
    title:
      'Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis',
    venue: 'Psychological Research',
    doi: '10.1007/s00426-018-1066-8',
    url: 'https://link.springer.com/article/10.1007/s00426-018-1066-8'
  },
  {
    id: 'ingendoh-2023',
    authors: 'Ingendoh RM, Posny ES, Heine A',
    year: 2023,
    title:
      'Binaural beats to entrain the brain? A systematic review of the effects of binaural beat stimulation on brain oscillatory activity, and the implications for psychological research and intervention',
    venue: 'PLOS ONE',
    doi: '10.1371/journal.pone.0286023',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10198548/'
  }
] satisfies Reference[];
