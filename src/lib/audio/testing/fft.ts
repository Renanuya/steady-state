import { RATE, type Samples } from './render';

export function spectrum(samples: Samples, minSize = 0) {
  const n = 2 ** Math.ceil(Math.log2(Math.max(minSize, samples.length)));
  const real = new Float64Array(n);
  const imag = new Float64Array(n);

  // Hann window, zero padding and bit reversal for an in-place radix-2 FFT.
  for (let i = 0, j = 0; i < samples.length; i++) {
    const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (samples.length - 1));
    real[j] = samples[i] * hann;
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    for (let k = 0; k < half; k++) {
      const angle = (-2 * Math.PI * k) / size;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      for (let a = k; a < n; a += size) {
        const b = a + half;
        const re = real[b] * cos - imag[b] * sin;
        const im = real[b] * sin + imag[b] * cos;
        real[b] = real[a] - re;
        imag[b] = imag[a] - im;
        real[a] += re;
        imag[a] += im;
      }
    }
  }
  const magnitude = new Float64Array(n / 2 + 1);
  for (let i = 0; i < magnitude.length; i++) {
    magnitude[i] = (4 * Math.hypot(real[i], imag[i])) / (samples.length - 1);
  }
  return { magnitude, binHz: RATE / n };
}

export function peak({ magnitude, binHz }: ReturnType<typeof spectrum>, low = 1, high = RATE / 2) {
  let index = Math.max(1, Math.ceil(low / binHz));
  const end = Math.min(magnitude.length - 2, Math.floor(high / binHz));
  for (let i = index + 1; i <= end; i++) {
    if (magnitude[i] > magnitude[index]) index = i;
  }
  // Three-point parabolic interpolation of the log magnitudes.
  const a = Math.log(magnitude[index - 1]);
  const b = Math.log(magnitude[index]);
  const c = Math.log(magnitude[index + 1]);
  const offset = (0.5 * (a - c)) / (a - 2 * b + c);
  return { hz: (index + offset) * binHz, amplitude: Math.exp(b - 0.25 * (a - c) * offset) };
}
