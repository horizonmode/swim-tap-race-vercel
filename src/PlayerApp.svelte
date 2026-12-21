<script>
  import { randomHex } from "./random-hex.js";
  import { motionDuration } from "./swimmer-motion.js";
  import { onMount } from "svelte";
  import { racerFor } from "../swimmers.js";
  import LobbyLayout from "./components/LobbyLayout.svelte";
  import JoinCard from "./components/JoinCard.svelte";
  import PlayerRaceCard from "./components/PlayerRaceCard.svelte";

  const playerId = sessionStorage.getItem("swim-player-id") || randomHex(16);
  sessionStorage.setItem("swim-player-id", playerId);
  const playerToken = sessionStorage.getItem("swim-player-token") || randomHex(16);
  sessionStorage.setItem("swim-player-token", playerToken);

  let ws;
  let reconnectTimer;
  let countdownTimer;
  let myId = null;
  let joinedName = sessionStorage.getItem("swim-player-name") || "";
  let name = joinedName;
  let joinError = "";
  let hint = "Wait for the presenter to start the race.";
  let raceStatus = "Waiting…";
  let selectedSwimmer = racerFor(sessionStorage.getItem("swim-character")).id;
  let race = null;
  let myPlayer = null;
  let countdownValue = null;
  let lastDistance = 0;
  let motionMs = 0;
  let driveCue = 0;
  let boost = null;
  let connected = false;
  let players = [];
  const room = (new URLSearchParams(location.search).get("room") || "").trim();
  let lobbyCode = "";

  function openLobby() {
    const code = lobbyCode.trim();
    if (!code) return;
    const url = new URL("/", location.href);
    url.searchParams.set("room", code);
    location.assign(url.href);
  }

  function claimBoost() {
    if (connected && myId && race?.state === "racing" && boost && !boost.used && Date.now() >= boost.opensAt && Date.now() < boost.expiresAt && send("boost", { boostId: boost.id })) {
      boost = { ...boost, used: true };
      driveCue++;
    }
  }

  function wsUrl() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const url = new URL(`${protocol}//${location.host}/api/ws`);
    if (room) url.searchParams.set("room", room);
    return url.href;
  }

  function send(type, data = {}) {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, ...data }));
      return true;
    }
    return false;
  }

  function sendJoin() {
    return send("join", { playerId, playerToken, name: joinedName, swimmer: racerFor(selectedSwimmer).wireId });
  }

  function stopCountdown() {
    clearInterval(countdownTimer);
    countdownTimer = null;
    countdownValue = null;
  }

  function startCountdown(endsAt) {
    stopCountdown();
    const tick = () => {
      const remaining = Math.max(0, endsAt - Date.now());
      if (!remaining) return stopCountdown();
      countdownValue = Math.max(1, Math.ceil(remaining / 1000));
    };
    tick();
    countdownTimer = setInterval(tick, 100);
  }

  function tap() {
    if (race?.state === "racing" && send("tap")) driveCue++;
  }

  function handleGameState(message) {
    race = message.race;
    players = message.players;
    if (!myId) return;
    myPlayer = message.players.find((player) => player.id === myId) || null;
    if (!myPlayer) {
      myId = null;
      joinedName = "";
      driveCue = 0;
      hint = "Join the next race.";
      return;
    }

    if (race.state === "lobby" || race.state === "countdown") driveCue = 0;
    if (lastDistance !== myPlayer.distance || race.state !== "racing") motionMs = motionDuration(lastDistance, myPlayer.distance, race.state === "racing");
    lastDistance = myPlayer.distance;

    if (race.state === "lobby") {
      stopCountdown();
      raceStatus = "Waiting";
      hint = "Wait for the presenter to start the race.";
    } else if (race.state === "countdown") {
      startCountdown(race.countdownEndsAt);
      raceStatus = "Get ready!";
      hint = "3… 2… 1…";
    } else if (race.state === "racing") {
      stopCountdown();
      raceStatus = "GO!";
      hint = "Tap as fast as you can.";
    } else {
      stopCountdown();
      raceStatus = race.winnerId === myId ? "YOU WIN!" : "Finished";
      hint = race.winnerId === myId ? "First across the finish!" : "You can see your place on the scoreboard.";
    }
  }

  function connect() {
    clearTimeout(reconnectTimer);
    ws = new WebSocket(wsUrl());
    ws.addEventListener("open", () => {
      connected = true;
      if (joinedName) sendJoin();
    });
    ws.addEventListener("message", (event) => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === "boostStatus") {
        boost = message.boost;
      } else if (message.type === "serverError") {
        joinError = message.message;
        hint = message.message;
      } else if (message.type === "joinResult") {
        if (!message.ok) {
          joinError = message.message || "Could not join.";
          return;
        }
        joinError = "";
        myId = message.id;
        sessionStorage.setItem("swim-player-name", joinedName);
      } else if (message.type === "gameState") {
        handleGameState(message);
      }
    });
    ws.addEventListener("close", () => {
      connected = false;
      boost = null;
      raceStatus = "Reconnecting…";
      reconnectTimer = setTimeout(connect, 900);
    });
  }

  function join(character) {
    joinError = "";
    selectedSwimmer = racerFor(character ?? selectedSwimmer).id;
    sessionStorage.setItem("swim-character", selectedSwimmer);
    joinedName = name.trim();
    sessionStorage.setItem("swim-player-name", joinedName);
    if (!joinedName) {
      joinError = "Enter a name first.";
      return;
    }
    if (!sendJoin()) {
      joinError = "Connecting… try again in a moment.";
    }
  }

  function resetPlayer() {
    send("leave", { playerToken });
    stopCountdown();
    myId = null;
    joinedName = "";
    name = "";
    sessionStorage.removeItem("swim-player-name");
    myPlayer = null;
    lastDistance = 0;
    driveCue = 0;
    hint = "Join the next race.";
  }

  onMount(() => {
    document.body.className = "player-page";
    if (room) connect();
    return () => {
      clearTimeout(reconnectTimer);
      clearInterval(countdownTimer);
      ws?.close();
    };
  });
</script>

<main class="player-shell" class:in-race={myId}>
  {#if !myId}
    <LobbyLayout>
      {#if !room}
        <section class="lobby-notice" aria-labelledby="lobby-title">
          <div class="eyebrow"><span aria-hidden="true">❄</span> MULTIPLAYER TAP RACE</div>
          <h1 id="lobby-title" class="display-title">Christmas<br />Sleigh Race</h1>
          <p>Enter your lobby code or scan the QR code from your host.</p>
          <form on:submit|preventDefault={openLobby}>
            <label for="lobby-code">Lobby code</label>
            <input id="lobby-code" name="room" bind:value={lobbyCode} placeholder="Enter lobby code" autocomplete="off" autocapitalize="none" spellcheck="false" required />
            <button class="primary" type="submit" disabled={!lobbyCode.trim()}>Continue</button>
          </form>
        </section>
      {:else}
        <JoinCard bind:name selected={selectedSwimmer} error={joinError} onJoin={join} />
      {/if}
    </LobbyLayout>
  {:else}
    <PlayerRaceCard name={joinedName} status={raceStatus} {hint} countdown={countdownValue} player={myPlayer} {race} {players} {myId} {driveCue} {motionMs} {boost} {connected}
      onTap={tap} onBoost={claimBoost} onLeave={resetPlayer} />
  {/if}
</main>

<style>
  .player-shell { width: min(100%, 1100px); }
  .player-shell.in-race { max-width: 470px; }
  .lobby-notice .display-title { font-size: clamp(39px, 4.7vw, 62px); }
  .lobby-notice p { color: var(--muted); line-height: 1.5; margin: 14px 0 0; }
  .lobby-notice form { display: grid; gap: var(--space-3); margin-top: 24px; }
</style>
