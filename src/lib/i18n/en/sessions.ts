// Long-form text under each session stage. Facts come from docs/PROTOCOLS.md and nowhere else.
// {left}, {right}, {beat}, {level} and {grade} are filled in from the session.

const slugs = ['alpha-10', 'theta-6', 'beta-14', 'brown-noise', 'white-noise'] as const;
type Slug = (typeof slugs)[number];
type Part = 'what' | 'research' | 'differs' | 'use';

/** The catalog types a slug as any string. This narrows it to one that has a text. */
export function hasText(slug: string): slug is Slug {
  return slugs.some((known) => known === slug);
}

const prose = (...sentences: string[]) => sentences.join(' ');

// Sentences that several sessions share.
const twoTones = prose(
  'Two steady, pure tones, one for each ear: {left} Hz on the left and {right} Hz on the right.',
  'The {beat} Hz difference between them is the beat, and it stays the same while you listen.',
  'There is no music, and no noise unless you add it.'
);
const reviews = prose(
  'Results for binaural beats are mixed overall: in a review of 14 EEG studies, 8 contradicted the predicted effect on brain activity, 5 supported it and 1 was mixed (Ingendoh et al., 2023).',
  'A meta-analysis of 22 studies found an average effect across several outcomes, including attention and memory, but it cannot be tied to {beat} Hz or to focus (Garcia-Argibay et al., 2019).'
);
const noiseLoop = prose(
  'Your browser generates the noise and repeats it in a loop.',
  'By default it plays {level} dB below the main volume, which is a software setting, not the loudness at your ear.'
);
const playback =
  'The sound fades in and out, you choose the volume, and it plays until you stop it or the timer runs out.';
const addedNoise = 'The noise slider can add brown noise, which was not part of the study.';
const listening = prose(
  'Set your device volume low, press play, adjust it to a comfortable, moderate level, then work as usual.',
  'Stop whenever you like, and at once if it feels uncomfortable.',
  'Individual responses vary, and we cannot say that longer or louder listening works better.'
);
const withHeadphones = prose(
  'Use stereo headphones or earbuds, so that each ear gets its own tone.',
  listening
);
const withOrWithoutHeadphones = prose('Headphones are optional.', listening);

const texts = {
  'text.alpha-10.what': twoTones,
  'text.alpha-10.research': prose(
    'The study behind these tones measured brain activity (EEG), not attention, so it cannot show a benefit for focus.',
    reviews,
    'In the study itself, 23 adults aged 20–29 showed more alpha activity during 5 minutes of these tones than during 5 minutes without beats, in 4 of 5 EEG regions (Kim et al., 2023).'
  ),
  'text.alpha-10.differs': prose(
    'The two tones match the study, but the setting does not.',
    'The study played them for 5 minutes through earphones, at about 60 dB, and compared that with 5 minutes without beats.',
    'Here there is no comparison phase, no set loudness and no 5-minute stop.',
    playback,
    addedNoise
  ),
  'text.alpha-10.use': withHeadphones,

  'text.theta-6.what': twoTones,
  'text.theta-6.research': prose(
    'The study behind these tones measured mood and brain activity (EEG), not attention, so it cannot show a benefit for focus.',
    reviews,
    'In the study itself, which was small, 17 young adults who heard these tones showed more theta activity in some EEG regions, and scored lower for tension, than 11 who had silence (Jirakittayakorn and Wongsawat, 2017).'
  ),
  'text.theta-6.differs': prose(
    'The two tones match the study, but the setting does not.',
    'The study played them for 30 minutes at 65 dB, with 5 minutes of baseline before and 5 minutes of follow-up after.',
    'Here there is no baseline or follow-up, no set loudness and no 30-minute stop.',
    playback,
    addedNoise
  ),
  'text.theta-6.use': prose(
    withHeadphones,
    'If you feel drowsy, stop, and do not listen while driving or operating machinery.',
    'That caution is ours, not a finding of the study.'
  ),

  'text.beta-14.what': twoTones,
  'text.beta-14.research': prose(
    'The pilot study behind these tones found no significant gain at 14 Hz, in memory scores or in response speed (Mujib et al., 2021).',
    'Across its three groups of 20 adults, scores rose significantly only at 10 Hz and responses were faster only at 10 and 30 Hz; every group heard beats, so even those gains cannot be separated from practice.',
    reviews
  ),
  'text.beta-14.differs': prose(
    'The two tones match what the study’s 14 Hz group heard, but the setting does not.',
    'That group listened with eyes closed in three 5-minute blocks, could take breaks, and set a comfortable level above a required minimum.',
    'Here there are no scheduled breaks, no instruction to close your eyes, no minimum loudness and no 15-minute stop.',
    playback,
    addedNoise
  ),
  'text.beta-14.use': withHeadphones,

  'text.brown-noise.what': prose(
    'A steady random sound with no tone, no beat and no music.',
    'Low frequencies are the strongest, and the level falls by 6 dB with every octave going up.',
    noiseLoop
  ),
  'text.brown-noise.research': prose(
    'The effect of brown noise on attention is uncertain.',
    'In the study behind this station it was a control condition: 26 adults took an attention test with brown noise, silence, slow music and fast music, and the abstract credits improvements to slow music (De Francesco et al., 2025).',
    'It gives no result for brown noise compared with silence.',
    'A meta-analysis of white and pink noise found no eligible study of brown noise, so its averages do not apply here (Nigg et al., 2024).'
  ),
  'text.brown-noise.differs': prose(
    'The study played a recording at a fixed volume through a speaker in a headrest.',
    'Your browser generates its own noise instead, so this is not the same recording.',
    'In the study the noise ran through 3 minutes of rest, a 10-minute attention test and some ratings; here nothing is scheduled.',
    playback
  ),
  'text.brown-noise.use': prose(
    withOrWithoutHeadphones,
    'If the noise distracts you, turn it off.'
  ),

  'text.white-noise.what': prose(
    'A steady random sound with no tone, no beat and no music.',
    'It is equally strong at all frequencies, like television static.',
    noiseLoop
  ),
  'text.white-noise.research': prose(
    'In laboratory tasks with white or pink noise, comparison groups without ADHD did worse (11 studies), while children and college-age participants with ADHD or elevated attention problems showed a small average gain (13 studies; Nigg et al., 2024).',
    'Among 90 children aged 8–10, the most attentive did worse with white noise, the middle group did not change and the least attentive did better (Helps et al., 2014).',
    'Among 65 children referred for assessment, missed and false responses did not change overall, although responses were less variable (Egeland et al., 2023).',
    'Grade {grade} covers only these small, group-specific differences on attention tasks, and it is not a medical claim.'
  ),
  'text.white-noise.differs': prose(
    'The studies played recorded television static or a prepared track through headphones, at levels the researchers set, during timed tests.',
    'Here your browser generates the noise, headphones are optional and there are no tests.',
    playback,
    'The studies tested children and young people, so their results may not apply to you.'
  ),
  'text.white-noise.use': prose(
    withOrWithoutHeadphones,
    'If your work goes worse with the noise, turn it off: some groups in these studies did worse.'
  )
} as const satisfies Record<`text.${Slug}.${Part}`, string>;

export const sessionText = {
  'text.marker': '#',
  'text.what': 'What this is',
  'text.more': 'Research and sources',
  'text.research': 'What the research says',
  'text.differs': 'How our version differs',
  'text.use': 'How to use it',
  'text.sources': 'Sources',
  ...texts
} as const;
