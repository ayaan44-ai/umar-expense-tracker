
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const starterTransactions = [
  { id: 1, title: "Monthly Salary", amount: 45000, type: "income", category: "Salary", date: "2026-12-01", note: "Monthly income" },
  { id: 2, title: "Apartment Rent", amount: 12000, type: "expense", category: "Housing", date: "2026-12-03", note: "" },
  { id: 3, title: "Groceries", amount: 2450, type: "expense", category: "Food", date: "2026-12-05", note: "" },
  { id: 4, title: "Freelance Project", amount: 8500, type: "income", category: "Freelance", date: "2026-12-07", note: "" },
  { id: 5, title: "Internet Bill", amount: 999, type: "expense", category: "Bills", date: "2026-12-09", note: "" },
  { id: 6, title: "Movie Night", amount: 650, type: "expense", category: "Entertainment", date: "2026-12-11", note: "" },
  { id: 7, title: "Transport", amount: 1200, type: "expense", category: "Transport", date: "2026-12-13", note: "" },
];

const categories = {
  expense: ["Food", "Transport", "Shopping", "Housing", "Bills", "Health", "Entertainment", "Education", "Travel", "Other"],
  income: ["Salary", "Freelance", "Business", "Investment", "Gift", "Other"],
};

const initialBudgets = [
  { category: "Food", limit: 6000 },
  { category: "Transport", limit: 3000 },
  { category: "Shopping", limit: 4000 },
  { category: "Entertainment", limit: 2500 },
  { category: "Bills", limit: 2500 },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const today = () => new Date().toISOString().slice(0, 10);
const monthKey = (date) => date.slice(0, 7);

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function Icon({ name }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></>,
    transactions: <><path d="M4 7h16M4 12h16M4 17h16"/><path d="m17 4 3 3-3 3"/></>,
    budgets: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-5 3 2 5-7"/></>,
    goals: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.5-2.6 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.5-2.6 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h3l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.8Z"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v4h14v-4"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    moon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15l-0 5Z"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function App() {
  const [transactions, setTransactions] = useState(() => readStorage("finsight-transactions", starterTransactions));
  const [budgets, setBudgets] = useState(() => readStorage("finsight-budgets", initialBudgets));
  const [goals, setGoals] = useState(() => readStorage("finsight-goals", [{ id: 1, name: "New Laptop", target: 80000, saved: 25000 }]));
  const [theme, setTheme] = useState(() => readStorage("finsight-theme", "dark"));
  const [page, setPage] = useState("Dashboard");
  const [period, setPeriod] = useState("This month");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [form, setForm] = useState({ title: "", amount: "", type: "expense", category: "Food", date: today(), note: "" });
  const [budgetForm, setBudgetForm] = useState({ category: "Food", limit: "" });
  const [goalForm, setGoalForm] = useState({ name: "", target: "", saved: "" });

  useEffect(() => localStorage.setItem("finsight-transactions", JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem("finsight-budgets", JSON.stringify(budgets)), [budgets]);
  useEffect(() => localStorage.setItem("finsight-goals", JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem("finsight-theme", JSON.stringify(theme)), [theme]);

  const currentMonth = today().slice(0, 7);
  const monthTransactions = transactions.filter(t => monthKey(t.date) === currentMonth);
  const income = monthTransactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = monthTransactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = transactions.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
  const savings = income - expenses;
  const savingsRate = income ? Math.round((savings / income) * 100) : 0;

  const visibleTransactions = useMemo(() => {
    return [...transactions]
      .filter(t => filter === "All" || t.type === filter.toLowerCase())
      .filter(t => `${t.title} ${t.category} ${t.note}`.toLowerCase().includes(search.toLowerCase()))
      .filter(t => period === "All time" || (period === "This month" ? monthKey(t.date) === currentMonth : t.date.startsWith(period)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [transactions, filter, search, period, currentMonth]);

  const expenseByCategory = categories.expense.map(category => ({
    category,
    amount: monthTransactions.filter(t => t.type === "expense" && t.category === category).reduce((s, t) => s + t.amount, 0),
  })).filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - i));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const total = transactions.filter(t => t.type === "expense" && monthKey(t.date) === key).reduce((s, t) => s + t.amount, 0);
    return { label: date.toLocaleDateString("en-IN", { month: "short" }), total };
  });
  const maxMonthly = Math.max(...monthlyData.map(d => d.total), 1);

  function openNewTransaction(type = "expense") {
    setEditing(null);
    setForm({ title: "", amount: "", type, category: categories[type][0], date: today(), note: "" });
    setShowForm(true);
  }

  function openEditTransaction(transaction) {
    setEditing(transaction.id);
    setForm({ ...transaction, amount: String(transaction.amount) });
    setShowForm(true);
  }

  function saveTransaction(e) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0 || !form.date) return;
    const item = { ...form, id: editing || Date.now(), amount, title: form.title.trim() };
    setTransactions(old => editing ? old.map(t => t.id === editing ? item : t) : [item, ...old]);
    setShowForm(false);
  }

  function deleteTransaction(id) {
    if (window.confirm("Delete this transaction permanently?")) {
      setTransactions(old => old.filter(t => t.id !== id));
    }
  }

  function exportCSV() {
    const rows = [["Title", "Type", "Category", "Amount", "Date", "Note"], ...visibleTransactions.map(t => [t.title, t.type, t.category, t.amount, t.date, t.note || ""])];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "finsight-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function saveBudget(e) {
    e.preventDefault();
    const limit = Number(budgetForm.limit);
    if (limit <= 0) return;
    setBudgets(old => [...old.filter(b => b.category !== budgetForm.category), { ...budgetForm, limit }]);
    setShowBudgetForm(false);
    setBudgetForm({ category: "Food", limit: "" });
  }

  function saveGoal(e) {
    e.preventDefault();
    if (!goalForm.name.trim() || Number(goalForm.target) <= 0) return;
    setGoals(old => [...old, { ...goalForm, id: Date.now(), target: Number(goalForm.target), saved: Number(goalForm.saved) || 0 }]);
    setGoalForm({ name: "", target: "", saved: "" });
    setShowGoalForm(false);
  }

  const nav = [
    ["Dashboard", "dashboard"],
    ["Transactions", "transactions"],
    ["Budgets", "budgets"],
    ["Savings goals", "goals"],
  ];

  const pageSubtitle = {
    Dashboard: "Your financial overview at a glance.",
    Transactions: "Every rupee, accounted for.",
    Budgets: "Set limits. Stay in control.",
    "Savings goals": "Small steps. Bigger milestones.",
  };

  return (
    <div className={`app ${theme}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">F<span>✦</span></div>
          <div><strong>FinSight<span> AI</span></strong><small>PERSONAL FINANCE</small></div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav className="nav-list">
          {nav.map(([label, icon]) => (
            <button key={label} className={`nav-link ${page === label ? "active" : ""}`} onClick={() => setPage(label)}>
              <Icon name={icon}/><span>{label}</span>{page === label && <i/>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="side-insight">
            <div className="insight-icon">✧</div>
            <strong>Financial clarity</strong>
            <p>Build better money habits, one decision at a time.</p>
          </div>
          <div className="profile">
            <div className="avatar">UA</div>
            <div><strong>Md Umar Abdullah</strong><small>Personal workspace</small></div>
            <span className="online-dot"/>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="top-actions">
            <span className="today-label">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
            <button className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme"><Icon name={theme === "dark" ? "sun" : "moon"}/></button>
            <button className="primary-button compact" onClick={() => openNewTransaction()}><Icon name="plus"/> Add transaction</button>
          </div>
        </header>

        <section className="page-heading">
          <div><div className="eyebrow"><span className="pulse"/> YOUR FINANCIAL COMMAND CENTER</div><h1>{page === "Dashboard" ? "Good to see you, Umar." : page}</h1><p>{pageSubtitle[page]}</p></div>
          <div className="heading-decoration">FIN<span>SIGHT</span> / 01</div>
        </section>

        {page === "Dashboard" && <>
          <section className="stats-grid">
            <article className="stat-card balance-card">
              <div className="stat-top"><span>Total balance</span><span className="stat-icon">◈</span></div>
              <h2>{money(balance)}</h2><div className="stat-foot"><span className="tiny-dot violet"/> All-time net balance</div>
              <div className="card-orb"/>
            </article>
            <article className="stat-card"><div className="stat-top"><span>Monthly income</span><span className="stat-icon green">↗</span></div><h2>{money(income)}</h2><div className="stat-foot positive">↑ Money coming in this month</div></article>
            <article className="stat-card"><div className="stat-top"><span>Monthly expenses</span><span className="stat-icon red">↘</span></div><h2>{money(expenses)}</h2><div className="stat-foot negative">↓ Money spent this month</div></article>
            <article className="stat-card"><div className="stat-top"><span>Monthly savings rate</span><span className="stat-icon cyan">◎</span></div><h2>{savingsRate}%</h2><div className="stat-foot">Net savings: {money(savings)}</div></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel chart-panel">
              <div className="panel-heading"><div><h3>Spending overview</h3><p>Your expenses over the last six months</p></div><span className="tag">EXPENSES</span></div>
              <div className="chart-total">{money(expenses)} <small>this month</small></div>
              <div className="bar-chart">
                {monthlyData.map((d, i) => <div className="bar-column" key={d.label + i}><div className="bar-track"><div className={`bar-fill ${i === 5 ? "current" : ""}`} style={{ height: `${Math.max(3, d.total / maxMonthly * 100)}%` }} title={money(d.total)}/></div><span>{d.label}</span></div>)}
              </div>
            </article>

            <article className="panel category-panel">
              <div className="panel-heading"><div><h3>Spending breakdown</h3><p>Where your money goes</p></div><span className="tag">THIS MONTH</span></div>
              {expenseByCategory.length ? <div className="category-list">{expenseByCategory.slice(0, 6).map((item, i) => <div className="category-item" key={item.category}><div className="category-line"><span><i className={`category-dot c${i % 5}`}/>{item.category}</span><strong>{money(item.amount)}</strong></div><div className="progress-track"><div className={`progress-fill c${i % 5}`} style={{ width: `${expenses ? item.amount / expenses * 100 : 0}%` }}/></div></div>)}</div> : <Empty text="Your spending breakdown will appear here."/>}
            </article>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-heading"><div><h3>Recent transactions</h3><p>Your latest financial activity</p></div><button className="text-button" onClick={() => setPage("Transactions")}>View all <Icon name="arrow"/></button></div>
            <TransactionTable items={[...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)} onEdit={openEditTransaction} onDelete={deleteTransaction}/>
          </section>

          <section className="bottom-grid">
            <article className="panel budget-mini"><div className="panel-heading"><div><h3>Budget pulse</h3><p>Monthly spending limits</p></div><button className="text-button" onClick={() => setPage("Budgets")}>Manage <Icon name="arrow"/></button></div>
              {budgets.slice(0, 3).map(b => { const spent = monthTransactions.filter(t => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0); return <div className="budget-line" key={b.category}><div><span>{b.category}</span><strong>{money(spent)} <small>/ {money(b.limit)}</small></strong></div><div className="progress-track"><div className={`progress-fill ${spent > b.limit ? "over" : "c1"}`} style={{ width: `${Math.min(100, spent / b.limit * 100)}%` }}/></div></div>; })}
            </article>
            <article className="panel goal-mini"><div className="panel-heading"><div><h3>Savings goals</h3><p>Keep moving forward</p></div><button className="text-button" onClick={() => setPage("Savings goals")}>View <Icon name="arrow"/></button></div>
              {goals.slice(0, 2).map(g => <div className="goal-line" key={g.id}><div className="goal-symbol">◎</div><div className="goal-info"><strong>{g.name}</strong><span>{money(g.saved)} saved of {money(g.target)}</span><div className="progress-track"><div className="progress-fill c2" style={{ width: `${Math.min(100, g.saved / g.target * 100)}%` }}/></div></div></div>)}
              {!goals.length && <Empty text="Create your first savings goal."/>}
            </article>
          </section>
        </>}

        {page === "Transactions" && <section className="panel full-panel">
          <div className="panel-heading"><div><h3>All transactions</h3><p>{transactions.length} records in your workspace</p></div><button className="outline-button" onClick={exportCSV}><Icon name="download"/> Export CSV</button></div>
          <div className="toolbar"><div className="search-box"><Icon name="search"/><input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)}/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Income</option><option>Expense</option></select><select value={period} onChange={e => setPeriod(e.target.value)}><option>This month</option><option>All time</option><option value={currentMonth}>Current month</option></select></div>
          <TransactionTable items={visibleTransactions} onEdit={openEditTransaction} onDelete={deleteTransaction}/>
          {!visibleTransactions.length && <Empty text="No transactions match your filters."/>}
        </section>}

        {page === "Budgets" && <section className="panel full-panel">
          <div className="panel-heading"><div><h3>Monthly budgets</h3><p>Track your category limits against actual spending.</p></div><button className="primary-button compact" onClick={() => setShowBudgetForm(true)}><Icon name="plus"/> Add budget</button></div>
          <div className="budget-grid">{budgets.map(b => { const spent = monthTransactions.filter(t => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0); const pct = spent / b.limit * 100; return <div className="budget-card" key={b.category}><div className="budget-card-top"><span className="budget-icon">◈</span><button className="delete-text" onClick={() => setBudgets(old => old.filter(x => x.category !== b.category))}>Remove</button></div><h3>{b.category}</h3><div className="budget-numbers"><strong>{money(spent)}</strong><span>of {money(b.limit)}</span></div><div className="progress-track tall"><div className={`progress-fill ${pct > 100 ? "over" : "c1"}`} style={{ width: `${Math.min(100, pct)}%` }}/></div><div className={`budget-status ${pct > 100 ? "negative" : "positive"}`}>{pct > 100 ? `${money(spent - b.limit)} over budget` : `${money(b.limit - spent)} remaining`}</div></div>; })}</div>
          {!budgets.length && <Empty text="No budgets yet. Add a category budget to get started."/>}
        </section>}

        {page === "Savings goals" && <section className="panel full-panel">
          <div className="panel-heading"><div><h3>Your savings goals</h3><p>Define your targets and track your progress.</p></div><button className="primary-button compact" onClick={() => setShowGoalForm(true)}><Icon name="plus"/> New goal</button></div>
          <div className="goal-grid">{goals.map(g => <div className="goal-card" key={g.id}><div className="goal-symbol large">◎</div><h3>{g.name}</h3><div className="goal-numbers"><strong>{money(g.saved)}</strong><span> / {money(g.target)}</span></div><div className="progress-track tall"><div className="progress-fill c2" style={{ width: `${Math.min(100, g.saved / g.target * 100)}%` }}/></div><div className="goal-card-bottom"><span>{Math.round(g.saved / g.target * 100)}% completed</span><button className="delete-text" onClick={() => setGoals(old => old.filter(x => x.id !== g.id))}>Remove</button></div><button className="outline-button goal-add" onClick={() => { const amount = Number(window.prompt("How much would you like to add to this goal?")); if (amount > 0) setGoals(old => old.map(x => x.id === g.id ? { ...x, saved: x.saved + amount } : x)); }}>+ Add savings</button></div>)}</div>
          {!goals.length && <Empty text="Create a savings goal to start tracking your progress."/>}
        </section>}

        <footer className="footer"><span>FINSIGHT AI <i/> PERSONAL FINANCE INTELLIGENCE</span><span>Designed for clarity. Built for progress.</span></footer>
      </main>

      {showForm && <Modal title={editing ? "Edit transaction" : "New transaction"} onClose={() => setShowForm(false)}>
        <form onSubmit={saveTransaction} className="form">
          <div className="type-toggle"><button type="button" className={form.type === "expense" ? "selected expense" : ""} onClick={() => setForm({ ...form, type: "expense", category: "Food" })}>Expense</button><button type="button" className={form.type === "income" ? "selected income" : ""} onClick={() => setForm({ ...form, type: "income", category: "Salary" })}>Income</button></div>
          <label>Transaction title<input autoFocus required placeholder="e.g. Grocery shopping" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label>
          <label>Amount (₹)<input required type="number" min="1" step="0.01" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></label>
          <div className="form-row"><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories[form.type].map(c => <option key={c}>{c}</option>)}</select></label><label>Date<input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/></label></div>
          <label>Note (optional)<input placeholder="Add a note..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}/></label>
          <button className="primary-button submit-button" type="submit">{editing ? "Save changes" : "Add transaction"}</button>
        </form>
      </Modal>}

      {showBudgetForm && <Modal title="Create a budget" onClose={() => setShowBudgetForm(false)}><form className="form" onSubmit={saveBudget}><label>Category<select value={budgetForm.category} onChange={e => setBudgetForm({ ...budgetForm, category: e.target.value })}>{categories.expense.map(c => <option key={c}>{c}</option>)}</select></label><label>Monthly limit (₹)<input type="number" min="1" required value={budgetForm.limit} onChange={e => setBudgetForm({ ...budgetForm, limit: e.target.value })} placeholder="5000"/></label><button className="primary-button submit-button">Save budget</button></form></Modal>}

      {showGoalForm && <Modal title="Create savings goal" onClose={() => setShowGoalForm(false)}><form className="form" onSubmit={saveGoal}><label>Goal name<input required value={goalForm.name} onChange={e => setGoalForm({ ...goalForm, name: e.target.value })} placeholder="e.g. Emergency fund"/></label><label>Target amount (₹)<input required type="number" min="1" value={goalForm.target} onChange={e => setGoalForm({ ...goalForm, target: e.target.value })} placeholder="50000"/></label><label>Already saved (₹)<input type="number" min="0" value={goalForm.saved} onChange={e => setGoalForm({ ...goalForm, saved: e.target.value })} placeholder="0"/></label><button className="primary-button submit-button">Create goal</button></form></Modal>}
    </div>
  );
}

function TransactionTable({ items, onEdit, onDelete }) {
  if (!items.length) return <Empty text="No transactions yet. Add one to get started."/>;
  return <div className="table-wrap"><table><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th>TYPE</th><th></th></tr></thead><tbody>{items.map(t => <tr key={t.id}><td><div className="transaction-name"><span className={`transaction-symbol ${t.type}`}>{t.type === "income" ? "↗" : "↘"}</span><div><strong>{t.title}</strong><small>{t.note || "Personal transaction"}</small></div></div></td><td><span className="category-pill">{t.category}</span></td><td className="date-cell">{new Date(t.date + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td><td className={`amount-cell ${t.type}`}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</td><td><span className={`type-pill ${t.type}`}>{t.type}</span></td><td><div className="row-actions"><button onClick={() => onEdit(t)} title="Edit"><Icon name="edit"/></button><button onClick={() => onDelete(t.id)} title="Delete"><Icon name="trash"/></button></div></td></tr>)}</tbody></table></div>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className="modal"><div className="modal-heading"><h2>{title}</h2><button className="icon-button" onClick={onClose}><Icon name="close"/></button></div>{children}</div></div>;
}

function Empty({ text }) {
  return <div className="empty-state"><span>◌</span><p>{text}</p></div>;
}

export default App;
