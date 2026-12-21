<script>
  import { racerFor } from '../../swimmers.js';
  import PixelSprite from './PixelSprite.svelte';

  export let character = 'santa';
  export let driveCue = 0;
  let driving = false;

  $: racer = racerFor(character);
  $: updatePull(driveCue);

  function updatePull(cue) {
    if (!cue) driving = false;
    else if (!driving && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) driving = true;
  }

  function finishPull() {
    driving = false;
  }
</script>

<div class="team" class:driving>
  <div class="driver" on:animationend={finishPull} on:animationcancel={finishPull}>
    <PixelSprite sprite={`${racer.id}-seated`} />
  </div>
  <div class="sleigh"><PixelSprite sprite="sleigh" /></div>
  <span class="reins"></span>
  <div class="reindeer"><PixelSprite sprite="pulling-reindeer" /></div>
  <div class="reindeer bound"><PixelSprite sprite="reindeer-bound" /></div>
  <span class="powder"></span>
</div>

<style>
  .team { position: relative; width: 100%; aspect-ratio: 132 / 73; --pull-duration: 440ms; }
  .driver, .sleigh, .reins, .reindeer, .powder { position: absolute; }
  .driver { top: 0; left: 0; width: 48.5%; }
  .sleigh { bottom: 0; left: 0; width: 48.5%; }
  .reins {
    --slack: polygon(0 0, 14% 0, 14% 18%, 37% 18%, 37% 37%, 74% 37%, 74% 18%, 100% 18%, 100% 36%, 74% 36%, 74% 55%, 37% 55%, 37% 36%, 14% 36%, 14% 18%, 0 18%);
    --taut: polygon(0 0, 25% 0, 25% 13%, 50% 13%, 50% 26%, 75% 26%, 75% 39%, 100% 39%, 100% 57%, 75% 57%, 75% 44%, 50% 44%, 50% 31%, 25% 31%, 25% 18%, 0 18%);
    top: 53%; left: 43%; right: 11%; height: 16%;
    background: #633b2c; clip-path: var(--slack);
  }
  .reindeer { right: 0; bottom: 0; width: 48.5%; }
  .bound { bottom: 5%; opacity: 0; }
  .powder {
    left: 7%; bottom: 13%; width: 3px; height: 3px; opacity: 0;
    background: white; box-shadow: -6px -2px #fff, -11px -5px #fff, -16px 1px #fff, -19px -8px #fff9;
  }
  .driving .driver { animation: lean-back var(--pull-duration) steps(1, end); }
  .driving .reins { animation: pull-reins var(--pull-duration) steps(1, end); }
  .driving .reindeer:not(.bound) { animation: spring var(--pull-duration) steps(1, end); }
  .driving .bound { animation: bound var(--pull-duration) steps(1, end); }
  .driving .powder { animation: scatter var(--pull-duration) steps(3, end); }

  @keyframes lean-back {
    from { transform: translate(-3px, -2px); }
    12% { transform: translate(-7px, -3px); }
    61% { transform: translate(-3px, -2px); }
    78%, to { transform: none; }
  }
  @keyframes pull-reins {
    from { top: 50%; left: 41%; clip-path: var(--taut); }
    12% { top: 49%; left: 38%; clip-path: var(--taut); }
    61% { top: 50%; left: 41%; clip-path: var(--taut); }
    78%, to { top: 53%; left: 43%; clip-path: var(--slack); }
  }
  @keyframes spring { from, 68%, to { opacity: 1; } 24% { opacity: 0; } }
  @keyframes bound { from, 68%, to { opacity: 0; } 24% { opacity: 1; } }
  @keyframes scatter {
    0% { opacity: 0; transform: translateX(2px); }
    33% { opacity: .9; }
    100% { opacity: 0; transform: translateX(-9px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .driving .driver, .driving .reins, .driving .reindeer, .driving .reindeer:not(.bound), .driving .powder { animation: none; }
  }
</style>
