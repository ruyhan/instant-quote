// Demo prices for made-up businesses. Replace them with your own.
export const tint = {
  title: 'Window tint quote',
  currency: 'AUD',
  locale: 'en-AU',
  roundTo: 5,
  steps: [
    {
      id: 'vehicle', type: 'choice', question: 'What do you drive?', default: 'sedan',
      options: [
        { id: 'sedan', label: 'Sedan or hatch', hint: 'Up to 5 doors' },
        { id: 'suv', label: 'SUV or wagon', hint: 'More glass at the back', multiply: 1.2 },
        { id: 'ute', label: 'Ute', hint: 'Cab only', multiply: 0.85 },
      ],
    },
    {
      id: 'glass', type: 'multi', question: 'Which windows?', default: ['front', 'rear'],
      options: [
        { id: 'front', label: 'Front doors', price: 120 },
        { id: 'rear', label: 'Rear doors', price: 120 },
        { id: 'back', label: 'Quarter and back glass', price: 140 },
      ],
    },
    {
      id: 'shade', type: 'choice', question: 'How dark?', default: 'medium',
      options: [
        { id: 'light', label: 'Light', hint: 'Lets 50% of light through' },
        { id: 'medium', label: 'Medium', hint: 'Lets 35% of light through' },
        { id: 'dark', label: 'Dark', hint: 'Lets 20% through. Check your state limit first' },
      ],
    },
    {
      id: 'film', type: 'choice', question: 'Which film?', default: 'carbon',
      options: [
        { id: 'carbon', label: 'Carbon', hint: 'Will not fade to purple' },
        { id: 'ceramic', label: 'Ceramic', hint: 'Blocks the most heat', multiply: 1.6 },
      ],
    },
  ],
  contactTitle: 'Where should we send your quote?',
  submitLabel: 'Send my quote',
  sentTitle: 'That is the whole flow',
  sentText: 'This is a demo, so nothing was sent. On a real site this enquiry lands in your inbox.',
}

export const cleaning = {
  title: 'House cleaning quote',
  currency: 'USD',
  locale: 'en-US',
  spread: 0.1,
  roundTo: 5,
  steps: [
    { id: 'rooms', type: 'range', question: 'How many rooms?', min: 1, max: 10, unit: 'rooms', unitPrice: 32, default: 4 },
    {
      id: 'often', type: 'choice', question: 'How often?', default: 'once',
      options: [
        { id: 'once', label: 'Just once' },
        { id: 'month', label: 'Every month', hint: 'Save 10%', multiply: 0.9 },
        { id: 'week', label: 'Every week', hint: 'Save 20%', multiply: 0.8 },
      ],
    },
    {
      id: 'extras', type: 'multi', question: 'Anything extra?', optional: true,
      options: [
        { id: 'oven', label: 'Inside the oven', price: 30 },
        { id: 'fridge', label: 'Inside the fridge', price: 25 },
        { id: 'windows', label: 'Inside of the windows', price: 45 },
      ],
    },
  ],
  sentTitle: tint.sentTitle,
  sentText: tint.sentText,
}
