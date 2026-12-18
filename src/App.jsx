import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { pathMeta } from './data/site'
import ProtectedRoute from './components/ProtectedRoute'
import PublicLayout from './components/PublicLayout'
import Home from './pages/Home'
import MarketingPage from './pages/MarketingPage'
import Contact from './pages/Contact'
import Calculators from './pages/Calculators'
import SavingsPage from './pages/SavingsPage'
import ExpandedInsurance from './pages/ExpandedInsurance'
import BusinessDebitCards from './pages/BusinessDebitCards'
import BusinessFundTransfers from './pages/BusinessFundTransfers'
import BusinessMobileBanking from './pages/BusinessMobileBanking'
import BusinessOnlineBanking from './pages/BusinessOnlineBanking'
import BusinessOnlineBillPay from './pages/BusinessOnlineBillPay'
import BusinessOnlineStatements from './pages/BusinessOnlineStatements'
import BusinessTelephoneBanking from './pages/BusinessTelephoneBanking'
import AboutCompany from './pages/AboutCompany'
import Loader from './components/Loader'
import Login from './pages/Login'
import Signup from './pages/Signup'
import DashboardLayout from './pages/DashboardLayout'
import Overview from './pages/Overview'
import Accounts from './pages/Accounts'
import InternalTransfer from './pages/InternalTransfer'
import Transactions from './pages/Transactions'
import FundAccount from './pages/FundAccount'
import PaymentPage from './pages/PaymentPage'
import DepositCheck from './pages/DepositCheck'
import WireWizard from './pages/WireWizard'
import OutgoingPayment from './pages/OutgoingPayment'
import Cards from './pages/Cards'
import ApplyCard from './pages/ApplyCard'
import Statements from './pages/Statements'
import Investments from './pages/Investments'
import CreditHistory from './pages/CreditHistory'
import ApplyCredit from './pages/ApplyCredit'
import Grants from './pages/Grants'
import Messages from './pages/Messages'
import Profile from './pages/Profile'
import DigitalAssets from './pages/DigitalAssets'
import Support from './pages/Support'
import BillPay from './pages/BillPay'
import Admin from './pages/Admin'
import Notifications from './pages/Notifications'
import LanguageSwitcher from './components/LanguageSwitcher'

// Pages that need a custom component instead of the generic marketing template.
const special = {
  '/popular-links/calculators': <Calculators />,
  '/contact-us/contact-us': <Contact />,
  '/contact': <Contact />,
  '/personal/products-and-services/savings-accounts-and-cds': <SavingsPage />,
  '/personal/products-and-services/expanded-insurance-protection': <ExpandedInsurance />,
  '/business/electronic-banking/debit-cards': <BusinessDebitCards />,
  '/business/electronic-banking/fund-transfers': <BusinessFundTransfers />,
  '/business/electronic-banking/mobile-banking': <BusinessMobileBanking />,
  '/business/electronic-banking/online-banking': <BusinessOnlineBanking />,
  '/business/electronic-banking/online-bill-pay': <BusinessOnlineBillPay />,
  '/business/electronic-banking/online-statements': <BusinessOnlineStatements />,
  '/business/electronic-banking/telephone-banking': <BusinessTelephoneBanking />,
  '/about-us/our-company': <AboutCompany />,
}

const marketingPaths = Object.keys(pathMeta)

export default function App() {
  const { loading } = useAuth()

  if (loading) {
    return <Loader />
  }

  return (
    <>
    <LanguageSwitcher />
    <Routes>
      {/* Public marketing site */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Home />} />
        {marketingPaths.map((p) => (
          <Route key={p} path={p.slice(1)} element={special[p] || <MarketingPage />} />
        ))}
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Authenticated banking app */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="transfer" element={<InternalTransfer />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="fund" element={<FundAccount title="Fund Account" verb="Add funds to" defaultDesc="Account funding" />} />
        <Route path="payment" element={<PaymentPage />} />
        <Route path="deposit" element={<DepositCheck />} />
        <Route
          path="domestic-wire"
          element={
            <WireWizard
              title="Domestic Wire Transfer"
              subtitle="Send funds directly to any local domestic bank account"
              submitLabel="Review Transfer"
              recipientFields={[
                { name: 'bankName', label: 'Bank Name', placeholder: 'e.g. Chase Bank, Wells Fargo' },
                { name: 'beneficiary', label: 'Recipient Account Holder Name', placeholder: 'Enter full legal name' },
                { name: 'account', label: 'Account Number', placeholder: '0001234567' },
                { name: 'routing', label: 'Routing / ABA Number', placeholder: '021000021' },
              ]}
              descBuilder={(v) => `Domestic wire to ${v.beneficiary || 'recipient'} at ${v.bankName || 'bank'}${v.note?.trim() ? ` — ${v.note.trim()}` : ''}`}
            />
          }
        />
        <Route
          path="wire"
          element={
            <WireWizard
              title="International Wire Transfer"
              subtitle="Send funds securely to accounts worldwide via SWIFT network"
              submitLabel="Review Wire"
              confirmLabel="Confirm Wire"
              globe
              recipientFields={[
                { name: 'beneficiary', label: 'Beneficiary Legal Name', placeholder: 'Enter full legal name of recipient' },
                { name: 'iban', label: 'Account Number / IBAN', placeholder: 'IBAN or account number' },
                { name: 'country', label: 'Destination Country', placeholder: 'e.g. United Kingdom, Germany' },
              ]}
              additionalRecipientFields={[
                { name: 'bankName', label: 'International Bank Name', placeholder: 'e.g. Barclays, HSBC, Deutsche Bank' },
                { name: 'bankAddress', label: 'Bank Address', placeholder: 'City, Street or Branch Location' },
                { name: 'swift', label: 'SWIFT / BIC Code', placeholder: 'e.g. BARCGB22' },
                { name: 'routing', label: 'Routing / Sort Code', placeholder: 'Sort code or routing', optional: true },
              ]}
              descBuilder={(v) => `International wire to ${v.beneficiary || 'recipient'} at ${v.bankName || 'bank'} (${v.country || ''})${v.note?.trim() ? ` — ${v.note.trim()}` : ''}`}
            />
          }
        />
        <Route path="statements" element={<Statements />} />
        <Route path="cards" element={<Cards />} />
        <Route path="cards/apply" element={<ApplyCard />} />
        <Route path="investments" element={<Investments />} />
        <Route path="apply-credit" element={<ApplyCredit />} />
        <Route path="credit-history" element={<CreditHistory />} />
        <Route path="grants" element={<Grants />} />
        <Route path="digital-assets" element={<DigitalAssets />} />
        <Route path="support" element={<Support />} />
        <Route path="bill-pay" element={<BillPay />} />
        <Route path="theynofitfindam" element={<Admin />} />
        <Route path="notifications" element={<Notifications />} />
        <Route
          path="pay-person"
          element={
            <OutgoingPayment
              title="Pay a Person"
              intro="Send money to a friend or family member"
              submitLabel="Send Money"
              fields={[
                { name: 'recipient', label: 'Recipient email or phone', placeholder: 'name@email.com' },
                { name: 'note', label: 'Note (optional)', placeholder: 'Dinner', required: false },
              ]}
              descBuilder={(v) => `Sent to ${v.recipient || 'recipient'}`}
            />
          }
        />
        <Route path="messages" element={<Messages />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
