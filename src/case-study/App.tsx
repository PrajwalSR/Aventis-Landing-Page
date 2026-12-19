import { Button, useReveals, Wordmark } from '@mono/ui/kit'
import { DIRECTIONS } from '@shared/directions'
import type { CSSProperties } from 'react'

/*
  The case study: how the three directions were made. What the live site does, what each
  direction kept and changed, and why. Screenshots of aventispay.com were taken on
  19 December 2026; the others are of this site.
*/

const AUTHOR = 'Prajwal'
const LINKEDIN = 'https://www.linkedin.com/in/prajwalsr1997/'
const LIVE_SITE = 'https://aventispay.com'

type Shot = { file: string; label: string; source: string; alt: string }

const comparisons: {
  id: string
  title: string
  change: string
  phone?: boolean
  shots: Shot[]
}[] = [
  {
    id: 'hero',
    title: 'The first screen',
    change:
      'The live hero shows a static invoice card. Each direction plays one example payment instead, from the approved bill to the entry in the books.',
    shots: [
      {
        file: 'before-hero.jpg',
        label: 'Before',
        source: 'aventispay.com',
        alt: 'The live Aventis hero: the headline “The intelligent payment layer for your enterprise” beside a $12.5 million invoice card.',
      },
      {
        file: 'after-hero-1.jpg',
        label: 'Direction 1',
        source: 'Step by step',
        alt: 'Direction 1 hero: the new headline beside a panel that plays one payment through approve, check, send and record.',
      },
      {
        file: 'after-hero-2.jpg',
        label: 'Direction 2',
        source: 'The bridge',
        alt: 'Direction 2 hero: the ERP on the left, the supplier’s bank on the right and the payment crossing an arch between them.',
      },
      {
        file: 'after-hero-3.jpg',
        label: 'Direction 3',
        source: 'The globe',
        alt: 'Direction 3 hero: a dark blue page with a dotted globe replaying example payments.',
      },
    ],
  },
  {
    id: 'how',
    title: 'How it works',
    change:
      'The live diagram shows systems: ERP, orchestration and settlement. The directions follow the money instead, and say who holds it at each stop.',
    shots: [
      {
        file: 'before-how.jpg',
        label: 'Before',
        source: 'aventispay.com',
        alt: 'The live “Built for how enterprises actually operate” section with a three-box orchestration diagram.',
      },
      {
        file: 'after-how-1.jpg',
        label: 'Direction 1',
        source: 'Step by step',
        alt: 'Direction 1 how it works: a black scroll scene where one card carries the payment through five stops.',
      },
      {
        file: 'after-how-2.jpg',
        label: 'Direction 2',
        source: 'The bridge',
        alt: 'Direction 2 how it works: one payment moving left to right along a rail with five stations.',
      },
      {
        file: 'after-how-3.jpg',
        label: 'Direction 3',
        source: 'The globe',
        alt: 'Direction 3 how it works: four numbered steps beside a bill that updates as you scroll.',
      },
    ],
  },
  {
    id: 'comparison',
    title: 'The comparison',
    change:
      'The live table is accurate but flat: every row has the same weight. The directions keep the same published figures and make the difference the thing you see first.',
    shots: [
      {
        file: 'before-comparison.jpg',
        label: 'Before',
        source: 'aventispay.com',
        alt: 'The live “Real savings on every corridor” table comparing SWIFT and Aventis on six rows.',
      },
      {
        file: 'after-comparison-1.jpg',
        label: 'Direction 1',
        source: 'Step by step',
        alt: 'Direction 1 comparison: $960 for a bank wire against $205 for Aventis in very large type.',
      },
      {
        file: 'after-comparison-2.jpg',
        label: 'Direction 2',
        source: 'The bridge',
        alt: 'Direction 2 comparison: a table with cost bars and a closing line that says you keep $755.',
      },
      {
        file: 'after-comparison-3.jpg',
        label: 'Direction 3',
        source: 'The globe',
        alt: 'Direction 3 comparison: a bank wire and Aventis racing the same invoice, with each bank’s cut shown.',
      },
    ],
  },
  {
    id: 'mobile',
    title: 'On a phone',
    phone: true,
    change:
      'On the live site only the top of the invoice card shows on the first screen. In each direction the headline, both buttons and the example all start on the first screen.',
    shots: [
      {
        file: 'before-mobile.jpg',
        label: 'Before',
        source: 'aventispay.com',
        alt: 'The live Aventis home page on a phone, with the invoice card starting at the bottom of the screen.',
      },
      {
        file: 'after-mobile-1.jpg',
        label: 'Direction 1',
        source: 'Step by step',
        alt: 'Direction 1 on a phone: the headline, two buttons and the payment panel.',
      },
      {
        file: 'after-mobile-2.jpg',
        label: 'Direction 2',
        source: 'The bridge',
        alt: 'Direction 2 on a phone: the headline, two buttons and the approved bill.',
      },
      {
        file: 'after-mobile-3.jpg',
        label: 'Direction 3',
        source: 'The globe',
        alt: 'Direction 3 on a phone: the headline over the globe with two buttons.',
      },
    ],
  },
]

const findings = [
  {
    level: 'High',
    title: 'The hero example doesn’t add up',
    detail:
      'The invoice card shows a $2,500 fee (0.02%) and a $192,500 saving, labelled 79%. A $2,500 fee and a $192,500 saving means the wire cost $195,000, which is a saving of about 99%. The 0.02% fee also doesn’t match the 0.52% the table below gives for Mexico.',
  },
  {
    level: 'High',
    title: 'The timings disagree',
    detail:
      'The how-it-works diagram says US to India takes about 15 minutes. The table says India settles the same day, and the figures strip says under one day. The India calculator says one business day, and the Terms say no settlement time is guaranteed.',
  },
  {
    level: 'Medium',
    title: 'The headline names a category, not the job',
    detail:
      '“The intelligent payment layer for your enterprise” could describe many products. A finance lead has to read the paragraph under it to learn that Aventis pays overseas suppliers from the ERP.',
  },
  {
    level: 'Medium',
    title: 'How it works shows boxes, not the money',
    detail:
      'The diagram names a route engine, AI scoring and an auto-check. It doesn’t say where the money is at each step or who holds it, which is the first thing a finance team asks about a stablecoin payment.',
  },
  {
    level: 'Medium',
    title: 'Every call to action opens an email draft',
    detail:
      '“Get Started” and “Learn More” both open a new email to the same address. A visitor without a mail app set up gets nothing, and there is no way to book a time.',
  },
  {
    level: 'Low',
    title: 'The table’s asterisk has no note',
    detail: '“Aventis Route*” carries an asterisk, but the page has no footnote that explains it.',
  },
] as const

const decisions = [
  {
    part: 'Story order',
    before: 'Offer, proof and the problem, how it works, the comparison, one call to action.',
    kept: 'All of it. It’s the founder’s order and it works.',
    changed: 'Nothing. Each point is made once, in that order, in every direction.',
  },
  {
    part: 'Headline',
    before: '“The intelligent payment layer for your enterprise.”',
    kept: 'The promises: the ERP, stablecoin routes, up to 79% less, the same day.',
    changed:
      '“Pay overseas suppliers from your ERP. Settled the same day.” It says the job in the first line.',
  },
  {
    part: 'Hero example',
    before: 'A static card for a $12.5 million invoice to Mexico.',
    kept: 'The idea of showing a real-looking invoice instead of an illustration.',
    changed:
      'One $50,000 invoice to a supplier in India, played from approval to the ledger. Its figures are the ones in Aventis’s own comparison table, so the hero and the table agree.',
  },
  {
    part: 'Proof figures',
    before: '79%, under one day, $320 billion by 2030 and $33 trillion moved.',
    kept: 'All four figures and the count-up.',
    changed:
      'Only the layout. Direction 1 sets them very large on black. Direction 2 puts them in one row between thin lines.',
  },
  {
    part: 'The problem',
    before:
      'Six cards: stacked fees, slow settlement, no visibility, FX, manual work, no ERP link.',
    kept: 'All six problems and their figures.',
    changed:
      'Direction 1 reads them one at a time beside one large figure. Direction 2 keeps cards but brings them in one by one.',
  },
  {
    part: 'How it works',
    before: 'ERP, Aventis orchestration and stablecoin settlement in three boxes.',
    kept: 'The flow from the ERP to settlement.',
    changed:
      'One payment followed through each stop, with who holds it: Bridge converts to USDC, it waits in a Privy wallet only you control, and Saber Money pays out in rupees. These are the partners named in Aventis’s Terms.',
  },
  {
    part: 'Comparison',
    before: 'A six-row table, SWIFT against Aventis, for Mexico and India.',
    kept: 'Every row and every figure.',
    changed:
      'Direction 1 faces off one fact at a time. Direction 2 adds cost bars and “you keep $755”. Direction 3 races the same invoice both ways.',
  },
  {
    part: 'Call to action',
    before: 'Two buttons that both open an email.',
    kept: 'The contact address, until Aventis picks a real destination.',
    changed:
      'One “Book a demo” and a short form. Direction 1 writes the form as one sentence with blanks.',
  },
  {
    part: 'Look',
    before: 'Royal blue, a serif headline with one word in italics, a grid background.',
    kept: 'The Aventis logo, traced to a vector so it stays sharp.',
    changed:
      'Directions 1 and 2 are black and white with one typeface. Direction 3 is dark blue with one amber accent.',
  },
] as const

const directions = [
  {
    number: 1,
    name: 'Step by step',
    idea: 'Calm, black and white. The page explains the product by playing it.',
    parts: [
      'A product-style panel plays approve, check, send and record. Visitors can click any stage.',
      'A scroll scene carries $50,000 through five stops and names who holds it at each one.',
      'The comparison shows one fact at a time in very large type: cost, settlement, your books, tracking, weekends.',
      'The demo form is one sentence: “I’m ___ from ___.”',
    ],
    why: 'For a finance lead who wants to understand the product before talking to anyone. It shows the workflow they already use.',
  },
  {
    number: 2,
    name: 'The bridge',
    idea: 'The same black and white system, built around one image: a bridge between two systems, like the arch in the logo.',
    parts: [
      'The ERP on the left, the supplier’s bank on the right, and the payment crossing an arch between them.',
      'How it works runs along a rail, and the payment changes face from dollars to USDC to rupees.',
      'The comparison rolls its figures when you switch between India and Mexico.',
      'The demo request is laid out as a sheet, one row per detail.',
    ],
    why: 'For a visitor who scans. One picture carries the whole idea, so the page can stay short.',
  },
  {
    number: 3,
    name: 'The globe',
    idea: 'The most expressive one. Dark blue, paper-coloured sections and one amber accent.',
    parts: [
      'A 3D globe replays example payments from US cities to India and Mexico.',
      'A wire race sends the same invoice both ways at once and shows each bank’s cut.',
      'A savings calculator turns a monthly volume into a year of fees.',
      'Sections for security, integrations and common questions.',
    ],
    why: 'For a page that has to feel like a bigger company. It’s the longest and heaviest page; the globe only loads on this one.',
  },
] as const

const openQuestions = [
  'India pricing: the home page says 0.41% and the same day, the India calculator says 1% and one business day. The directions use the home page.',
  'Mexico: the home page compares a Mexico payment, but the Terms only name a payout partner for India.',
  'Settlement time: the directions say “the same day”, while the Terms say no time is guaranteed.',
  'The fee: the directions say one fee per payment, shown before you send. The Terms describe a platform fee set in an order form, separate from the partners’ charges.',
  'The demo form opens an email draft. It needs a real destination, like a CRM form or a booking link, before it goes live.',
] as const

function Screenshot({ shot, phone }: { shot: Shot; phone?: boolean }) {
  const src = `/case-study/${shot.file}`
  const before = shot.label === 'Before'
  return (
    <figure className={`cs-shot${before ? ' cs-shot--before' : ''}`} data-reveal>
      <figcaption>
        <strong>{shot.label}</strong>
        <span>{shot.source}</span>
      </figcaption>
      <a href={src} aria-label={`Open full size: ${shot.alt}`}>
        <img
          src={src}
          alt={shot.alt}
          width={phone ? 500 : 1440}
          height={900}
          loading="lazy"
          decoding="async"
        />
      </a>
    </figure>
  )
}

export default function App() {
  useReveals()
  return (
    <>
      <header className="cs-header">
        <div className="frame">
          <a href="/" aria-label="Aventis, direction 1">
            <Wordmark />
          </a>
          <span className="cs-header__note">Design proposal · not affiliated with Aventis</span>
        </div>
      </header>

      <main id="top" className="cs">
        <article>
          <header className="cs-opening frame">
            <div className="cs-reading">
              <span className="tag">Case study</span>
              <h1 className="display">Three directions for the Aventis landing page</h1>
              <p className="lede">
                I’m a product manager with a UX background, not a visual designer. I don’t invent
                visual styles from scratch. What I can do is study what already works, pick the
                right pieces for a product, make the calls, and keep going until the page earns its
                place. This page shows how I did that for Aventis.
              </p>
              <p className="cs-byline">
                <strong>By {AUTHOR}</strong>
                <span aria-hidden="true">·</span>
                <span>Independent design proposal</span>
              </p>
              <div className="cs-actions">
                <Button href="/">See direction 1</Button>
                <Button href="#kept" variant="line">
                  What I kept and changed
                </Button>
              </div>
            </div>
          </header>

          <section className="frame cs-section">
            <div className="cs-reading cs-summary" data-reveal>
              <h2 className="h2">TL;DR</h2>
              <ul>
                <li>
                  I kept Aventis’s story, its order and every published figure. I changed how it’s
                  shown.
                </li>
                <li>
                  Instead of describing the product, every direction plays one example payment: a
                  $50,000 invoice to a supplier in India, from approval to the entry in the books.
                </li>
                <li>
                  I made three directions, from calm to expressive, with the same content. The
                  founders can choose on look and feel alone.
                </li>
              </ul>
            </div>
          </section>

          <section className="cs-band">
            <div className="frame">
              <div className="cs-reading">
                <h2 className="h2">Before and after</h2>
                <p className="lede">
                  The live site next to the three directions, at the four places where a visitor
                  decides whether to keep reading.
                </p>
              </div>
              {comparisons.map((comparison) => (
                <div className="cs-comparison" key={comparison.id}>
                  <div className="cs-comparison__head">
                    <h3 className="cs-h3">{comparison.title}</h3>
                    <p>{comparison.change}</p>
                  </div>
                  <div className={`cs-gallery${comparison.phone ? ' cs-gallery--phones' : ''}`}>
                    {comparison.shots.map((shot) => (
                      <Screenshot key={shot.file} shot={shot} phone={comparison.phone} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="audit" className="frame cs-section">
            <div className="cs-reading">
              <h2 className="h2">What I found on the live site</h2>
              <p className="lede">
                I went through the home page on a laptop and a phone, and checked its figures
                against Aventis’s calculator and Terms. The labels show what I’d fix first.
              </p>
              <p className="cs-source">
                <a href={LIVE_SITE} target="_blank" rel="noopener noreferrer">
                  Open aventispay.com ↗
                </a>
              </p>
            </div>
            <ul className="cs-findings">
              {findings.map((finding, i) => (
                <li
                  key={finding.title}
                  className="cs-finding"
                  data-reveal
                  style={{ '--reveal-i': i % 3 } as CSSProperties}
                >
                  <span className="cs-level" data-level={finding.level}>
                    {finding.level}
                    <span className="visually-hidden"> priority</span>
                  </span>
                  <h3 className="cs-h3">{finding.title}</h3>
                  <p>{finding.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="kept" className="frame cs-section">
            <div className="cs-reading">
              <h2 className="h2">What I kept and what I changed</h2>
              <p className="lede">
                Each part of the live page, what I kept from it, and what I changed and why.
              </p>
            </div>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the table scrolls sideways on phones, so keyboard users need to be able to focus it */}
            <section className="cs-table" aria-label="What I kept and changed" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Part</th>
                    <th scope="col">On the live site</th>
                    <th scope="col">What I kept</th>
                    <th scope="col">What I changed and why</th>
                  </tr>
                </thead>
                <tbody>
                  {decisions.map((row) => (
                    <tr key={row.part}>
                      <th scope="row">{row.part}</th>
                      <td>{row.before}</td>
                      <td>{row.kept}</td>
                      <td>{row.changed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </section>

          <section className="cs-band">
            <div className="frame cs-section">
              <div className="cs-reading">
                <h2 className="h2">The three directions</h2>
                <p className="lede">
                  Same story, same figures, same example payment. They differ in how they show it,
                  and in who they’re best for.
                </p>
              </div>
              <ul className="cs-directions">
                {directions.map((direction) => {
                  const path = DIRECTIONS.find((d) => d.number === direction.number)?.path ?? '/'
                  return (
                    <li key={direction.number} className="cs-direction" data-reveal>
                      <span className="tag">Direction {direction.number}</span>
                      <h3 className="cs-h3">{direction.name}</h3>
                      <p className="cs-direction__idea">{direction.idea}</p>
                      <h4>The main parts</h4>
                      <ul>
                        {direction.parts.map((part) => (
                          <li key={part}>{part}</li>
                        ))}
                      </ul>
                      <h4>Why this one</h4>
                      <p>{direction.why}</p>
                      <Button href={path} variant="line" small>
                        {`Open direction ${direction.number}`}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          <section className="frame cs-section">
            <div className="cs-reading">
              <h2 className="h2">How it’s built</h2>
              <ul className="cs-list">
                <li>
                  <strong>One site, three pages.</strong> Each direction is its own page, so they
                  can’t affect each other’s styles, and the globe’s 3D code only loads on direction
                  3.
                </li>
                <li>
                  <strong>One source for the figures.</strong> Every price and time lives in one
                  file, so the pages can’t disagree with each other the way the live page does.
                </li>
                <li>
                  <strong>Motion that steps aside.</strong> Every animation respects the reduced
                  motion setting, and the looping demos only run while they’re on screen.
                </li>
                <li>
                  <strong>Out of search results.</strong> Every page is marked noindex, because
                  these are proposals, not the live site.
                </li>
              </ul>
            </div>
          </section>

          <section className="frame cs-section">
            <div className="cs-reading">
              <h2 className="h2">Questions for Aventis</h2>
              <p className="lede">
                Things I couldn’t settle from what Aventis publishes. They’d need an answer before
                any of this goes live.
              </p>
              <ul className="cs-list">
                {openQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
              <aside className="cs-note">
                <strong>A note on the content</strong>
                <p>
                  Every price, time and partner on these pages comes from aventispay.com, the India
                  calculator and the Terms of Service. The supplier, invoice numbers, dates,
                  approver and the payments on the globe are examples, not real data.
                </p>
              </aside>
            </div>
          </section>

          <section className="frame cs-section">
            <div className="cs-reading cs-contact" data-reveal>
              <h2 className="h2">Let’s talk</h2>
              <p className="lede">
                If one of these directions is close to what you want, I’d like to hear what you’d
                change. The easiest way to reach me is LinkedIn.
              </p>
              <div className="cs-actions">
                <a className="btn" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                  <span className="btn__label" data-label="Connect with Prajwal on LinkedIn">
                    Connect with Prajwal on LinkedIn
                  </span>
                </a>
                <Button href="/" variant="line">
                  Back to the directions
                </Button>
              </div>
            </div>
          </section>
        </article>
      </main>

      <footer className="cs-footer">
        <div className="frame">
          <span>
            A design proposal by {AUTHOR}. Not the live Aventis site, and not affiliated with
            Aventis.
          </span>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
        </div>
      </footer>
    </>
  )
}
