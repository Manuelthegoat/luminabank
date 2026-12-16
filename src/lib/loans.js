import { supabase, currentUserId } from './supabase'
import { getAccounts, debitAccount } from './bank'

export async function listLoans() {
  const { data, error } = await supabase
    .from('loans')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createLoan(loan) {
  const user_id = await currentUserId()
  const id = Date.now()
  const { data, error } = await supabase
    .from('loans')
    .insert({
      user_id,
      ref: `LN-${String(id).slice(-5)}`,
      type: loan.type,
      apr: loan.apr,
      amount: loan.amount,
      months: loan.months,
      monthly: loan.monthly,
      total: loan.total,
      repaid: 0,
      purpose: loan.purpose,
      status: 'Pending',
    })
    .select()
    .single()
  if (error) throw error
  return data
}

// Repay a loan from the user's checking account. Debits the account (recording
// a transaction) and advances the loan's repaid total / status.
export async function repayLoan({ loan, amount }) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Enter a valid amount.')
  const accounts = await getAccounts()
  const checking = accounts.find((a) => a.type === 'checking') || accounts[0]
  if (!checking) throw new Error('No account available to repay from.')

  const remaining = Number(loan.total) - Number(loan.repaid || 0)
  const pay = Math.min(value, remaining)
  await debitAccount({ accountId: checking.id, amount: pay, description: `Loan repayment ${loan.ref}` })

  const newRepaid = Number((Number(loan.repaid || 0) + pay).toFixed(2))
  const status = newRepaid >= Number(loan.total) - 0.001 ? 'Paid' : 'Active'
  const { data, error } = await supabase
    .from('loans')
    .update({ repaid: newRepaid, status })
    .eq('id', loan.id)
    .select()
    .single()
  if (error) throw error
  return { loan: data, paid: pay }
}
