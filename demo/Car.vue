<script setup>
import { computed } from 'vue'

const props = defineProps({ vehicle: String, glass: Array, shade: String, paint: String })

// Each vehicle uses the same drawing commands, so browsers that can will morph between them.
const shapes = {
  sedan: {
    body: 'M58 208C56 182 70 166 102 159L208 141C254 101 304 72 384 70L468 70C544 72 590 104 628 141L706 152C738 158 748 176 748 206L748 220C748 228 742 232 734 232L74 232C64 232 58 226 58 216Z',
    front: 'M236 141C274 109 314 88 374 86L374 86L374 141Z',
    rear: 'M388 86L466 86C500 87 522 95 540 107L540 141L388 141Z',
    back: 'M554 116C574 125 590 133 600 141L554 141Z',
  },
  suv: {
    body: 'M58 200C56 172 70 156 102 149L200 133C242 86 286 54 366 52L560 52C640 54 676 88 690 133L712 140C738 146 750 166 750 196L750 220C750 228 742 232 734 232L74 232C64 232 58 226 58 216Z',
    front: 'M228 133C262 94 298 70 366 68L366 68L366 133Z',
    rear: 'M380 68L500 68C510 68 520 68 526 69L526 133L380 133Z',
    back: 'M540 69C606 72 640 94 658 133L540 133Z',
  },
  ute: {
    body: 'M58 204C56 176 70 160 102 153L202 137C244 94 288 62 362 60L440 60C494 62 512 96 520 137L734 141C744 142 750 150 750 162L750 220C750 228 742 232 734 232L74 232C64 232 58 226 58 216Z',
    front: 'M230 137C264 102 300 78 358 76L358 76L358 137Z',
    rear: 'M372 76L436 76C460 77 474 86 482 100L492 137L372 137Z',
    back: 'M492 137C492 137 492 137 492 137L492 137Z',
  },
}
const shape = computed(() => shapes[props.vehicle] ?? shapes.sedan)
const darkness = computed(() => ({ light: 0.42, medium: 0.66, dark: 0.88 })[props.shade] ?? 0)
const panes = ['front', 'rear', 'back']
</script>

<template>
  <svg class="car" viewBox="0 0 808 300" role="img" :aria-label="`${vehicle} with ${shade} tint on ${glass?.length ? glass.join(', ') : 'no'} windows`">
    <defs>
      <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".5" /><stop offset=".42" stop-color="#fff" stop-opacity="0" />
        <stop offset=".62" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".42" />
      </linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#e9fbff" /><stop offset="1" stop-color="#9fd0d8" /></linearGradient>
      <clipPath id="cabin"><path v-for="p in panes" :key="p" :d="shape[p]" /></clipPath>
    </defs>
    <ellipse cx="404" cy="274" rx="372" ry="15" fill="#04262b" opacity=".55" />
    <g class="drive">
      <path class="morph" :d="shape.body" :fill="paint" />
      <path class="morph" :d="shape.body" fill="url(#sheen)" />
      <path v-for="p in panes" :key="p" class="morph" :d="shape[p]" fill="url(#sky)" />
      <g clip-path="url(#cabin)" fill="#33474b">
        <path d="M392 150l-10-52c-1-8 4-12 10-12h12c6 0 9 4 10 10l12 54z" /><path d="M560 150l-10-52c-1-8 4-12 10-12h12c6 0 9 4 10 10l12 54z" />
        <path d="M268 150l22-34" stroke="#33474b" stroke-width="7" stroke-linecap="round" />
      </g>
      <path v-for="p in panes" :key="p + 't'" class="morph tint" :d="shape[p]" :style="{ fillOpacity: glass?.includes(p) ? darkness : 0 }" />
      <g clip-path="url(#cabin)" fill="#fff" opacity=".2"><path d="M330 60h34l-70 90h-34zM470 50h22l-78 100h-22zM600 50h18l-78 100h-18z" /></g>
      <path d="M380 146v72M250 176h470" stroke="#000" stroke-opacity=".2" stroke-width="2.5" fill="none" />
      <path d="M404 164h30" stroke="#000" stroke-opacity=".45" stroke-width="6" stroke-linecap="round" />
      <path d="M66 184c2-12 14-17 38-20l12 0c-4 16-18 24-50 26z" fill="#fff8df" /><path d="M744 172c2 8 3 16 3 24l-26 0c-4-10-2-19 4-26z" fill="#e2352f" />
      <g v-for="x in [188, 642]" :key="x">
        <circle :cx="x" cy="228" r="51" fill="#0a1f23" /><circle :cx="x" cy="228" r="43" fill="#171b1e" />
        <g class="wheel" :style="{ transformOrigin: `${x}px 228px` }">
          <circle :cx="x" cy="228" r="29" fill="#d9e1e3" />
          <path v-for="a in 5" :key="a" :transform="`rotate(${a * 72} ${x} 228)`" :d="`M${x - 5} 220L${x - 9} 201L${x + 9} 201L${x + 5} 220Z`" fill="#3b464a" />
          <circle :cx="x" cy="228" r="5" fill="#3b464a" />
        </g>
      </g>
    </g>
  </svg>
</template>
