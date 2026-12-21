<script>
  import { onMount } from 'svelte';
  import { rankPlayers, resultsLifecycle } from '../results-model.js';
  import { racerFor } from '../../swimmers.js';
  import PixelSprite from './PixelSprite.svelte';

  export let race = null;
  export let players = [];
  export let myId = null;
  export let onDismiss;

  let dialog;
  let lifecycle;
  $: rows = race ? rankPlayers(race, players) : [];
  $: winner = rows.find(player => player.id === race?.winnerId);
  $: if (lifecycle) lifecycle.update(race?.state);

  onMount(() => {
    lifecycle = resultsLifecycle(dialog, () => onDismiss?.());
  });
</script>

<dialog bind:this={dialog} aria-labelledby="results-title" on:close={() => lifecycle?.dismiss()}>
  <div class="eyebrow"><span aria-hidden="true">❄</span> RACE COMPLETE</div>
  <h2 id="results-title">{winner ? `${winner.name} wins!` : 'Final results'}</h2>
  <table>
    <thead>
      <tr><th scope="col">Place</th><th scope="col">Racer</th><th scope="col">Result</th></tr>
    </thead>
    <tbody>
      {#each rows as player (player.id)}
        <tr class:results-you={player.id === myId}>
          <td>{player.id === race?.winnerId ? '🏆 1' : player.rank}</td>
          <td><div class="racer"><span class="portrait"><PixelSprite sprite={racerFor(player.swimmer).id} /></span><span>{player.name}{player.id === myId ? ' (you)' : ''}</span></div></td>
          <td>{player.result}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  <button class="primary" type="button" on:click={() => dialog.close()}>Done</button>
</dialog>

{#if race?.state === 'finished'}
  <button class="results-open" type="button" on:click={() => lifecycle?.reopen()}>View scoreboard</button>
{/if}

<style>
  dialog {
    width: min(580px, calc(100% - 28px));
    max-height: calc(100dvh - 40px);
    padding: 24px;
    border: 1px solid var(--border);
    border-top: 4px solid var(--accent-2);
    border-radius: 16px;
    background: var(--panel);
    color: var(--text);
    box-shadow: 0 20px 55px #040b09aa;
  }
  dialog::backdrop { background: #06120de0; }
  h2 { margin: 10px 0 18px; font-family: var(--display-font); font-size: clamp(30px, 6vw, 50px); overflow-wrap: anywhere; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th { color: var(--accent-2); font-size: 13px; }
  td, th { padding: 8px 6px; border-bottom: 1px solid var(--border); }
  td:last-child { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .racer { display: flex; align-items: center; gap: 6px; overflow-wrap: anywhere; }
  .portrait { flex: 0 0 32px; }
  .racer :global(svg) { flex-shrink: 0; }
  .results-you { background: var(--raised); }
  button { margin-top: 18px; }
  .results-open { background: var(--raised); color: var(--text); }
  @media (max-width: 380px) { dialog { padding: 18px 12px; } }
</style>
