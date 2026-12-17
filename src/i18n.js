import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: { translation: {
    languages: { label: 'Language', english: 'English', spanish: 'Spanish', french: 'French' },
    nav: { dashboard: 'Dashboard', fund: 'Fund Account', deposit: 'Deposit Check', domestic: 'Domestic Wire', wire: 'Wire Transfer', internal: 'Internal Transfer', transactions: 'Transactions', statements: 'Statements', cards: 'Cards', investments: 'Investments', applyCredit: 'Apply Credit', creditHistory: 'Credit History', grants: 'Grants', digitalAssets: 'Digital Assets', support: 'Support' },
    fund: { title: 'Fund Account', subtitle: 'Add funds securely to your account using supported payment gateways', available: 'Available Balance', selectGateway: 'Select Payment Gateway', speed: 'Fast & instant deposit', wire: 'Pay with Wire', wireDetails: 'Wire transfer account number', paymentDetails: '{{method}} payment details', wireHelp: 'Use this account number as the destination for your wire transfer.', walletHelp: 'Send your payment to this wallet address.', notConfigured: 'Payment details not configured', amount: 'Deposit Amount', autoCredit: 'Funds will be credited automatically upon confirmation', depositTo: 'Deposit to', securityTitle: 'Secure Deposit Gateway', securityText: 'All deposit payments are encrypted end-to-end and processed through secure banking partners.', proceed: 'Proceed to Payment', selectError: 'Select a payment gateway to continue.' },
  } },
  es: { translation: {
    languages: { label: 'Idioma', english: 'Inglés', spanish: 'Español', french: 'Francés' },
    nav: { dashboard: 'Panel', fund: 'Añadir fondos', deposit: 'Depositar cheque', domestic: 'Transferencia nacional', wire: 'Transferencia bancaria', internal: 'Transferencia interna', transactions: 'Transacciones', statements: 'Estados de cuenta', cards: 'Tarjetas', investments: 'Inversiones', applyCredit: 'Solicitar crédito', creditHistory: 'Historial de crédito', grants: 'Subvenciones', digitalAssets: 'Activos digitales', support: 'Ayuda' },
    fund: { title: 'Añadir fondos', subtitle: 'Añade fondos a tu cuenta de forma segura con los métodos de pago disponibles', available: 'Saldo disponible', selectGateway: 'Seleccionar método de pago', speed: 'Depósito rápido e inmediato', wire: 'Pagar por transferencia', wireDetails: 'Número de cuenta para transferencia', paymentDetails: 'Datos de pago de {{method}}', wireHelp: 'Usa este número de cuenta como destino de la transferencia.', walletHelp: 'Envía el pago a esta dirección de billetera.', notConfigured: 'Datos de pago no configurados', amount: 'Importe del depósito', autoCredit: 'Los fondos se abonarán automáticamente tras la confirmación', depositTo: 'Depositar en', securityTitle: 'Pasarela de depósito segura', securityText: 'Los depósitos están cifrados y se procesan mediante socios bancarios seguros.', proceed: 'Continuar al pago', selectError: 'Selecciona un método de pago para continuar.' },
  } },
  fr: { translation: {
    languages: { label: 'Langue', english: 'Anglais', spanish: 'Espagnol', french: 'Français' },
    nav: { dashboard: 'Tableau de bord', fund: 'Approvisionner le compte', deposit: 'Déposer un chèque', domestic: 'Virement national', wire: 'Virement bancaire', internal: 'Virement interne', transactions: 'Transactions', statements: 'Relevés', cards: 'Cartes', investments: 'Investissements', applyCredit: 'Demander un crédit', creditHistory: 'Historique de crédit', grants: 'Aides', digitalAssets: 'Actifs numériques', support: 'Assistance' },
    fund: { title: 'Approvisionner le compte', subtitle: 'Ajoutez des fonds en toute sécurité avec les moyens de paiement disponibles', available: 'Solde disponible', selectGateway: 'Choisir un moyen de paiement', speed: 'Dépôt rapide et instantané', wire: 'Payer par virement', wireDetails: 'Numéro de compte pour le virement', paymentDetails: 'Informations de paiement {{method}}', wireHelp: 'Utilisez ce numéro comme compte destinataire du virement.', walletHelp: 'Envoyez le paiement à cette adresse de portefeuille.', notConfigured: 'Informations de paiement non configurées', amount: 'Montant du dépôt', autoCredit: 'Les fonds seront crédités après confirmation', depositTo: 'Déposer sur', securityTitle: 'Passerelle de dépôt sécurisée', securityText: 'Les dépôts sont chiffrés et traités par des partenaires bancaires sécurisés.', proceed: 'Continuer vers le paiement', selectError: 'Choisissez un moyen de paiement pour continuer.' },
  } },
}

let initialLanguage = 'en'
try {
  const saved = localStorage.getItem('lumina-language')
  if (saved && resources[saved]) initialLanguage = saved
} catch { /* Storage may be unavailable; English remains the default. */ }

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
