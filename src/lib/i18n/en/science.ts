// /science and /science/myths. Facts restate docs/PROTOCOLS.md and nothing else.
// \u00a0 keeps a unit on the same line as its number.
export const science = {
  'meta.science':
    'What studies of rhythmic sound and noise measured, how we grade it, and sources.',
  'meta.myths':
    'Six popular claims about sound and the brain that lack credible evidence, with sources.',

  'science.lead':
    'No station on this site has strong evidence behind it. Here is what the studies measured, what they did not find, and what we left out.',

  'science.short.title': 'The short version',
  'science.short.beta.title': 'Beta 14\u00a0Hz showed no clear gain.',
  'science.short.beta.text':
    'In the pilot study behind this station, neither recall scores nor response speed improved significantly at 14\u00a0Hz.',
  'science.short.white.title': 'White noise helped some groups and set others back.',
  'science.short.white.text':
    'Young people with attention difficulties did slightly better on lab tasks. Comparison groups did worse.',
  'science.short.brown.title': 'Brown noise was only a comparison sound.',
  'science.short.brown.text':
    'The study behind it credits slow music for the improvements. The effect of brown noise on attention is uncertain.',
  'science.short.focus.title': 'Alpha and theta were not tested for focus.',
  'science.short.focus.text':
    'One study recorded brain activity. The other recorded brain activity and mood. Neither had an attention task.',
  'science.short.reviews.title': 'Reviews of binaural beats disagree.',
  'science.short.reviews.text':
    'One found an average benefit across several outcomes. In another, five of 14 studies found the expected brain response and eight contradicted it.',
  'science.short.home.title': 'In a home test, scores fell with beats.',
  'science.short.home.text':
    'Adults did worse on a reasoning test while binaural beats played. Silence, classical music and a plain tone made no significant difference.',

  'science.grades.title': 'The grades',
  'science.grades.intro': 'Every station carries a letter. It rates the evidence, not the sound.',
  'science.grades.letter': 'Grade',
  'science.grades.A': 'Several controlled studies or meta-analyses found the same effect.',
  'science.grades.B':
    'Some controlled evidence of a benefit, but small or only under certain conditions.',
  'science.grades.C':
    'Mixed or preliminary: small studies, inconsistent results, or a plausible idea without good outcome data.',
  'science.grades.D': 'No credible evidence, or evidence against the claim.',
  'science.grades.none': 'No station has this grade.',
  'science.grades.never': 'Never offered as a station.',

  'science.read.title': 'How to read them',
  'science.read.people':
    'A grade covers what was tested, in the people who were tested. A result in children may not hold for adults.',
  'science.read.eeg':
    'Several studies used EEG, a recording of electrical activity in the brain. A change there is not the same as better focus.',
  'science.read.lower': 'When sources disagree, we use the lower grade.',
  'science.read.vary': 'Individual responses vary. No grade can say how a sound will work for you.',

  'science.sessions.title': 'Station by station',
  'science.sessions.intro':
    'Each pair of tones comes from one published study. Every station page says how our version differs from it.',
  'science.tested': 'Tested',
  'science.found': 'Found',
  'science.open': 'Not shown',
  'science.sources': 'Sources',
  'science.alpha10.tested':
    '23 adults aged 20 to 29. Five minutes without beats, compared with five minutes of 250\u00a0Hz in the left ear and 260\u00a0Hz in the right.',
  'science.alpha10.found':
    'Alpha activity in the EEG rose at the front, center and back of the head. The change at the sides was not significant.',
  'science.alpha10.open': 'Any effect on focus. Attention was not tested.',
  'science.theta6.tested':
    '28 young adults. For 30 minutes, 17 heard 250\u00a0Hz in the left ear and 256\u00a0Hz in the right. The other 11 had silence.',
  'science.theta6.found':
    'Theta activity in the EEG became widespread within ten minutes. The sound group also reported less tension.',
  'science.theta6.open': 'Any effect on focus. There was no attention task.',
  'science.beta14.tested':
    '60 adults in three groups of 20, with beats of 10, 14 or 30\u00a0Hz. They took a digit recall test before and after 15 minutes of sound.',
  'science.beta14.found':
    'Nothing significant at 14\u00a0Hz. Scores rose only at 10\u00a0Hz, and responses sped up only at 10 and 30\u00a0Hz.',
  'science.beta14.open':
    'Any reason to expect better memory at 14\u00a0Hz. All groups heard beats, so practice may explain the other gains.',
  'science.brownNoise.tested':
    '26 adults. Each took a ten-minute attention test in silence, with slow music, with fast music and with brown noise from a headrest speaker.',
  'science.brownNoise.found':
    'The authors credit slow music for the improvements. A separate review of noise and attention found no brown noise study it could include.',
  'science.brownNoise.open':
    'Whether brown noise is better than silence. The abstract gives no figure for that.',
  'science.whiteNoise.tested':
    'A meta-analysis of lab tasks with white or pink noise, in children and college-age participants. We also use two single studies, of 65 and 90 children.',
  'science.whiteNoise.found':
    'A small average gain with ADHD or elevated symptoms (13 studies, 335 people, g = 0.249). Worse results in comparison groups (11 studies, 335 people, g = −0.212). An effect size g of 0 means no difference.',
  'science.whiteNoise.open':
    'A benefit for everyone. In the study of 90 children, the most attentive did worse and the middle group did not change.',

  'science.dropped.title': 'Two stations we dropped',
  'science.dropped.speakers.title': 'Alpha 10\u00a0Hz for speakers',
  'science.dropped.speakers.text':
    'The study calls its sound 10\u00a0Hz, but the rhythm moved between 8 and 38\u00a0Hz within each 20-minute session and came with white noise. The paper does not give the pitch of the tone or the exact timing. A steady version would have been our own invention.',
  'science.dropped.gamma.title': 'Gamma 40\u00a0Hz',
  'science.dropped.gamma.text':
    'We had planned pulses of a 250\u00a0Hz tone. One study, of ten adults, describes its pulses in two ways that contradict each other. The other, of 35 volunteers from a memory clinic, used a 5,000\u00a0Hz tone, far above the 500\u00a0Hz limit of our sound engine. Neither supports our plan.',

  'science.limits.title': 'What this site cannot claim',
  'science.limits.intro': 'Nothing on this page supports any of these statements.',
  'science.limits.eeg': 'An EEG change predicts better focus, memory or work performance.',
  'science.limits.groups': 'A result in one age or attention group applies to everyone.',
  'science.limits.groupsNote': 'Some groups performed worse.',
  'science.limits.noise':
    'All noise colors have the same evidence, or adding noise to tones improves their effect.',
  'science.limits.lab':
    'An open-ended, user-controlled session reproduces a laboratory schedule or sound pressure.',
  'science.limits.more':
    'Longer or louder listening is better, or any station provides a medical benefit.',

  'science.myths.title': 'Popular claims with no support',
  'science.myths.text':
    'Six claims get grade D, among them that beats can train your IQ or teach you while you sleep.',
  'science.myths.link': 'Read the myths →',

  'science.references.title': 'References',
  'science.references.intro': 'Every title links to the paper.',
  'science.etAl': '{name} et al.',
  'science.and': ' & ',

  'myths.lead':
    'Six popular claims about sound and the brain. Each has grade D: no credible evidence, or evidence against it. We offer none of them as a station.',
  'myths.grades': 'How the grades work →',

  'myths.tuning.claim': '“432\u00a0Hz tuning restores the body.”',
  'myths.tuning.text':
    'Tuning music to 432\u00a0Hz instead of the usual 440\u00a0Hz lowers every note by about a third of a semitone. In one trial, 43 people with cancer had a stringed instrument played on their chest, once tuned to 432\u00a0Hz and once to 443\u00a0Hz. The lower tuning did slightly better on heart rate (a drop of 3 beats per minute against 1) and on one artery measure. Mood improved with both, and the authors cannot say for certain that the tuning made the difference. In another trial, a marker of cell stress was higher in students who had heard 432\u00a0Hz music than in students who had heard none. Neither trial tested recovery from illness.',

  'myths.dna.claim': '“The ‘Solfeggio’ tone of 528\u00a0Hz repairs DNA.”',
  'myths.dna.text':
    'Cells repair DNA with their own proteins, along at least five major pathways. We searched PubMed for “528\u00a0Hz” together with DNA in December 2026 and it returned no studies. One trial did play 528\u00a0Hz music to students for 20 minutes. It measured three proteins in saliva, not DNA. Some levels differed from those of students who heard no music, but scores on an attention test did not.',

  'myths.speakers.claim': '“Binaural beats work through speakers.”',
  'myths.speakers.text':
    'A binaural beat is not in the sound itself. You perceive it when each ear gets its own tone, which is why studies usually use headphones. From speakers, both tones reach both ears. You may still hear a pulse, but it is an ordinary beat, made by two tones mixing. Researchers call that a monaural beat, and it is a different stimulus.',

  'myths.volume.claim': '“More volume means a stronger effect.”',
  'myths.volume.text':
    'In the noise studies we read, louder was not reliably better. With 90 schoolchildren, moving to the highest levels had little effect. With 40 adults, noise at 45\u00a0dB improved sustained attention and noise at 65\u00a0dB did not. The louder noise did help working memory, but it came with more typing errors and, compared with the quieter noise, more signs of stress. These studies used noise, so they do not settle the question for beats. The risk of hearing loss does depend on loudness, along with how long and how often you listen.',

  'myths.iq.claim': '“You can train your IQ with beats.”',
  'myths.iq.text':
    'In one study, 551 adults took a two-part reasoning test at home. During the second part some heard binaural beats at 5 or 15\u00a0Hz, and their scores fell by 5 to 7 percentage points. For those who heard classical music, a plain tone or nothing, scores did not change significantly. That was a single sitting, so it says nothing about weeks of practice. We found no study in which repeated listening raised intelligence.',

  'myths.sleep.claim': '“Theta or delta beats teach you while you sleep.”',
  'myths.sleep.text':
    'Simple learning during sleep, such as conditioning, has some support. A review of 51 papers found mixed results for anything more complex, such as a language, and no conclusive sign that new knowledge carries over to waking life. In one experiment, spoken word pairs were played in deep sleep, timed to a precise point in the slow brain waves. Later guesses about those words were right 39% of the time, where chance is 33%. At a different point in the wave, the effect was gone. Beats carry no words to learn, and we found no study in which they taught sleepers anything.'
} as const;
