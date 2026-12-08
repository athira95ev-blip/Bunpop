import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { ShoppingBag, LayoutDashboard, Wallet, BarChart3, Plus, Minus, Trash2, Printer, Cloud, AlertCircle, LogOut, LockKeyhole } from 'lucide-react';

type P = { id: string; name: string; price: number; kind: 'bun' | 'pop'; image: string; imagePosition: string };
type L = { p: P; q: number };
const buns: P[] = [
  { id: 'pista-kunafa', name: 'Pista Kunafa', price: 149, kind: 'bun', image: '/images/pista-kunafa.svg', imagePosition: '0% 50%' },
  { id: 'blueberry', name: 'Blueberry', price: 119, kind: 'bun', image: '/images/blueberry.svg', imagePosition: '16.7% 50%' },
  { id: 'red-velvet', name: 'Red Velvet', price: 119, kind: 'bun', image: '/images/red-velvet.svg', imagePosition: '33.3% 50%' },
  { id: 'white-chocolate', name: 'White Chocolate', price: 99, kind: 'bun', image: '/images/white-chocolate.svg', imagePosition: '50% 50%' },
  { id: 'chocolate', name: 'Chocolate', price: 99, kind: 'bun', image: '/images/chocolate.svg', imagePosition: '66.7% 50%' }
];
const pops: P[] = [
  { id: 'pop-4-standard', name: '4 Standard Pops', price: 99, kind: 'pop', image: '/images/pista-kunafa.svg', imagePosition: '83.3% 50%' },
  { id: 'pop-3s-1p', name: '3 Standard + 1 Pistachio', price: 119, kind: 'pop', image: '/images/pista-kunafa.svg', imagePosition: '100% 50%' },
  { id: 'pop-2s-2p', name: '2 Standard + 2 Pistachio', price: 129, kind: 'pop', image: '/images/pista-kunafa.svg', imagePosition: '83.3% 50%' },
  { id: 'pop-4p', name: '4 Pistachio Pops', price: 169, kind: 'pop', image: '/images/pista-kunafa.svg', imagePosition: '100% 50%' }
];
const money = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function App() {
  const [sessionReady, setSessionReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState('shyamev3@gmail.com');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('order');
  const [cart, setCart] = useState<L[]>([]);
  const [customer, setCustomer] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [cat, setCat] = useState('Ingredients');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [dashBusy, setDashBusy] = useState(false);
  const [dashError, setDashError] = useState('');
  const [dash, setDash] = useState({ sales: 0, orders: 0, pending: 0, expenses: 0, balance: 0, topItems: [] as {name:string; qty:number}[] });
  const businessToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const subtotal = cart.reduce((s, x) => s + x.p.price * x.q, 0);
  const totalItems = cart.reduce((s, x) => s + x.q, 0);
  const upiUri = `upi://pay?pa=9196bunqr@fbl&pn=BUN%20POP&am=${subtotal.toFixed(2)}&cu=INR&tn=BunPop%20Order`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(upiUri)}`;
  const quantityFor = (id: string) => cart.find(x => x.p.id === id)?.q || 0;

  async function checkAdmin() {
    if (!supabase) { setSessionReady(true); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setAuthorized(false); setSessionReady(true); return; }
    const { data, error } = await supabase.from('bunpop_admins').select('user_id').eq('user_id', user.id).maybeSingle();
    setAuthorized(!error && !!data);
    setSessionReady(true);
    if (error) setAuthError('Could not verify admin access. Please try again.');
  }

  useEffect(() => {
    if (!supabase) { setSessionReady(true); return; }
    checkAdmin();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setAuthorized(false); setSessionReady(true); }
      else { setSessionReady(false); setTimeout(() => { checkAdmin(); }, 0); }
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true); setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setAuthError(error.message);
    else { setPassword(''); await checkAdmin(); }
    setAuthBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthorized(false);
    setTab('order');
  }

  const add = (p: P) => setCart(c => {
    const found = c.find(x => x.p.id === p.id);
    return found ? c.map(x => x.p.id === p.id ? { ...x, q: x.q + 1 } : x) : [...c, { p, q: 1 }];
  });

  async function save() {
    if (!supabase || !cart.length) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw Error('Please sign in again.');
      const now = new Date();
      const bd = new Date(now.getTime() - (now.getHours() < 2 ? 86400000 : 0)).toISOString().slice(0, 10);
      const id = crypto.randomUUID();
      const { error } = await supabase.from('bunpop_orders').insert({
        id, created_at: now.toISOString(), order_number: 'BP-' + Date.now(), business_date: bd, customer_name: customer || null,
        subtotal, free_bun_discount: 0, reward_discount: 0, net: subtotal, payment_method: 'upi',
        payment_status: 'pending', reward: { kind: 'none' }, week_key: bd, special: false,
        is_test: false, created_by: user.id
      });
      if (error) throw error;
      const { error: itemError } = await supabase.from('bunpop_order_items').insert(
        cart.map(x => ({ order_id: id, item_id: x.p.id, name: x.p.name, unit_price: x.p.price, qty: x.q, kind: x.p.kind }))
      );
      if (itemError) throw itemError;
      setCart([]); setCustomer(''); setMsg('Order saved as payment pending.');
    } catch (e: any) { setMsg(e.message || 'Order save failed.'); }
    finally { setBusy(false); }
  }


  async function loadDashboard() {
    if (!supabase) return;
    setDashBusy(true); setDashError('');
    try {
      const results = await Promise.all([
        supabase.from('bunpop_orders').select('id, net, payment_status').eq('business_date', businessToday).eq('is_test', false),
        supabase.from('bunpop_expenses').select('amount').eq('business_date', businessToday)
      ]);
      const orders = results[0].data || [];
      if (results[0].error) throw results[0].error;
      if (results[1].error) throw results[1].error;
      const paid = orders.filter((o:any) => o.payment_status === 'paid');
      const pending = orders.filter((o:any) => o.payment_status === 'pending');
      const sales = paid.reduce((sum:number, o:any) => sum + Number(o.net || 0), 0);
      const pendingTotal = pending.reduce((sum:number, o:any) => sum + Number(o.net || 0), 0);
      const expenseTotal = (results[1].data || []).reduce((sum:number, e:any) => sum + Number(e.amount || 0), 0);
      let topItems: {name:string;qty:number}[] = [];
      if (orders.length) {
        const itemResult = await supabase.from('bunpop_order_items').select('name, qty').in('order_id', orders.map((o:any) => o.id));
        if (itemResult.error) throw itemResult.error;
        const totals = new Map<string,number>();
        (itemResult.data || []).forEach((it:any) => totals.set(it.name, (totals.get(it.name) || 0) + Number(it.qty || 0)));
        topItems = [...totals.entries()].map(([name,qty]) => ({name,qty})).sort((a,b) => b.qty-a.qty).slice(0,5);
      }
      setDash({ sales, orders: orders.length, pending: pendingTotal, expenses: expenseTotal, balance: sales-expenseTotal, topItems });
    } catch (e:any) { setDashError(e.message || 'Could not load dashboard data.'); }
    finally { setDashBusy(false); }
  }

  useEffect(() => { if (tab === 'dashboard' && authorized) loadDashboard(); }, [tab, authorized]);

  async function saveExpense() {
    if (!supabase) return;
    if (!Number.isInteger(+amt) || +amt <= 0) { setMsg('Enter a valid whole-number amount.'); return; }
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw Error('Please sign in again.');
      const now = new Date();
      const bd = new Date(now.getTime() - (now.getHours() < 2 ? 86400000 : 0)).toISOString().slice(0, 10);
      const { error } = await supabase.from('bunpop_expenses').insert({
        id: crypto.randomUUID(), business_date: bd, category: cat, amount: +amt, note: note || null, created_by: user.id
      });
      if (error) throw error;
      setAmt(''); setNote(''); setMsg('Expense saved.');
    } catch (e: any) { setMsg(e.message); }
    finally { setBusy(false); }
  }

  if (!sessionReady) return <div className="auth-page"><div className="auth-card"><h1>BunPop</h1><p>Checking secure owner access…</p></div></div>;

  if (!supabase || !authorized) return <div className="auth-page">
    <form className="auth-card" onSubmit={signIn}>
      <div className="auth-mark"><LockKeyhole size={25}/></div>
      <div className="eyebrow">BUNPOP STORE MANAGER</div>
      <h1>Owner login</h1>
      <p>Sign in with your authorized BunPop account.</p>
      {!supabase && <div className="auth-error">Supabase is not configured. Add the project URL and publishable key to the app environment.</div>}
      <label>Email address<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      {authError && <div className="auth-error">{authError}</div>}
      <button className="primary" type="submit" disabled={!supabase || authBusy}>{authBusy ? 'Signing in…' : 'Sign in securely'}</button>
      <small>Only users approved in BunPop Admin can access the store.</small>
    </form>
  </div>;

  return <div className="app">
    <header><div className="logo"><img src="/images/bunpop-mark.svg" alt="BunPop mark"/><span><b>BunPop</b><small>Bite. Crunch. Cream.</small></span></div>
      <div className="header-actions"><span className="status"><Cloud size={15}/> Cloud connected</span><button className="logout" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
    </header>
    <nav>{[['order', ShoppingBag, 'New Order'], ['dashboard', LayoutDashboard, 'Dashboard'], ['expenses', Wallet, 'Expenses'], ['reports', BarChart3, 'Reports']].map(([id, I, label]: any) =>
      <button className={tab === id ? 'sel' : ''} onClick={() => setTab(id)} key={id}><I size={18}/>{label}</button>)}</nav>
    <main>{msg && <div className="msg">{msg}<button onClick={() => setMsg('')}>×</button></div>}
      {tab === 'order' && <div className="layout"><section><div className="eyebrow">STORE COUNTER</div><h1>New order</h1><h2>Cream Buns</h2>
        <div className="products">{buns.map(p => <article key={p.id} className={quantityFor(p.id) ? 'in-cart' : ''}><div className="product-art"><img className="product-image" src={p.image} alt={p.name} onError={e => { e.currentTarget.style.display = 'none'; }} />{quantityFor(p.id) > 0 && <span className="item-count">{quantityFor(p.id)}</span>}</div><b>{p.name}</b><strong>{money(p.price)}</strong><button onClick={() => add(p)}><Plus size={16}/> {quantityFor(p.id) ? `Add · ${quantityFor(p.id)}` : 'Add'}</button></article>)}</div>
        <h2>Cream Pops · Combos</h2><div className="combos">{pops.map(p => <div key={p.id} className={quantityFor(p.id) ? 'in-cart' : ''}><span><b>{p.name}</b><strong>{money(p.price)}</strong></span><div className="combo-actions">{quantityFor(p.id) > 0 && <span className="item-count pop-count">{quantityFor(p.id)}</span>}<button onClick={() => add(p)}><Plus/></button></div></div>)}</div>
        </section>
        <aside><h2>Current bill</h2><label>Customer name (optional)<input value={customer} onChange={e => setCustomer(e.target.value)} placeholder="Customer name"/></label>
          {cart.length ? cart.map(x => <div className="line" key={x.p.id}><span>{x.p.name}<small>{money(x.p.price)} each</small></span><div><button onClick={() => setCart(c => c.map(y => y.p.id === x.p.id ? {...y, q:y.q-1} : y).filter(y => y.q>0))}><Minus/></button>{x.q}<button onClick={() => add(x.p)}><Plus/></button><button onClick={() => setCart(c => c.filter(y => y.p.id !== x.p.id))}><Trash2/></button></div><b>{money(x.p.price*x.q)}</b></div>) : <p className="empty">Add menu items to begin.</p>}
          <div className="total"><span>Items ({totalItems}) · Subtotal</span><b>{money(subtotal)}</b></div>{cart.length > 0 && <div className="payment-qr"><h3>Scan to pay with UPI</h3><img src={qrUrl} alt="Dynamic UPI payment QR code"/><b>{money(subtotal)}</b><small>Pay to BUN POP · 9196bunqr@fbl</small><small>QR amount updates with your cart. Confirm payment manually after checking your UPI app.</small></div>}<p className="reward">Scratch card and reward processing will be enabled after the secure server-side reward rules are connected.</p>
          <button className="primary" disabled={!cart.length || busy} onClick={save}>{busy ? 'Saving…' : 'Save order'}</button><button className="print" onClick={() => window.print()}><Printer size={16}/> Print preview</button>
        </aside></div>}
      {tab === 'dashboard' && <><div className="eyebrow">BUSINESS OVERVIEW · {businessToday}</div><h1>Dashboard</h1>
        <div className="dash-head"><span>Today's store performance</span><button className="refresh" onClick={loadDashboard} disabled={dashBusy}>{dashBusy ? 'Loading…' : 'Refresh'}</button></div>
        {dashError && <div className="auth-error">{dashError}</div>}
        <div className="dash-grid">
          <div className="dash-card"><small>PAID SALES</small><b>{money(dash.sales)}</b><span>Confirmed paid orders</span></div>
          <div className="dash-card"><small>ORDERS</small><b>{dash.orders}</b><span>Orders today</span></div>
          <div className="dash-card"><small>PENDING PAYMENT</small><b>{money(dash.pending)}</b><span>Not counted as sales</span></div>
          <div className="dash-card"><small>EXPENSES</small><b>{money(dash.expenses)}</b><span>Recorded today</span></div>
          <div className="dash-card balance-card"><small>SALES LESS EXPENSES</small><b>{money(dash.balance)}</b><span>Based on paid sales only</span></div>
        </div>
        <div className="dash-lower"><section className="dash-panel"><h2>Top items today</h2>{dash.topItems.length ? dash.topItems.map(it => <div className="dash-item" key={it.name}><span>{it.name}</span><b>{it.qty}</b></div>) : <p className="dash-empty">No items recorded today yet.</p>}</section>
        <section className="dash-panel"><h2>Payment note</h2><p className="dash-empty">Pending payments are shown separately and are not included in paid sales. Mark an order paid only after confirming receipt in your UPI or cash records.</p></section></div>
      </>}
      {tab === 'expenses' && <><div className="eyebrow">COST CONTROL</div><h1>Add expense</h1><div className="form">
        <label>Category<select value={cat} onChange={e => setCat(e.target.value)}>{['Ingredients','Packaging','Gas','Transport','Utilities','Other'].map(v => <option key={v}>{v}</option>)}</select></label>
        <label>Amount (₹)<input value={amt} onChange={e => setAmt(e.target.value)} inputMode="numeric"/></label><label>Note<input value={note} onChange={e => setNote(e.target.value)}/></label>
        <button className="primary" onClick={saveExpense} disabled={busy}>{busy ? 'Saving…' : 'Save expense'}</button></div></>}
      {tab === 'reports' && <><div className="eyebrow">SALES & EXPENSES</div><h1>Reports</h1><div className="report"><BarChart3/><h2>Database-backed reports are next</h2><p>Sales totals, date filters, CSV export and print-ready A4 reports still need to be completed.</p></div></>}
    </main><footer>BUNPOP STORE MANAGER <span>Fresh standalone starter</span></footer>
  </div>;
}
