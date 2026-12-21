<script>
  import { createPresenterSession } from "./presenter-session.js";
  import { randomHex } from "./random-hex.js";
  import { motionDuration } from "./swimmer-motion.js";
  import { onMount } from "svelte";
  import JoinCode from "./components/JoinCode.svelte";
  import PresenterControls from "./components/PresenterControls.svelte";
  import RaceBoard from "./components/RaceBoard.svelte";
  import ResultsDialog from "./components/ResultsDialog.svelte";
  import LobbyLayout from "./components/LobbyLayout.svelte";

  const authSession = createPresenterSession(send);
  let authStatus = "";
  let authorized = false;
  let ws;
  let reconnectTimer;
  let countdownTimer;
  let race = null;
  let players = [];
  let currentLobbyName = "";
  let countdownValue = null;
  let goVisible = false;
  let room = new URLSearchParams(location.search).get("room") || "";
  let masterKey = "";
  let newSessionKey = "";
  let lobbyName = "";
  let createStatus = "";
  let pendingCreation = null;

  $: startDisabled = !authorized || race?.state !== "lobby" || players.length < 1;

  function wsUrl() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const url = new URL(`${protocol}//${location.host}/api/ws`);
    const activeRoom = room || pendingCreation?.room;
    if (activeRoom) url.searchParams.set("room", activeRoom);
    return url.href;
  }

  function send(type, data = {}) {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, ...data }));
      return true;
    }
    return false;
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

  function handleGameState(message) {
    currentLobbyName = message.lobbyName || "";
    const previousState = race?.state;
    race = message.race;
    const previousPlayers = new Map(players.map(player => [player.id, player]));
    players = message.players.map(player => {
      const previous = previousPlayers.get(player.id);
      return { ...player, motionMs: previous?.distance === player.distance && race.state === "racing"
        ? previous.motionMs : motionDuration(previous?.distance, player.distance, race.state === "racing") };
    });

    if (race.state === "countdown") startCountdown(race.countdownEndsAt);
    else stopCountdown();

    if (previousState === "countdown" && race.state === "racing") {
      goVisible = true;
      setTimeout(() => { goVisible = false; }, 780);
    }
  }

  function authenticate(key) {
    if (!authSession.authenticate(key)) authStatus = "Connecting… try again shortly.";
  }

  function createLobby() {
    if (!lobbyName.trim() || !masterKey || !newSessionKey) { createStatus = "Enter a lobby name, master code and session key."; return; }
    createStatus = "Creating lobby…";
    pendingCreation = {
      room: randomHex(5),
      masterKey,
      sessionKey: newSessionKey,
      lobbyName: lobbyName.trim()
    };
    connect();
  }

  function connect() {
    clearTimeout(reconnectTimer);
    ws = new WebSocket(wsUrl());
    ws.addEventListener("open", () => {
      if (pendingCreation) send("session:create", pendingCreation);
      else authSession.reconnect();
    });
    ws.addEventListener("message", event => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === "presenterAuth") {
        authorized = message.ok;
        authStatus = message.message;
        if (!message.ok) authSession.clear();
      } else if (message.type === "sessionCreated") {
        if (message.ok) {
          const key = pendingCreation.sessionKey;
          room = pendingCreation.room;
          history.replaceState(null, "", `/race?room=${encodeURIComponent(room)}`);
          pendingCreation = null;
          masterKey = "";
          createStatus = "Lobby created.";
          authSession.authenticate(key);
          newSessionKey = "";
        } else {
          createStatus = message.message;
          pendingCreation = null;
          ws.close();
        }
      } else if (message.type === "gameState") {
        handleGameState(message);
      } else if (message.type === "serverError") {
        authStatus = message.message;
      }
    });
    ws.addEventListener("close", () => {
      authorized = false;
      if (pendingCreation) createStatus = "Could not connect. Retrying…";
      if (room || pendingCreation) reconnectTimer = setTimeout(connect, 900);
    });
  }

  onMount(() => {
    document.body.className = "race-page";
    if (room) connect();
    return () => {
      clearTimeout(reconnectTimer);
      clearInterval(countdownTimer);
      ws?.close();
    };
  });
</script>

{#if !room}
<main class="create-shell">
  <LobbyLayout>
  <section class="create-card">
    <div class="eyebrow"><span aria-hidden="true">❄</span> CHRISTMAS SLEIGH RACE</div>
    <h1 class="display-title">Host a race</h1>
    <p>Create a private lobby and share its QR code with players.</p>
    <form on:submit|preventDefault={createLobby}>
      <label for="lobbyName">Lobby name</label>
      <input id="lobbyName" maxlength="40" bind:value={lobbyName} placeholder="e.g. Christmas party" required />
      <label for="masterKey">Master code</label>
      <input id="masterKey" type="password" autocomplete="current-password" bind:value={masterKey} required />
      <label for="sessionKey">Choose a session key</label>
      <input id="sessionKey" type="password" autocomplete="new-password" maxlength="256" bind:value={newSessionKey} required />
      <button class="primary" type="submit" disabled={!!pendingCreation}>{pendingCreation ? "Creating lobby…" : "Create lobby"}</button>
      {#if createStatus}<p class="create-status" role="status">{createStatus}</p>{/if}
    </form>
  </section>
</LobbyLayout>
</main>
{:else}
<header class="race-header">
  <div>
    <div class="eyebrow"><span aria-hidden="true">❄</span> PRESENTER</div>
    <h1 class="display-title">Christmas Sleigh Race</h1>
    {#if currentLobbyName}<p>{currentLobbyName}</p>{/if}
  </div>
  <JoinCode {room} />
  <PresenterControls {authorized} {authStatus} {startDisabled} onAuthenticate={authenticate} onCommand={send} />
</header>

<main class="race-main">
  <RaceBoard {race} {players} countdown={countdownValue} {goVisible} />
  <ResultsDialog {race} {players} onDismiss={() => { if (authorized) send('presenter:reset'); }} />
</main>

{/if}

<style>
  .race-header {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, max-content);
    align-items: start;
    gap: var(--space-6);
    width: min(100%, 1440px);
    margin-inline: auto;
    padding: 36px 36px 18px;
  }
  .race-header .display-title { font-size: clamp(40px, 5vw, 78px); max-width: 12ch; }
  .create-shell { min-height: 100dvh; display: grid; align-items: center; padding: 20px; }
  .create-card form { display: grid; gap: 12px; margin-top: 24px; }
  .create-card p, .race-header p { color: var(--muted); line-height: 1.5; }
  .create-status { margin: 0; }
  .race-main { width: min(100%, 1440px); margin-inline: auto; padding: 12px 36px 32px; }
  @media (max-width: 760px) {
    .race-header { grid-template-columns: minmax(0, 1fr); padding: 24px 16px 12px; }
    .race-main { padding: 8px 16px 24px; }
  }
</style>
