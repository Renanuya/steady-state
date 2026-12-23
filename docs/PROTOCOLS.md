# Protocols and evidence

These decisions use the abstracts and methods linked below. Results refer to the study sample and comparator. Where the abstract gives no effect size or exact p value, none is inferred. Citation IDs match `src/content/references.ts`.

Each fixed beat starts at playback time zero and stays constant. The left tone is the engine's carrier (AUDIO §2). The site uses safety fades and user volume (AUDIO §3), without laboratory calibration. Under CONTENT §5, `durationSec: null` leaves stopping to the listener or timer. Study durations below describe the experiments only. We label this difference on every adapted session.

## Alpha 10 Hz · binaural · `alpha-10`

**Source** — `kim-2023` · Kim K-B, Jung J-J, Lee J-H, Kim Y-J, Kim J-S, Choi M-H, Kim H-S, Yi J-H, Min B-C, Chung S-C (2023). [Frequency-following response effect according to gender using a 10-Hz binaural beat stimulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC10200219/). _Technology and Health Care_ 31(Suppl 1), 3–8. [DOI 10.3233/THC-236001](https://doi.org/10.3233/THC-236001).

**Study** — Abstract and §§2.1–2.3. In 23 healthy adults aged 20–29, researchers compared five minutes without beats with five minutes of pure tones through earphones at about 60 dB. Left 250 Hz, right 260 Hz, fixed 10 Hz difference. No music or noise layer described. EEG alpha power increased significantly in frontal, central, parietal and occipital regions. The temporal difference and differences by gender were nonsignificant. The abstract gives no effect size. They did not test attention.

**Session and deviations** — Stereo headphones, 250 Hz left and 260 Hz right, 10 Hz throughout. No background. This replaces the candidate's 220 Hz and omits its optional pink noise. No baseline phase, preset sound pressure or five-minute stop.

**Verdict** — `ship-adapted` · **C**. The tones are specified, but a short EEG comparison cannot establish a focus benefit.

## Alpha 10 Hz · isochronic · `alpha-10-speakers`

**Source** — `kanzler-2023` · Kanzler SA, Cidral-Filho FJ, Kuerten B, Prediger RD (2023). [Effects of acoustic neurostimulation in healthy adults on symptoms of depression, anxiety, stress and sleep quality: a randomized clinical study](https://www.explorationpub.com/Journals/ent/Article/100464). _Explor Neuroprot Ther._ 3, 481–496. [DOI 10.37349/ent.2023.00064](https://doi.org/10.37349/ent.2023.00064).

**Study** — Methods, “Population” and “Treatment schedule”. The authors report 37 healthy adults aged 18–70 and also mention five withdrawals. Four randomized arms included isochronic tones with white noise and a noise control, 20 minutes daily for 21 days. Despite the 10 Hz label, the schedule varies within 13–38 Hz for the first two minutes, 8–12 Hz at minutes 3–18 and 13–38 Hz at minutes 18–20. The carrier and exact transitions are unspecified.

**Results** — The abstract reports higher temporoparietal EEG alpha across active arms. Only the binaural arm showed significant temporoparietal theta change and a prefrontal beta increase. It reports improvements in mood, stress and sleep questionnaires (DASS-21 and PSQI), without isolating an isochronic effect size or significance versus noise. No focus outcome.

**Session and deviations** — None. A steady 10 Hz gate on 220 Hz alone would invent the carrier, flatten the sequence, remove the white noise and discard the repeated schedule.

**Verdict** — `drop` · **C** for the related research only. No reproducible fixed speaker stimulus.

## Theta 6 Hz · binaural · `theta-6`

**Source** — `jirakittayakorn-2017` · Jirakittayakorn N, Wongsawat Y (2017). [Brain Responses to a 6-Hz Binaural Beat: Effects on General Theta Rhythm and Frontal Midline Theta Activity](https://pmc.ncbi.nlm.nih.gov/articles/PMC5487409/). _Frontiers in Neuroscience_ 11, 365. [DOI 10.3389/fnins.2017.00365](https://doi.org/10.3389/fnins.2017.00365).

**Study** — Methods, “Binaural beat stimulus”, “Participants” and “Experimental procedures”. Of 28 young adults (mean age 21.9), 17 heard 250 Hz left and 256 Hz right at 65 dB SPL, a constant 6 Hz difference. No music or noise layer described. Eleven controls had silence. Five minutes of baseline and five minutes of follow-up surrounded 30 minutes of exposure.

**Results** — The abstract reports widespread EEG theta activity within ten minutes in the sound group, regional increases relative to controls (frontal and parietal-central) and lower tension on the Brunel Mood Scale relative to controls. It gives no numerical effects, significance levels or list of null subscales. No attention task.

**Session and deviations** — Stereo headphones, 250 Hz left and 256 Hz right, 6 Hz throughout. This replaces the candidate's 200 Hz and omits brown noise. No baseline or follow-up period, fixed sound pressure or 30-minute stop. The drowsiness caution follows CONTENT §5 and is not a study finding.

**Verdict** — `ship-adapted` · **C**. The two tones are explicit. The small, silence-controlled comparison addresses EEG and mood.

## Beta 14 Hz · binaural · `beta-14`

**Source** — `mujib-2021` · Mujib MD, Hasan MA, Qazi SA, Vuckovic A (2021). [Understanding the neurological mechanism involved in enhanced memory recall task following binaural beat: a pilot study](https://link.springer.com/article/10.1007/s00221-021-06132-6). _Experimental Brain Research_ 239, 2741–2754. [DOI 10.1007/s00221-021-06132-6](https://doi.org/10.1007/s00221-021-06132-6).

**Study** — Methods, “Participants”, “Experimental procedures” and “BB stimulation”. Sixty healthy adults, 20 per group, received 10, 14 or 30 Hz binaural beats. The 14 Hz group heard 400 Hz left and 414 Hz right via stereo headphones, with no background reported. Three five-minute blocks with eyes closed (15 minutes total) allowed breaks. Listeners set a comfortable level, at least 50 dB above threshold in the experiment.

**Results** — EEG and a pre/post digit span test. The abstract reports significant score gains only at 10 Hz and faster responses only at 10 and 30 Hz. Neither improvement was significant at 14 Hz. No beta-specific EEG effect or effect size is given in the abstract. All groups heard beats, so these comparisons cannot isolate practice effects.

**Session and deviations** — Stereo headphones, 400 Hz left and 414 Hz right, 14 Hz throughout, no noise or music. This replaces the candidate's 240 Hz. We reproduce the sound within a block without scheduled breaks, an eyes-closed instruction, a minimum loudness or a 15-minute stop.

**Verdict** — `ship-adapted` · **C**. The sound is reproducible. The pilot gives no reason to expect a memory gain at this frequency.

## Gamma 40 Hz · isochronic · `gamma-40`

**Sources and findings**

- `han-2023` · Han C, Zhao X, Li M, Haihambo N, Teng J, Li S, Qiu J, Feng X, Gao M (2023, [issue record](https://link.springer.com/article/10.1007/s11571-022-09834-x), online 2022). [Enhancement of the neural response during 40 Hz auditory entrainment in closed-eye state in human prefrontal region](https://pmc.ncbi.nlm.nih.gov/articles/PMC10050539/). _Cognitive Neurodynamics_ 17, 399–410. [DOI 10.1007/s11571-022-09834-x](https://doi.org/10.1007/s11571-022-09834-x).
  Methods, “Auditory stimuli” and “Procedure”. Ten healthy adults heard two-minute blocks of nominally 40 Hz square or sinusoidal stimuli with eyes open or closed and 30 seconds of rest on each side. No background layer described. The paper calls 400 Hz a “barrier” and gives both a 12.5 ms square pulse and 12.5 ms between onsets. Those onsets conflict with a 25 ms cycle. The abstract reports the strongest prefrontal 40 Hz EEG response for the eyes-closed sinusoidal condition and lower alpha with square waves. No effect size or significance given there.
- `lahijanian-2024` · Lahijanian M, Aghajan H, Vahabi Z (2024). [Auditory gamma-band entrainment enhances default mode network connectivity in dementia patients](https://pmc.ncbi.nlm.nih.gov/articles/PMC11161471/). _Scientific Reports_ 14, 13153. [DOI 10.1038/s41598-024-63727-z](https://doi.org/10.1038/s41598-024-63727-z).
  Methods, “Participants” and “Entrainment session and auditory stimulation”. A memory clinic recruited 35 volunteers aged 54–89. Speakers played a 5 kHz tone gated at 40 Hz with 4% duty (1 ms on per 25 ms), without a reported background. Six or ten 40-second trials were separated by 20 seconds of silence. The abstract reports significantly higher frontal–parietal EEG phase locking during stimulation than rest, without a numerical effect size. Neither abstract lists null contrasts or measures everyday focus.

**Session and deviations** — None. Substituting 250 Hz, a smoothed half-cycle gate and continuous playback would resolve the first paper's ambiguity by guessing and change the second paper's carrier, pulse width and rest schedule. Its 5 kHz carrier exceeds the engine's 500 Hz maximum.

**Verdict** — `drop` · **C**, experimental. Neither protocol supports the proposed signal.

## Brown noise · `brown-noise`

**Source** — `de-francesco-2025` · De Francesco L, Schintu S, Mazza A, Ricci R, Dal Monte O (2025). [What you listen to makes a difference: The impact of music on attention and well‐being](https://pmc.ncbi.nlm.nih.gov/articles/PMC12576875/). _Annals of the New York Academy of Sciences_ 1552(1), 273–283. [DOI 10.1111/nyas.70049](https://doi.org/10.1111/nyas.70049).

**Study** — Methods, “Participants”, “Procedure” and “Auditory stimuli”. Twenty-six adults experienced four counterbalanced conditions, including brown noise alone through a headrest speaker. No carrier, beat or music in this control. Sound continued through 180 seconds at rest, a ten-minute attention network test and subjective ratings. Other conditions used silence or slow or fast music. The study also measured heart rate. The abstract attributes improvements in orienting and distraction control to slow music. It gives no estimate, significance test or explicit null result for brown noise versus silence.

**Evidence boundary for both noise sessions** — `nigg-2024` · Nigg JT, Bruton A, Kozlowski MB, Johnstone JM, Karalunas SL (2024). [Systematic Review and Meta-Analysis: Do White Noise or Pink Noise Help With Task Performance in Youth With Attention-Deficit/Hyperactivity Disorder or With Elevated Attention Problems?](https://pubmed.ncbi.nlm.nih.gov/38428577/). _Journal of the American Academy of Child & Adolescent Psychiatry_ 63(8), 778–788. [DOI 10.1016/j.jaac.2023.12.014](https://doi.org/10.1016/j.jaac.2023.12.014). [Open methods under an earlier title](https://pmc.ncbi.nlm.nih.gov/articles/PMC11283987/). The final title matches the DOI record.

The review compared white or pink noise with low or no noise in randomized laboratory tasks. Children and college-age participants with ADHD or elevated symptoms showed a small average gain (13 studies, n = 335, g = 0.249, 95% CI 0.135 to 0.363, p < 0.0001). Comparison groups without ADHD did worse (11 studies, n = 335, g = −0.212, 95% CI −0.355 to −0.069, p = 0.0036). Moderators were nonsignificant. No eligible brown-noise study was found. The pooled estimates cannot be assigned to brown noise or to any one exposure schedule.

**Session and deviations** — Brown noise alone, no tone, beat, ramp or music. The browser generates and loops the noise per AUDIO §2. We cannot match the study recording, headrest speaker or fixed volume. No rest, test, rating or timed stop is imposed. For noise sessions the mixer uses the existing AUDIO §3 safety default (`NOISE_DEFAULT`, −30 dB relative to the master). This is a software gain, unrelated to a sound pressure at the ear.

**Verdict** — `ship-adapted` · **C**. Brown noise was a documented control. Its effect on attention remains uncertain.

## White noise · extra · `white-noise`

**Sources and findings**

- `egeland-2023` · Egeland J, Lund O, Kowalik-Gran I, Aarlien AK, Söderlund GBW (2023). [Effects of auditory white noise stimulation on sustained attention and response time variability](https://pmc.ncbi.nlm.nih.gov/articles/PMC10748431/). _Frontiers in Psychology_ 14, 1301771. [DOI 10.3389/fpsyg.2023.1301771](https://doi.org/10.3389/fpsyg.2023.1301771).
  Methods, “Instruments” and “Procedure”. Sixty-five children referred for assessment completed a visual attention test with and without white noise (one minute of practice, 14 minutes of testing). Headphones played a loop of 15 minutes of television static at 80 dB, reducible to 70 dB. The abstract reports less variable responses and better late performance. The group with more symptoms showed particular gains at the longest interval and fewer omissions relative to the other group during noise. Overall omissions and commissions did not change.
- `helps-2014` · Helps SK, Bamford S, Sonuga-Barke EJS, Söderlund GBW (2014). [Different Effects of Adding White Noise on Cognitive Performance of Sub-, Normal and Super-Attentive School Children](https://pmc.ncbi.nlm.nih.gov/articles/PMC4231104/). _PLOS ONE_ 9(11), e112768. [DOI 10.1371/journal.pone.0112768](https://doi.org/10.1371/journal.pone.0112768).
  Method, “Test Battery” and “Experimental Design”. Ninety children aged 8–10 heard in-phase white noise via headphones at three levels. Visual tasks included five-minute spatial memory testing and a go/no-go task (65, 75 or 85 dB). Two five-minute verbal tasks also included words (65, 70 or 75 dB). No single continuous exposure time is specified. The abstract reports better executive task performance with moderate noise in the least attentive group, no change in the middle group and worse results in the most attentive group. Higher levels added little. Neither primary abstract reports effect sizes or exact significance levels.
- [Nigg et al. (2024)](https://doi.org/10.1016/j.jaac.2023.12.014), `nigg-2024`, supplies the pooled evidence and its limits. See [the full citation and estimates above](#brown-noise--brown-noise). The laboratory levels here describe the experiments only.

**Session and deviations** — Standalone white noise as in the visual tasks. No carrier, modulation, speech or music. The browser's flat-spectrum loop replaces recorded static or a prepared track. No lab level, changes of level, headphone requirement, testing blocks or automatic stop. The noise mixer uses the same safety default as brown noise.

**Verdict** — `ship-adapted` · **B** only for small, group-specific differences on attention tasks. This is the one added candidate. The meta-analysis supports a limited benefit in young people with attention difficulties and worse results in comparison groups.

## Evidence across the binaural sessions

These reviews inform the C grades for [alpha](#alpha-10-hz--binaural--alpha-10), [theta](#theta-6-hz--binaural--theta-6) and [beta](#beta-14-hz--binaural--beta-14). The primary methods above supply the sound parameters.

- `garcia-argibay-2019` · Garcia-Argibay M, Santed MA, Reales JM (2019). [Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis](https://link.springer.com/article/10.1007/s00426-018-1066-8). _Psychological Research_ 83(2), 357–372. [DOI 10.1007/s00426-018-1066-8](https://doi.org/10.1007/s00426-018-1066-8). The publisher's abstract reports a significant pooled effect (g = 0.45, 35 estimates from 22 studies) across several outcomes, including attention and memory. Masked and unmasked beats gave similar results. Exposure timing and length varied. The full methods require access. No single frequency, duration or focus effect can be inferred from this average.
- `ingendoh-2023` · Ingendoh RM, Posny ES, Heine A (2023). [Binaural beats to entrain the brain? A systematic review of the effects of binaural beat stimulation on brain oscillatory activity, and the implications for psychological research and intervention](https://pmc.ncbi.nlm.nih.gov/articles/PMC10198548/). _PLOS ONE_ 18(5), e0286023. [DOI 10.1371/journal.pone.0286023](https://doi.org/10.1371/journal.pone.0286023). The methods selected EEG studies in neurologically healthy adults with normal hearing. Of 14 studies, five supported the predicted response, eight contradicted it and one was mixed. Stimuli, designs and EEG analyses varied. A physiological response and performance on a task are separate outcomes.

## Rejected candidates

- `alpha-10-speakers` — The nominal 10 Hz arm varied across bands and used white noise. Its carrier and precise timing were unavailable.
- `gamma-40` — Ambiguous pulse timing in one study and a 5 kHz, 4% duty stimulus in another. Neither supports a 250 Hz half-duty pulse.
- The draft 220, 200 and 240 Hz binaural carriers and proposed noise mixes were discarded. Each retained pair comes from one primary protocol. The pooled noise estimate alone supplies no standalone pink-noise protocol.

## What this site cannot claim

- An EEG change predicts better focus, memory or work performance.
- A result in one age or attention group applies to everyone. Some groups performed worse.
- All noise colors have the same evidence, or adding noise to tones improves their effect.
- An open-ended, user-controlled session reproduces a laboratory schedule or sound pressure.
- Longer or louder listening is better, or any station provides a medical benefit.

## Myths sources

These sources support `/science/myths`, where every claim has grade **D** and none is a session. `klichowski-2023` also appears in the summary on `/science`. We read the full text unless an entry says otherwise. The PubMed searches ran on 2026-12-23. An empty result means only that PubMed lists nothing under those words.

### 432 Hz tuning restores the body

- `hohneck-2025` · Hohneck A, Rodríguez ÁM, Weingärtner S, Merx K, Sarodnick F, von Gagern F, Mavratzas A, Burkholder I, Schumacher G, Hofmann WK, Hofheinz RD (2025). [Differential effects of sound interventions tuned to 432 Hz or 443 Hz on cardiovascular parameters in cancer patients: a randomized cross-over trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC11755923/). _BMC Complementary Medicine and Therapies_ 25, 18. [DOI 10.1186/s12906-025-04758-5](https://doi.org/10.1186/s12906-025-04758-5).
  Forty-three people with cancer were analyzed. A body monochord, an instrument with 29 strings, was placed on the chest and played live for 15 minutes, tuned to 432 Hz at one visit and 443 Hz at the other. Median heart rate fell by 3 and 1 beats per minute (p = 0.04). Pulse wave velocity, a measure of arterial stiffness, fell with 432 Hz and differed from 443 Hz (p < 0.001). Heart rate variability and two vascular indices changed significantly only at 432 Hz, without a significant difference between the tunings. Mood ratings improved with both. The authors cannot say with certainty whether the specific tuning is responsible. No outcome measures recovery.
- `bozok-2026` · Bozok ÜG, Özcan GB, Bayraktar B, Özen D (2026). [Acute Music-Frequency Exposure Modulates Salivary Stress and Neurotrophic Markers in Young Adults: A Randomized Controlled Trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC13118393/). _Brain and Behavior_ 16(5), e71452. [DOI 10.1002/brb3.71452](https://doi.org/10.1002/brb3.71452).
  On an exam day, 162 students (54 per group) had 20 minutes of 528 Hz music, 432 Hz music or no music, then gave saliva and took a Stroop attention test. GRP78, a marker of cell stress, was higher after 432 Hz than without music. Stroop scores did not differ between groups.
- The pitch difference is arithmetic: 1200 × log₂(440 ÷ 432) ≈ 32 cents, about a third of a semitone.
- Left out: Aravena et al. 2020 ([10.1590/1678-7757-2019-0601](https://doi.org/10.1590/1678-7757-2019-0601)), because the cortisol comparison in its abstract does not match its Table 2, and Calamassi and Pomponi 2019 ([10.1016/j.explore.2019.04.001](https://doi.org/10.1016/j.explore.2019.04.001)), because we could not read its corrigendum.

### 528 Hz repairs DNA

- `chatterjee-2017` · Chatterjee N, Walker GC (2017). [Mechanisms of DNA damage, repair, and mutagenesis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5474181/). _Environmental and Molecular Mutagenesis_ 58(5), 235–263. [DOI 10.1002/em.22087](https://doi.org/10.1002/em.22087).
  A review. The introduction names at least five major DNA repair pathways, and later sections describe the proteins that carry them out.
- `bozok-2026`, [above](#432-hz-tuning-restores-the-body), measured the proteins BDNF, GRP78 and CREB in saliva. It did not measure DNA. CREB was higher and GRP78 lower after 528 Hz than without music. The abstract also reports higher BDNF, but the results section calls the two groups comparable, so the page says only that some levels differed.
- PubMed: `"528 Hz" AND DNA` returned 0 records, `solfeggio AND DNA` 0, and `"528 Hz"` 10. We read those ten abstracts. None tests DNA repair.

### Binaural beats work through speakers

- `chaieb-2015` · Chaieb L, Wilpert EC, Reber TP, Fell J (2015). [Auditory Beat Stimulation and its Effects on Cognition and Mood States](https://pmc.ncbi.nlm.nih.gov/articles/PMC4428073/). _Frontiers in Psychiatry_ 6, 70. [DOI 10.3389/fpsyt.2015.00070](https://doi.org/10.3389/fpsyt.2015.00070).
  A review. Binaural beats are perceived only when each ear receives its own tone. Monaural beats are physical: both tones are summed and presented to each ear at the same time.
- `ingendoh-2023`, [above](#evidence-across-the-binaural-sessions), notes that studies typically use headphones so that each tone reaches one ear only.
- Neither paper tests loudspeakers. That speakers send both tones to both ears is our own step.

### More volume means a stronger effect

- `helps-2014`, [above](#white-noise--extra--white-noise). Moving to the highest noise levels had little effect in any group of children.
- `awada-2022` · Awada M, Becerik-Gerber B, Lucas G, Roll S (2022). [Cognitive performance, creativity and stress levels of neurotypical young adults under different white noise levels](https://pmc.ncbi.nlm.nih.gov/articles/PMC9418159/). _Scientific Reports_ 12, 14566. [DOI 10.1038/s41598-022-18862-w](https://doi.org/10.1038/s41598-022-18862-w).
  Forty adults worked in an office with ambient sound, white noise at 45 dB and white noise at 65 dB. Sustained attention was better at 45 dB than with ambient sound (95.23% against 93.12%). At 65 dB (93.29%) it did not differ from either. Working memory was better at 65 dB than with ambient sound. At 65 dB people made more typing errors (10.77) than at 45 dB (7.38) or with ambient sound (7.33), and skin conductance, a sign of stress, was higher than at 45 dB.
- `dillard-2022` · Dillard LK, Arunda MO, Lopez-Perez L, Martinez RX, Jiménez L, Chadha S (2022). [Prevalence and global estimates of unsafe listening practices in adolescents and young adults: a systematic review and meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC9723884/). _BMJ Global Health_ 7(11), e010501. [DOI 10.1136/bmjgh-2022-010501](https://doi.org/10.1136/bmjgh-2022-010501).
  The discussion states that the risk of hearing loss depends on the loudness, duration and frequency of noise exposure.
- These studies used noise. We found no basis for a statement about the loudness of beats.

### You can train your IQ with beats

- `klichowski-2023` · Klichowski M, Wicher A, Kruszwicka A, Golebiewski R (2023). [Reverse effect of home-use binaural beats brain stimulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC10329717/). _Scientific Reports_ 13, 11079. [DOI 10.1038/s41598-023-38313-4](https://doi.org/10.1038/s41598-023-38313-4).
  Study 2 randomized 600 adults at home and analyzed 551. They took a two-part reasoning test (Raven's matrices or a similar item bank), the second part with sound or in silence. Scores are percentages of correct answers. They fell by 6.50 and 5.96 points with 5 Hz beats and by 5.09 and 7.09 with 15 Hz, one value per test. Silence, classical music and a pure tone brought no significant change. Study 1 (369 analyzed) also found lower scores with 15 Hz, whether or not people were told that the sound helps. Listening lasted one sitting, so training was not tested.
- PubMed: `(binaural beats OR isochronic OR monaural beats OR "auditory beat") AND ("fluid intelligence" OR IQ OR "intelligence quotient" OR Raven OR "intelligence test")` returned this paper alone.

### Theta or delta beats teach you while you sleep

- `ataei-2023` · Ataei S, Simo E, Bergers M, Schoch SF, Axmacher N, Dresler M (2023). [Learning during sleep in humans – A historical review](https://pubmed.ncbi.nlm.nih.gov/37778137/). _Sleep Medicine Reviews_ 72, 101852. [DOI 10.1016/j.smrv.2023.101852](https://doi.org/10.1016/j.smrv.2023.101852).
  Abstract only. Across 51 papers, several support simple forms such as habituation and conditioning. Findings for applied learning such as a language are more divergent, and behavioral evidence that new knowledge transfers to waking life remains inconclusive.
- `schmidig-2024` · Schmidig FJ, Ruch S, Henke K (2024). [Episodic long-term memory formation during slow-wave sleep](https://pmc.ncbi.nlm.nih.gov/articles/PMC11045222/). _eLife_ 12, RP89601. [DOI 10.7554/eLife.89601](https://doi.org/10.7554/eLife.89601).
  Thirty sleepers heard spoken pairs of a made-up word and a real one, timed to the troughs or the peaks of slow brain waves (15 people each). After 12 and 36 hours the trough group sorted the made-up words correctly 39.11% of the time, against a chance level of 33.33% (p = 0.032). The peak group stayed at chance.
- PubMed: `(binaural beats OR isochronic tones OR "auditory beat stimulation") AND sleep AND (learning OR memory OR vocabulary)` returned 4 records. We read the abstracts. None tests learning during sleep.
