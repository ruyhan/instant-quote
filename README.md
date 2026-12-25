# Instant Quote

<a href="https://ruyhan.github.io/instant-quote/"><img src="preview.svg" width="846" alt="Instant Quote demo: a car whose windows darken as the price changes from $240 to $610"></a>

A quote form for service business websites. Visitors answer a few questions, watch the price change, and send you the enquiry with the quote attached.

**[Try the live demo](https://ruyhan.github.io/instant-quote/)**

## Add it to a site

Download [`dist/instant-quote.js`](dist/instant-quote.js) (32 kB gzipped, Vue included), then:

```html
<script src="instant-quote.js"></script>

<instant-quote
  endpoint="/api/quote"
  config='{
    "currency": "USD",
    "locale": "en-US",
    "steps": [
      { "id": "rooms", "type": "range", "question": "How many rooms?", "min": 1, "max": 10, "unit": "rooms", "unitPrice": 32 },
      { "id": "often", "type": "choice", "question": "How often?", "options": [
        { "id": "once", "label": "Just once" },
        { "id": "week", "label": "Every week", "hint": "Save 20%", "multiply": 0.8 }
      ] }
    ]
  }'></instant-quote>
```

It is a standard web component, so it works in WordPress, Laravel, Shopify or plain HTML. Its styles live in a shadow root and stay separate from your theme.

## Steps

| `type` | What the visitor does | Fields |
|---|---|---|
| `choice` | Picks one option | `options` |
| `multi` | Picks any number | `options`, `optional` |
| `range` | Moves a slider | `min`, `max`, `step`, `unit`, `unitPrice` |

Every step has an `id` and a `question`, and can have a `default`. An option has an `id` and a `label`, and can have a `hint`, a `price` to add and a `multiply` factor.

Prices are added first. Multipliers are then applied to that sum, so the order of the steps never changes the total.

## Config

| Key | Does |
|---|---|
| `currency`, `locale` | Money format, such as `AUD` and `en-AU` |
| `roundTo` | Rounds the total, for example to the nearest 5 |
| `spread` | Shows a price range. `0.1` means 10% either way |
| `title`, `totalLabel`, `contactTitle`, `submitLabel`, `sentTitle`, `sentText` | Replaces the default wording |

## Receive the enquiry

Set `endpoint` and the form sends a JSON `POST` with `name`, `email`, `answers` and `quote`. A visitor can edit anything in their browser, so work the price out again on your server before you rely on it.

You can also listen for events. The payload is the first item of `detail`:

```js
const form = document.querySelector('instant-quote')
form.addEventListener('quote-change', (e) => console.log(e.detail[0].quote.total))
form.addEventListener('quote-submit', (e) => console.log(e.detail[0]))
```

The demo uses `quote-change` to tint the car's windows.

## Match your brand

```css
instant-quote {
  --iq-accent: #c43d2b;
  --iq-radius: 12px;
  --iq-font: 'Your Font', sans-serif;
}
```

Also available: `--iq-on-accent`, `--iq-surface`, `--iq-ink`, `--iq-muted` and `--iq-line`.

## Work on it

```sh
npm install
npm run dev     # demo with live reload
npm test        # pricing tests
npm run build   # dist/ and docs/
```

The pricing rules are in [`src/calculate.js`](src/calculate.js) and the form is in [`src/InstantQuote.ce.vue`](src/InstantQuote.ce.vue).

## Want one built into your site?

I'm Ruyhan, a senior full-stack web developer. [Tell me what you charge for](https://ruyhan.com/contact) and I'll quote you a fixed price.

MIT licensed. The businesses and prices in the demo are made up.
