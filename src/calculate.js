/**
 * Works out a quote from a config and the visitor's answers.
 *
 * Fixed prices are added first, then every multiplier is applied to that sum.
 * Returns { items, total, low, high }. `low` and `high` differ from `total`
 * only when the config sets `spread` (0.1 means plus or minus 10%).
 */
export function calculate(config, answers = {}) {
  const items = []
  let sum = 0
  let factor = 1

  for (const step of config.steps) {
    const answer = answers[step.id]
    if (answer === undefined || answer === null) continue

    if (step.type === 'range') {
      const quantity = clamp(Number(answer) || 0, step.min, step.max)
      const price = quantity * (step.unitPrice || 0)
      sum += price
      items.push({ step: step.id, label: `${quantity} ${step.unit || ''}`.trim(), price })
      continue
    }

    const chosen = Array.isArray(answer) ? answer : [answer]
    for (const option of step.options.filter((o) => chosen.includes(o.id))) {
      sum += option.price || 0
      factor *= option.multiply || 1
      items.push({ step: step.id, label: option.label, price: option.price || 0, multiply: option.multiply })
    }
  }

  const total = round(sum * factor, config.roundTo)
  const spread = config.spread || 0
  return {
    items,
    total,
    low: round(total * (1 - spread), config.roundTo),
    high: round(total * (1 + spread), config.roundTo),
  }
}

/** True when the visitor has answered enough to leave this step. */
export function isAnswered(step, answer) {
  if (step.type === 'range') return answer !== undefined
  if (step.type === 'multi') return step.optional || (Array.isArray(answer) && answer.length > 0)
  return Boolean(answer)
}

export function formatMoney(amount, { currency = 'USD', locale = 'en-US' } = {}) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

const clamp = (n, min = 0, max = Infinity) => Math.min(Math.max(n, min), max)
const round = (n, to = 1) => Math.round(n / to) * to
