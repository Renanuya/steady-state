<script lang="ts">
  import type { EvidenceGrade } from '$content/schema';
  import { t } from '$lib/i18n';
  import type { Snippet } from 'svelte';

  /** A heading with its evidence grade at the end of the line. */
  let { grade, children }: { grade: EvidenceGrade; children: Snippet } = $props();
</script>

<div>
  {@render children()}
  <p>
    <span class="leader" aria-hidden="true">{t('index.leader').repeat(80)}</span>
    <span class="grade">{t('session.evidence', { grade })}</span>
  </p>
</div>

<style>
  div {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--x-1);
  }

  /* Dots and grade share one box, so beside a long heading they wrap together. */
  p {
    display: flex;
    flex: 1;
    column-gap: var(--x-1);
    color: var(--c-dim);
    white-space: nowrap;
  }

  .leader {
    flex: 1;
    min-inline-size: var(--x-3);
    contain: inline-size;
    overflow: hidden;
  }

  .grade {
    text-transform: uppercase;
  }
</style>
