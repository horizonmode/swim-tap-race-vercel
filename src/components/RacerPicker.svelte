<script>
  import { racerOptions } from '../../swimmers.js';
  import PixelSprite from './PixelSprite.svelte';
  export let selected = 'santa';
</script>

<fieldset>
  <legend>Choose your character</legend>
  <div class="racer-choices">
    {#each racerOptions as option}
      <label>
        <input type="radio" name="character" value={option.id} bind:group={selected} on:change={() => sessionStorage.setItem('swim-character', option.id)}>
        <span class="racer-option"><span class="portrait"><PixelSprite sprite={option.id} /></span>{option.name}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset { border: 0; margin: 4px 0; padding: 0; min-width: 0; }
  legend { font-weight: 750; margin-bottom: 10px; }
  .racer-choices { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  label { position: relative; cursor: pointer; min-width: 0; }
  input { position: absolute; width: 1px; height: 1px; opacity: 0; padding: 0; }
  .racer-option {
    display: grid;
    justify-items: center;
    align-content: start;
    height: 100%;
    padding: 1px 3px 7px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--field);
    color: var(--muted);
    font-size: 11px;
    line-height: 1.15;
    text-align: center;
  }
  .portrait { width: min(100%, 64px); }
  input:checked + .racer-option { border-color: var(--accent-2); background: var(--raised); color: var(--text); box-shadow: inset 0 -2px var(--accent-2); }
  input:focus-visible + .racer-option { outline: 3px solid var(--text); outline-offset: 2px; }
  @media (max-width: 360px) { .racer-choices { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style>
