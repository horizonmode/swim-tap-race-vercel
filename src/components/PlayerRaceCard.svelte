<script>
  import SleighLane from './SleighLane.svelte';
  import BoostButton from './BoostButton.svelte';
  import ResultsDialog from './ResultsDialog.svelte';
  export let name = '';
  export let status = '';
  export let hint = '';
  export let countdown = null;
  export let player = null;
  export let race = null;
  export let players = [];
  export let myId = null;
  export let driveCue = 0;
  export let motionMs = 0;
  export let boost = null;
  export let connected = false;
  export let onTap;
  export let onBoost;
  export let onLeave;
</script>
<section class="card">
  <div class="eyebrow"><span aria-hidden="true">❄</span> CHRISTMAS SLEIGH RACE</div>
  <div class="status-row"><span>{name}</span><strong>{status}</strong></div>
  {#if countdown}<div class="player-countdown" aria-live="assertive">{countdown}</div>{/if}
  <div class="scoreboard player-track" role="group" aria-label="Your sleigh lane"><SleighLane {player} {driveCue} {motionMs} /></div>
  <button class="tap-button" type="button" disabled={!connected || race?.state !== 'racing'} on:pointerdown|preventDefault={onTap} on:click={event => { if (event.detail === 0) onTap(); }}>
    {race?.state === 'racing' ? 'TAP TO RACE' : race?.state === 'finished' ? 'FINISHED' : 'GET READY'}
  </button>
  <BoostButton {boost} active={connected && !!myId && race?.state === 'racing'} onClaim={onBoost} />
  <p id="hint">{hint}</p>
  <button class="reset-player" type="button" on:click={onLeave}>Leave race</button>
  <ResultsDialog {race} {players} {myId} />
</section>

<style>

  .status-row { margin-top: 12px; display: flex; justify-content: space-between; gap: var(--space-3); align-items: center; }
  .status-row span { font-weight: 800; font-size: 20px; overflow-wrap: anywhere; }
  .player-countdown { text-align: center; font-size: 64px; font-weight: 900; color: var(--accent-2); }
  .player-track { margin: 18px 0; padding: 8px; }
  .tap-button { width: 100%; min-height: clamp(116px, 24dvh, 180px); font-size: clamp(28px, 8vw, 44px); color: var(--text); background: linear-gradient(#aa3543, #8a2332); box-shadow: inset 0 -5px #631622; touch-action: manipulation; user-select: none; }
  .tap-button:active:not(:disabled) { transform: translateY(3px) scale(.99); box-shadow: inset 0 -5px 0 #00000014; }
  #hint { text-align: center; color: var(--muted); line-height: 1.45; }
  .reset-player { width: 100%; color: var(--text); background: var(--raised); }
</style>
