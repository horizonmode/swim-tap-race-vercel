<script>
  import SleighLane from './SleighLane.svelte';
  export let race = null;
  export let players = [];
  export let countdown = null;
  export let goVisible = false;
</script>

<section class="scoreboard" aria-labelledby="course-title">
  <header class="course-header">
    <h2 id="course-title">North Pole course</h2>
    <p>{players.length} racer{players.length === 1 ? '' : 's'}</p>
  </header>
  {#if countdown}<div class="countdown" aria-live="polite">{countdown}</div>{/if}
  {#if goVisible}<div class="go-burst">GO!</div>{/if}
  {#if players.length}
    <div class="lanes" class:compact={players.length > 10}>
      {#each players as player (player.id)}
        <div class="lane">
          <div class="lane-name" title={player.name}>{player.name}</div>
          <SleighLane {player} driveCue={race?.state === 'racing' || race?.state === 'finished' ? player.distance : 0} motionMs={player.motionMs || 0} />
        </div>
      {/each}
    </div>
  {:else}
    <div class="empty-state"><span aria-hidden="true">❄</span> Waiting for racers to join…</div>
  {/if}
</section>

<style>
  .course-header { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 2px 4px 14px; }
  .course-header h2 { margin: 0; font-family: var(--display-font); font-size: clamp(20px, 3vw, 32px); }
  .course-header p { margin: 0; color: var(--muted); white-space: nowrap; }
  .lanes { display: grid; overflow: hidden; border: 1px solid var(--border); border-radius: 8px; }
  .lanes.compact { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 12px; border: 0; }
  .lane { display: grid; grid-template-columns: minmax(100px, 160px) minmax(0, 1fr); }
  .lane-name {
    align-content: center;
    padding: 8px 12px;
    color: var(--text);
    background: var(--field);
    border-bottom: 1px solid var(--border);
    font-weight: 750;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .compact .lane { grid-template-columns: minmax(75px, 110px) minmax(0, 1fr); }
  .empty-state {
    display: grid;
    justify-items: center;
    gap: 12px;
    padding: 48px 12px;
    border-radius: 8px;
    background: radial-gradient(ellipse at bottom, #305448, var(--field));
    color: var(--text);
  }
  .empty-state span { color: #cbe9e8; font-size: 34px; line-height: 1; }
  .countdown, .go-burst {
    position: absolute;
    z-index: 4;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: var(--accent-2);
    font-weight: 900;
    pointer-events: none;
  }
  .countdown { font-size: clamp(66px, 12vw, 140px); padding: 0 28px; background: #10281ff2; border-radius: 14px; }
  .go-burst { font-size: clamp(76px, 14vw, 170px); text-shadow: 0 4px 0 #142b25, 0 4px 24px #142b25; animation: go-pop .75s ease-out both; }
  @keyframes go-pop {
    0% { opacity: 0; transform: translate(-50%, -50%) scale(.55); }
    25% { opacity: 1; transform: translate(-50%, -50%) scale(1.13); }
    80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    100% { opacity: 0; }
  }
  @media (max-width: 760px) {
    .lane, .compact .lane { grid-template-columns: minmax(0, 90px) minmax(0, 1fr); }
    .lane-name { padding: 6px; }
    .lanes.compact { grid-template-columns: minmax(0, 1fr); }
  }
  @media (prefers-reduced-motion: reduce) { .go-burst { animation: none; } }
</style>
