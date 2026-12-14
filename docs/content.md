# Content and sources

Everything stated as fact is taken from what Aventis publishes: the home page at
aventispay.com, the Terms of Service and Privacy Policy (version 1.0, effective 1 March 2026)
and the India savings calculator at calculator.aventispay.com.

The figures live in one place per data model: `src/mono/data/routes.ts` for directions 1
and 2, and `src/directions/globe/data/corridors.ts` for direction 3. The two agree.

## Figures

| Figure                                     | Value                               | Source                     |
| ------------------------------------------ | ----------------------------------- | -------------------------- |
| India, Aventis on $50,000                  | $205 (0.41%), same day              | Home page comparison table |
| India, bank wire on $50,000                | $960 (1.92%), 1 to 5 days           | Home page comparison table |
| Mexico, Aventis on $10,000                 | $52 (0.52%), about 15 minutes       | Home page comparison table |
| Mexico, bank wire on $10,000               | $245 (2.45%), 1 to 5 days           | Home page comparison table |
| Up to 79% less than a bank wire            |                                     | Home page                  |
| Wire fee, correspondent and inward charges | $45, $50 and $12                    | India calculator estimates |
| Stablecoin market and volume figures       | $320 bn by 2030, $33 tn moved       | Home page                  |
| Partners: Bridge, Privy, Saber Money       | Roles as described                  | Terms of Service, 3.5      |
| Supported ERPs                             | NetSuite, SAP S/4HANA, Dynamics 365 | Home page                  |

The exchange-rate margin in a wire's cost is the published total minus the three charges
above. The same three charges are applied to the Mexico example, since the calculator covers
India only.

## Illustrative, not real data

The supplier, invoice numbers, dates, approver, transaction references, the alternative route
in the routing step, and the example payments on the globe. Pages say so where it matters
("An example payment, not live data").

## Open questions for Aventis

- **India pricing.** The home page says 0.41% and same day; the India calculator says 1% and 1
  business day. These pages use the home page.
- **Mexico.** The home page compares a Mexico payment, but the Terms describe payouts in India
  only (Saber Money).
- **Settlement time.** The pages say "the same day"; the Terms (6.5) say no settlement time is
  guaranteed.
- **The fee.** The pages say one fee per payment, shown before sending. The Terms (7) describe
  a platform fee set in an order form, separate from what the partners charge.
- **The demo form** opens an email draft to the address on aventispay.com; it needs a real
  destination (a CRM form or scheduling link) before going live.
