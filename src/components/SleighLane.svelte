<script>
  import SleighSprite from './SleighSprite.svelte';
  export let player;
  export let driveCue = 0;
  export let motionMs = 0;
  $: progress = Math.max(0, Math.min(100, player?.distance || 0));
</script>

<div class="track">
  <div class="course">
    <div class="sled" aria-hidden="true" style:left={`${progress}%`} style:transform={`translateX(-${progress}%)`} style:transition-duration={`${motionMs}ms`}>
      <SleighSprite character={player?.swimmer} {driveCue} />
    </div>
  </div>
</div>

<style>
  .track {
    position: relative;
    min-height: 84px;
    overflow: hidden;
    background:
      repeating-linear-gradient(0deg, transparent 0 11px, #688ba323 11px 12px),
      linear-gradient(#b5ccd9, #e9f4f5 35%, #d4e9ed 78%, #b1cbd6);
  }
  .track::before {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 5px;
    background: repeating-linear-gradient(125deg, #fff4e5 0 9px, #a72d3b 9px 18px);
    box-shadow: 0 -1px #39504d55;
  }
  .track::after {
    content: '';
    position: absolute;
    inset: 0 5px 5px auto;
    width: 10px;
    background: repeating-conic-gradient(#18372f 0% 25%, #fff9eb 0% 50%) 0 0 / 10px 10px;
  }
  .course { position: absolute; inset: 5px 16px 5px 6px; }
  .sled {
    position: absolute;
    bottom: 0;
    z-index: 1;
    width: min(132px, 70%);
    transition-property: left, transform;
    transition-timing-function: linear;
    filter: drop-shadow(0 4px 0 #31455d40);
  }
  @media (prefers-reduced-motion: reduce) {
    .sled { transition-property: none; }
  }
</style>
