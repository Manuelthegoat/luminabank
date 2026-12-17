import { useEffect, useState } from "react";
import { getAccounts, addFunds } from "../lib/bank";
import { formatCurrency, maskAccount, formatDate } from "../lib/format";
import {
  isAdmin,
  listCardApps,
  listLoanApps,
  listGrantApps,
  setCardAppStatus,
  setLoanStatus,
  setGrantStatus,
  listPaymentMethods,
  savePaymentMethod,
  uploadPaymentQr,
} from "../lib/admin";

const shield = (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const lock = (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const adminBanner = {
  background: "linear-gradient(120deg, #1a2744 0%, #0b1324 100%)",
};

function PasswordGate({ onUnlock }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  function submit(e) {
    e.preventDefault();
    if (
      pw === (import.meta.env.VITE_TEST_FUNDING_PASSWORD || "changeme-test")
    ) {
      sessionStorage.setItem("admin_unlocked", "1");
      onUnlock();
    } else setErr("Incorrect password.");
  }
  return (
    <div className="dc">
      <div className="appbanner" style={adminBanner}>
        <div className="appbanner__title">
          <span className="appbanner__icon">{lock}</span>
          <div>
            <h1>Admin Console</h1>
            <p>Enter the admin password to continue.</p>
          </div>
        </div>
      </div>
      <div className="panel" style={{ maxWidth: 440 }}>
        <form onSubmit={submit} className="loan__form">
          <div className="dc__field">
            <label>Password</label>
            <input
              type="password"
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setErr("");
              }}
              placeholder="••••••••"
              autoFocus
            />
          </div>
          {err && <div className="alert alert--error">{err}</div>}
          <button type="submit" className="btn btn--primary btn--block btn--lg">
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
}

function TestFundingPanel() {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function reload() {
    const a = await getAccounts();
    setAccounts(a);
    setAccountId(
      (prev) =>
        prev || a.find((x) => x.type === "checking")?.id || a[0]?.id || "",
    );
  }
  useEffect(() => {
    reload().catch((e) => setError(e.message));
  }, []);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    setBusy(true);
    try {
      await addFunds({
        accountId,
        amount: value,
        description: "Test top-up (admin)",
      });
      setNotice(`${formatCurrency(value)} credited for testing.`);
      setAmount("");
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="panel" style={{ maxWidth: 560 }}>
      {notice && <div className="alert alert--success">{notice}</div>}
      <form onSubmit={submit} className="loan__form">
        <div className="dc__field">
          <label>Account</label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({maskAccount(a.account_number)}) —{" "}
                {formatCurrency(a.balance)}
              </option>
            ))}
          </select>
        </div>
        <div className="dc__field">
          <label>Amount to Credit</label>
          <div className="dc__amount">
            <span>$</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
        </div>
        {error && <div className="alert alert--error">{error}</div>}
        <button
          type="submit"
          className="btn btn--primary btn--block btn--lg"
          disabled={busy}
        >
          {busy ? "Crediting…" : "Credit Account (Test)"}
        </button>
      </form>
    </div>
  );
}

function WireAccountPanel() {
  const methods = ["Pay with Wire", "USDT", "Ethereum", "Bitcoin"];
  const [method, setMethod] = useState(methods[0]);
  const [records, setRecords] = useState({});
  const [address, setAddress] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    listPaymentMethods().then((rows) => {
      const next = Object.fromEntries(rows.map((row) => [row.method, row]));
      setRecords(next); setAddress(next[method]?.address || "");
    }).catch((e) => setError(e.message));
  }, []);
  function changeMethod(value) { setMethod(value); setAddress(records[value]?.address || ""); setFile(null); setError(""); setNotice(""); }
  async function save(e) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    let uploadedPath = "";
    try {
      const oldPath = records[method]?.qr_path || "";
      uploadedPath = file ? await uploadPaymentQr(method, file) : oldPath;
      await savePaymentMethod({ method, address, qrPath: uploadedPath });
      const rows = await listPaymentMethods();
      const next = Object.fromEntries(rows.map((row) => [row.method, row]));
      setRecords(next); setFile(null);
      if (file && oldPath && oldPath !== uploadedPath) {
        // Older QR images are harmless if cleanup fails.
      }
      setNotice("Payment details saved.");
    }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <div className="panel" style={{ maxWidth: 560 }}>
    <form onSubmit={save} className="loan__form">
      <div className="dc__field"><label htmlFor="payment-method">Payment method</label>
        <select id="payment-method" value={method} onChange={(e) => changeMethod(e.target.value)}>{methods.map((name) => <option key={name}>{name}</option>)}</select></div>
      <div className="dc__field"><label htmlFor="payment-address">{method === "Pay with Wire" ? "Account number shown to customers" : "Wallet address shown to customers"}</label>
        <input id="payment-address" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={256} required /></div>
      <div className="dc__field"><label htmlFor="payment-qr">QR code image (optional; PNG, JPG, or WebP, up to 5 MB)</label>
        <input id="payment-qr" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        {file && <small>{file.name}</small>}
        {!file && records[method]?.qr_url && <img className="payment-qr" src={records[method].qr_url} alt={`${method} QR code currently shown to customers`} />}</div>
      {error && <div className="alert alert--error">{error}</div>}
      {notice && <div className="alert alert--success">{notice}</div>}
      <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>{busy ? "Saving…" : "Save Payment Details"}</button>
    </form>
  </div>;
}

function Badge({ status }) {
  const s = (status || "").toLowerCase();
  const cls =
    s === "approved" || s === "active" || s === "paid"
      ? "is-ok"
      : s === "declined"
        ? "is-no"
        : "is-pending";
  return <span className={`admin__badge ${cls}`}>{status}</span>;
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem("admin_unlocked") === "1",
  );
  const [allowed, setAllowed] = useState(null); // null = checking
  const [tab, setTab] = useState("cards");
  const [cards, setCards] = useState([]);
  const [loans, setLoans] = useState([]);
  const [grants, setGrants] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function reloadReviews() {
    const [c, l, g] = await Promise.all([
      listCardApps(),
      listLoanApps(),
      listGrantApps(),
    ]);
    setCards(c);
    setLoans(l);
    setGrants(g);
  }

  useEffect(() => {
    if (!unlocked) return;
    isAdmin()
      .then((ok) => {
        setAllowed(ok);
        if (ok) return reloadReviews();
      })
      .catch((e) => {
        setAllowed(false);
        setError(e.message);
      });
  }, [unlocked]);

  async function act(kind, id, status) {
    setError("");
    setBusyId(id);
    try {
      if (kind === "card") await setCardAppStatus(id, status);
      else if (kind === "loan") await setLoanStatus(id, status);
      else await setGrantStatus(id, status);
      await reloadReviews();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />;

  const pendingCards = cards.filter((c) => c.status === "Pending").length;
  const pendingLoans = loans.filter((l) => l.status === "Pending").length;
  const pendingGrants = grants.filter((g) => g.status === "Pending").length;

  function Actions({ kind, row, approveStatus }) {
    if (row.status !== "Pending")
      return <span className="muted">Reviewed</span>;
    return (
      <span className="admin__actions">
        <button
          className="btn btn--primary admin__btn"
          disabled={busyId === row.id}
          onClick={() => act(kind, row.id, approveStatus)}
        >
          Approve
        </button>
        <button
          className="btn btn--outline admin__btn admin__btn--no"
          disabled={busyId === row.id}
          onClick={() => act(kind, row.id, "Declined")}
        >
          Decline
        </button>
      </span>
    );
  }

  return (
    <div className="dc">
      <div className="appbanner" style={adminBanner}>
        <div className="appbanner__title">
          <span className="appbanner__icon">{shield}</span>
          <div>
            <h1>Admin Console</h1>
            <p>Review and approve applications across all users</p>
          </div>
        </div>
      </div>

      {allowed === null && (
        <div className="panel">
          <p className="muted">Checking admin access…</p>
        </div>
      )}

      {allowed === false && (
        <div className="panel">
          <div className="alert alert--error">
            {error || "Admin access required."}
          </div>
          <p className="muted" style={{ marginTop: 10 }}>
            Your account is not marked as an admin. Set{" "}
            <code>profiles.is_admin = true</code> for your user in Supabase.
          </p>
        </div>
      )}

      {allowed === true && (
        <>
          <div className="admin__tabs">
            <button
              className={`btn--chip${tab === "cards" ? " is-active" : ""}`}
              onClick={() => setTab("cards")}
            >
              Card Applications{pendingCards ? ` (${pendingCards})` : ""}
            </button>
            <button
              className={`btn--chip${tab === "loans" ? " is-active" : ""}`}
              onClick={() => setTab("loans")}
            >
              Loans{pendingLoans ? ` (${pendingLoans})` : ""}
            </button>
            <button
              className={`btn--chip${tab === "grants" ? " is-active" : ""}`}
              onClick={() => setTab("grants")}
            >
              Grants{pendingGrants ? ` (${pendingGrants})` : ""}
            </button>
            <button
              className={`btn--chip${tab === "test" ? " is-active" : ""}`}
              onClick={() => setTab("test")}
            >
              Test Funding
            </button>
            <button className={`btn--chip${tab === "wire" ? " is-active" : ""}`} onClick={() => setTab("wire")}>Payment Methods</button>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          {tab === "cards" && (
            <div className="panel">
              {cards.length === 0 ? (
                <p className="muted">No card applications.</p>
              ) : (
                <div className="txtable-wrap">
                  <table className="txtable">
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Tier / Brand</th>
                        <th>Fee</th>
                        <th>Location</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cards.map((c) => (
                        <tr key={c.id}>
                          <td data-label="Applicant">
                            {c.cardholder || c.applicant}
                          </td>
                          <td data-label="Tier / Brand">
                            {c.tier} · {c.brand}
                          </td>
                          <td data-label="Fee">{formatCurrency(c.fee)}</td>
                          <td data-label="Location">
                            {[c.city, c.country].filter(Boolean).join(", ") ||
                              "—"}
                          </td>
                          <td data-label="Date">{formatDate(c.created_at)}</td>
                          <td data-label="Status">
                            <Badge status={c.status} />
                          </td>
                          <td data-label="Action">
                            <Actions
                              kind="card"
                              row={c}
                              approveStatus="Approved"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "loans" && (
            <div className="panel">
              {loans.length === 0 ? (
                <p className="muted">No loan applications.</p>
              ) : (
                <div className="txtable-wrap">
                  <table className="txtable">
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Ref</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>APR</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loans.map((l) => (
                        <tr key={l.id}>
                          <td data-label="Applicant">{l.applicant}</td>
                          <td data-label="Ref">{l.ref}</td>
                          <td data-label="Type">{l.type}</td>
                          <td data-label="Amount">
                            {formatCurrency(l.amount)}
                          </td>
                          <td data-label="APR">{l.apr}%</td>
                          <td data-label="Date">{formatDate(l.created_at)}</td>
                          <td data-label="Status">
                            <Badge status={l.status} />
                          </td>
                          <td data-label="Action">
                            <Actions
                              kind="loan"
                              row={l}
                              approveStatus="Active"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "grants" && (
            <div className="panel">
              {grants.length === 0 ? (
                <p className="muted">No grant applications.</p>
              ) : (
                <div className="txtable-wrap">
                  <table className="txtable">
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Ref</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grants.map((g) => (
                        <tr key={g.id}>
                          <td data-label="Applicant">{g.applicant}</td>
                          <td data-label="Ref">{g.ref}</td>
                          <td data-label="Category">{g.category}</td>
                          <td data-label="Amount">
                            {formatCurrency(g.amount)}
                          </td>
                          <td data-label="Date">{formatDate(g.created_at)}</td>
                          <td data-label="Status">
                            <Badge status={g.status} />
                          </td>
                          <td data-label="Action">
                            <Actions
                              kind="grant"
                              row={g}
                              approveStatus="Approved"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "test" && <TestFundingPanel />}
          {tab === "wire" && <WireAccountPanel />}
        </>
      )}
    </div>
  );
}
