<script>
  import RacerPicker from './RacerPicker.svelte';
  export let name = '';
  export let selected = 'santa';
  export let error = '';
  export let onJoin;

  function submit(event) {
    onJoin(new FormData(event.currentTarget).get('character'));
  }
</script>

<section aria-labelledby="join-title">
  <div class="eyebrow"><span aria-hidden="true">❄</span> CHRISTMAS SLEIGH RACE</div>
  <h1 id="join-title" class="display-title">Join the race</h1>
  <p>Pick a character and tap to race when the countdown ends.</p>
  <form on:submit|preventDefault={submit}>
    <label for="name">Your name</label>
    <input id="name" bind:value={name} maxlength="18" autocomplete="nickname" placeholder="Enter your name" required>
    <RacerPicker {selected} />
    <button class="primary" type="submit">Join race</button>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
  </form>
</section>

<style>
  p { color: var(--muted); line-height: 1.5; margin: 12px 0 0; }
  form { display: grid; gap: var(--space-3); margin-top: 22px; }
  .error { color: var(--danger); margin: 0; }
</style>
