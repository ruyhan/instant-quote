import { defineCustomElement } from 'vue'
import InstantQuote from './InstantQuote.ce.vue'

export { calculate, formatMoney } from './calculate.js'

export const InstantQuoteElement = defineCustomElement(InstantQuote)

if (!customElements.get('instant-quote')) customElements.define('instant-quote', InstantQuoteElement)
