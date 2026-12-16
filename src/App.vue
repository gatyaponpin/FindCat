<script setup>
import { ref, computed } from 'vue'
import { useFindCat } from './composables/useFindCat.js'

const {
  BOX_COUNT,
  state,
  totalGames,
  avgAttempts,
  maxAttempts,
  pickBox,
  nextGame,
  resetStats,
} = useFindCat()

const rulesOpen = ref(false)

const avgDisplay = computed(() =>
  totalGames.value ? avgAttempts.value.toFixed(1) : '-'
)
const maxDisplay = computed(() => (totalGames.value ? maxAttempts.value : '-'))

const boxes = computed(() =>
  Array.from({ length: BOX_COUNT }, (_, i) => ({
    index: i,
    position: i + 1,
    isRevealedCat: state.status === 'won' && i === state.revealedIndex,
    isLastMiss: state.lastMissIndex === i && state.status === 'playing',
  }))
)

function onBoxClick(i) {
  pickBox(i)
}
function onNext() {
  nextGame()
}
function onReset() {
  if (window.confirm('統計をリセットしますか？')) {
    resetStats()
  }
}
</script>

<template>
  <div class="app">
    <header class="stats">
      <div class="stat">
        <div class="stat-label">ゲーム数</div>
        <div class="stat-value num">{{ totalGames }}</div>
      </div>
      <div class="stat">
        <div class="stat-label">平均試行</div>
        <div class="stat-value num">{{ avgDisplay }}</div>
      </div>
      <div class="stat">
        <div class="stat-label">最大試行</div>
        <div class="stat-value num">{{ maxDisplay }}</div>
      </div>
    </header>

    <section class="message" :class="{ 'message--won': state.status === 'won' }">
      <template v-if="state.status === 'playing'">
        <p class="message-main">箱を選んでね</p>
        <p class="message-sub">どこかに <mark>ねこ</mark> が隠れているよ</p>
      </template>
      <template v-else>
        <p class="message-main">みつけた！</p>
        <p class="message-sub">
          <strong class="num">{{ state.attempts }}</strong> 回で <mark>ねこ</mark> を発見
        </p>
        <button class="btn btn--primary" @click="onNext">
          もう一回
        </button>
      </template>
    </section>

    <section class="boxes">
      <button
        v-for="box in boxes"
        :key="box.index"
        class="box"
        :class="[
          `box--${box.position}`,
          {
            'box--opened': box.isRevealedCat,
            'box--missed': box.isLastMiss,
            'box--disabled': state.status !== 'playing',
          },
        ]"
        :disabled="state.status !== 'playing'"
        :aria-label="`${box.position}番の箱`"
        @click="onBoxClick(box.index)"
      >
        <span class="box-lid"></span>
        <span class="box-body">
          <span class="box-ribbon-v"></span>
          <svg
            v-if="box.isRevealedCat"
            class="cat"
            viewBox="0 0 40 34"
            aria-label="猫"
            role="img"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              d="M4 16 L 4 3 L 12 11 Q 20 8 28 11 L 36 3 L 36 16 Q 36 30 20 30 Q 4 30 4 16 Z"
              fill="currentColor"
            />
            <circle cx="14" cy="16" r="1.8" fill="var(--c-face)" />
            <circle cx="26" cy="16" r="1.8" fill="var(--c-face)" />
            <path
              d="M17 22 Q 20 25 23 22"
              stroke="var(--c-face)"
              stroke-width="1.2"
              fill="none"
              stroke-linecap="round"
            />
          </svg>
          <span v-else-if="box.isLastMiss" class="miss-mark" aria-hidden="true">×</span>
        </span>
      </button>
    </section>

    <footer class="footer">
      <div class="attempt-counter">
        <span class="attempt-label">今ゲーム</span>
        <strong class="num">{{ state.attempts }}</strong>
        <span class="attempt-unit">回</span>
      </div>

      <div class="footer-actions">
        <button
          class="btn btn--ghost"
          @click="onReset"
          :disabled="!totalGames"
        >
          統計リセット
        </button>
      </div>

      <div class="rules">
        <button
          class="rules-toggle"
          @click="rulesOpen = !rulesOpen"
          :aria-expanded="rulesOpen"
        >
          <span>ルール</span>
          <span class="rules-chev" :class="{ open: rulesOpen }" aria-hidden="true">+</span>
        </button>
        <transition name="rules">
          <div v-if="rulesOpen" class="rules-body">
            <ul>
              <li>5つの箱のどこかに猫が1匹隠れています</li>
              <li>箱を1つずつ開けて猫を探そう</li>
              <li>はずれると猫は隣の箱に移動します（端なら内側へ）</li>
              <li>見つけるまでの回数が少ないほどハイスコア</li>
            </ul>
          </div>
        </transition>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100dvh;
  padding: var(--space-lg) var(--space-md) var(--space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

/* ---------- Stats ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-sm);
}
.stat {
  --edge: 4px;
  background: var(--color-card);
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: var(--radius-stock);
  padding: var(--space-sm) var(--space-xs) var(--space-md);
  text-align: center;
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-card) 60%, white),
    0 var(--edge) 0 0 var(--color-ink);
  position: relative;
}
.stat-label {
  font-size: var(--text-sm);
  color: var(--color-muted);
  font-weight: 500;
}
.stat-value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-ink);
  line-height: 1.05;
  margin-top: var(--space-2xs);
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
}

/* ---------- Message ---------- */
.message {
  --edge: 5px;
  background: var(--color-card);
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: var(--radius-card);
  padding: var(--space-lg) var(--space-md) var(--space-md);
  text-align: center;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: var(--space-xs);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-card) 60%, white),
    0 var(--edge) 0 0 var(--color-ink);
}
.message--won {
  background:
    linear-gradient(180deg, var(--color-accent) 0%, color-mix(in oklab, var(--color-accent) 70%, var(--color-card)) 100%);
}
.message-main {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 700;
  color: var(--color-ink);
  margin: 0;
  letter-spacing: var(--tracking-display);
  line-height: 1.05;
}
.message-sub {
  font-size: var(--text-md);
  color: var(--color-ink-2);
  margin: 0;
}
.message-sub .num {
  font-weight: 700;
  font-size: var(--text-xl);
  margin: 0 var(--space-3xs);
  color: var(--color-ink);
}
mark {
  background: color-mix(in oklab, var(--color-accent) 70%, transparent);
  color: var(--color-ink);
  padding: 0 0.2em;
  border-radius: 4px;
  box-decoration-break: clone;
}

/* ---------- Buttons ---------- */
.btn {
  --edge: 5px;
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: var(--radius-stock);
  font-weight: 600;
  font-size: var(--text-md);
  letter-spacing: 0;
  cursor: pointer;
  padding: 0 var(--space-lg);
  min-height: 52px;
  transition: translate var(--dur-micro) var(--ease-snap), box-shadow var(--dur-micro) var(--ease-snap);
  font-family: var(--font-display);
}
.btn--primary {
  background: var(--color-accent);
  color: var(--color-accent-ink);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-accent) 60%, white),
    0 var(--edge) 0 0 var(--color-accent-deep);
  transition-timing-function: var(--ease-spring);
  margin-top: var(--space-xs);
  padding: 0 var(--space-xl);
  min-height: 56px;
}
.btn--primary:hover {
  --edge: 7px;
  translate: 0 -2px;
}
.btn--primary:active {
  --edge: 1px;
  translate: 0 4px;
}
.btn--ghost {
  background: var(--color-card);
  color: var(--color-ink);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-card) 60%, white),
    0 var(--edge) 0 0 var(--color-ink);
  min-height: 44px;
  font-size: var(--text-sm);
  padding: 0 var(--space-md);
}
.btn--ghost:hover:not(:disabled) {
  --edge: 7px;
  translate: 0 -2px;
}
.btn--ghost:active:not(:disabled) {
  --edge: 1px;
  translate: 0 4px;
}
.btn--ghost:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ---------- Boxes ---------- */
.boxes {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-xs);
  padding: var(--space-xs) 0;
}
.box {
  --edge: 5px;
  --c-body: var(--color-card);
  --c-edge: var(--color-ink);
  --c-ink: var(--color-ink);
  position: relative;
  aspect-ratio: 3 / 4;
  border: none;
  padding: 0;
  background: transparent;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-end;
  transition: translate var(--dur-micro) var(--ease-snap), box-shadow var(--dur-micro) var(--ease-snap);
  font-family: var(--font-display);
}
.box--1 { --c-body: var(--color-accent);   --c-edge: var(--color-accent-deep);   --c-ink: var(--color-accent-ink); --c-face: color-mix(in oklab, var(--color-accent) 70%, var(--color-card)); }
.box--2 { --c-body: var(--color-accent-3); --c-edge: var(--color-accent-3-deep); --c-ink: var(--color-card);       --c-face: color-mix(in oklab, var(--color-accent-3) 70%, var(--color-card)); }
.box--3 { --c-body: var(--color-mint);     --c-edge: var(--color-mint-deep);     --c-ink: var(--color-ink);        --c-face: color-mix(in oklab, var(--color-mint) 70%, var(--color-card)); }
.box--4 { --c-body: var(--color-accent-2); --c-edge: var(--color-accent-2-deep); --c-ink: var(--color-card);       --c-face: color-mix(in oklab, var(--color-accent-2) 70%, var(--color-card)); }
.box--5 { --c-body: var(--color-sand);     --c-edge: var(--color-kraft);         --c-ink: var(--color-ink);        --c-face: color-mix(in oklab, var(--color-sand) 70%, var(--color-card)); }

.box:not(.box--disabled):hover {
  --edge: 7px;
  translate: 0 -3px;
}
.box:not(.box--disabled):active {
  --edge: 1px;
  translate: 0 3px;
}

.box-lid {
  position: relative;
  flex: 0 0 28%;
  background: var(--c-body);
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: 10px 10px 2px 2px;
  transform-origin: 20% 90%;
  transition: transform var(--dur-long) var(--ease-spring);
  z-index: 2;
  box-shadow: 0 2px 0 var(--c-edge);
  filter: brightness(1.08);
}
.box-body {
  position: relative;
  flex: 1;
  background: var(--c-body);
  border: var(--box-stroke) solid var(--color-ink);
  border-top: none;
  border-radius: 2px 2px 14px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--c-body) 50%, white),
    0 var(--edge) 0 0 var(--c-edge);
}
.box-ribbon-v {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 14%;
  background: var(--color-card);
  transform: translateX(-50%);
  border-left: 1px solid color-mix(in oklab, var(--color-ink) 18%, transparent);
  border-right: 1px solid color-mix(in oklab, var(--color-ink) 18%, transparent);
  z-index: 0;
}

.box--opened .box-lid {
  transform: translate(-8px, -18px) rotate(-22deg);
}
.box--opened .box-body {
  background: color-mix(in oklab, var(--c-body) 55%, var(--color-card));
}
.box--opened .box-ribbon-v {
  opacity: 0.35;
}

.box--missed .box-lid,
.box--missed .box-body {
  background: var(--color-paper-3);
  filter: none;
}
.box--missed .box-ribbon-v {
  background: var(--color-paper-2);
}
.box--missed {
  opacity: 0.6;
}

.box--disabled {
  cursor: default;
}

.cat {
  position: relative;
  z-index: 1;
  width: 62%;
  height: auto;
  color: var(--c-ink);
  animation: popIn var(--dur-long) var(--ease-spring);
  transform-origin: 50% 70%;
}
.miss-mark {
  position: relative;
  z-index: 1;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--text-2xl);
  color: var(--color-muted);
  line-height: 1;
}
@keyframes popIn {
  0% { transform: scale(0.3) translateY(8px); opacity: 0; }
  60% { transform: scale(1.18) translateY(-2px); opacity: 1; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}

/* ---------- Footer ---------- */
.footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-top: auto;
}
.attempt-counter {
  --edge: 4px;
  text-align: center;
  background: var(--color-card);
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: var(--radius-stock);
  padding: var(--space-sm) var(--space-md);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-card) 60%, white),
    0 var(--edge) 0 0 var(--color-ink);
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: var(--space-xs);
}
.attempt-label {
  font-size: var(--text-sm);
  color: var(--color-muted);
  font-weight: 500;
}
.attempt-counter strong {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--color-ink);
  font-weight: 700;
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
}
.attempt-unit {
  font-size: var(--text-sm);
  color: var(--color-muted);
  font-weight: 500;
}
.footer-actions {
  display: flex;
  justify-content: center;
}

/* ---------- Rules ---------- */
.rules {
  --edge: 4px;
  background: var(--color-card);
  border: var(--box-stroke) solid var(--color-ink);
  border-radius: var(--radius-stock);
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, var(--color-card) 60%, white),
    0 var(--edge) 0 0 var(--color-ink);
}
.rules-toggle {
  width: 100%;
  border: none;
  background: transparent;
  padding: var(--space-sm) var(--space-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--color-ink);
  font-family: var(--font-display);
  min-height: 48px;
}
.rules-chev {
  transition: transform var(--dur-micro) var(--ease-snap);
  color: var(--color-muted);
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1;
}
.rules-chev.open {
  transform: rotate(45deg);
}
.rules-body {
  padding: var(--space-xs) var(--space-md) var(--space-sm);
  font-size: var(--text-sm);
  color: var(--color-ink-2);
  line-height: 1.6;
  border-top: 1px solid var(--color-rule);
}
.rules-body ul {
  margin: 0;
  padding-left: var(--space-md);
}

/* ---------- Focus ring (gate 26a) ---------- */
.btn:focus-visible,
.box:focus-visible,
.rules-toggle:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

/* ---------- Reduced motion (gate 27) ---------- */
@media (prefers-reduced-motion: reduce) {
  .box-lid,
  .btn,
  .box,
  .rules-chev {
    transition-duration: 0.01ms !important;
  }
  .cat {
    animation: none !important;
  }
  .btn--primary:hover,
  .btn--ghost:hover:not(:disabled),
  .box:not(.box--disabled):hover,
  .btn--primary:active,
  .btn--ghost:active:not(:disabled),
  .box:not(.box--disabled):active {
    translate: 0 0 !important;
  }
}
</style>
