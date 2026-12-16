import { computed, reactive } from 'vue'

const BOX_COUNT = 5

const randInt = (n) => Math.floor(Math.random() * n)

const randomCatIndex = () => randInt(BOX_COUNT)

const moveCat = (cat) => {
  if (cat === 0) return 1
  if (cat === BOX_COUNT - 1) return BOX_COUNT - 2
  return Math.random() < 0.5 ? cat - 1 : cat + 1
}

export function useFindCat() {
  const state = reactive({
    catIndex: randomCatIndex(),
    lastMissIndex: null,
    attempts: 0,
    status: 'playing',
    revealedIndex: null,
    games: [],
  })

  const totalGames = computed(() => state.games.length)
  const avgAttempts = computed(() => {
    if (!state.games.length) return 0
    const sum = state.games.reduce((a, g) => a + g.attempts, 0)
    return sum / state.games.length
  })
  const maxAttempts = computed(() => {
    if (!state.games.length) return 0
    return Math.max(...state.games.map((g) => g.attempts))
  })

  function pickBox(i) {
    if (state.status !== 'playing') return
    state.attempts += 1
    state.revealedIndex = i
    if (i === state.catIndex) {
      state.status = 'won'
      return
    }
    state.lastMissIndex = i
    state.catIndex = moveCat(state.catIndex)
  }

  function nextGame() {
    state.games.push({ attempts: state.attempts })
    state.catIndex = randomCatIndex()
    state.lastMissIndex = null
    state.attempts = 0
    state.status = 'playing'
    state.revealedIndex = null
  }

  function resetStats() {
    state.games = []
    state.catIndex = randomCatIndex()
    state.lastMissIndex = null
    state.attempts = 0
    state.status = 'playing'
    state.revealedIndex = null
  }

  return {
    BOX_COUNT,
    state,
    totalGames,
    avgAttempts,
    maxAttempts,
    pickBox,
    nextGame,
    resetStats,
  }
}
