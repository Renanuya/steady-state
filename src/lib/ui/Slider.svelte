<script lang="ts">
  let {
    label,
    name = label,
    value,
    display,
    min = 0,
    max = 100,
    oninput
  }: {
    label: string;
    /** Accessible name when the visible label is shortened. Must contain it. */
    name?: string;
    value: number;
    display: string;
    min?: number;
    max?: number;
    oninput: (value: number) => void;
  } = $props();

  let fill = $derived(((value - min) / (max - min)) * 100);

  // Through the CSSOM: the CSP forbids inline style attributes in prerendered markup.
  function showFill(track: HTMLElement) {
    track.style.setProperty('--fill', `${fill}%`);
  }
</script>

<label>
  <span>{label}</span>
  <span class="track" {@attach showFill}>
    <input
      type="range"
      {min}
      {max}
      {value}
      aria-label={name}
      aria-valuetext={display}
      tabindex="0"
      oninput={(event) => oninput(event.currentTarget.valueAsNumber)}
    />
  </span>
  <span class="value" aria-hidden="true">{display}</span>
</label>

<style>
  label {
    display: grid;
    grid-template-columns: var(--control-column) minmax(var(--target-size), 1fr) var(
        --control-column
      );
    align-items: center;
    column-gap: var(--x-1);
  }

  .track {
    display: grid;
    align-items: center;
  }

  .track::before,
  .track::after,
  input {
    grid-area: 1 / 1;
  }

  .track::before,
  .track::after {
    content: '';
    block-size: var(--hairline);
    background: var(--c-dim);
  }

  .track::after {
    background: var(--c-accent);
    inline-size: var(--fill, 0);
  }

  input {
    appearance: none;
    position: relative;
    inline-size: 100%;
    min-inline-size: var(--target-size);
    block-size: var(--target-size);
    margin: 0;
    font: inherit;
    background: transparent;
    cursor: pointer;
  }

  input::-webkit-slider-thumb {
    appearance: none;
    inline-size: var(--thumb-size);
    block-size: var(--thumb-size);
    background: var(--c-accent);
    border-radius: var(--radius);
  }

  input::-moz-range-thumb {
    inline-size: var(--thumb-size);
    block-size: var(--thumb-size);
    background: var(--c-accent);
    border: 0;
    border-radius: var(--radius);
  }

  .value {
    text-align: end;
    font-weight: var(--fw-medium);
  }

  @container (width < 24ch) {
    label {
      grid-template-columns: 1fr auto;
    }

    .track {
      grid-area: 2 / 1 / auto / -1;
    }
  }

  /* Forced colours replace backgrounds, so the line and thumb name system colours. */
  @media (forced-colors: active) {
    .track::before,
    .track::after,
    input::-webkit-slider-thumb {
      forced-color-adjust: none;
    }

    .track::before {
      background: CanvasText;
    }

    .track::after,
    input::-webkit-slider-thumb {
      background: Highlight;
    }

    input::-moz-range-thumb {
      forced-color-adjust: none;
      background: Highlight;
    }
  }
</style>
