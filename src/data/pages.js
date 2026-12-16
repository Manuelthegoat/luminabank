// Content for every marketing page. Key pages are authored explicitly; any page
// without an entry falls back to sensible, category-based content so no route is
// ever empty. Content is original to the Lumina Bank demo.

const IMG = {
  accounts: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1100&q=80',
  digital: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1100&q=80',
  loans: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1100&q=80',
  wires: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1100&q=80',
  about: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1100&q=80',
  tools: 'https://images.unsplash.com/photo-1554224154-22dec7ec8818?auto=format&fit=crop&w=1100&q=80',
  business: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1100&q=80',
  legal: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1100&q=80',
}

function categoryOf(path) {
  if (path.includes('products-and-services')) return 'accounts'
  if (path.includes('electronic-banking') || path.includes('treasury-management')) return 'digital'
  if (path.includes('loans-and-credit') || path.includes('sba') || path.includes('commercial')) return 'loans'
  if (path.includes('international')) return 'wires'
  if (path.includes('about-us')) return 'about'
  if (path.includes('security-and-privacy')) return 'legal'
  if (path.includes('popular-links') || path.includes('zelle')) return 'tools'
  if (path.includes('contact')) return 'about'
  return 'accounts'
}

const defaultBullets = {
  accounts: [
    'No hidden fees and competitive rates',
    'Open online in minutes',
    'FDIC-insured deposits*',
    '24/7 access through online and mobile banking',
  ],
  digital: [
    'Secure, encrypted access on any device',
    'Real-time alerts and notifications',
    'Manage your money anytime, anywhere',
    'Built-in fraud monitoring',
  ],
  loans: [
    'Competitive, transparent rates',
    'Flexible terms to fit your needs',
    'Fast, local decisioning',
    'Dedicated lending specialists',
  ],
  wires: [
    'Send and receive funds globally',
    'Competitive foreign-exchange rates',
    'Secure, tracked transfers',
    'Support for major currencies',
  ],
  about: [
    'Serving the community for over 30 years*',
    'A team that knows your name',
    'Local decisions, local support',
    'Committed to doing banking the right way',
  ],
  legal: [],
  tools: [
    'Simple, self-service tools',
    'Available 24/7',
    'No appointment needed',
  ],
}

// Explicitly authored pages
const overrides = {
  '/personal/products-and-services/checking-accounts': {
    tagline: '#GETBANKED',
    banner: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1800&q=80',
    intro:
      'We offer a variety of personal checking accounts, each with its own unique features and conditions. Check out our wide range of checking accounts including Standard Checking, Personal Checking, Personal Interest Checking and Personal Money Market.',
    blocks: [
      {
        title: 'Standard Checking',
        paragraphs: [
          'This is a free*, non-interest earning, and no minimum daily balance requirement account available to individuals, trusts, estates, and non-business associations. This account offers unlimited check writing privileges with no per-check charge.',
          'Personal Checking Balance Information: See our Schedule of Fees and Charges – Personal Accounts for fees related to this account, minimum balances to avoid fees, and for more information. Contact us or pick up a copy of the Personal Accounts Schedule of Fees and Charges at your local branch for more information on Standard Checking.',
        ],
        note: '* A “free” account may still have certain fees such as ATM fees, overdraft fees, bounced check fees, fees to stop payment on a check, fees on a dormant account, or check-printing fees. (See our Schedule of Fees and Charges).',
        featuresTitle: 'Standard Checking Features and Other Available Services:',
        features: [
          'Unlimited Check Writing',
          'Visa® Debit Card',
          'Online Banking and Online Bill Pay',
          'Account Alerts via Online Banking',
          'Online Transaction Downloads to Quicken® or QuickBooks®',
          'Online Statements',
          'Paper Statements',
          'Telephone Banking',
          'Mobile Banking (Message and data rate charges may apply)',
        ],
      },
      {
        title: 'Personal Checking',
        paragraphs: [
          'This is a non-interest earning account available to individuals, trusts, estates and non-business associations. This account offers unlimited check writing privileges with no per check charge.',
          'Personal Checking Balance Information: See our Schedule of Fees and Charges – Personal Accounts for fees related to this account, minimum balances to avoid fees, and for more information. Contact us for a copy of our Schedule of Fees and Charges or pick up a copy at your local branch.',
        ],
        featuresTitle: 'Personal Checking Features and Other Available Services:',
        features: [
          'Unlimited Check Writing',
          'Visa® Debit Card',
          'Online Banking and Online Bill Pay',
          'Account Alerts via Online Banking',
          'Online Transaction Downloads to Quicken® or QuickBooks®',
          'Online Statements',
          'Paper Statements',
          'Telephone Banking',
          'Mobile Banking (Message and data rate charges may apply)',
        ],
      },
      {
        title: 'Personal Interest Checking',
        paragraphs: [
          'This interest-bearing checking account is available to individuals, trusts, estates and non-business associations. Please contact us for current interest rates. This account offers unlimited check writing privileges with no per check charge.',
          'Personal Interest Checking Balance Information: See our Schedule of Fees and Charges – Personal Accounts for fees related to this account, minimum balances to avoid fees, and for more information. Contact us for a copy of our Schedule of Fees and Charges or pick up a copy at your local branch.',
        ],
        featuresTitle: 'Personal Interest Checking Features and Other Available Services:',
        features: [
          'Competitive Interest Rates, depending on balance',
          'Unlimited Check Writing',
          'Visa® Debit Card',
          'Online Banking and Online Bill Pay',
          'Account Alerts via Online Banking',
          'Online Transaction Downloads to Quicken® or QuickBooks®',
          'Online Statements',
          'Paper Statements',
          'Telephone Banking',
          'Sweep Transactions',
          'Mobile Banking (Message and data rate charges may apply)',
        ],
        after: 'Rate Information: This is a variable tiered rate account. Our interest rates are highly competitive; please contact us for current rates.',
      },
      {
        title: 'Personal Money Market',
        paragraphs: [
          'This interest-bearing checking account is available to individuals, trusts, estates and non-business associations. Please contact us for current interest rates.',
          'Personal Money Market Balance Information: See our Schedule of Fees and Charges – Personal Accounts for fees related to this account, minimum balances to avoid fees, and for more information. Contact us for a copy of our Schedule of Fees and Charges or pick up a copy at your local branch.',
        ],
        featuresTitle: 'Personal Money Market Features and Other Available Services:',
        features: [
          'Competitive Interest Rates, depending on balance',
          'Visa® Debit Card',
          'Online Banking and Online Bill Pay',
          'Account Alerts via Online Banking',
          'Online Transaction Downloads to Quicken® or QuickBooks®',
          'Online Statements',
          'Paper Statements',
          'Telephone Banking',
          'Sweep Transactions',
          'Mobile Banking (Message and data rate charges may apply)',
        ],
        after: 'Rate Information: This is a variable tiered rate account. Our interest rates are highly competitive; please contact us for current interest rates.',
      },
      {
        title: 'Personal Deposit Interest Rates',
        paragraphs: [
          "Lumina Bank accounts are insured by the Federal Deposit Insurance Corporation (FDIC). Feel free to use the FDIC's Insurance Estimator (EDIE) to tell you how your Lumina Bank accounts are federally insured.",
        ],
        links: [
          'Personal Deposit Rates — contact a local branch for Personal Deposit Interest Rates',
          'FDIC Insurance Estimator (EDIE)',
        ],
      },
    ],
  },
  '/personal/products-and-services/savings-accounts-and-cds': {
    lead: 'Grow your money with competitive-rate savings accounts and flexible-term certificates of deposit.',
    bullets: [
      'Competitive annual percentage yields',
      'CD terms from 3 months to 5 years',
      'Automatic savings transfers',
      'FDIC-insured up to applicable limits*',
    ],
  },
  '/personal/products-and-services/expanded-insurance-protection': {
    lead: 'Keep more of your deposits protected with expanded FDIC insurance coverage.',
    bullets: [
      'Coverage beyond standard single-account limits*',
      'Spread deposits across insured positions automatically',
      'Simple enrollment, no extra accounts to manage',
      'Peace of mind for larger balances',
    ],
  },
  '/personal/electronic-banking/mobile-banking': {
    lead: 'With our Mobile Banking app, conduct your banking business outside of a traditional bank branch.',
    bullets: [
      'Balances and activity accessible on the go',
      'Deposit checks right from your phone',
      'Alerts to keep you connected to your account',
      'Send money with Zelle®',
    ],
  },
  '/personal/electronic-banking/online-bill-pay': {
    lead: 'Pay every bill from one secure dashboard — one-time or on a recurring schedule.',
    bullets: [
      'Schedule one-time or recurring payments',
      'Pay companies and individuals',
      'Payment history and reminders',
      'No stamps, no checks, no hassle',
    ],
  },
  '/personal/loans-and-credit/mortgage-loans': {
    lead: 'We make buying your dream home simple and easy. Explore our competitive mortgage options designed to fit your needs.',
    bullets: [
      'Fixed and adjustable-rate mortgages',
      'Refinancing to lower your rate or payment',
      'First-time homebuyer programs',
      'Local underwriting and fast closings',
    ],
  },
  '/personal/loans-and-credit/credit-cards': {
    lead: 'Cards with real rewards, clear terms, and the security features you expect.',
    bullets: [
      'Earn rewards on everyday purchases',
      'No hidden fees',
      'Instant freeze and real-time alerts',
      'Contactless and digital-wallet ready',
    ],
  },
  '/sba-loans': {
    lead: 'Small Business Administration loans to help your business start, grow, and thrive.',
    bullets: [
      'SBA 7(a) and 504 loan programs',
      'Financing for equipment, real estate, and working capital',
      'Guidance through the entire application',
      'Terms designed for small-business cash flow',
    ],
  },
  '/business/loans-and-credit/commercial-loans': {
    lead: 'Financing to fuel growth — from working capital to major expansion.',
    bullets: [
      'Term loans and lines of credit',
      'Equipment and expansion financing',
      'Flexible repayment structures',
      'A dedicated commercial banker',
    ],
  },
  '/commercial/loans-and-credit/commercial-loans': {
    lead: 'Financing to fuel growth — from working capital to major expansion.',
    bullets: [
      'Term loans and lines of credit',
      'Equipment and expansion financing',
      'Flexible repayment structures',
      'A dedicated commercial banker',
    ],
  },
  '/commercial/treasury-management/remote-deposit-capture': {
    lead: 'Too busy to make it in? Make deposits effortlessly and never leave your office with our Remote Deposit Capture software.',
    bullets: [
      'Scan and deposit checks from your office',
      'Faster access to deposited funds',
      'Detailed deposit reporting',
      'Reduce trips to the branch',
    ],
  },
  '/personal/international/foreign-currency-wires': {
    lead: 'Send and receive money around the world with secure foreign currency wires.',
    bullets: [
      'Wires in major global currencies',
      'Competitive exchange rates',
      'Secure, tracked transfers',
      'Support from international specialists',
    ],
  },
  '/online-security': {
    lead: 'Your security is our priority. Learn how we protect you — and how to protect yourself from fraud.',
    bullets: [
      'Multi-factor authentication on every sign-in',
      '24/7 fraud monitoring',
      'Instant card freeze from the app',
      'Report suspicious activity right away',
    ],
    sections: [
      { heading: 'How we protect you', text: 'We use bank-grade encryption, continuous monitoring, and layered authentication to keep your accounts safe.' },
      { heading: 'How to protect yourself', text: 'Never share your password or one-time codes. Lumina Bank will never ask for your full password or PIN by email, text, or phone.' },
      { heading: 'Spotting a scam', text: 'Be wary of urgent messages, unfamiliar links, and requests to move money. When in doubt, contact us directly using the number on the back of your card.' },
    ],
  },
  '/zelle': {
    lead: 'Send money with Zelle® — fast, safe, and easy, right from your Lumina Bank app.',
    bullets: [
      'Send money to friends and family in minutes',
      'All you need is an email or U.S. mobile number',
      'No fees from Lumina Bank to send or receive*',
      'Built right into online and mobile banking',
    ],
  },
  '/popular-links/routing-number': {
    lead: "Our routing number is used for direct deposit, wires, and automatic payments.",
    sections: [
      { heading: 'Lumina Bank routing number', text: 'Demo routing number: 123456789 (illustrative only — Lumina Bank is a fictional bank and this number cannot be used for real transactions).' },
      { heading: 'When you need it', text: 'Use your routing number together with your account number to set up direct deposit, ACH transfers, and wire transfers.' },
    ],
  },
  '/popular-links/check-orders': {
    lead: 'Order new or replacement checks quickly and securely.',
    bullets: [
      'Reorder in just a few clicks',
      'Multiple styles and designs',
      'Secure delivery to your address',
      'Track your order status',
    ],
  },
  '/about-us/our-company': {
    lead: 'Lumina Bank is a modern community bank focused on doing banking the right way.',
    bullets: defaultBullets.about,
    sections: [
      { heading: 'Who we are', text: 'We combine the personal service of a community bank with the technology of a modern digital institution.' },
      { heading: 'What we believe', text: 'Banking should be clear, fair, and built around the people and businesses we serve.' },
    ],
  },
  '/about-us/our-history': {
    lead: 'Serving our community since 1991 — over 30 years of relationships, growth, and trust.*',
    sections: [
      { heading: 'Our roots', text: 'Founded in 1991, Lumina Bank began as a single community branch and grew alongside the people and businesses it served.' },
      { heading: 'Today', text: 'We now offer a full range of personal and business banking, online and in person.' },
    ],
  },
  '/about-us/chairmans-message': {
    lead: "A message from our Chairman on our mission and commitment to you.",
    sections: [
      { heading: "Chairman's Message", text: 'Thank you for choosing Lumina Bank. Our commitment is simple: treat every customer like a neighbor, invest in our community, and earn your trust every day. (Illustrative content for a demo project.)' },
    ],
  },
}

export function getPageContent(path, label) {
  const cat = categoryOf(path)
  const base = {
    lead: `${label} from Lumina Bank — built around clarity, security, and great service.`,
    image: IMG[cat] || IMG.accounts,
    banner: IMG[cat] || IMG.accounts,
    bullets: defaultBullets[cat] || [],
    sections: [],
    isLegal: cat === 'legal',
  }
  const over = overrides[path] || {}
  return {
    ...base,
    ...over,
    image: over.image || base.image,
    banner: over.banner || base.banner,
  }
}
