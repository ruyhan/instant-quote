<script setup>
import { computed, ref } from 'vue'
import Car from './Car.vue'
import { cleaning, tint } from './configs.js'

const paints = { Sunflower: '#ffc21a', Coral: '#ff5a45', Bone: '#ece7db', Midnight: '#2c4a7c' }
const paint = ref('Sunflower')
const picked = ref({ vehicle: 'sedan', glass: ['front', 'rear'], shade: 'medium' })

// Vue custom elements deliver their payload as the first item of event.detail.
const onChange = (e) => { picked.value = e.detail[0].answers }

const snippet = `<script src="instant-quote.js"><\/script>
<instant-quote endpoint="/api/quote"
  config='{
    "currency": "USD",
    "steps": [{
      "id": "rooms",
      "type": "range",
      "question": "How many rooms?",
      "min": 1, "max": 10,
      "unitPrice": 32
    }]
  }'></instant-quote>`
const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(snippet)
  copied.value = true
  setTimeout(() => (copied.value = false), 1600)
}
const shades = { light: '50%', medium: '35%', dark: '20%' }
const plate = computed(() => shades[picked.value.shade] ?? '')
</script>

<template>
  <header>
    <a class="brand" href="https://github.com/ruyhan/instant-quote">instant-quote</a>
    <nav><a href="https://github.com/ruyhan/instant-quote">Source</a><a href="https://ruyhan.com/contact">Get one built</a></nav>
  </header>

  <main>
    <section class="stage">
      <div class="scene">
        <h1>Change the glass. Watch the price.</h1>
        <p class="lead">An open-source quote form for service businesses. Visitors see a real price before they ever have to call.</p>
        <div class="floor">
          <span class="big" aria-hidden="true">{{ plate }}</span>
          <Car v-bind="picked" :paint="paints[paint]" />
        </div>
        <fieldset class="paints">
          <legend>Paint</legend>
          <label v-for="(hex, name) in paints" :key="name"><input v-model="paint" type="radio" name="paint" :value="name" /><span :style="{ background: hex }"></span><em>{{ name }}</em></label>
        </fieldset>
      </div>
      <instant-quote class="widget" :config="tint" @quote-change="onChange"></instant-quote>
    </section>

    <section class="use">
      <div>
        <h2>One script, one tag</h2>
        <p>Your steps and prices live in a small JSON config. It works on WordPress, Laravel, Shopify or plain HTML. Its styles stay separate from your theme, so neither breaks the other.</p>
        <div class="code"><button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button><pre><code>{{ snippet }}</code></pre></div>
      </div>
      <div>
        <h2>Same form, different trade</h2>
        <p>This one is for a cleaner. It has a slider, a price range, optional extras and its own colour.</p>
        <instant-quote class="widget green" :config="cleaning"></instant-quote>
      </div>
    </section>
  </main>

  <footer>
    <p>Built by <a href="https://ruyhan.com">Ruyhan</a>, a senior full-stack web developer. The businesses and prices on this page are made up. MIT licensed.</p>
  </footer>
</template>
