<script lang="ts">
  let {
    label,
    value,
    display,
    min = 0,
    max = 100
  }: {
    label: string;
    value: number;
    display: string;
    min?: number;
    max?: number;
  } = $props();

  let fill = $derived(((value - min) / (max - min)) * 100);
</script>

<label>
  <span>{label}</span>
  <span class="track" style:--fill="{fill}%">
    <input
      type="range"
      {min}
      {max}
      {value}
      aria-label={label}
      aria-valuetext={display}
      data-wired="false"
      disabled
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
    inline-size: var(--fill);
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
    opacity: 1;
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
</style>
