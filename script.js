const boardWrap = document.getElementById("boardWrap");
const spaceLayer = document.getElementById("spaceLayer");
const tokenLayer = document.getElementById("tokenLayer");
const playerStats = document.getElementById("playerStats");
const currentPlayerLabel = document.getElementById("currentPlayer");
const rollBtn = document.getElementById("rollBtn");
const newGameBtn = document.getElementById("newGameBtn");
const playBtn = document.getElementById("playBtn");
const landing = document.getElementById("landing");
const gameScreen = document.getElementById("gameScreen");
const dieOne = document.getElementById("dieOne");
const dieTwo = document.getElementById("dieTwo");
const diceTotal = document.getElementById("diceTotal");
const gameLog = document.getElementById("gameLog");
const playerCountSelect = document.getElementById("playerCount");
const speedRange = document.getElementById("speedRange");
const applySettings = document.getElementById("applySettings");
const portalStatus = document.getElementById("portalStatus");
const cardModal = document.getElementById("cardModal");
const zammerCard = document.getElementById("zammerCard");
const cardImage = document.getElementById("cardImage");
const cardTitle = document.getElementById("cardTitle");
const cardText = document.getElementById("cardText");
const cardContinue = document.getElementById("cardContinue");
const targetModal = document.getElementById("targetModal");
const targetTitle = document.getElementById("targetTitle");
const targetPrompt = document.getElementById("targetPrompt");
const targetSelect = document.getElementById("targetSelect");
const targetConfirm = document.getElementById("targetConfirm");
const dungeonModal = document.getElementById("dungeonModal");
const dungeonTitle = document.getElementById("dungeonTitle");
const dungeonText = document.getElementById("dungeonText");
const flipBottleBtn = document.getElementById("flipBottleBtn");
const bottle = document.getElementById("bottle");
const flipTrack = document.getElementById("flipTrack");
const victoryScreen = document.getElementById("victoryScreen");
const victoryTitle = document.getElementById("victoryTitle");
const victoryRestart = document.getElementById("victoryRestart");
const keyRespawnNotice = document.getElementById("keyRespawnNotice");
const escapeModal = document.getElementById("escapeModal");
const escapeTitle = document.getElementById("escapeTitle");
const escapeDetails = document.getElementById("escapeDetails");
const escapeNewGame = document.getElementById("escapeNewGame");
const escapeHome = document.getElementById("escapeHome");
const escapeContinue = document.getElementById("escapeContinue");
const stuckModal = document.getElementById("stuckModal");
const stuckDetails = document.getElementById("stuckDetails");
const stuckNewGame = document.getElementById("stuckNewGame");
const stuckHome = document.getElementById("stuckHome");

// Emits onto the modular event bus (Host/Commentary/Voice/Audio/Music) when
// present. Wrapped so the core game never breaks if a module fails to load.
function emit(name, payload) {
  if (window.Flip && window.Flip.bus) window.Flip.bus.emit(name, payload);
}

const tokenData = [
  { name: "Player 1", color: "Red", image: "assets/red-token.png", startPosition: 30 },
  { name: "Player 2", color: "Blue", image: "assets/blue-token.png", startPosition: 0 },
  { name: "Player 3", color: "Pink", image: "assets/pink-token.png", startPosition: 10 },
  { name: "Player 4", color: "Green", image: "assets/green-token.png", startPosition: 20 }
];

const path = [
  [29.93, 9.39], [35.63, 6.84], [42.13, 6.83], [50.10, 6.65], [58.17, 6.84], [64.69, 6.82], [70.45, 9.40], [75.22, 14.33],
  [81.60, 18.40], [85.62, 24.93], [90.41, 29.79], [92.87, 35.67], [92.85, 42.35], [92.89, 50.58], [92.84, 58.68], [92.87, 65.33],
  [90.43, 71.19], [85.67, 76.12], [81.04, 81.68], [75.54, 86.59], [70.74, 91.70], [64.97, 94.23], [58.39, 94.21], [50.53, 94.33],
  [42.37, 94.21], [35.89, 94.25], [30.12, 91.83], [25.37, 87.05], [20.18, 81.99], [14.99, 76.58], [10.02, 71.58], [7.34, 65.68],
  [7.34, 58.97], [7.35, 50.81], [7.38, 42.45], [7.34, 35.75], [10.01, 29.91], [14.94, 24.87], [19.60, 19.19], [25.07, 14.38]
];

const specialSpaces = {
  portal: [0],
  keys: [3, 13, 23, 33],
  zammers: [18, 38],
  dungeons: [8, 28]
};

const cardDeckDisplay = [74, 52.5];
const dungeonHold = [25.5, 52.2];

const zammerDeck = [
  { id: "A1", type: "advantage", title: "Move Forward +3", text: "Advance 3 spaces forward on the board.", image: "assets/zammer/advantage-1.png", effect: player => movePlayer(player, 3, true) },
  { id: "A2", type: "advantage", title: "Double Roll", text: "Roll again immediately after this turn.", image: "assets/zammer/advantage-2.png", effect: player => { state.extraTurn = true; log(`${player.name} earned an immediate extra roll.`); } },
  { id: "A3", type: "advantage", title: "Safe", text: "Ignore the next Disadvantage card drawn against you.", image: "assets/zammer/advantage-3.png", effect: player => { player.safeDisadvantage += 1; log(`${player.name} can ignore the next Disadvantage card.`); } },
  { id: "A4", type: "advantage", title: "Shield", text: "Block one challenge against you completely.", image: "assets/zammer/advantage-4.png", effect: player => { player.shield += 1; log(`${player.name} gained a challenge shield.`); } },
  { id: "A5", type: "advantage", title: "Second Chance", text: "If you lose a duel, retry once.", image: "assets/zammer/advantage-5.png", effect: player => { player.secondChance += 1; log(`${player.name} gained a duel retry.`); } },
  { id: "A6", type: "advantage", title: "Swap", text: "Swap positions with any player.", image: "assets/zammer/advantage-6.png", effect: player => chooseAndSwap(player) },
  { id: "A7", type: "advantage", title: "Move Forward +2", text: "Advance 2 spaces forward on the board.", image: "assets/zammer/advantage-7.png", effect: player => movePlayer(player, 2, true) },
  { id: "A8", type: "advantage", title: "Gold Card", text: "One-time use to escape from the dungeon instantly.", image: "assets/zammer/advantage-8.png", effect: player => { player.escapeCharm = true; log(`${player.name} gained a one-time instant dungeon escape.`); } },
  { id: "A9", type: "advantage", title: "Steal a Key", text: "Take a key from a player who has more keys than you.", image: "assets/zammer/advantage-9.png", effect: player => chooseAndStealKey(player) },
  { id: "A10", type: "advantage", title: "Freeze Opponent", text: "Choose an opponent to miss their entire next turn.", image: "assets/zammer/advantage-10.png", effect: player => freezeOpponent(player) },
  { id: "D1", type: "disadvantage", title: "Move Back -3", text: "Move 3 spaces backwards on the board.", image: "assets/zammer/disadvantage-1.png", effect: player => movePlayer(player, -3, true) },
  { id: "D2", type: "disadvantage", title: "Move Back -2", text: "Move 2 spaces backwards on the board.", image: "assets/zammer/disadvantage-2.png", effect: player => movePlayer(player, -2, true) },
  { id: "D3", type: "disadvantage", title: "Go to the Dungeon", text: "You are sent straight to the dungeon immediately.", image: "assets/zammer/disadvantage-3.png", effect: player => sendToDungeon(player) },
  { id: "D4", type: "disadvantage", title: "Stuck", text: "Lose your next turn entirely.", image: "assets/zammer/disadvantage-4.png", effect: player => addSkipTurn(player, "is stuck and will miss the next turn") },
  { id: "D5", type: "disadvantage", title: "Key Drop", text: "Lose one key from your inventory if you have one.", image: "assets/zammer/disadvantage-5.png", effect: player => loseKey(player) },
  { id: "D6", type: "disadvantage", title: "Reverse Roll", text: "Your next roll moves you backwards.", image: "assets/zammer/disadvantage-6.png", effect: player => { player.reverseRolls += 1; log(`${player.name}'s next roll will move backwards.`); } },
  { id: "D7", type: "disadvantage", title: "Forced Swap", text: "Swap places with the player furthest away from a key.", image: "assets/zammer/disadvantage-7.png", effect: player => forcedSwapFurthestFromKey(player) },
  { id: "D8", type: "disadvantage", title: "Locked Path", text: "You cannot move next turn unless you roll a 4, 5, or 6.", image: "assets/zammer/disadvantage-8.png", effect: player => { player.lockedPath = true; log(`${player.name}'s path is locked until a die shows 4, 5, or 6.`); } },
  { id: "D9", type: "disadvantage", title: "Chained", text: "You must win a coin flip first in order to move.", image: "assets/zammer/disadvantage-9.png", effect: player => { player.chained = true; log(`${player.name} must win a coin flip before moving.`); } },
  { id: "D10", type: "disadvantage", title: "Trap Tile", text: "Trigger a trap and stay in place for one full round.", image: "assets/zammer/disadvantage-10.png", effect: player => addSkipTurn(player, "triggered a trap and will stay put for one full round") },
  { id: "C1", type: "challenge", title: "Flip Duel", text: "Challenge any player to a flip. Loser goes back to base.", image: "assets/zammer/challenge-1.png", effect: player => flipDuelToBase(player) },
  { id: "C2", type: "challenge", title: "Key Clash", text: "Flip off. Winner steals 1 key from loser.", image: "assets/zammer/challenge-2.png", effect: player => keyClashFlip(player) },
  { id: "C3", type: "challenge", title: "Key Defense", text: "If challenged, you can force a rematch once.", image: "assets/zammer/challenge-3.png", effect: player => { player.keyDefence += 1; log(`${player.name} gained Key Defense for a future challenge.`); } },
  { id: "C4", type: "challenge", title: "Key Clash (RPS)", text: "Play Rock, Paper, Scissors. Winner steals 1 key from the loser.", image: "assets/zammer/challenge-4.png", effect: player => keyClashRps(player) },
  { id: "C5", type: "challenge", title: "Position Battle", text: "Rock, paper, scissors. Winner takes loser's position.", image: "assets/zammer/challenge-5.png", effect: player => positionBattleRps(player) },
  { id: "C6", type: "challenge", title: "Forced Battle", text: "Pick any 2 other players to face off. Loser moves back 3 spaces.", image: "assets/zammer/challenge-6.png", effect: player => forcedBattleRps(player) },
  { id: "C7", type: "challenge", title: "All or Nothing", text: "Challenge a player to a flip off. Winner takes all keys. Requires 2 keys.", image: "assets/zammer/challenge-7.png", effect: player => allOrNothing(player) },
  { id: "C8", type: "challenge", title: "Risk Dice", text: "Roll off with any player. Loser goes to dungeon.", image: "assets/zammer/challenge-8.png", effect: player => riskDice(player) },
  { id: "C9", type: "challenge", title: "Kingmaker", text: "All players roll 1 die. Lowest number goes to dungeon.", image: "assets/zammer/challenge-9.png", effect: player => kingmaker(player) },
  { id: "C10", type: "challenge", title: "Flip Chain", text: "All players flip in order. First player to fail moves back 3 spaces.", image: "assets/zammer/challenge-10.png", effect: player => flipChain(player) }
];

let state;
let keyRespawnTimer;

function createState() {
  const count = Number(playerCountSelect.value);
  return {
    players: tokenData.slice(0, count).map((player, index) => ({
      ...player,
      id: index,
      homeBasePosition: player.startPosition,
      position: player.startPosition,
      keys: 0,
      inDungeon: false,
      dungeonExit: null,
      escaped: false,
      stuck: false,
      escapeCharm: false,
      skipTurns: 0,
      safeDisadvantage: 0,
      shield: 0,
      secondChance: 0,
      keyDefence: 0,
      reverseRolls: 0,
      lockedPath: false,
      chained: false,
      tokenEl: null
    })),
    current: 0,
    rolling: false,
    keySpaces: new Set(specialSpaces.keys),
    extraTurn: false,
    pendingStuckPlayer: null,
    portalOpen: false,
    animationMs: Number(speedRange.value)
  };
}

function init() {
  closeAllDialogs();
  state = createState();
  emit("game:init", {});
  document.documentElement.style.setProperty("--speed", `${state.animationMs}ms`);
  tokenLayer.innerHTML = "";
  spaceLayer.innerHTML = "";
  gameLog.innerHTML = "";
  diceTotal.textContent = "Roll to begin";
  dieOne.textContent = "1";
  dieTwo.textContent = "1";
  portalStatus.textContent = "Portal sealed";
  rollBtn.disabled = false;
  victoryScreen.classList.remove("active");
  clearTimeout(keyRespawnTimer);
  escapeTitle.textContent = "PLAYER ESCAPED THE OBSIDIAN DIMENSION";
  escapeDetails.textContent = "Player name | Token colour";
  stuckDetails.textContent = "Player name | Token colour";
  keyRespawnNotice.classList.remove("active");
  renderSpaces();
  renderTokens();
  updateHud();
  log("Players are placed on their matching start tiles. Collect 3 keys to escape.");
}

function renderSpaces() {
  addMarkerAt(cardDeckDisplay, "card-deck", '<img src="assets/zammer/ZAMMERCARDBACK.png" alt="Face-down Zammer card deck">');
  path.forEach((coord, index) => {
    if (specialSpaces.keys.includes(index)) {
      addMarker(index, "key", '<img src="assets/key.png" alt="">');
    } else if (specialSpaces.zammers.includes(index)) {
      addMarker(index, "zammer", "Z");
    } else if (specialSpaces.dungeons.includes(index)) {
      addMarker(index, "dungeon", "");
    }
  });
}

function addMarker(index, type, html) {
  return addMarkerAt(path[index], type, html, index);
}

function addMarkerAt([left, top], type, html, index = "") {
  const marker = document.createElement("div");
  marker.className = `space-marker ${type}`;
  if (index !== "") marker.dataset.space = index;
  marker.style.left = `${left}%`;
  marker.style.top = `${top}%`;
  marker.innerHTML = html;
  spaceLayer.appendChild(marker);
  return marker;
}

function renderTokens() {
  state.players.forEach((player, index) => {
    const token = document.createElement("div");
    token.className = "token";
    token.style.zIndex = `${10 + index}`;
    token.innerHTML = `<img src="${player.image}" alt="${player.name} ${player.color} token">`;
    tokenLayer.appendChild(token);
    player.tokenEl = token;
    positionToken(player, true);
  });
}

function positionToken(player, immediate = false) {
  if (!player.tokenEl) return;
  const [left, top] = player.inDungeon ? dungeonHold : path[normalizePosition(player.position)];
  const offset = getStackOffset(player);
  if (immediate) {
    player.tokenEl.style.transition = "none";
    requestAnimationFrame(() => {
      player.tokenEl.style.transition = "";
    });
  }
  player.tokenEl.style.left = `calc(${left}% + ${offset.x}px)`;
  player.tokenEl.style.top = `calc(${top}% + ${offset.y}px)`;
  player.tokenEl.classList.toggle("active", player.id === state.current && isActivePlayer(player));
  player.tokenEl.classList.toggle("escaped", player.escaped);
  player.tokenEl.classList.toggle("stuck", player.stuck);
}

function getStackOffset(player) {
  const spotKey = player.inDungeon ? "dungeon" : `space-${normalizePosition(player.position)}`;
  const playersOnSpot = state.players
    .filter(other => isActivePlayer(other) || other.id === player.id)
    .filter(other => {
      const otherKey = other.inDungeon ? "dungeon" : `space-${normalizePosition(other.position)}`;
      return otherKey === spotKey;
    })
    .sort((a, b) => a.id - b.id);

  if (playersOnSpot.length <= 1) return { x: 0, y: 0 };

  const offsets = [
    { x: -8, y: -8 },
    { x: 8, y: -8 },
    { x: -8, y: 8 },
    { x: 8, y: 8 }
  ];
  const stackIndex = playersOnSpot.findIndex(other => other.id === player.id);
  return offsets[stackIndex] || { x: 0, y: 0 };
}

function updateHud() {
  const current = state.players[state.current];
  const currentActive = isActivePlayer(current) ? current : activePlayers()[0];
  currentPlayerLabel.textContent = currentActive ? currentActive.name : "No active players";
  playerStats.innerHTML = state.players.map(player => `
    <article class="player-card ${player.id === state.current && isActivePlayer(player) ? "active" : ""} ${player.escaped ? "escaped" : ""} ${player.stuck ? "stuck" : ""}">
      <img src="${player.image}" alt="">
      <div>
        <strong>${player.name}</strong>
        <span>${formatPlayerStatus(player)}</span>
      </div>
    </article>
  `).join("");
  state.players.forEach(player => positionToken(player));
  portalStatus.textContent = currentActive && currentActive.keys >= 3 ? "Portal responds" : "Portal sealed";
  if (state.portalOpen) portalStatus.textContent = "Portal open";
  rollBtn.disabled = state.rolling || activePlayers().length === 0;
}

function formatPlayerStatus(player) {
  if (player.escaped) return "Escaped";
  if (player.stuck) return "Stuck in the dimension";
  const status = [`${player.keys}/3 keys`, player.inDungeon ? "Dungeon" : `Space ${player.position}`];
  if (player.skipTurns) status.push(`Skip ${player.skipTurns}`);
  if (player.safeDisadvantage) status.push(`Safe ${player.safeDisadvantage}`);
  if (player.shield) status.push(`Shield ${player.shield}`);
  if (player.secondChance) status.push(`Retry ${player.secondChance}`);
  if (player.keyDefence) status.push(`Defense ${player.keyDefence}`);
  if (player.reverseRolls) status.push(`Reverse ${player.reverseRolls}`);
  if (player.lockedPath) status.push("Locked");
  if (player.chained) status.push("Chained");
  if (player.escapeCharm) status.push("Gold");
  return status.join(" | ");
}

async function rollDice() {
  if (state.rolling) return;
  if (!ensureCurrentPlayerActive()) return;
  const player = state.players[state.current];
  state.rolling = true;
  rollBtn.disabled = true;
  emit("turn:start", { player });

  if (player.skipTurns > 0) {
    player.skipTurns -= 1;
    diceTotal.textContent = `${player.name} skipped`;
    log(`${player.name} missed this turn.`);
    updateHud();
    await wait(350);
    state.rolling = false;
    rollBtn.disabled = false;
    if (activePlayers().length) {
      advanceTurn();
    } else {
      updateHud();
    }
    return;
  }

  dieOne.classList.add("rolling");
  dieTwo.classList.add("rolling");
  emit("dice:rollStart", { player });

  const scramble = setInterval(() => {
    dieOne.textContent = randomDie();
    dieTwo.textContent = randomDie();
  }, 90);

  await wait(850);
  clearInterval(scramble);
  const first = randomDie();
  const second = randomDie();
  const total = first + second;
  dieOne.textContent = first;
  dieTwo.textContent = second;
  dieOne.classList.remove("rolling");
  dieTwo.classList.remove("rolling");
  diceTotal.textContent = `${first} + ${second} = ${total}`;
  log(`${player.name} rolled ${total}.`);
  emit("dice:rollResult", { player, first, second, total });

  if (player.inDungeon) {
    if (player.escapeCharm) {
      player.escapeCharm = false;
      releaseFromDungeon(player);
      log(`${player.name} used a Gold Card to escape the dungeon instantly.`);
    } else {
      log(`${player.name} is trapped and must escape the dungeon first.`);
      await openDungeonChallenge(player);
    }
  } else {
    let movement = total;

    if (player.lockedPath) {
      player.lockedPath = false;
      if (first < 4 && second < 4) {
        movement = 0;
        log(`${player.name}'s locked path held. A die must show 4, 5, or 6 to move.`);
      } else {
        log(`${player.name} broke the Locked Path effect.`);
      }
    }

    if (movement && player.chained) {
      const chainSuccess = Math.random() < .5;
      if (chainSuccess) {
        player.chained = false;
        log(`${player.name} won the coin flip and broke the chain.`);
      } else {
        movement = 0;
        log(`${player.name} lost the coin flip and cannot move yet.`);
      }
    }

    if (movement) {
      if (player.reverseRolls > 0) {
        player.reverseRolls -= 1;
        movement = -movement;
        log(`${player.name}'s Reverse Roll changed the move to ${Math.abs(movement)} spaces backward.`);
      }

      await movePlayer(player, movement, false);
      await resolveSpace(player);
    } else {
      updateHud();
    }
  }

  state.rolling = false;
  rollBtn.disabled = false;
  if (activePlayers().length) {
    advanceTurn();
  } else {
    updateHud();
  }
}

async function movePlayer(player, amount, fromCard) {
  if (!isActivePlayer(player)) return;
  const direction = amount >= 0 ? 1 : -1;
  const steps = Math.abs(amount);
  for (let i = 0; i < steps; i += 1) {
    player.position = normalizePosition(player.position + direction);
    positionToken(player);
    await wait(state.animationMs + 45);
  }
  updateHud();
  if (fromCard) {
    log(`${player.name} moved ${amount > 0 ? "forward" : "back"} ${steps} spaces.`);
    await resolveSpace(player);
  }
}

async function resolveSpace(player) {
  if (!isActivePlayer(player)) return;
  const position = normalizePosition(player.position);
  if (specialSpaces.portal.includes(position)) {
    if (player.keys >= 3) {
      winGame(player);
    } else {
      log(`${player.name} reached the portal, but needs ${3 - player.keys} more key(s).`);
      emit("portal:blocked", { player });
    }
    return;
  }

  if (state.keySpaces.has(position)) {
    state.keySpaces.delete(position);
    player.keys = Math.min(3, player.keys + 1);
    const marker = spaceLayer.querySelector(`[data-space="${position}"]`);
    if (marker) marker.remove();
    log(`${player.name} collected an ancient key.`);
    emit("key:collected", { player, keyCount: player.keys });
    if (player.keys === 2) emit("player:nearVictory", { player });
    if (completeObjectiveIfReady(player)) return;
    updateHud();
    return;
  }

  if (specialSpaces.zammers.includes(position)) {
    await drawZammerCard(player);
    updateHud();
    return;
  }

  if (specialSpaces.dungeons.includes(position)) {
    if (player.escapeCharm) {
      player.escapeCharm = false;
      log(`${player.name} used a Gold Card to escape the dungeon instantly.`);
    } else {
      await sendToDungeon(player);
    }
    updateHud();
    return;
  }

  await resolvePlayerCollision(player);
  updateHud();
}

async function drawZammerCard(player) {
  const card = zammerDeck[Math.floor(Math.random() * zammerDeck.length)];
  zammerCard.classList.remove("revealed");
  cardImage.src = card.image;
  cardImage.alt = `${card.title} Zammer card`;
  cardTitle.textContent = card.title;
  cardText.textContent = card.text;
  showDialog(cardModal);
  await wait(180);
  zammerCard.classList.add("revealed");
  log(`${player.name} drew ${card.title}.`);
  emit("card:drawn", { player, card });
  await waitForButton(cardContinue);
  closeDialog(cardModal);
  respawnAllKeys();
  if (card.type === "disadvantage" && player.safeDisadvantage > 0) {
    player.safeDisadvantage -= 1;
    log(`${player.name}'s Safe card ignored ${card.title}.`);
    updateHud();
    return;
  }
  await card.effect(player);
  await resolvePlayerCollision(player);
}

async function sendToDungeon(player, exitPosition = player.position, by = null) {
  if (!isActivePlayer(player)) return;
  if (player.escapeCharm) {
    player.escapeCharm = false;
    log(`${player.name} used a Gold Card to escape the dungeon instantly.`);
    updateHud();
    return;
  }

  player.inDungeon = true;
  player.dungeonExit = normalizePosition(exitPosition);
  player.position = player.dungeonExit;
  positionToken(player);
  updateHud();
  log(`${player.name} was sent to the central dungeon.`);
  emit("dungeon:enter", { player, by });
  await openDungeonChallenge(player);
}

function releaseFromDungeon(player) {
  player.inDungeon = false;
  player.dungeonExit = null;
  player.position = player.homeBasePosition;
  positionToken(player);
  updateHud();
  emit("dungeon:escape", { player });
}

async function openDungeonChallenge(player) {
  flipTrack.innerHTML = "";
  dungeonTitle.textContent = "Dungeon Challenge";
  dungeonText.textContent = "Land three bottle flips within six attempts to escape the obsidian dungeon.";
  flipBottleBtn.textContent = "Flip Bottle";
  showDialog(dungeonModal);
  let successes = 0;
  let attempts = 0;
  const maxAttempts = 6;
  const requiredSuccesses = 3;

  while (successes < requiredSuccesses && attempts < maxAttempts) {
    await waitForButton(flipBottleBtn);
    flipBottleBtn.disabled = true;
    bottle.classList.add("flipping");
    await wait(720);
    bottle.classList.remove("flipping");

    const success = Math.random() < .45;
    attempts += 1;
    if (success) successes += 1;

    const result = document.createElement("span");
    result.className = `flip-result ${success ? "good" : "bad"}`;
    result.textContent = success ? "S" : "X";
    flipTrack.appendChild(result);
    dungeonText.textContent = `${successes}/${requiredSuccesses} landed | ${attempts}/${maxAttempts} attempts used`;
    flipBottleBtn.disabled = false;
  }

  closeDialog(dungeonModal);
  if (successes >= requiredSuccesses) {
    releaseFromDungeon(player);
    log(`${player.name} escaped the dungeon with ${successes} successful flip(s) in ${attempts} attempt(s).`);
    return true;
  }

  log(`${player.name} landed ${successes}/${requiredSuccesses} bottle flips and remains in the dungeon until their next turn.`);
  emit("dungeon:fail", { player });
  updateHud();
  return false;
}

function nearestDungeonTo(position) {
  return specialSpaces.dungeons.reduce((closest, space) => {
    const currentDistance = Math.abs(position - space);
    const closestDistance = Math.abs(position - closest);
    return currentDistance < closestDistance ? space : closest;
  }, specialSpaces.dungeons[0]);
}

async function chooseAndSwap(player) {
  const target = await choosePlayer(player, "Swap Positions", `${player.name}, choose a player to swap positions with.`);
  if (!target) {
    log(`${player.name}'s Swap card ended with no target.`);
    return;
  }

  swapPositions(player, target);
  log(`${player.name} swapped positions with ${target.name}.`);
  updateHud();
  await resolvePlayerCollision(player);
  await resolvePlayerCollision(target);
}

async function chooseAndStealKey(player) {
  const candidates = activePlayers().filter(other => other.id !== player.id && other.keys > player.keys);
  const target = await choosePlayer(player, "Steal a Key", "Choose a player who has more keys than you.", candidates);
  if (!target) {
    log(`${player.name} could not steal a key because no valid target was chosen.`);
    return;
  }

  stealOneKey(player, target);
}

async function freezeOpponent(player) {
  const target = await choosePlayer(player, "Freeze Opponent", "Choose an opponent to miss their next turn.");
  if (!target) {
    log(`${player.name}'s Freeze Opponent card ended with no target.`);
    return;
  }

  addSkipTurn(target, "was frozen and will miss the next turn");
  emit("player:frozen", { by: player, target });
}

function addSkipTurn(player, reason) {
  player.skipTurns += 1;
  log(`${player.name} ${reason}.`);
  updateHud();
}

function loseKey(player) {
  if (player.keys <= 0) {
    log(`${player.name} has no keys to drop.`);
    return;
  }

  player.keys -= 1;
  const keySpot = nextAvailableKeySpot();
  if (keySpot === null) {
    log(`${player.name} dropped a key, but every key spot is already occupied.`);
  } else {
    placeKeyAt(keySpot);
    log(`${player.name} dropped a key. It returned to space ${keySpot}.`);
  }
  emit("key:dropped", { player });
  updateHud();
}

function nextAvailableKeySpot() {
  return specialSpaces.keys.find(space => !state.keySpaces.has(space)) ?? null;
}

function placeKeyAt(position, respawned = false) {
  state.keySpaces.add(position);
  let marker = spaceLayer.querySelector(`.space-marker.key[data-space="${position}"]`);
  if (!marker) {
    marker = addMarker(position, "key", '<img src="assets/key.png" alt="">');
  }
  if (respawned) {
    marker.classList.remove("respawned");
    void marker.offsetWidth;
    marker.classList.add("respawned");
  }
}

async function forcedSwapFurthestFromKey(player) {
  const candidates = activePlayers().filter(other => other.id !== player.id);
  if (!candidates.length) {
    log(`${player.name}'s Forced Swap had no target.`);
    return;
  }

  const target = candidates
    .slice()
    .sort((first, second) => distanceToNearestKey(second.position) - distanceToNearestKey(first.position))[0];

  swapPositions(player, target);
  log(`${player.name} was forced to swap with ${target.name}, who was furthest from a key.`);
  updateHud();
  await resolvePlayerCollision(player);
  await resolvePlayerCollision(target);
}

function distanceToNearestKey(position) {
  const keyPositions = state.keySpaces.size ? [...state.keySpaces] : specialSpaces.keys;
  return Math.min(...keyPositions.map(keyPosition => circularDistance(position, keyPosition)));
}

function circularDistance(first, second) {
  const distance = Math.abs(normalizePosition(first) - normalizePosition(second));
  return Math.min(distance, path.length - distance);
}

function swapPositions(first, second) {
  const firstSpot = capturePlacement(first);
  const secondSpot = capturePlacement(second);
  applyPlacement(first, secondSpot);
  applyPlacement(second, firstSpot);
  positionToken(first);
  positionToken(second);
}

function capturePlacement(player) {
  return {
    position: player.position,
    inDungeon: player.inDungeon,
    dungeonExit: player.dungeonExit
  };
}

function applyPlacement(player, placement) {
  player.position = placement.position;
  player.inDungeon = placement.inDungeon;
  player.dungeonExit = placement.dungeonExit;
}

function sendHome(player) {
  player.inDungeon = false;
  player.dungeonExit = null;
  player.position = player.homeBasePosition;
  positionToken(player);
}

async function flipDuelToBase(player) {
  const target = await choosePlayer(player, "Flip Duel", "Choose a player to challenge. The loser returns to home base.");
  if (!target) {
    log(`${player.name}'s Flip Duel ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, bottleFlipContest, "Flip Duel");
  if (!result) return;

  sendHome(result.loser);
  log(`${result.loser.name} lost the Flip Duel and returned to home base.`);
  updateHud();
}

async function keyClashFlip(player) {
  const target = await choosePlayer(player, "Key Clash", "Choose a player for a bottle flip key clash.");
  if (!target) {
    log(`${player.name}'s Key Clash ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, bottleFlipContest, "Key Clash");
  if (result) stealOneKey(result.winner, result.loser);
}

async function keyClashRps(player) {
  const target = await choosePlayer(player, "Key Clash", "Choose a player for Rock, Paper, Scissors.");
  if (!target) {
    log(`${player.name}'s Key Clash ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, rpsContest, "Key Clash");
  if (result) stealOneKey(result.winner, result.loser);
}

async function positionBattleRps(player) {
  const target = await choosePlayer(player, "Position Battle", "Choose a player for a position battle.");
  if (!target) {
    log(`${player.name}'s Position Battle ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, rpsContest, "Position Battle");
  if (!result) return;

  applyPlacement(result.winner, capturePlacement(result.loser));
  positionToken(result.winner);
  log(`${result.winner.name} took ${result.loser.name}'s position.`);
  updateHud();
}

async function forcedBattleRps(player) {
  const others = activePlayers().filter(other => other.id !== player.id);
  let participants;

  if (others.length >= 2) {
    participants = await chooseTwoPlayers(player, "Forced Battle", "Choose the first player to battle.", others);
  } else {
    const target = await choosePlayer(player, "Forced Battle", "Choose an opponent to battle you.", others);
    participants = target ? [player, target] : null;
  }

  if (!participants) {
    log(`${player.name}'s Forced Battle ended without two players.`);
    return;
  }

  const [first, second] = participants;
  if ((first.id !== player.id && consumeShield(first, player, "Forced Battle")) || (second.id !== player.id && consumeShield(second, player, "Forced Battle"))) {
    return;
  }

  const result = await resolveDuel(first, second, rpsContest, "Forced Battle", { skipShield: true });
  if (!result) return;

  log(`${result.loser.name} lost Forced Battle and moves back 3 spaces.`);
  await movePlayer(result.loser, -3, true);
}

async function allOrNothing(player) {
  if (player.keys < 2) {
    log(`${player.name} needs at least 2 keys to play All or Nothing.`);
    return;
  }

  const target = await choosePlayer(player, "All or Nothing", "Choose a player for a bottle flip. Winner takes all keys.");
  if (!target) {
    log(`${player.name}'s All or Nothing card ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, bottleFlipContest, "All or Nothing");
  if (result) transferAllKeys(result.winner, result.loser);
}

async function riskDice(player) {
  const target = await choosePlayer(player, "Risk Dice", "Choose a player for a one-die roll off.");
  if (!target) {
    log(`${player.name}'s Risk Dice card ended with no target.`);
    return;
  }

  const result = await resolveDuel(player, target, diceRollContest, "Risk Dice");
  if (!result) return;

  log(`${result.loser.name} lost Risk Dice and goes to the dungeon.`);
  await sendToDungeon(result.loser, result.loser.position, result.winner);
}

async function kingmaker(player) {
  const loser = await lowestDicePlayer(activePlayers(), "Kingmaker");
  if (!loser) return;

  if (consumeShield(loser, player, "Kingmaker")) return;

  log(`${loser.name} rolled lowest in Kingmaker and goes to the dungeon.`);
  await sendToDungeon(loser, loser.position, loser.id === player.id ? null : player);
}

async function flipChain(player) {
  let loser = null;

  flipTrack.innerHTML = "";
  dungeonTitle.textContent = "Flip Chain";
  dungeonText.textContent = "Players flip in order. The first miss moves back 3 spaces.";
  flipBottleBtn.textContent = "Start Flip Chain";
  showDialog(dungeonModal);

  for (const contender of activePlayers()) {
    const success = await performBottleAttempt(contender, "Flip Chain");
    if (!success) {
      loser = contender;
      break;
    }
  }

  closeDialog(dungeonModal);

  if (!loser) {
    log("Every player landed their Flip Chain attempt. No one moves back.");
    return;
  }

  if (consumeShield(loser, player, "Flip Chain")) return;

  log(`${loser.name} failed Flip Chain first and moves back 3 spaces.`);
  await movePlayer(loser, -3, true);
}

async function choosePlayer(player, title, prompt, candidates = activePlayers().filter(other => other.id !== player.id)) {
  const availableCandidates = candidates.filter(candidate => candidate && candidate.id !== player.id && isActivePlayer(candidate));
  if (!availableCandidates.length) return null;

  targetTitle.textContent = title;
  targetPrompt.textContent = prompt;
  targetSelect.innerHTML = "";
  availableCandidates.forEach(candidate => {
    const option = document.createElement("option");
    option.value = String(candidate.id);
    option.textContent = `${candidate.name} - ${candidate.keys}/3 keys - ${candidate.inDungeon ? "Dungeon" : `Space ${candidate.position}`}`;
    targetSelect.appendChild(option);
  });

  showDialog(targetModal);

  return new Promise(resolve => {
    let settled = false;

    const settle = value => {
      if (settled) return;
      settled = true;
      targetConfirm.removeEventListener("click", confirm);
      targetModal.removeEventListener("close", cancel);
      if (targetModal.open) closeDialog(targetModal);
      resolve(value);
    };

    const confirm = () => {
      const target = availableCandidates.find(candidate => candidate.id === Number(targetSelect.value)) ?? null;
      settle(target);
    };

    const cancel = () => settle(null);

    targetConfirm.addEventListener("click", confirm);
    targetModal.addEventListener("close", cancel);
  });
}

async function chooseTwoPlayers(player, title, prompt, candidates) {
  const first = await choosePlayer(player, title, prompt, candidates);
  if (!first) return null;

  const second = await choosePlayer(
    player,
    title,
    `Choose another player to face ${first.name}.`,
    candidates.filter(candidate => candidate.id !== first.id)
  );
  if (!second) return null;

  return [first, second];
}

function consumeShield(target, challenger, challengeName) {
  if (target.shield <= 0) return false;

  target.shield -= 1;
  log(`${target.name}'s Shield blocked ${challengeName}${challenger ? ` from ${challenger.name}` : ""}.`);
  updateHud();
  return true;
}

async function resolveDuel(challenger, defender, contest, challengeName, options = {}) {
  if (!isActivePlayer(challenger) || !isActivePlayer(defender)) return null;

  if (!options.skipShield && defender.id !== challenger.id && consumeShield(defender, challenger, challengeName)) {
    return null;
  }

  emit("duel:start", { challenger, defender, challengeName });

  while (true) {
    const result = await contest(challenger, defender, challengeName);
    const loser = result.loser;

    if (loser.secondChance > 0) {
      loser.secondChance -= 1;
      log(`${loser.name} used Second Chance to replay ${challengeName}.`);
      updateHud();
      continue;
    }

    if (loser.id === defender.id && loser.keyDefence > 0) {
      loser.keyDefence -= 1;
      log(`${loser.name} used Key Defense to force a rematch.`);
      updateHud();
      continue;
    }

    log(`${result.winner.name} won ${challengeName} against ${loser.name}.`);
    emit("duel:result", { winner: result.winner, loser, challengeName });
    return result;
  }
}

async function bottleFlipContest(challenger, defender, challengeName) {
  flipTrack.innerHTML = "";
  dungeonTitle.textContent = challengeName;
  dungeonText.textContent = `${challenger.name} and ${defender.name} alternate bottle flips. First successful flip wins.`;
  flipBottleBtn.textContent = "Start Challenge";
  showDialog(dungeonModal);
  let current = challenger;

  while (true) {
    const success = await performBottleAttempt(current, challengeName);
    if (success) {
      closeDialog(dungeonModal);
      const winner = current;
      const loser = current.id === challenger.id ? defender : challenger;
      return { winner, loser };
    }

    current = current.id === challenger.id ? defender : challenger;
    dungeonText.textContent = "No successful flip yet. Next player flips.";
    await wait(250);
  }
}

async function performBottleAttempt(player, challengeName) {
  dungeonTitle.textContent = challengeName;
  dungeonText.textContent = `${player.name}, take one bottle flip attempt.`;
  flipBottleBtn.textContent = `Flip for ${player.name}`;
  await waitForButton(flipBottleBtn);

  flipBottleBtn.disabled = true;
  bottle.classList.add("flipping");
  await wait(720);
  bottle.classList.remove("flipping");

  const success = Math.random() < .45;
  const result = document.createElement("span");
  result.className = `flip-result ${success ? "good" : "bad"}`;
  result.title = `${player.name}: ${success ? "landed" : "missed"}`;
  result.textContent = success ? "S" : "X";
  flipTrack.appendChild(result);
  flipBottleBtn.disabled = false;
  log(`${player.name} ${success ? "landed" : "missed"} the bottle flip.`);
  return success;
}

async function diceRollContest(challenger, defender, challengeName) {
  while (true) {
    const challengerRoll = randomDie();
    const defenderRoll = randomDie();
    dieOne.textContent = challengerRoll;
    dieTwo.textContent = defenderRoll;
    diceTotal.textContent = `${challenger.name}: ${challengerRoll} | ${defender.name}: ${defenderRoll}`;
    log(`${challengeName}: ${challenger.name} rolled ${challengerRoll}; ${defender.name} rolled ${defenderRoll}.`);
    await wait(550);

    if (challengerRoll !== defenderRoll) {
      const winner = challengerRoll > defenderRoll ? challenger : defender;
      const loser = challengerRoll > defenderRoll ? defender : challenger;
      return { winner, loser };
    }

    log(`${challengeName} tied. Rolling again.`);
  }
}

async function rpsContest(challenger, defender, challengeName) {
  const options = ["Rock", "Paper", "Scissors"];

  while (true) {
    const challengerPick = options[Math.floor(Math.random() * options.length)];
    const defenderPick = options[Math.floor(Math.random() * options.length)];
    log(`${challengeName}: ${challenger.name} chose ${challengerPick}; ${defender.name} chose ${defenderPick}.`);
    await wait(550);

    if (challengerPick === defenderPick) {
      log(`${challengeName} tied. Playing again.`);
      continue;
    }

    const challengerWins =
      (challengerPick === "Rock" && defenderPick === "Scissors") ||
      (challengerPick === "Paper" && defenderPick === "Rock") ||
      (challengerPick === "Scissors" && defenderPick === "Paper");
    const winner = challengerWins ? challenger : defender;
    const loser = challengerWins ? defender : challenger;
    return { winner, loser };
  }
}

async function lowestDicePlayer(players, challengeName) {
  let contenders = players.filter(isActivePlayer);

  while (contenders.length > 1) {
    const rolls = contenders.map(player => ({ player, roll: randomDie() }));
    const summary = rolls.map(result => `${result.player.name}: ${result.roll}`).join(" | ");
    log(`${challengeName}: ${summary}.`);
    diceTotal.textContent = summary;
    await wait(650);

    const lowest = Math.min(...rolls.map(result => result.roll));
    contenders = rolls.filter(result => result.roll === lowest).map(result => result.player);
    if (contenders.length === 1) return contenders[0];

    log(`${challengeName} tied for lowest. Rerolling tied players.`);
  }

  return contenders[0] ?? null;
}

function stealOneKey(winner, loser) {
  if (loser.keys <= 0) {
    log(`${winner.name} won, but ${loser.name} had no key to steal.`);
    return;
  }

  loser.keys -= 1;
  winner.keys = Math.min(3, winner.keys + 1);
  log(`${winner.name} stole 1 key from ${loser.name}.`);
  emit("key:stolen", { winner, loser });
  if (winner.keys === 2) emit("player:nearVictory", { player: winner });
  if (completeObjectiveIfReady(winner)) return;
  updateHud();
}

function transferAllKeys(winner, loser) {
  if (loser.keys <= 0) {
    log(`${winner.name} won, but ${loser.name} had no keys to take.`);
    return;
  }

  const stolen = loser.keys;
  loser.keys = 0;
  winner.keys = Math.min(3, winner.keys + stolen);
  log(`${winner.name} took all ${stolen} key(s) from ${loser.name}.`);
  emit("key:allTransferred", { winner, loser, stolen });
  if (completeObjectiveIfReady(winner)) return;
  updateHud();
}

function advanceTurn() {
  const current = state.players[state.current];
  if (state.extraTurn && isActivePlayer(current)) {
    state.extraTurn = false;
    log(`${current.name} rolls again.`);
  } else {
    state.extraTurn = false;
    const nextIndex = findNextActiveIndex(state.current);
    if (nextIndex === -1) {
      updateHud();
      return;
    }
    state.current = nextIndex;
  }
  updateHud();
}

function winGame(player) {
  escapePlayer(player);
}

function completeObjectiveIfReady(player) {
  if (!isActivePlayer(player) || player.keys < 3) return false;

  player.keys = 3;
  state.portalOpen = true;
  portalStatus.textContent = "Portal open";
  log(`${player.name} collected 3 keys. The portal opens.`);
  escapePlayer(player);
  return true;
}

function escapePlayer(player) {
  if (player.escaped) return;
  player.keys = Math.min(3, player.keys);
  player.escaped = true;
  player.inDungeon = false;
  player.dungeonExit = null;
  player.skipTurns = 0;
  state.extraTurn = false;
  state.portalOpen = true;
  removePlayerPiece(player);
  respawnAllKeys();
  showEscapeModal(player);
  burstMagic(60);
  log(`${player.name} escaped the Obsidian Dimension.`);
  const escapedSoFar = state.players.filter(candidate => candidate.escaped).length;
  emit("player:escaped", { player, rank: escapedSoFar });
  if (escapedSoFar === 1) emit("game:win", { player });
  markLosingPlayerIfNeeded();
  updateHud();
}

function removePlayerPiece(player) {
  if (!player.tokenEl) return;

  player.tokenEl.remove();
  player.tokenEl = null;
}

function showEscapeModal(player) {
  escapeTitle.textContent = `${player.name.toUpperCase()} ESCAPED THE OBSIDIAN DIMENSION`;
  escapeDetails.textContent = `${player.name} | ${player.color} token | ${player.keys}/3 keys`;
  showDialog(escapeModal);
}

function markLosingPlayerIfNeeded() {
  const remaining = state.players.filter(player => !player.escaped);
  if (remaining.length !== 1) return null;

  const player = remaining[0];
  player.stuck = true;
  player.skipTurns = 0;
  state.pendingStuckPlayer = player;
  log(`${player.name} is stuck in the Obsidian Dimension.`);
  emit("player:stuck", { player });
  return player;
}

function showStuckModal(player) {
  stuckDetails.textContent = `${player.name} | ${player.color} token`;
  showDialog(stuckModal);
  updateHud();
}

function activePlayers() {
  return state.players.filter(isActivePlayer);
}

function isActivePlayer(player) {
  return Boolean(player) && !player.escaped && !player.stuck;
}

function ensureCurrentPlayerActive() {
  if (isActivePlayer(state.players[state.current])) return true;

  const nextIndex = findNextActiveIndex(state.current);
  if (nextIndex === -1) {
    updateHud();
    return false;
  }

  state.current = nextIndex;
  updateHud();
  return true;
}

function findNextActiveIndex(currentIndex) {
  if (!state.players.length) return -1;

  for (let offset = 1; offset <= state.players.length; offset += 1) {
    const index = (currentIndex + offset) % state.players.length;
    if (isActivePlayer(state.players[index])) return index;
  }

  return -1;
}

function isCollisionSafePosition(position) {
  const space = normalizePosition(position);
  return specialSpaces.portal.includes(space) ||
    specialSpaces.keys.includes(space) ||
    specialSpaces.zammers.includes(space) ||
    specialSpaces.dungeons.includes(space) ||
    state.players.some(player => normalizePosition(player.homeBasePosition) === space);
}

async function resolvePlayerCollision(player) {
  if (!isActivePlayer(player) || player.inDungeon || isCollisionSafePosition(player.position)) return;

  let contender = player;
  while (isActivePlayer(contender) && !contender.inDungeon && !isCollisionSafePosition(contender.position)) {
    const position = normalizePosition(contender.position);
    const opponent = state.players.find(other =>
      other.id !== contender.id &&
      isActivePlayer(other) &&
      !other.inDungeon &&
      normalizePosition(other.position) === position
    );

    if (!opponent) return;

    log(`${contender.name} and ${opponent.name} collided. Bottle Flip Off begins.`);
    const result = await bottleFlipContest(contender, opponent, "Bottle Flip Off");

    sendHome(result.loser);
    log(`${result.winner.name} won the Bottle Flip Off.`);
    log(`${result.loser.name} lost the Bottle Flip Off and returned to home base.`);
    updateHud();
    contender = result.winner;
  }
}

function respawnAllKeys() {
  if (!state) return;

  state.keySpaces = new Set(specialSpaces.keys);
  spaceLayer.querySelectorAll(".space-marker.key").forEach(marker => marker.remove());
  specialSpaces.keys.forEach(position => placeKeyAt(position, true));
  showKeyRespawnNotice();
  emit("keys:respawned", {});
}

function showKeyRespawnNotice() {
  clearTimeout(keyRespawnTimer);
  keyRespawnNotice.textContent = "ALL KEYS RESPAWNED";
  keyRespawnNotice.classList.add("active");
  keyRespawnTimer = setTimeout(() => {
    keyRespawnNotice.classList.remove("active");
  }, 1600);
}

function log(message) {
  const item = document.createElement("li");
  item.textContent = message;
  gameLog.prepend(item);
  while (gameLog.children.length > 9) {
    gameLog.lastChild.remove();
  }
}

function randomDie() {
  return Math.floor(Math.random() * 6) + 1;
}

function normalizePosition(position) {
  return (position + path.length) % path.length;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function waitForButton(button) {
  return new Promise(resolve => {
    const handler = () => {
      button.removeEventListener("click", handler);
      resolve();
    };
    button.addEventListener("click", handler, { once: true });
  });
}

function showDialog(dialog) {
  if (!dialog.open) dialog.showModal();
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
}

function closeAllDialogs() {
  document.querySelectorAll("dialog").forEach(dialog => closeDialog(dialog));
}

function backToHome() {
  closeAllDialogs();
  init();
  gameScreen.classList.remove("active");
  landing.classList.remove("hide");
  landing.classList.add("active");
  emit("screen:landing", {});
}

function createParticles(container, count, includeKeys = false) {
  container.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement("span");
    const isKey = includeKeys && i % 7 === 0;
    particle.className = `particle ${isKey ? "key-particle" : ""}`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--x-drift", `${(Math.random() - .5) * 220}px`);
    particle.style.animationDuration = `${8 + Math.random() * 12}s`;
    particle.style.animationDelay = `${-Math.random() * 14}s`;
    particle.style.opacity = `${.35 + Math.random() * .55}`;
    container.appendChild(particle);
  }
}

function burstMagic(count) {
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${45 + Math.random() * 10}%`;
    particle.style.top = `${44 + Math.random() * 12}%`;
    particle.style.background = i % 2 ? "var(--gold)" : "var(--purple)";
    particle.style.setProperty("--x-drift", `${(Math.random() - .5) * 520}px`);
    particle.style.animationDuration = `${2 + Math.random() * 2.5}s`;
    victoryScreen.appendChild(particle);
    setTimeout(() => particle.remove(), 4200);
  }
}

document.querySelectorAll("[data-open-modal]").forEach(button => {
  button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.openModal);
    showDialog(dialog);
  });
});

document.querySelectorAll("[data-close-modal]").forEach(button => {
  button.addEventListener("click", () => closeDialog(button.closest("dialog")));
});

document.querySelectorAll(".modal").forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog && !dialog.classList.contains("result-modal")) closeDialog(dialog);
  });
});

escapeModal.addEventListener("cancel", event => event.preventDefault());
stuckModal.addEventListener("cancel", event => event.preventDefault());

playBtn.addEventListener("click", () => {
  landing.classList.add("hide");
  setTimeout(() => {
    landing.classList.remove("active");
    gameScreen.classList.add("active");
    init();
  }, 560);
});

rollBtn.addEventListener("click", rollDice);
newGameBtn.addEventListener("click", init);
victoryRestart.addEventListener("click", init);
escapeNewGame.addEventListener("click", init);
stuckNewGame.addEventListener("click", init);
escapeHome.addEventListener("click", backToHome);
stuckHome.addEventListener("click", backToHome);
escapeContinue.addEventListener("click", () => {
  closeDialog(escapeModal);
  if (state.pendingStuckPlayer) {
    const stuckPlayer = state.pendingStuckPlayer;
    state.pendingStuckPlayer = null;
    showStuckModal(stuckPlayer);
  } else {
    ensureCurrentPlayerActive();
    updateHud();
  }
});

applySettings.addEventListener("click", () => {
  init();
  closeDialog(document.getElementById("settingsModal"));
});

speedRange.addEventListener("input", () => {
  document.documentElement.style.setProperty("--speed", `${speedRange.value}ms`);
});

createParticles(document.getElementById("landingParticles"), 64, true);
createParticles(document.getElementById("gameParticles"), 42, false);
init();

// Minimal read-only API other Flip Mania modules (Commentary/Host/etc.)
// use to query live game state without reaching into script.js internals.
window.Flip = window.Flip || {};
window.Flip.game = {
  activePlayers,
  currentPlayerName() {
    const current = state && state.players[state.current];
    return current ? current.name : "";
  },

  // --- Online-mode hooks (added for the multiplayer layer in js/online/*) ---
  // None of this runs or has any effect unless js/online/gameSync.js calls it,
  // so local pass-and-play is completely unaffected.

  /** Starts a fresh match sized to `assignments.length` and tags each seat
   *  with the online account that owns it, in turn order. */
  startOnlineMatch(assignments) {
    playerCountSelect.value = String(assignments.length);
    init();
    assignments.forEach((assignment, index) => {
      const player = state.players[index];
      if (!player) return;
      player.onlineUserId = assignment.userId;
      player.name = assignment.username;
    });
    updateHud();
  },

  /** user_id (from the backend) whose turn it currently is, or null if this
   *  isn't an online match. */
  getCurrentTurnUserId() {
    const current = state && state.players[state.current];
    return current && current.onlineUserId != null ? current.onlineUserId : null;
  },

  /** JSON-safe snapshot of everything needed to redraw the board+HUD on
   *  another client. Strips DOM references (tokenEl). */
  serializeState() {
    if (!state) return null;
    return {
      players: state.players.map(({ tokenEl, ...rest }) => rest),
      current: state.current,
      rolling: state.rolling,
      extraTurn: state.extraTurn,
      portalOpen: state.portalOpen,
      keySpaces: [...state.keySpaces]
    };
  },

  /** Applies a snapshot received from the acting player's client and
   *  redraws. Never runs game logic - purely a view update. */
  applyRemoteState(snapshot) {
    if (!state || !snapshot) return;
    snapshot.players.forEach((incoming, index) => {
      const player = state.players[index];
      if (!player) return;
      const tokenEl = player.tokenEl;
      Object.assign(player, incoming, { tokenEl });
    });
    state.current = snapshot.current;
    state.rolling = snapshot.rolling;
    state.extraTurn = snapshot.extraTurn;
    state.portalOpen = snapshot.portalOpen;
    state.keySpaces = new Set(snapshot.keySpaces);
    tokenLayer.innerHTML = "";
    renderTokens();
    updateHud();
  }
};

emit("screen:landing", {});
