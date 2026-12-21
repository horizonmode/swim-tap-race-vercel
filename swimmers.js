export const racerOptions = [
  { id: "santa", wireId: "human", name: "Santa" },
  { id: "mrs-claus", wireId: "dog", name: "Mrs. Claus" },
  { id: "elf", wireId: "woman", name: "Elf" },
  { id: "grinch", wireId: "frog", name: "Grinch" },
  { id: "polar-bear", wireId: "cat-bw", name: "Polar Bear" },
  { id: "reindeer", wireId: "cat", name: "Reindeer" },
  { id: "evil-santa", wireId: "esme", name: "Evil Santa" },
  { id: "kevin", wireId: "duck", name: "Kevin McCallister" }
];

// An older server can serve a new client while its existing lobbies are still open.
const legacyRacers = new Map(racerOptions.map(racer => [racer.wireId, racer.id]));

export function normalizeSwimmer(value) {
  return legacyRacers.has(value) || racerOptions.some(option => option.id === value) ? value : "human";
}

export function racerFor(value) {
  return racerOptions.find(option => option.id === (legacyRacers.get(value) ?? value)) ?? racerOptions[0];
}
