// Single source of truth for Lumina Bank's navigation, footer, and page content.
// Mirrors the structure of the reference site, rebuilt under the fictional
// Lumina Bank brand.

export const DEMO_EMAIL = 'support@luminabank.com'

// ---------- Mega-menu structure ----------
export const menus = [
  {
    label: 'Personal',
    groups: [
      {
        heading: 'Products & Services',
        links: [
          ['Checking Accounts', '/personal/products-and-services/checking-accounts'],
          ['Savings Accounts & CDs', '/personal/products-and-services/savings-accounts-and-cds'],
          ['Expanded FDIC Insurance', '/personal/products-and-services/expanded-insurance-protection'],
        ],
      },
      {
        heading: 'Electronic Banking',
        links: [
          ['Debit Cards', '/personal/electronic-banking/debit-cards'],
          ['Fund Transfers', '/personal/electronic-banking/fund-transfers'],
          ['Mobile Banking', '/personal/electronic-banking/mobile-banking'],
          ['Online Banking', '/personal/electronic-banking/online-banking'],
          ['Online Bill Pay', '/personal/electronic-banking/online-bill-pay'],
          ['Online Statements', '/personal/electronic-banking/online-statements'],
          ['Telephone Banking', '/personal/electronic-banking/telephone-banking'],
        ],
      },
      {
        heading: 'Loans & Credit',
        links: [
          ['Credit Cards', '/personal/loans-and-credit/credit-cards'],
          ['Mortgage Loans', '/personal/loans-and-credit/mortgage-loans'],
        ],
      },
      {
        heading: 'International',
        links: [
          ['Foreign Currency Wires', '/personal/international/foreign-currency-wires'],
        ],
      },
    ],
  },
  {
    label: 'Business',
    groups: [
      {
        heading: 'Products & Services',
        links: [
          ['Checking Accounts', '/business/products-and-services/checking-accounts'],
          ['Savings Accounts & CDs', '/business/products-and-services/savings-accounts-and-cds'],
          ['Expanded FDIC Insurance', '/personal/products-and-services/expanded-insurance-protection'],
        ],
      },
      {
        heading: 'Electronic Banking',
        links: [
          ['Debit Cards', '/business/electronic-banking/debit-cards'],
          ['Fund Transfers', '/business/electronic-banking/fund-transfers'],
          ['Mobile Banking', '/business/electronic-banking/mobile-banking'],
          ['Online Banking', '/business/electronic-banking/online-banking'],
          ['Online Bill Pay', '/business/electronic-banking/online-bill-pay'],
          ['Online Statements', '/business/electronic-banking/online-statements'],
          ['Telephone Banking', '/business/electronic-banking/telephone-banking'],
        ],
      },
      {
        heading: 'Loans & Credit',
        links: [
          ['Credit Cards', '/business/loans-and-credit/credit-cards'],
          ['Commercial Loans', '/business/loans-and-credit/commercial-loans'],
          ['Real Estate & Construction Loans', '/business/loans-and-credit/real-estate-and-construction-loans'],
          ['Trade Finance Loans & Services', '/business/loans-and-credit/trade-finance-loans-and-services'],
          ['SBA Lending', '/sba-loans'],
        ],
      },
      {
        heading: 'International',
        links: [
          ['Foreign Currency Wires', '/business/international/foreign-currency-wires'],
        ],
      },
    ],
  },
  {
    label: 'About Us',
    groups: [
      {
        heading: 'About Us',
        links: [
          ['Our Company', '/about-us/our-company'],
          ['Our History', '/about-us/our-history'],
          ['Our Community', '/about-us/our-community'],
          ["Chairman's Message", '/about-us/chairmans-message'],
        ],
      },
    ],
  },
  {
    label: 'Contact Us',
    groups: [
      {
        heading: 'Contact Us',
        links: [
          ['Contact Us', '/contact-us/contact-us'],
          ['Locations & Hours', '/contact-us/locations-and-hours'],
          ['Career Opportunities', '/contact-us/career-opportunities'],
        ],
      },
    ],
  },
]

// ---------- Footer ----------
export const footerCols = [
  {
    heading: 'About',
    links: [
      ['Our Company', '/about-us/our-company'],
      ['Our History', '/about-us/our-history'],
      ['Community', '/about-us/our-community'],
      ["Chairman's Message", '/about-us/chairmans-message'],
    ],
  },
  {
    heading: 'Security & Privacy',
    links: [
      ['Online Policy', '/security-and-privacy/online-policy'],
      ['Privacy Policy', '/security-and-privacy/privacy-policy'],
      ['Terms of Use', '/security-and-privacy/terms-of-use'],
      ['CA Consumer Privacy Act', '/security-and-privacy/california-consumer-privacy-act'],
      ['Online Security', '/online-security'],
    ],
  },
  {
    heading: 'Popular Links',
    links: [
      ['Calculators', '/popular-links/calculators'],
      ['Routing Number', '/popular-links/routing-number'],
      ['Check Orders', '/popular-links/check-orders'],
      ['Zelle®', '/zelle'],
    ],
  },
  {
    heading: 'Contact',
    links: [
      ['Contact Us', '/contact-us/contact-us'],
      ['Careers', '/contact-us/career-opportunities'],
      [DEMO_EMAIL, `mailto:${DEMO_EMAIL}`],
    ],
  },
]

// ---------- Flat path -> metadata (label + breadcrumb) ----------
// Built from the menus + footer so every route has a proper title.
function buildPathMeta() {
  const meta = {}
  for (const menu of menus) {
    for (const group of menu.groups) {
      for (const [label, path] of group.links) {
        if (!meta[path]) {
          meta[path] = { label, crumbs: [menu.label, group.heading] }
        }
      }
    }
  }
  for (const col of footerCols) {
    for (const [label, path] of col.links) {
      if (path.startsWith('/') && !meta[path]) {
        meta[path] = { label, crumbs: [col.heading] }
      }
    }
  }
  // Extra body-only paths from the reference
  const extras = {
    '/commercial/loans-and-credit/commercial-loans': { label: 'Commercial Loans', crumbs: ['Business', 'Loans & Credit'] },
    '/commercial/treasury-management/remote-deposit-capture': { label: 'Remote Deposit Capture', crumbs: ['Business', 'Treasury Management'] },
    '/sba-loans': { label: 'SBA Lending', crumbs: ['Business', 'Loans & Credit'] },
    '/online-security': { label: 'Online Security / Fraud Center', crumbs: ['Security & Privacy'] },
    '/zelle': { label: 'Send money with any payment method®', crumbs: ['Popular Links'] },
    '/contact': { label: 'Contact Us', crumbs: ['Contact Us'] },
  }
  return { ...extras, ...meta, ...extras }
}

export const pathMeta = buildPathMeta()
