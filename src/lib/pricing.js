// The licence model (IA.md 1.6). One price per family, three kinds of use,
// one number per kind, perpetual. Anything outside the tiers is a conversation.
export const LICENCES = {
  desktop: {
    label: 'Desktop',
    unit: 'people who will use it',
    question: 'How many people will install the fonts?',
    tiers: [
      { upTo: 5, label: '1–5 people', x: 1 },
      { upTo: 25, label: '6–25 people', x: 2.5 },
      { upTo: 100, label: '26–100 people', x: 5 },
    ],
    permits: (t) => `install the fonts on computers used by up to ${t.upTo} people in your organisation, and use them in anything you make and print or export as images or PDFs`,
  },
  web: {
    label: 'Web',
    unit: 'monthly visitors',
    question: 'How many visitors does the site get in a month?',
    tiers: [
      { upTo: 50000, label: 'up to 50,000 visitors a month', x: 1 },
      { upTo: 250000, label: 'up to 250,000 visitors a month', x: 2 },
      { upTo: 1000000, label: 'up to 1,000,000 visitors a month', x: 4 },
    ],
    permits: (t) => `self-host the web fonts on one website (one domain and its subdomains) with up to ${t.upTo.toLocaleString('en-GB')} visitors a month, as counted by your own analytics`,
  },
  app: {
    label: 'App',
    unit: 'apps',
    question: 'How many apps will embed the fonts?',
    tiers: [
      { upTo: 1, label: '1 app', x: 3 },
      { upTo: 3, label: '2–3 apps', x: 6 },
    ],
    permits: (t) => `embed the fonts in ${t.upTo === 1 ? 'one app' : `up to ${t.upTo} apps`} on any number of platforms and devices`,
  },
}

export const OTHER_USES = 'Broadcast, a logo you plan to register as a trademark, or a number beyond the last tier'

export function tierFor(kind, n) {
  const l = LICENCES[kind]
  const amount = Math.max(1, Number(n) || 1)
  return l.tiers.find((t) => amount <= t.upTo) || null
}

/** Price in whole euros, or null when the answer is "ask us". */
export function quote(fam, kind, n) {
  const t = tierFor(kind, n)
  if (!t) return { price: null, tier: null, summary: `More than ${LICENCES[kind].tiers.at(-1).upTo.toLocaleString('en-GB')} ${LICENCES[kind].unit} is priced by conversation. Send the enquiry and we will reply with a figure within two working days.` }
  const price = Math.round(fam.basePrice * t.x)
  return {
    price,
    tier: t,
    summary: `€${price}, once. This lets you ${LICENCES[kind].permits(t)}. The licence does not expire and includes updates to ${fam.name}. You may not pass the font files to anyone outside your organisation.`,
  }
}

export function prices(fam) {
  const all = Object.values(LICENCES).flatMap((l) => l.tiers.map((t) => Math.round(fam.basePrice * t.x)))
  return { low: Math.min(...all), high: Math.max(...all), count: all.length }
}

export const euro = (n) => `€${n.toLocaleString('en-GB')}`
