<script>
  import atlas from '../assets/christmas-pixels.png';

  export let sprite = 'santa';

  const tiles = new Map([
    ['santa', [0, 0]], ['elf', [1, 0]], ['grinch', [2, 0]], ['polar-bear', [3, 0]],
    ['reindeer', [0, 1]], ['evil-santa', [1, 1]], ['kevin', [2, 1]], ['sleigh', [3, 1]],
    ['pulling-reindeer', [0, 2]], ['reindeer-bound', [1, 2]], ['mrs-claus', [2, 2]],
    ['santa-seated', [0, 3]], ['elf-seated', [1, 3]], ['grinch-seated', [2, 3]], ['polar-bear-seated', [3, 3]],
    ['reindeer-seated', [0, 4]], ['evil-santa-seated', [1, 4]], ['kevin-seated', [2, 4]], ['mrs-claus-seated', [3, 4]]
  ]);

  $: [column, row] = tiles.get(sprite) ?? tiles.get('santa');
</script>

<span class="pixel-sprite" aria-hidden="true"
  style:background-image={`url(${atlas})`}
  style:background-position={`${column / 3 * 100}% ${row * 25}%`}></span>

<style>
  .pixel-sprite {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    background-size: 400% 500%;
    background-repeat: no-repeat;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
  }
</style>
