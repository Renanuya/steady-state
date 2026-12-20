import { spectrum } from './fft';
import { RATE, type Samples } from './render';

export function slope(samples: Samples) {
  // Average power over overlapping Hann windows, then fit dB against log2(Hz)
  // with equal weight per sixth of an octave from 100 Hz to 8 kHz.
  const size = 8192;
  const bins = new Float64Array(size / 2 + 1);
  for (let i = 0; i + size <= samples.length; i += size / 2) {
    const { magnitude } = spectrum(samples.subarray(i, i + size));
    for (let k = 0; k < bins.length; k++) bins[k] += magnitude[k] ** 2;
  }

  const bands: { sum: number; count: number; x: number }[] = [];
  for (let k = 1; k < bins.length; k++) {
    const hz = (k * RATE) / size;
    if (hz < 100 || hz > 8000) continue;
    const index = Math.floor(6 * Math.log2(hz / 100));
    const band = (bands[index] ??= { sum: 0, count: 0, x: 0 });
    band.sum += bins[k];
    band.count++;
    band.x += Math.log2(hz);
  }
  const x = bands.map((band) => band.x / band.count);
  const y = bands.map((band) => 10 * Math.log10(band.sum / band.count));
  const centre = mean(x);
  const covariance = x.reduce((sum, value, i) => sum + (value - centre) * y[i], 0);
  return covariance / x.reduce((sum, value) => sum + (value - centre) ** 2, 0);
}

function mean(values: number[]) {
  return values.reduce((sum, x) => sum + x, 0) / values.length;
}

function flux(samples: Samples, centre: number) {
  // Positive spectral change into a frame centred on the sample under test.
  const a = spectrum(samples.subarray(centre - 2048, centre)).magnitude;
  const b = spectrum(samples.subarray(centre - 1024, centre + 1024)).magnitude;
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.max(0, b[i] - a[i]) ** 2;
  return Math.sqrt(sum);
}

export function seamDeviation(samples: Samples, boundary: number) {
  const baseline = [];
  for (let i = 4 * RATE; i < 16 * RATE; i += 2048) baseline.push(flux(samples, i));
  const average = mean(baseline);
  const sigma = Math.sqrt(mean(baseline.map((x) => (x - average) ** 2)));
  return (flux(samples, boundary) - average) / sigma;
}
