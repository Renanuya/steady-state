interface Measurement {
  peak: number;
  firstRms: number | null;
  elapsed: number;
  gap: boolean;
}

export type ProbedPage = Window & { audioProbe?: { ctx: AudioContext; measurement: Measurement } };

// Tap the real output in the test page only. All connections, clocks, oscillators
// and analysis run natively, with no replacement context or production globals.
export function installAnalyser() {
  AudioNode.prototype.connect = new Proxy(AudioNode.prototype.connect, {
    apply(connect, source: AudioNode, args) {
      const result = Reflect.apply(connect, source, args);
      const ctx = source.context;
      if (!(ctx instanceof AudioContext) || args[0] !== ctx.destination) return result;

      const splitter = ctx.createChannelSplitter(2);
      source.connect(splitter);
      const channels = [0, 1].map((index) => {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32768;
        splitter.connect(analyser, index);
        return analyser;
      });

      const measurement: Measurement = { peak: 0, firstRms: null, elapsed: 0, gap: false };
      (window as ProbedPage).audioProbe = { ctx, measurement };
      const frame = new Float32Array(channels[0].fftSize);
      const start = ctx.currentTime;
      const count = Math.round(ctx.sampleRate * 0.1);

      function sample() {
        const elapsed = ctx.currentTime - start;
        const total = Math.round(elapsed * ctx.sampleRate);
        if ((elapsed - measurement.elapsed) * ctx.sampleRate > frame.length) measurement.gap = true;
        measurement.elapsed = elapsed;
        const measureStart = measurement.firstRms === null && total >= count;
        let maxRms = 0;
        for (const analyser of channels) {
          analyser.getFloatTimeDomainData(frame);
          let power = 0;
          for (let i = 0; i < frame.length; i++) {
            measurement.peak = Math.max(measurement.peak, Math.abs(frame[i]));
            const offset = i - (frame.length - total);
            if (measureStart && offset >= 0 && offset < count) power += frame[i] ** 2;
          }
          maxRms = Math.max(maxRms, Math.sqrt(power / count));
        }
        if (measureStart) measurement.firstRms = maxRms;
        if (ctx.state === 'running') requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
      return result;
    }
  });
}
