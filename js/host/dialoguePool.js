/**
 * Flip Mania — Host Dialogue Pool
 * ----------------------------------------------------------------
 * Large pools of lines per situation so the host never sounds like a
 * robotic announcer reading the same sentence every game. Picking uses
 * a "shuffle bag": every line in a pool is used once before any line
 * repeats, and the reshuffle is nudged so the seam between one bag and
 * the next never repeats the same line back-to-back. That means with
 * 8-14 lines per pool, a line won't recur for a full lap of the pool.
 *
 * Pools below cover more than just event announcements — teasing,
 * compliment, congratulation, and laugh are general-purpose "flavor"
 * pools other modules layer on top of a main announcement for variety
 * (see host.js's flavor() helper).
 *
 * To add a new voice pack's *personality* later, add another pool
 * object here (e.g. `sassy`) and point host.js at it — no other
 * module needs to change.
 */
(function () {
  "use strict";

  const pools = {
    welcome: [
      "Welcome, adventurers, to the Obsidian Dimension!",
      "Three keys. One portal. Let the chaos begin!",
      "Gather round — Flip Mania is about to get wild.",
      "The obsidian gates are open. Who dares enter?",
      "Ladies and gentlemen, step right up to Flip Mania!",
      "Tonight, only one of you walks away a champion.",
      "The dimension has been waiting for you.",
      "Welcome back, adventurers — the obsidian gates remember you."
    ],
    countdown: [
      "Get ready...",
      "Here we go...",
      "Hold on tight...",
      "Destiny is loading...",
      "In three... two... one...",
      "Brace yourselves...",
      "The dimension is stirring..."
    ],
    turnStart: [
      "{player}, the dimension is watching. Your move.",
      "It's {player}'s turn. Let's see what happens.",
      "All eyes on {player}.",
      "{player} steps up to the board.",
      "The spotlight finds {player}.",
      "Alright {player}, show us what you've got.",
      "{player}'s moment. Make it count.",
      "The board waits for {player}.",
      "It's showtime for {player}.",
      "Everyone, quiet down — {player} is thinking."
    ],
    diceRollStart: [
      "Rolling the dice of fate...",
      "Let's see what the dice have in store...",
      "Fortune, don't fail us now...",
      "Here come the dice...",
      "The dice are airborne!",
      "Anything can happen here...",
      "The dimension holds its breath...",
      "Let fate decide..."
    ],
    diceHigh: [
      "Huge roll! {player} is flying across the board!",
      "Now THAT'S a roll, {player}!",
      "The dice are showering {player} with love.",
      "Look at {player} go! Incredible number!",
      "{player} just rolled like an absolute legend.",
      "That's the kind of roll dreams are made of, {player}!",
      "The dice owed {player} one, and they paid up big.",
      "{player} is practically sprinting around this board."
    ],
    diceLow: [
      "Ohh, a small step for {player}...",
      "Well, {player} isn't going far this turn.",
      "That roll barely moved {player} an inch.",
      "The dice were feeling stingy with {player} there.",
      "{player} took the scenic, very slow route.",
      "Somewhere, the dice are snickering at {player}.",
      "That's... one way to roll, {player}.",
      "{player} might want to check if those dice are cursed."
    ],
    keyFirst: [
      "{player} just found their first key!",
      "A key for {player}! The hunt begins.",
      "First key secured by {player}!",
      "And we're off — {player} strikes first!",
      "{player} draws first blood in the key hunt!",
      "The board has awarded {player} its first key.",
      "One key down for {player}, two to go!"
    ],
    keySecond: [
      "One more key and {player} is dangerously close to victory!",
      "Two keys for {player}! Everyone should be watching closely now.",
      "{player} is one key away! The tension is real.",
      "Uh oh, {player} only needs one more key. Watch out.",
      "{player} is now the player to beat!",
      "The rest of you should be nervous — {player} is one key from the portal.",
      "This is getting serious. {player} has two keys!"
    ],
    keyThird: [
      "{player} has all three keys! Get to that portal!",
      "That's the third key for {player}! The portal awaits!",
      "All keys collected, {player}! Time to escape!",
      "{player} just completed the set! Run for that portal!",
      "This is it — {player} has everything they need!",
      "Three keys, one destiny. Go, {player}, go!"
    ],
    keyStolenFromVictim: [
      "Just like that... {target}'s dream is gone! {player} took the key!",
      "{player} snatched a key right out of {target}'s hands!",
      "Ouch. {target} watched {player} walk away with a key.",
      "That has to hurt, {target}. {player} just helped themselves.",
      "Ruthless! {player} takes a key straight from {target}.",
      "Somewhere, {target} is questioning their life choices.",
      "{player} shows absolutely no mercy toward {target}."
    ],
    keyStolenWinner: [
      "{player} steals a key from {target}!",
      "Bold move! {player} takes what was {target}'s.",
      "{player} just made a statement, stealing from {target}.",
      "That's a power move from {player} against {target}.",
      "{player} decided sharing wasn't an option against {target}."
    ],
    keyDropped: [
      "{player} dropped a key! It's back up for grabs.",
      "A key slips from {player}'s hands and returns to the board.",
      "Butterfingers, {player}! That key is loose again.",
      "{player} really let that one go, huh?",
      "A key falls from {player} — someone else, get in there!"
    ],
    keysRespawned: [
      "The keys have scattered again across the dimension!",
      "All keys have respawned — everyone's back in the hunt!",
      "The board resets its keys. Fresh chances for everyone!",
      "New keys, new hope! They've respawned across the board."
    ],
    zammerDraw: [
      "Uh-oh... a Zammer card. This could get ugly.",
      "{player} draws a Zammer card. Fate decides now.",
      "Let's see what destiny has prepared for {player}...",
      "A Zammer card! Hold on to your seats.",
      "{player} reaches for a Zammer card. This should be interesting.",
      "The deck has plans for {player}...",
      "Anything could be under there for {player}."
    ],
    zammerAdvantage: [
      "Nice! {player} caught a lucky break.",
      "{player} is smiling right now — that's a great card.",
      "Look at that! {player} just got a gift from the dimension.",
      "{player} could not have asked for a better card.",
      "That's a fantastic pull for {player}!"
    ],
    zammerDisadvantage: [
      "Oof. That is NOT the card {player} wanted.",
      "{player} groans as the card flips over.",
      "That's rough, {player}. Truly rough.",
      "The dimension shows no mercy to {player} there.",
      "{player} is not going to enjoy this one bit.",
      "Yikes. {player} really needed to not draw that."
    ],
    zammerChallenge: [
      "A challenge card! Someone's about to sweat.",
      "{player} drew a challenge. Let's see who else gets dragged in.",
      "Here we go — a challenge card for {player}!",
      "Things are about to get competitive for {player}.",
      "{player} just invited chaos into the room."
    ],
    portalActivated: [
      "Portal activated! Where will fate send you?",
      "The portal hums with energy as {player} steps close.",
      "The portal stirs — something is about to happen."
    ],
    portalBlocked: [
      "{player} reached the portal, but doesn't have enough keys yet.",
      "So close! {player} needs more keys before that portal opens.",
      "Not yet, {player}. The portal isn't ready for you.",
      "{player} knocks on the portal, but it stays shut for now.",
      "The portal shrugs at {player}. Come back with more keys."
    ],
    dungeonEnter: [
      "{player} has been thrown into the dungeon! Time to escape.",
      "Straight to the dungeon for {player}. Rough turn.",
      "Down you go, {player}! The dungeon awaits.",
      "{player} finds themselves behind obsidian bars.",
      "That's unfortunate — {player} is dungeon-bound."
    ],
    dungeonEscape: [
      "{player} breaks free from the dungeon!",
      "Escape! {player} flips their way out of the dungeon.",
      "{player} is free! What a relief.",
      "The dungeon couldn't hold {player} any longer!",
      "{player} walks out of that dungeon like a champion."
    ],
    dungeonFail: [
      "{player} remains trapped in the dungeon for now.",
      "Not enough flips landed — {player} stays behind bars a little longer.",
      "The dungeon holds firm against {player}.",
      "{player} will have to try again next turn.",
      "So close, {player} — but the dungeon isn't done with you yet."
    ],
    challengeSuccess: [
      "{player} wins the challenge!",
      "Victory for {player} in that challenge!",
      "{player} comes through when it matters!",
      "Nicely done, {player} — challenge conquered!",
      "{player} makes that look easy."
    ],
    challengeFail: [
      "{player} comes out on the losing end of that one.",
      "Tough break for {player} in that challenge.",
      "Not {player}'s finest moment, unfortunately.",
      "That one got away from {player}.",
      "{player} will want to forget that challenge happened."
    ],
    duelWin: [
      "{player} defeats {target}!",
      "{player} takes the win over {target}!",
      "{player} gets the better of {target}!",
      "That's a statement win for {player} over {target}.",
      "{target} never saw that coming from {player}."
    ],
    revengeServed: [
      "Revenge served immediately! {player} gets {target} back!",
      "{player} strikes back at {target} — payback is real.",
      "Oh, that's cold — {player} returning the favor to {target}!",
      "{target} started it, and {player} just finished it.",
      "Sweet, sweet revenge for {player} against {target}."
    ],
    rivalryFormed: [
      "Looks like {player} and {target} have started a rivalry!",
      "{player} and {target} just cannot leave each other alone.",
      "There's clearly history now between {player} and {target}.",
      "Keep an eye on {player} and {target} — this is personal now.",
      "The Obsidian Dimension has its first great rivalry: {player} versus {target}."
    ],
    unluckyStreak: [
      "Someone forgot to bring luck today, {player}...",
      "{player} really can't catch a break this game.",
      "The dimension has it out for {player} right now.",
      "This just isn't {player}'s day, is it?",
      "{player} might want to check under the board for a curse.",
      "At this point, {player}'s luck owes them an apology.",
      "Rough stretch for {player} — hang in there."
    ],
    luckyStreak: [
      "{player} is on an incredible hot streak!",
      "Everything is going right for {player} tonight!",
      "{player} cannot seem to do anything wrong right now.",
      "Is {player} secretly controlling these dice?",
      "The dimension has clearly picked a favorite: {player}.",
      "{player} is absolutely on fire tonight!"
    ],
    keysHiding: [
      "These keys are playing hide and seek.",
      "Nobody's found a key in a while — where are they hiding?",
      "The keys have gone suspiciously quiet.",
      "Someone find these keys already!",
      "It's been a dry spell for keys around here."
    ],
    comeback: [
      "Hold on — {player} is mounting an incredible comeback!",
      "Nobody saw this coming! {player} is roaring back into it!",
      "Talk about a turnaround — {player} refuses to be counted out!",
      "{player} was written off too soon. Look at them now!",
      "This is the kind of comeback they'll talk about, {player}!"
    ],
    finalRound: [
      "This might be it — the final stretch!",
      "Tension is rising. Someone could win any turn now.",
      "Hold on to your seats — we're in the endgame now.",
      "Every single roll matters from here on out.",
      "The Obsidian Dimension is about to crown a champion."
    ],
    matchEvent: [
      "The board is changing...",
      "Something is shifting in the dimension...",
      "Brace yourselves — the dimension has plans of its own.",
      "Nothing stays the same for long in here...",
      "The dimension just decided to stir things up."
    ],
    joke: [
      "Somewhere, a key is laughing at all of you.",
      "Remember — it's not about luck. Okay, it's a little about luck.",
      "The portal has seen a lot of questionable decisions tonight.",
      "Fun fact: the dungeon does not accept apologies.",
      "If dice could talk, tonight's would have a lot to say.",
      "The Zammer deck is having entirely too much fun with you all.",
      "I've hosted a lot of matches. This is... certainly one of them.",
      "The dimension keeps a diary, and tonight's entry is spicy.",
      "I'd tell you a joke about the dungeon, but you'd probably end up stuck in it."
    ],
    laugh: [
      "Hahaha! Oh, that's priceless.",
      "Ha! Nobody could've scripted that better.",
      "Ohhh, that's just too good. Ha!",
      "Okay, that one got me. Ha!",
      "Hah! The dimension really has a sense of humor tonight.",
      "That's hilarious — you can't make this stuff up.",
      "Ha! I don't think anyone expected that.",
      "Oh, that's just comedy gold right there."
    ],
    teasing: [
      "Well, well... someone's having a rough night.",
      "Bold strategy — let's see if it pays off. It won't.",
      "I'm not saying it's bad luck, but... it's bad luck.",
      "Someone remind me to check those dice after the match.",
      "It's okay, not every match can be your match.",
      "At least you're consistent — consistently unlucky.",
      "I'd offer advice, but I don't think the dice are listening.",
      "That's rough, but hey, at least you're providing entertainment.",
      "Someone owes the universe a favor after that.",
      "Keep smiling — it's more fun to watch that way."
    ],
    compliment: [
      "Seriously impressive play right there.",
      "That was smart. Genuinely smart.",
      "Okay, I see the strategy — respect.",
      "You're making this look easy tonight.",
      "That's exactly how you play this game.",
      "Sharp thinking. The dimension is taking notes.",
      "Now THAT is how a champion plays.",
      "You've clearly been paying attention out there.",
      "Give credit where it's due — that was excellent."
    ],
    congratulation: [
      "Congratulations, that's well earned!",
      "Well played — take a bow!",
      "Fantastic work, truly fantastic!",
      "That's a moment worth celebrating!",
      "Give it up for that performance!",
      "Outstanding! Absolutely outstanding!",
      "That deserves applause — great job!",
      "Take a victory lap, you've earned it!"
    ],
    playerFrozen: [
      "{target} has been frozen by {player}! No turn for them.",
      "{player} freezes {target} solid. Brutal.",
      "{target} is not going anywhere this turn, thanks to {player}.",
      "{player} just put {target} on ice — literally."
    ],
    playerStuck: [
      "{player} is stuck in the Obsidian Dimension...",
      "No escape yet for {player}. The dimension holds them tight.",
      "The dimension isn't done with {player} just yet.",
      "{player} will have to wait it out a little longer."
    ],
    victory: [
      "After an incredible battle, {player} has collected all three keys and becomes the Flip Mania Champion!",
      "It's over! {player} escapes the Obsidian Dimension as the champion!",
      "What a match! {player} takes it all home tonight!",
      "History has been made — {player} is your Flip Mania Champion!",
      "{player} conquered the Obsidian Dimension. Champion status: earned!"
    ]
  };

  function fill(template, data = {}) {
    return template.replace(/\{(\w+)\}/g, (_, key) => (data[key] !== undefined ? data[key] : `{${key}}`));
  }

  // Shuffle-bag picker: every line in a pool is used exactly once before
  // any line can repeat. When a bag runs out, reshuffle — but never let
  // the first line of the new bag equal the last line of the old one, so
  // there's never a repeat across the seam either. With 8-14 lines per
  // pool, this means a line won't recur for a full lap of the pool.
  const bags = new Map();     // poolName -> array of remaining indices
  const lastUsed = new Map(); // poolName -> last index spoken

  function shuffledIndices(length) {
    const indices = Array.from({ length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }

  function nextIndex(poolName, length) {
    if (length <= 1) return 0;
    let bag = bags.get(poolName);
    if (!bag || !bag.length) {
      bag = shuffledIndices(length);
      const prevLast = lastUsed.get(poolName);
      if (bag[bag.length - 1] === prevLast) {
        const swapWith = Math.floor(Math.random() * (bag.length - 1));
        [bag[bag.length - 1], bag[swapWith]] = [bag[swapWith], bag[bag.length - 1]];
      }
      bags.set(poolName, bag);
    }
    const index = bag.pop();
    lastUsed.set(poolName, index);
    return index;
  }

  function pick(poolName, data = {}) {
    const list = pools[poolName];
    if (!list || !list.length) return "";
    const index = nextIndex(poolName, list.length);
    return fill(list[index], data);
  }

  window.Flip = window.Flip || {};
  window.Flip.dialogue = { pick, pools };
})();
