<script>
  import { onMount } from 'svelte';
  export let boost = null;
  export let active = false;
  export let onClaim;
  let now = Date.now();
  $: visible = active && boost && !boost.used && now >= boost.opensAt && now < boost.expiresAt;
  function claim() {
    if (visible) onClaim();
  }
  onMount(() => {
    const timer = setInterval(() => { now = Date.now(); }, 100);
    return () => clearInterval(timer);
  });
</script>
<div class="boost-slot" aria-live="polite">
  {#if visible}
    <button class="boost-button" type="button" on:pointerdown|preventDefault={claim} on:click={event => { if (event.detail === 0) claim(); }}>🎁 GIFT BOOST <span>+6% · tap now</span></button>
  {/if}
</div>

<style>

  .boost-slot { min-height: 76px; padding-top: var(--space-3); }
  button { width: 100%; border-radius: 10px; border: 2px solid #fff0ac; background: var(--accent-2); color: #322313; box-shadow: 0 3px 0 #95713a; font-size: 21px; }
  span { display: block; font-size: 13px; }
  button:active { transform: translateY(3px); box-shadow: none; }
</style>
