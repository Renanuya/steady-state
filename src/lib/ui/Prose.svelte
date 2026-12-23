<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<div>{@render children()}</div>

<style>
  div {
    display: grid;
    gap: var(--s-1);
    max-inline-size: var(--measure);
    padding-block: var(--s-1);
  }

  div :global(h2) {
    margin-block-start: var(--s-2);
  }

  div :global(h2)::before {
    content: '# ' / '';
    color: var(--c-accent);
  }

  div :global(:is(ol, ul)) {
    display: grid;
    gap: var(--s-1);
    margin: 0;
    padding-inline-start: var(--x-3);
  }

  div :global(li::marker) {
    color: var(--c-dim);
  }

  div :global(code) {
    color: var(--c-accent);
    font: inherit;
  }

  div :global(.links) {
    display: grid;
    gap: 0;
    justify-items: start;
    padding: 0;
    list-style: none;
  }

  /* A link on its own line is a touch target. Links inside a sentence are not. */
  div :global(:is(.links, dd) a) {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--target-size);
  }
</style>
