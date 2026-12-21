<script>
  import artwork from '../assets/christmas-sleigh-race.jpg';
</script>

<div class="lobby-layout">
  <div class="lobby-art" aria-hidden="true">
    <img src={artwork} alt="" />
  </div>
  <div class="lobby-content"><slot /></div>
</div>

<style>
  .lobby-layout {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(360px, 4fr);
    width: min(100%, 1100px);
    margin-inline: auto;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 24px;
    background: var(--panel);
    box-shadow: 0 30px 85px #030b0980;
  }
  .lobby-art { position: relative; min-height: 420px; background: #193750; }
  img { position: absolute; width: 100%; height: 100%; object-fit: cover; object-position: 46% center; }
  .lobby-content { align-self: center; padding: clamp(26px, 4vw, 52px); }
  @media (max-width: 760px) {
    .lobby-layout { grid-template-columns: minmax(0, 1fr); max-width: 490px; }
    .lobby-art { min-height: clamp(150px, 40vw, 260px); }
    img { object-position: center 62%; }
  }
</style>
