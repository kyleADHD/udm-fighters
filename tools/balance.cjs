// Serve dist on localhost:3000 and run with Playwright installed: node tools/balance.cjs [rounds per pair] [seed]
const { chromium } = require('playwright');

async function tournament(rounds, seed) {
  if (!Number.isSafeInteger(rounds) || rounds < 2 || rounds % 2 || !Number.isInteger(seed)) {
    throw Error('Use an even positive round count and an integer seed');
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.goto(process.env.GAME_URL || 'http://localhost:3000/');
    return await page.evaluate(({ rounds, seed }) => {
      mode = 'watch';
      sound = false;
      Math.random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
      const results = {};
      for (difficulty of Object.keys(cpuDifficulty)) {
        const scores = roster.map(() => 0);
        for (let i = 0; i < roster.length; i++) {
          for (let j = i + 1; j < roster.length; j++) {
            for (let r = 0; r < rounds; r++) {
              matchup.splice(0, 2, ...(r % 2 ? [j, i] : [i, j]));
              beginRound();
              state = 'live';
              // Include a margin for hit stop, which pauses the game clock.
              for (let n = 0; n < 90 / step && state === 'live'; n++) update(step);
              if (state === 'live') throw Error('Round failed to end');
              if (roundWinner) scores[roundWinner.characterIndex]++;
              else {
                scores[i] += .5;
                scores[j] += .5;
              }
            }
          }
        }
        results[difficulty] = Object.fromEntries(roster.map(({ name }, i) =>
          [name, Math.round(scores[i] * 100 / (rounds * (roster.length - 1)))]));
      }
      return results;
    }, { rounds, seed });
  } finally {
    await browser.close();
  }
}

tournament(Number(process.argv[2] ?? 60), Number(process.argv[3] ?? 1234)).then(console.table);
