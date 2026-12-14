# The directions

All three tell the same story in the order Aventis uses on aventispay.com: the offer, proof and
the problem, how it works, how it compares with a bank wire, and one call to action. They share
the headline, the figures and the example payment (a $50,000 invoice from Kaveri Precision
Components in India). They differ in how they show it.

## 1. Step by step (`/`, `src/directions/steps`)

Monochrome, light, calm. The page explains the product by playing it.

- **Hero.** A product-style panel plays one payment through four stages (approve, check, send,
  record); the visitor can click any stage. A switch in the hero's corner chooses between two
  backgrounds: _Light_, soft drifting light over a moving dot grid, and _Flow_, slow grey silk
  drawn with a small WebGL shader. The choice is remembered in the browser.
- **Proof and problem.** Four published figures count up, then six problems are read one at a
  time beside a large figure for each.
- **How it works.** A sticky scroll scene: as the visitor scrolls, one card carries the $50,000
  through five stops, from your bank to your supplier's bank, naming who holds the money at
  each stop.
- **Why Aventis.** Bank wire and Aventis side by side on five facts (cost, settlement, your
  books, tracking, weekends), for India or Mexico.
- **Get started.** The form is one sentence with blanks ("I'm \_\_\_ from ___."). Each blank grows
  with what is typed, and a pointer shows once how to fill it in.

## 2. The bridge (`/2/`, `src/directions/bridge`)

The same monochrome system, built around one image: a bridge between two systems.

- **Hero.** Your ERP on the left, your supplier's bank on the right, and the payment travelling
  over an arch between them, with the four plain-language steps underneath.
- **Proof and problem.** Published figures that count up, then the problems in turn.
- **How it works.** One payment followed along a rail, left to right, with the four things the
  platform takes care of.
- **Why Aventis.** The wire and Aventis compared for India or Mexico, with figures that roll to
  the new corridor's values.
- **Get started.** A demo request laid out as a sheet, one labelled row per detail.

## 3. The globe (`/3/`, `src/directions/globe`)

"The wire room": Prussian blue, bond-paper sections and one amber accent. The most expressive
of the three, and the longest page.

- **Hero.** A three.js globe of dotted land replays example payments from US cities to India
  and Mexico, turning to follow each one.
- **Wire race.** The same invoice sent both ways at once: the bank wire stops at each bank and
  loses a cut, while Aventis arrives in one move.
- **How it works.** A scroll-driven walkthrough of one invoice from approval to the ledger
  entry.
- **Savings calculator.** Set a monthly volume and see a year's fees each way.
- **Security, integrations and questions.** The partners named in Aventis's Terms of Service,
  the three supported ERPs, and the questions finance teams ask first.
- **Get started.** A demo request form.
