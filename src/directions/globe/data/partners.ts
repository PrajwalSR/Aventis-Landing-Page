/*
 * The companies Aventis names in its published Terms of Service (section 3.5,
 * aventispay.com/terms, version 1.0 effective 1 March 2026) and what each one does
 * in a payment. Roles and wording follow the Terms. Saber Money covers payouts in
 * India; the Terms name no payout partner for any other country.
 */

type Partner = {
  name: string
  role: string
  detail: string
}

export const partners: Partner[] = [
  {
    name: 'Bridge',
    role: 'Licensed money transmitter',
    detail: 'Receives your dollars by ACH or wire and converts them to USDC.',
  },
  {
    name: 'Privy',
    role: 'A wallet only you control',
    detail: 'Your company keeps the keys. Aventis never holds your funds.',
  },
  {
    name: 'Saber Money',
    role: 'Licensed payout partner in India',
    detail: 'Converts USDC to rupees and pays your supplier’s bank account.',
  },
]
