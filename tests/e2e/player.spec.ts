import { expect, type Page } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { t } from '../../src/lib/i18n';
import { checkAccessibility, test } from './fixtures';

type Probe = Window & { contexts: AudioContext[]; peaks: AnalyserNode[]; outputs: string[] };

// Record every real context and tap the last node before the speakers or the
// WebKit media stream. The page itself exposes nothing for tests.
function probe() {
  const target = window as unknown as Probe;
  target.contexts = [];
  target.peaks = [];
  target.outputs = [];
  if (typeof AudioContext === 'undefined') return;
  window.AudioContext = new Proxy(AudioContext, {
    construct(Native, args) {
      const ctx = Reflect.construct(Native, args) as AudioContext;
      target.contexts.push(ctx);
      return ctx;
    }
  });
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
    const [node] = args;
    if (node instanceof AudioDestinationNode || node instanceof MediaStreamAudioDestinationNode) {
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 8192;
      target.peaks.push(analyser);
      target.outputs.push(node.constructor.name);
      Reflect.apply(connect, this, [analyser]);
    }
    return Reflect.apply(connect, this, args);
  } as typeof connect;
}

const state = (page: Page) =>
  page.evaluate(() => (window as unknown as Probe).contexts.at(-1)?.state);

const level = (page: Page) =>
  page.evaluate(() => {
    const analyser = (window as unknown as Probe).peaks.at(-1);
    if (!analyser) return 0;
    const frame = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(frame);
    return Math.max(...frame.map(Math.abs));
  });

const begin = (page: Page) => page.getByRole('button', { name: t('control.begin'), exact: true });
const pause = (page: Page) => page.getByRole('button', { name: t('control.pause'), exact: true });
const volume = (page: Page) => page.getByRole('slider', { name: t('control.volume') });
const row = (page: Page, i: number) =>
  page
    .getByRole('navigation', { name: t('nav.sessions') })
    .getByRole('link')
    .nth(i);

test.beforeEach(async ({ page, browserName }) => {
  test.skip(
    browserName === 'webkit' && process.platform === 'win32',
    'Playwright WebKit on Windows ships without Web Audio'
  );
  await page.addInitScript(probe);
});

test('begin fades in real sound, pause suspends it, begin resumes', async ({ page }) => {
  await page.goto('/');
  expect(await state(page)).toBeUndefined();
  await begin(page).click();
  await expect.poll(() => state(page)).toBe('running');
  await expect(pause(page)).toBeVisible();
  await expect.poll(() => level(page)).toBeGreaterThan(0.0005);
  await expect(page.getByText('00:02 / ∞')).toBeVisible();
  await expect(page.locator('[aria-live="polite"]').first()).toContainText('Playing Alpha 10 Hz');
  await checkAccessibility(page);
  await pause(page).click();
  await expect.poll(() => state(page)).toBe('suspended');
  await expect(begin(page)).toBeVisible();
  await begin(page).click();
  await expect.poll(() => state(page)).toBe('running');
});

test('begin pressed during the fade-out keeps playing', async ({ page }) => {
  await page.goto('/');
  await begin(page).click();
  await expect(pause(page)).toBeVisible();
  await expect.poll(() => level(page)).toBeGreaterThan(0.0005);
  await pause(page).click();
  await begin(page).click();
  await page.waitForTimeout(2500);
  expect(await state(page)).toBe('running');
  await expect(pause(page)).toBeVisible();
  expect(await level(page)).toBeGreaterThan(0.0005);
});

test('switching and navigating never stop the sound', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await begin(page).click();
  await expect(pause(page)).toBeVisible();
  await row(page, 2).click();
  await expect(page).toHaveURL('/s/beta-14/');
  await expect(page.locator('.readout')).toContainText('414.00');
  await expect(pause(page)).toBeVisible();
  await page.getByRole('link', { name: t('nav.about'), exact: true }).click();
  const bar = page.locator('[data-transport]');
  await expect(bar).toBeVisible();
  await expect(bar).toContainText(t('title.beta14'));
  await expect(row(page, 2)).toHaveAttribute('aria-current', 'true');
  expect(await state(page)).toBe('running');
  expect(await page.evaluate(() => (window as unknown as Probe).contexts.length)).toBe(1);
  await row(page, 3).click();
  await expect(bar).toBeHidden();
  await expect(page.locator('figcaption')).toContainText(t('meter.sample'));
  await expect(pause(page)).toBeVisible();
  await expect.poll(() => level(page)).toBeGreaterThan(0.0001);
});

test('a deep link selects without playing', async ({ page }) => {
  await page.goto('/s/theta-6/');
  await page.getByRole('link', { name: t('site.name') }).click();
  await expect(page.locator('h1')).toHaveText(t('title.theta6'));
  expect(await state(page)).toBeUndefined();
});

test('the timer survives navigation and ends with a long fade', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('1');
  await expect(page.getByText('25:00 left')).toBeVisible();
  await begin(page).click();
  // Pause already shows while the engine loads. The countdown starts with the sound.
  await expect(page.locator('[aria-live="polite"]').first()).toContainText('Playing');
  await page.clock.fastForward('10:00');
  await page.getByRole('link', { name: t('nav.about'), exact: true }).click();
  await expect(page.locator('[data-transport]')).toContainText(/14:5\d left/);
  await page.clock.fastForward('15:00');
  await expect(page.locator('[data-transport]')).toContainText('00:00 left');
  // Still audible early in the 20-second fade.
  expect(await state(page)).toBe('running');
  await expect.poll(() => state(page), { timeout: 25_000 }).toBe('suspended');
  await expect(page.locator('[data-transport]')).toContainText('25:00 left');
});

test('every shortcut works and form controls keep their keys', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(' ');
  await expect(pause(page)).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await expect(volume(page)).toHaveValue('40');
  await page.keyboard.press('ArrowDown');
  await expect(volume(page)).toHaveValue('35');
  await page.keyboard.press('m');
  await expect(volume(page)).toHaveAttribute('aria-valuetext', t('control.muted'));
  await expect.poll(() => level(page)).toBeLessThan(0.00001);
  await page.keyboard.press('m');
  await page.keyboard.press('j');
  await expect(page.locator('h1')).toHaveText(t('title.theta6'));
  await page.keyboard.press('k');
  await page.keyboard.press('k');
  await expect(page.locator('h1')).toHaveText(t(sessions.at(-1)!.titleKey));
  await page.keyboard.press('3');
  await expect(page.getByRole('button', { name: '90 minutes' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.keyboard.press('t');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await volume(page).focus();
  await page.keyboard.press('m');
  await expect(volume(page)).toHaveAttribute('aria-valuetext', '35%');
  await page.keyboard.press('ArrowUp');
  await expect(volume(page)).toHaveValue('36');
  await volume(page).blur();
  await page.keyboard.press('?');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: t('shortcuts.on') }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('m');
  await expect(volume(page)).toHaveAttribute('aria-valuetext', '36%');
});

test('the dial, previous and next tune the radio without stopping it', async ({ page }) => {
  await page.goto('/s/alpha-10/', { waitUntil: 'networkidle' });
  const heading = page.locator('h1');
  await begin(page).click();
  await expect(page.getByText(t('air.on'), { exact: true })).toBeVisible();
  const dial = (await page.locator('.dial').boundingBox())!;
  const at = (percent: number) => [dial.x + (dial.width * percent) / 100, dial.y + 30] as const;
  await page.mouse.click(...at(90));
  await expect(heading).toHaveText(t('title.whiteNoise'));
  await expect(page).toHaveURL('/s/white-noise/');
  await page.mouse.move(...at(90));
  await page.mouse.down();
  await page.mouse.move(...at(15), { steps: 12 });
  await page.mouse.up();
  await expect(heading).toHaveText(t('title.theta6'));
  await page.mouse.move(...at(90));
  await expect(heading).toHaveText(t('title.theta6'));
  await page.getByRole('button', { name: t('control.nextName') }).click();
  await expect(heading).toHaveText(t('title.beta14'));
  await page.getByRole('button', { name: t('control.previousName') }).click();
  await expect(heading).toHaveText(t('title.theta6'));
  await expect(page).toHaveURL('/s/theta-6/');
  await expect(page.getByText(t('air.on'), { exact: true })).toBeVisible();
  expect(await state(page)).toBe('running');
});

test('j moves the address on a session page', async ({ page }) => {
  await page.goto('/s/alpha-10/', { waitUntil: 'networkidle' });
  await page.keyboard.press('j');
  await expect(page).toHaveURL('/s/theta-6/');
});

test('settings persist and bad stored values are ignored', async ({ page }) => {
  await page.goto('/');
  await volume(page).fill('50');
  await page.getByText(t('control.tuning')).click();
  await page.getByRole('slider', { name: t('control.tones') }).fill('-20');
  await page.getByRole('slider', { name: t('control.addNoiseLabel') }).fill('-36');
  await expect(page.getByText(t('notice.addedNoise'))).toBeVisible();
  await page.getByRole('button', { name: '50 minutes' }).click();
  await page.getByRole('button', { name: t('notice.gotIt') }).click();
  await page.keyboard.press('j');
  await page.reload();
  await page.getByText(t('control.tuning')).click();
  await expect(page.locator('h1')).toHaveText(t('title.theta6'));
  await expect(volume(page)).toHaveValue('50');
  await expect(page.getByRole('slider', { name: t('control.tones') })).toHaveValue('-20');
  await expect(page.getByText('50:00 left')).toBeVisible();
  await expect(page.getByText(t('notice.headphonesShort'))).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('ss:volume', '900');
    localStorage.setItem('ss:tone', 'loud');
    localStorage.setItem('ss:timer', '7');
    localStorage.setItem('ss:session', 'gone');
  });
  await page.reload();
  await page.getByText(t('control.tuning')).click();
  await expect(volume(page)).toHaveValue('100');
  await expect(page.getByRole('slider', { name: t('control.tones') })).toHaveValue('-24');
  await expect(page.locator('h1')).toHaveText(t('title.alpha10'));
});

test('an external suspension shows paused and can be resumed', async ({ page }) => {
  await page.goto('/');
  await begin(page).click();
  await expect(page.locator('[aria-live="polite"]').first()).toContainText('Playing');
  await page.evaluate(() => (window as unknown as Probe).contexts[0].suspend());
  await expect(begin(page)).toBeVisible();
  await begin(page).click();
  await expect.poll(() => state(page)).toBe('running');
  await expect(pause(page)).toBeVisible();
});

test.describe('the Safari media element', () => {
  // Chromium takes this path when it looks like Safari. WebKit takes it undisguised.
  test.skip(({ browserName }) => browserName === 'webkit', 'Needs a play() we control');
  test.use({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
  });

  for (const [name, refuses] of [
    ['never starts', false],
    ['refuses the stream', true]
  ] as const) {
    test(`sound reaches the speakers if it ${name}`, async ({ page }) => {
      await page.addInitScript((reject) => {
        HTMLMediaElement.prototype.play = () =>
          reject
            ? Promise.reject(new DOMException('No stream sources', 'NotSupportedError'))
            : new Promise(() => {});
      }, refuses);
      await page.goto('/');
      await begin(page).click();
      await expect(page.locator('[aria-live="polite"]').first()).toContainText('Playing');
      await expect
        .poll(() => page.evaluate(() => (window as unknown as Probe).outputs.at(-1)))
        .toBe('AudioDestinationNode');
      await expect.poll(() => level(page)).toBeGreaterThan(0.0005);
      await pause(page).click();
      await expect.poll(() => state(page)).toBe('suspended');
      await begin(page).click();
      await expect.poll(() => state(page)).toBe('running');
      await expect.poll(() => level(page)).toBeGreaterThan(0.0005);
    });
  }

  test('a quick pause does not give up on the element', async ({ page }) => {
    await page.goto('/');
    await begin(page).click();
    await pause(page).click();
    await expect(begin(page)).toBeVisible();
    await begin(page).click();
    await expect(page.locator('[aria-live="polite"]').first()).toContainText('Playing');
    await page.waitForTimeout(2000);
    expect(await page.evaluate(() => (window as unknown as Probe).outputs.at(-1))).toBe(
      'MediaStreamAudioDestinationNode'
    );
    await expect(pause(page)).toBeVisible();
    expect(await level(page)).toBeGreaterThan(0.0005);
  });
});

test('a failed engine download explains itself and retry works', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  let failing = true;
  await context.route('**/_app/immutable/**', (route) =>
    failing ? route.abort() : route.fallback()
  );
  await begin(page).click();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText(t('error.engine'));
  await expect(begin(page)).toBeEnabled();
  failing = false;
  await alert.getByRole('button', { name: t('error.retry') }).click();
  await expect(pause(page)).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test('a browser without Web Audio gets plain words', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'AudioContext'));
  await page.goto('/');
  await begin(page).click();
  await expect(page.getByRole('alert')).toContainText(t('error.unsupported'));
});

test('the playing view moves slowly and never flashes', async ({ page }) => {
  for (const { slug, tone } of sessions) {
    if (!tone) continue;
    await page.goto(`/s/${slug}/`);
    await begin(page).click();
    await expect(pause(page)).toBeVisible();
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const motion = await page.locator('.scrolling').evaluate((plot) => {
        const style = getComputedStyle(plot);
        const seconds = parseFloat(style.animationDuration);
        return { seconds, speed: -parseFloat(style.getPropertyValue('--shift')) / seconds };
      });
      expect(motion.speed).toBeLessThanOrEqual(30);
      expect(motion.seconds).toBeGreaterThan(1 / 3);
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

for (const colorScheme of ['dark', 'light'] as const) {
  test(`playing layouts in ${colorScheme}`, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await begin(page).click();
    await expect(pause(page)).toBeVisible();
    for (const [width, height] of [
      [320, 844],
      [390, 844],
      [820, 1180],
      [1440, 900]
    ]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const bar = page.locator('[data-transport]');
      if (width < 1024) {
        await expect(bar).toBeInViewport({ ratio: 1 });
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(page.getByRole('contentinfo')).toBeInViewport({ ratio: 1 });
        await page.evaluate(() => window.scrollTo(0, 0));
      } else await expect(bar).toBeHidden();
      if (browserName === 'chromium') {
        await page.screenshot({
          path: `.artifacts/screenshots/playing-${width}x${height}-${colorScheme}.png`
        });
      }
    }
    await checkAccessibility(page);
  });
}

test('a new session page opens at its stage, not at the old scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/s/alpha-10/#sources');
  const stage = page.getByRole('main');
  await expect.poll(() => stage.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  await row(page, 1).click();
  await expect(page.locator('h1')).toHaveText(t('title.theta6'));
  await expect.poll(() => stage.evaluate((el) => el.scrollTop)).toBe(0);
});
