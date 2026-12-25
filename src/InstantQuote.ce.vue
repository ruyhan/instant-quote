<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { calculate, formatMoney, isAnswered } from './calculate.js'

const props = defineProps({
  config: { type: [Object, String], required: true },
  endpoint: { type: String, default: '' },
})
const emit = defineEmits(['quote-change', 'quote-submit'])

const cfg = computed(() => (typeof props.config === 'string' ? JSON.parse(props.config) : props.config))
const answers = reactive({})
const contact = reactive({ name: '', email: '', website: '' })
const index = ref(0)
const status = ref('idle') // idle | sending | sent | failed
const heading = ref(null)

const steps = computed(() => cfg.value.steps)
const step = computed(() => steps.value[index.value]) // undefined on the contact step
const quote = computed(() => calculate(cfg.value, answers))
const ready = computed(() => !step.value || isAnswered(step.value, answers[step.value.id]))
const money = (n) => formatMoney(n, cfg.value)

// Start from the defaults in the config, and start over if the config changes.
watch(cfg, (c) => {
  for (const key of Object.keys(answers)) delete answers[key]
  for (const s of c.steps) {
    if (s.default !== undefined) answers[s.id] = s.default
    else if (s.type === 'range') answers[s.id] = s.min
    else if (s.type === 'multi') answers[s.id] = []
  }
  index.value = 0
  status.value = 'idle'
}, { immediate: true })

watch([answers, index], () => {
  emit('quote-change', { answers: { ...answers }, quote: quote.value, step: step.value?.id ?? 'contact' })
}, { deep: true, immediate: true })

// The total counts up or down to its new value.
const shown = ref(quote.value.total)
let frame
watch(() => quote.value.total, (to) => {
  cancelAnimationFrame(frame)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return (shown.value = to)
  const from = shown.value
  const start = performance.now()
  const tick = (now) => {
    const t = Math.min(Math.max((now - start) / 450, 0), 1)
    shown.value = from + (to - from) * (1 - (1 - t) ** 3)
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
})

async function go(to) {
  index.value = Math.min(Math.max(to, 0), steps.value.length)
  await nextTick()
  heading.value?.focus()
}

async function submit() {
  if (contact.website) return // hidden field that only bots fill in
  const detail = { name: contact.name, email: contact.email, answers: { ...answers }, quote: quote.value }
  emit('quote-submit', detail)
  if (!props.endpoint) return (status.value = 'sent')
  status.value = 'sending'
  try {
    const res = await fetch(props.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(detail),
    })
    status.value = res.ok ? 'sent' : 'failed'
  } catch {
    status.value = 'failed'
  }
}
</script>

<template>
  <section class="card" :aria-label="cfg.title || 'Instant quote'">
    <div class="progress" aria-hidden="true">
      <i v-for="n in steps.length + 1" :key="n" :class="{ on: n - 1 <= index }"></i>
    </div>

    <div v-if="status === 'sent'" class="body done">
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" /><path d="M14 25l7 7 14-15" /></svg>
      <h2>{{ cfg.sentTitle || 'Quote sent' }}</h2>
      <p>{{ cfg.sentText || 'Thank you. We will be in touch shortly.' }}</p>
      <button type="button" class="ghost" @click="status = 'idle'; go(0)">Start again</button>
    </div>

    <form v-else class="body" @submit.prevent="step ? go(index + 1) : submit()">
      <h2 ref="heading" tabindex="-1">{{ step ? step.question : cfg.contactTitle || 'Where should we send it?' }}</h2>

      <div v-if="step && step.type !== 'range'" class="options" :key="step.id" role="group" :aria-label="step.question">
        <label v-for="(o, i) in step.options" :key="o.id" class="option" :style="{ '--i': i }">
          <input v-if="step.type === 'multi'" v-model="answers[step.id]" type="checkbox" :value="o.id" />
          <input v-else v-model="answers[step.id]" type="radio" :name="step.id" :value="o.id" />
          <span class="mark" :class="{ square: step.type === 'multi' }"></span>
          <span class="text"><b>{{ o.label }}</b><small v-if="o.hint">{{ o.hint }}</small></span>
          <span v-if="o.price" class="price">+{{ money(o.price) }}</span>
        </label>
      </div>

      <div v-else-if="step" class="range">
        <output>{{ answers[step.id] }} <small>{{ step.unit }}</small></output>
        <input v-model.number="answers[step.id]" type="range" :min="step.min" :max="step.max" :step="step.step || 1" :aria-label="step.question" />
      </div>

      <div v-else class="contact">
        <label>Name<input v-model="contact.name" required autocomplete="name" /></label>
        <label>Email<input v-model="contact.email" required type="email" autocomplete="email" /></label>
        <label class="trap" aria-hidden="true">Website<input v-model="contact.website" tabindex="-1" autocomplete="off" /></label>
        <p v-if="status === 'failed'" class="error" role="alert">That did not go through. Check your connection and send it again.</p>
      </div>

      <footer>
        <div class="total">
          <small>{{ cfg.totalLabel || 'Your estimate' }}</small>
          <strong aria-hidden="true">{{ money(shown) }}</strong>
          <span class="sr" aria-live="polite">{{ money(quote.total) }}</span>
          <small v-if="cfg.spread">{{ money(quote.low) }} to {{ money(quote.high) }}</small>
        </div>
        <button v-if="index" type="button" class="ghost" @click="go(index - 1)">Back</button>
        <button type="submit" :disabled="!ready || status === 'sending'">
          {{ step ? 'Next' : status === 'sending' ? 'Sending' : cfg.submitLabel || 'Send my quote' }}
        </button>
      </footer>
    </form>
  </section>
</template>

<style>
:host { display: block; --iq-accent: #0b5fff; --iq-on-accent: #fff; --iq-surface: #fff; --iq-ink: #14171f; --iq-muted: #5c6373; --iq-line: #dfe2ea; --iq-radius: 18px; --iq-font: system-ui, sans-serif; }
* { box-sizing: border-box; margin: 0; }
.card { font: 16px/1.45 var(--iq-font); color: var(--iq-ink); background: var(--iq-surface); border-radius: var(--iq-radius); overflow: hidden; }
.progress { display: flex; gap: 4px; padding: 20px 24px 0; }
.progress i { flex: 1; height: 4px; border-radius: 4px; background: var(--iq-line); transition: background .3s; }
.progress i.on { background: var(--iq-accent); }
.body { display: flex; flex-direction: column; min-height: 432px; padding: 22px 24px 24px; }
h2 { font-size: 23px; line-height: 1.2; letter-spacing: -.015em; margin-bottom: 16px; outline: none; text-wrap: balance; }
.options { display: grid; gap: 8px; }
.option { display: flex; align-items: center; gap: 12px; padding: 13px 14px; border: 1.5px solid var(--iq-line); border-radius: 12px; cursor: pointer; transition: border-color .15s, background .15s; animation: in .35s calc(var(--i) * 45ms) cubic-bezier(.2, .7, .2, 1) backwards; }
@keyframes in { from { opacity: 0; transform: translateY(8px); } }
.option:hover { border-color: var(--iq-muted); }
.option:has(:checked) { border-color: var(--iq-accent); background: color-mix(in srgb, var(--iq-accent) 7%, transparent); }
.option:has(:focus-visible) { outline: 3px solid color-mix(in srgb, var(--iq-accent) 40%, transparent); outline-offset: 2px; }
.option input { position: absolute; opacity: 0; pointer-events: none; }
.mark { flex: none; width: 20px; height: 20px; border: 2px solid var(--iq-muted); border-radius: 50%; transition: border .15s; }
.mark.square { border-radius: 6px; }
:checked + .mark { border: 6px solid var(--iq-accent); }
.text { flex: 1; min-width: 0; }
.text b { display: block; font-weight: 600; }
small { display: block; color: var(--iq-muted); font-size: 14px; }
.price { color: var(--iq-muted); font-variant-numeric: tabular-nums; }
.range output { display: block; font-size: 44px; font-weight: 700; margin: 24px 0 12px; }
.range output small { display: inline; font-size: 18px; font-weight: 400; }
.range input { width: 100%; accent-color: var(--iq-accent); }
.contact { display: grid; gap: 14px; }
.contact label { font-weight: 600; }
.contact input { display: block; width: 100%; margin-top: 6px; padding: 12px 14px; font: inherit; color: inherit; background: transparent; border: 1.5px solid var(--iq-muted); border-radius: 10px; }
.contact input:focus { outline: 3px solid color-mix(in srgb, var(--iq-accent) 40%, transparent); border-color: var(--iq-accent); }
.trap, .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.error { color: #b3261e; }
footer { display: flex; align-items: flex-end; gap: 8px; margin-top: auto; padding-top: 20px; }
.total { flex: 1; min-width: 0; }
.total strong { display: block; font-size: 32px; line-height: 1.15; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
button { font: 600 16px/1 var(--iq-font); padding: 15px 20px; border: 0; border-radius: 11px; background: var(--iq-accent); color: var(--iq-on-accent); cursor: pointer; white-space: nowrap; }
button:focus-visible { outline: 3px solid var(--iq-ink); outline-offset: 2px; }
button:disabled { opacity: .45; cursor: not-allowed; }
.ghost { background: transparent; color: var(--iq-ink); box-shadow: inset 0 0 0 1.5px var(--iq-line); }
.done { align-items: center; justify-content: center; text-align: center; }
.done p { color: var(--iq-muted); margin: -6px 0 22px; max-width: 32ch; }
.done svg { width: 72px; margin-bottom: 18px; fill: none; stroke: var(--iq-accent); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.done path { stroke-dasharray: 40; animation: tick .5s .15s ease-out backwards; }
@keyframes tick { from { stroke-dashoffset: 40; } }
@media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }
</style>
