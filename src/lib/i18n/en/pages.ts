// /safety, /about and /contribute.
// Names in braces become file links and commands on /contribute. Translations keep them as they are.
export const pages = {
  'meta.safety':
    'Who should be careful with rhythmic sound, and how to listen at a moderate level.',
  'meta.about':
    'Free, open-source focus radio, generated in your browser. No accounts, no tracking.',
  'meta.contribute': 'How to add a station, a reference or a translation to Steady State.',
  'meta.engine': 'Hidden listening harness for the audio engine.',

  'safety.lead':
    'Nothing on this site is medical advice. No station is a remedy for any condition, or meant to manage one.',
  'safety.doctorTitle': 'Ask a doctor first',
  'safety.doctorLead': 'Talk to a doctor before using rhythmic sound if you have:',
  'safety.seizures': 'epilepsy or a history of seizures',
  'safety.hearing': 'a hearing condition',
  'safety.implant': 'an implanted medical device',
  'safety.doctorNote': 'This page cannot judge your case. A doctor can.',
  'safety.stopTitle': 'Stop if it feels wrong',
  'safety.stopText':
    'Stop if you feel uncomfortable, dizzy or anxious. There is nothing to push through.',
  'safety.drivingTitle': 'Not while driving',
  'safety.drivingText':
    'Do not listen while driving or operating machinery, or when you need to hear what is around you.',
  'safety.volumeTitle': 'Keep the volume moderate',
  'safety.volumeText':
    'The site limits its own output, but it cannot tell how loud your device or headphones are. We make no claim that louder or longer listening does more.',
  'safety.screenTitle': 'The site never flashes',
  'safety.screenText':
    'The beat is drawn as a plot that scrolls slowly, never as a pulse. One thing blinks: the cursor beside the site name, once a second. Both stay still if your device asks for reduced motion.',
  'safety.screenSound': 'Rhythmic sound can still affect some people, even with the screen off.',
  'safety.science': 'What the studies found, and what they did not',

  'about.lead':
    'Steady State plays tones and noise to work to. Your browser makes the sound, using frequencies and noise types taken from published studies. It is free.',
  'about.whyTitle': 'Why it exists',
  'about.whyText':
    'Rhythmic sound attracts large claims. The evidence is modest and mixed, so every station shows what it plays, which studies it rests on and a grade from A to D. Nothing here has earned an A.',
  'about.whyYou':
    'A station may help you settle into work. It may also do nothing. Individual responses vary.',
  'about.howTitle': 'How it works',
  'about.howBegin': 'Nothing plays until you press play.',
  'about.howSound': 'Your browser computes the sound. No music, recorded or generated.',
  'about.howBeat': '250 Hz in one ear and 260 Hz in the other make a 10 Hz beat.',
  'about.howLevel': 'Sound fades in over at least two seconds, under a fixed ceiling.',
  'about.howOffline': 'After a first visit, the site works offline.',
  'about.privacyTitle': 'No tracking, no accounts',
  'about.privacyText':
    'There are no analytics, no cookies and nothing to sign up for. Your settings stay in this browser’s local storage. The pages load nothing from other sites.',
  'about.privacyHost': 'As with any website, the host can see which files are requested.',
  'about.sourceTitle': 'Open source',
  'about.sourceText':
    'The code, the text and the station presets are public. Copy them, change them and share them under these licenses.',
  'about.code': 'Code',
  'about.codeLicense': 'MIT',
  'about.text': 'Text',
  'about.textLicense': 'CC BY-SA 4.0',
  'about.presets': 'Station presets',
  'about.presetsLicense': 'CC0',
  'about.font': 'Font',
  'about.fontLicense': 'IBM Plex Mono, SIL Open Font License 1.1',
  'about.repo': 'Source code on GitHub',
  'about.contribute': 'How to contribute',

  'contribute.lead':
    'Steady State is built in public on GitHub. Changes arrive as pull requests. {contributing} has the rules and the checks to run first.',
  'contribute.sessionTitle': 'Add a station',
  'contribute.sessionFind':
    'Find a published study that says what it played: the mode, the tones or the kind of noise, and for how long. A number that is not in a study does not go in a station.',
  'contribute.sessionDescribe':
    'Write it up in {protocols}: what was played, what was measured, what was found, and every way the station differs.',
  'contribute.sessionAdd': 'Add the station to {sessions} and its text to {strings}.',
  'contribute.sessionCheck':
    'Grade it by the scale in {content} and run {validate}. That rejects a station with no source, or with a grade above its cap.',
  'contribute.referenceTitle': 'Add a reference',
  'contribute.referenceOpen':
    'Open the DOI page and check the title, the authors and the year. Never cite from memory.',
  'contribute.referenceAdd':
    'Add the entry to {references}. A study that found nothing counts as much as one that found something.',
  'contribute.referenceCheck': 'Run {verify}. It looks up every DOI and compares the titles.',
  'contribute.translationTitle': 'Add a translation',
  'contribute.translationCopy':
    'Copy the English text in {strings} and translate it. Leave the keys, the numbers and the units alone.',
  'contribute.translationHedge':
    'Keep the hedges: where the English says “may”, so does the translation. The banned phrases in {content} apply in every language.',
  'contribute.translationCheck': 'Run {check}. It fails if a line is missing.',
  'contribute.mistakeTitle': 'Report a mistake',
  'contribute.mistakeText':
    'A wrong number, a study we misread, a page that broke: open an issue. No code needed.',
  'contribute.mistakeLink': 'Open an issue on GitHub',

  // The hidden engine page, and catalogue notes that no page prints.
  'control.stop': '■ stop',
  'mode.binaural': 'binaural',
  'mode.speakers': 'speakers',
  'mode.isochronic': 'isochronic',
  'mode.monaural': 'monaural',
  'mode.masking': 'masking',
  'adaptation.alpha10': 'Study tones lasted 5 min.',
  'adaptation.theta6': 'Study tones lasted 30 min.',
  'adaptation.beta14': 'It used three 5-minute blocks.',
  'adaptation.brownNoise': 'Based on a study control.',
  'adaptation.whiteNoise': 'The studies used timed tasks.',
  'engine.mode': 'Mode',
  'engine.carrier': 'Carrier (Hz)',
  'engine.beat': 'Beat (Hz)',
  'engine.noise': 'Noise',
  'engine.volume': 'Volume',
  'engine.off': 'off',
  'engine.white': 'white',
  'engine.pink': 'pink',
  'engine.brown': 'brown',
  'engine.idle': 'Stopped',
  'engine.noiseOnly': 'Noise only',
  'engine.left': 'L',
  'engine.right': 'R',
  'engine.first': 'f₁',
  'engine.second': 'f₂',
  'engine.difference': 'Δ',
  'engine.modulation': 'Beat',
  'engine.hz': ' Hz',
  'engine.percent': '%',
  'engine.timeSeparator': ':',
  'engine.playing': 'Playing {mode} with a {beat} hertz beat.',
  'engine.clamped': 'A setting was adjusted to stay within the engine limits.',
  'engine.error': '✕ Audio could not run. Check your browser’s audio settings and try again.'
} as const;
