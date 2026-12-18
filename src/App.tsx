import { useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { menuSprite } from './productImages';
import { ShoppingBag, LayoutDashboard, Wallet, BarChart3, Plus, Minus, Trash2, Printer, Cloud, AlertCircle, LogOut, LockKeyhole } from 'lucide-react';

type P = { id: string; name: string; price: number; kind: 'bun' | 'pop'; image: string; imagePosition: string };
type L = { p: P; q: number };
const buns: P[] = [
  { id: 'pista-kunafa', name: 'Pista Kunafa', price: 149, kind: 'bun', image: '/images/bunpop-pista-kunafa.webp?v=2', imagePosition: '0% 0%' },
  { id: 'blueberry', name: 'Blueberry', price: 119, kind: 'bun', image: '/images/bunpop-blueberry.webp?v=2', imagePosition: '0% 0%' },
  { id: 'red-velvet', name: 'Red Velvet', price: 119, kind: 'bun', image: '/images/bunpop-red-velvet.webp?v=2', imagePosition: '0% 0%' },
  { id: 'white-chocolate', name: 'White Chocolate', price: 99, kind: 'bun', image: '/images/bunpop-white-chocolate.webp?v=2', imagePosition: '0% 0%' },
  { id: 'chocolate', name: 'Chocolate', price: 99, kind: 'bun', image: '/images/bunpop-chocolate.webp?v=2', imagePosition: '0% 0%' }
];
const pops: P[] = [
  { id: 'pista-kunafa-pops-4', name: 'Pista Kunafa Pops · 4 Pieces', price: 169, kind: 'pop', image: menuSprite, imagePosition: '100% 100%' }
];
const money = (n: number) => '₹' + n.toLocaleString('en-IN');
function getBusinessDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(p => p.type === type)?.value || '0';
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(date));
  return new Date(Date.UTC(Number(part('year')), Number(part('month')) - 1, Number(part('day')) - (hour < 2 ? 1 : 0))).toISOString().slice(0, 10);
}

function KitchenScreen({rows,loading,onRefresh,onReady,onSignOut}:any) {
 const [now,setNow]=useState(Date.now());useEffect(()=>{const t=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(t);},[]);
 const elapsed=(d:string)=>Math.max(0,Math.floor((now-new Date(d).getTime())/1000));const remaining=(d:string)=>Math.max(0,180-elapsed(d));const fmt=(n:number)=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
 return <div className="kitchen-screen"><header><div><b>BUNPOP</b><span>KITCHEN DISPLAY · LIVE QUEUE</span></div><div><button onClick={onRefresh}>{loading?'Refreshing…':'Refresh'}</button><button onClick={onSignOut}>Sign out</button></div></header><main><div className="kitchen-title"><div><small>FIRST IN · FIRST OUT</small><h1>Kitchen orders</h1></div><strong>{rows.length} WAITING</strong></div>{!rows.length?<div className="kitchen-empty"><div>🍞</div><h2>All caught up!</h2><p>New orders appear automatically.</p><div className="bun-hop">🍞</div></div>:<div className="kitchen-grid">{rows.map((o:any)=>{const orderStart=o.paid_at||o.created_at;const late=remaining(orderStart)===0;return <article className={`kitchen-ticket ${late?'urgent':''}`} key={o.source+o.id}><div className="kitchen-ticket-top"><b>#{o.order_number}</b><span>{o.order_type==='takeaway'?'📦 TAKEAWAY':'🍽 DINE-IN'}</span></div><p>{o.customer_name||'Guest'} {o.customer_phone||''}</p><ul>{(o.items||[]).map((i:any,n:number)=><li key={n}><b>{i.qty}×</b> {i.name}</li>)}</ul><div className="kitchen-timer"><span>{late?'URGENT · OVER 3 MIN':'PREPARATION TIMER'}</span><b>{late?'+ '+fmt(elapsed(orderStart)-180):fmt(remaining(orderStart))}</b></div><button onClick={()=>onReady(o)}>✓ READY · NOTIFY CUSTOMER</button></article>})}</div>}</main></div>;
}

export default function App() {
  const [sessionReady, setSessionReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [userRole, setUserRole] = useState<'owner'|'staff'|null>(null);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRows, setStaffRows] = useState<any[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [email, setEmail] = useState('shyamev3@gmail.com');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState(new URLSearchParams(window.location.search).get('kitchen') === '1' ? 'kitchen' : 'order');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending'>('paid');
  const [counterOrderType, setCounterOrderType] = useState<'dine_in'|'takeaway'>('dine_in');
  const [kitchenRows, setKitchenRows] = useState<any[]>([]);
  const [kitchenLoading, setKitchenLoading] = useState(false);
  const [orderRows, setOrderRows] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderDate, setOrderDate] = useState(getBusinessDate());
  const [cart, setCart] = useState<L[]>([]);
  const [customer, setCustomer] = useState('');
  const [msg, setMsg] = useState('');
  const [savedBill, setSavedBill] = useState<any>(null);
  const [paymentSoundEnabled, setPaymentSoundEnabled] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cat, setCat] = useState('Ingredients');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [expenseRows, setExpenseRows] = useState<any[]>([]);
  const [expenseLoading, setExpenseLoading] = useState(false);
  const [reportFrom, setReportFrom] = useState(getBusinessDate());
  const [reportTo, setReportTo] = useState(getBusinessDate());
  const [reportData, setReportData] = useState<{orders:any[];expenses:any[];items:any[]}>({orders:[],expenses:[],items:[]});
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [dashBusy, setDashBusy] = useState(false);
  const [dashError, setDashError] = useState('');
  const [dash, setDash] = useState({ sales: 0, orders: 0, pending: 0, expenses: 0, balance: 0, topItems: [] as {name:string; qty:number}[] });
  const businessToday = getBusinessDate();
  const displayMode = new URLSearchParams(window.location.search).get('display') === '1';
  const kitchenMode = new URLSearchParams(window.location.search).get('kitchen') === '1';
  const [displayKey] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('display') === '1') return params.get('key') || '';
    let key = localStorage.getItem('bunpop_display_key');
    if (!key) { key = crypto.randomUUID(); localStorage.setItem('bunpop_display_key', key); }
    return key;
  });
  const [displayAuthenticated, setDisplayAuthenticated] = useState(false);
  const [displayLogin, setDisplayLogin] = useState('');
  const [displayPin, setDisplayPin] = useState('');
  const [displayError, setDisplayError] = useState('');
  const [displayData, setDisplayData] = useState<any>({ mode: 'idle' });
  const [readyNotice, setReadyNotice] = useState<any>(null);
  const [displayConnection, setDisplayConnection] = useState('Connecting…');
  const lastAnnouncedOrderRef = useRef('');
  const [cashierDisplayOverride, setCashierDisplayOverride] = useState<any>(null);
  const [creativeIndex, setCreativeIndex] = useState(0);
  const [displayLinkCopied, setDisplayLinkCopied] = useState(false);
  const menuMode = new URLSearchParams(window.location.search).get('menu') === '1';
  const [menuCart, setMenuCart] = useState<L[]>([]);
  const [menuCustomer, setMenuCustomer] = useState('');
  const [menuPhone, setMenuPhone] = useState('');
  const [menuTakeaway, setMenuTakeaway] = useState(false);
  const [menuBusy, setMenuBusy] = useState(false);
  const [menuStage, setMenuStage] = useState<'menu'|'payment'|'preparing'|'ready'>('menu');
  const [menuOrder, setMenuOrder] = useState<any>(null);
  const [menuNow, setMenuNow] = useState(Date.now());
  const [menuPaymentBusy, setMenuPaymentBusy] = useState(false);
  const [menuConfirmation, setMenuConfirmation] = useState('');
  const [menuReviewOrder, setMenuReviewOrder] = useState('');
  const [menuReviewName, setMenuReviewName] = useState('');
  const [menuRating, setMenuRating] = useState(0);
  const [menuFeedback, setMenuFeedback] = useState('');
  const [menuReviewBusy, setMenuReviewBusy] = useState(false);
  const [menuReviewDone, setMenuReviewDone] = useState(false);
  const [webOrderRows, setWebOrderRows] = useState<any[]>([]);
  const subtotal = cart.reduce((s, x) => s + x.p.price * x.q, 0);
  const counterParcelCharge = counterOrderType === 'takeaway' ? 7 : 0;
  const counterTotal = subtotal + counterParcelCharge;
  const totalItems = cart.reduce((s, x) => s + x.q, 0);
  const quantityFor = (id: string) => cart.find(x => x.p.id === id)?.q || 0;

  async function checkAdmin() {
    if (!supabase) { setSessionReady(true); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setAuthorized(false); setUserRole(null); setSessionReady(true); return; }
    const { data, error } = await supabase.from('bunpop_admins').select('user_id,role').eq('user_id', user.id).maybeSingle();
    setAuthorized(!error && !!data);
    setUserRole(data?.role === 'owner' ? 'owner' : data ? 'staff' : null);
    setSessionReady(true);
    if (error) setAuthError('Could not verify admin access. Please try again.');
  }

  useEffect(() => {
    if (displayMode || menuMode) { setSessionReady(true); return; }
    if (!supabase) { setSessionReady(true); return; }
    checkAdmin();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setAuthorized(false); setUserRole(null); setSessionReady(true); }
      else { setSessionReady(false); setTimeout(() => { checkAdmin(); }, 0); }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (menuMode && supabase) {
      const ch=supabase.channel('bunpop-kitchen-customer-display',{config:{broadcast:{self:false}}});
      ch.on('broadcast',{event:'kitchen_ready'},({payload})=>{if(menuOrder?.id && payload?.orderId===menuOrder.id){setMenuStage('ready');}}).subscribe();
      return ()=>{supabase.removeChannel(ch);};
    }
  },[menuMode,menuOrder?.id]);

  useEffect(()=>{if(!menuMode||menuStage!=='preparing')return;const t=window.setInterval(()=>setMenuNow(Date.now()),1000);return()=>window.clearInterval(t);},[menuMode,menuStage]);
  useEffect(()=>{if(menuMode&&menuStage==='ready'){const t=window.setTimeout(()=>window.location.assign('https://g.page/r/CaeLK5WcdvF0EBE/review'),8000);return()=>window.clearTimeout(t);}},[menuMode,menuStage]);

  useEffect(() => {
    if (!displayMode || !displayAuthenticated || !supabase || !displayKey) return;
    const client = supabase;
    const channel = client.channel('bunpop-kitchen-customer-display', { config: { broadcast: { self: false } } });
    channel.on('broadcast', { event: 'display_update' }, ({ payload }) => {
      const next = payload || { mode: 'idle' };
      setDisplayData(next);
      setDisplayConnection('Connected');
      if (['announcement','payment'].includes(next.mode) && next.orderNumber && next.orderNumber !== lastAnnouncedOrderRef.current) {
        lastAnnouncedOrderRef.current = next.orderNumber;
        const names = (next.items || []).map((item:any) => String(item.qty) + ' ' + item.name).join(', ');
        if ('speechSynthesis' in window && names) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance('BunPop order. ' + names + '. Thank you!');
          utterance.lang = 'en-IN'; utterance.rate = 0.92; window.speechSynthesis.speak(utterance);
        }
      }
    }).on('broadcast', { event: 'kitchen_ready' }, ({payload}) => { setReadyNotice({...payload,receivedAt:Date.now()}); setDisplayData({mode:'kitchen_ready',...(payload||{})}); }).subscribe(status => { setDisplayConnection(status === 'SUBSCRIBED' ? 'Connected' : status); });
    return () => { client.removeChannel(channel); };
  }, [displayMode, displayAuthenticated, displayKey]);

  useEffect(() => {
    if (displayMode || !supabase || !authorized || !displayKey) return;
    const client = supabase;
    const channel = client.channel('bunpop-kitchen-customer-display', { config: { broadcast: { self: false } } });
    const payload = cashierDisplayOverride || { mode: 'idle' };
    let broadcastTimer: number | undefined;
    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.send({ type: 'broadcast', event: 'display_update', payload });
        // Repeat the latest cashier state so a display that connects slightly later
        // still receives the active QR instead of remaining on the promo screen.
        broadcastTimer = window.setInterval(() => {
          channel.send({ type: 'broadcast', event: 'display_update', payload });
        }, 1500);
      }
    });
    return () => {
      if (broadcastTimer !== undefined) window.clearInterval(broadcastTimer);
      client.removeChannel(channel);
    };
  }, [displayMode, authorized, displayKey, cart, paymentMethod, subtotal, cashierDisplayOverride]);

  useEffect(() => {
    if (!displayMode || !displayAuthenticated) return;
    const timer = window.setInterval(() => setCreativeIndex(i => (i + 1) % 5), 5000);
    return () => window.clearInterval(timer);
  }, [displayMode, displayAuthenticated]);

  useEffect(() => {
    if (!displayMode || !['thankyou','announcement','kitchen_ready'].includes(displayData.mode)) return;
    const timer = window.setTimeout(() => {
      if (displayData.mode === 'announcement' && displayData.nextMode === 'payment') setDisplayData({ ...displayData, mode: 'payment' });
      else setDisplayData({ mode: 'idle' });
    }, displayData.mode === 'announcement' ? (displayData.nextMode === 'payment' ? 3200 : 4200) : displayData.mode === 'kitchen_ready' ? 9000 : 6500);
    return () => window.clearTimeout(timer);
  }, [displayMode, displayData.mode, displayData.nextMode]);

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
    setUserRole(null);
    setTab('order');
  }

  const add = (p: P) => setCart(c => {
    const found = c.find(x => x.p.id === p.id);
    return found ? c.map(x => x.p.id === p.id ? { ...x, q: x.q + 1 } : x) : [...c, { p, q: 1 }];
  });

  function save() {
    if (!cart.length) return;
    const now = new Date();
    const billItems = cart.map(x => ({ id: x.p.id, kind: x.p.kind, name: x.p.name, qty: x.q, unitPrice: x.p.price, lineTotal: x.p.price * x.q }));
    const billTotal = billItems.reduce((sum, item) => sum + item.lineTotal, 0) + (counterOrderType === 'takeaway' ? 7 : 0);
    if (counterOrderType === 'takeaway') billItems.push({id:'takeaway-parcel-charge',kind:'charge',name:'Takeaway parcel charge',qty:1,unitPrice:7,lineTotal:7} as any);
    const sweetMessages = [
      'A little sweetness goes a long way! Thanks for choosing BunPop! 💗😊',
      'You made our day extra sweet! See you again soon! 🥰🍞',
      'Sending you a pocketful of smiles and chocolatey happiness! 🍫✨',
      'Stay sweet, keep smiling, and enjoy every bite! 😋💕',
      'Made with love, packed with happiness. Thank you! 💖🌈'
    ];
    const draft:any = {
      orderNumber: 'BP-' + now.getTime(), createdAt: now.toISOString(), businessDate: getBusinessDate(now),
      customerName: customer.trim() || 'Walk-in customer', items: billItems, total: billTotal, orderType: counterOrderType,
      paymentMethod, paymentStatus, thankYou: sweetMessages[Math.floor(Math.random() * sweetMessages.length)]
    };
    setSavedBill(draft);
    if (paymentMethod === 'upi') {
      const uri = 'upi://pay?pa=9196bunqr@fbl&pn=BUN%20POP&am=' + billTotal.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent(draft.orderNumber);
      setCashierDisplayOverride({ mode: 'announcement', orderNumber: draft.orderNumber, items: billItems.map((item:any) => ({name:item.name,qty:item.qty})), nextMode: 'payment', amount: billTotal, upiUri: uri });
    } else {
      setCashierDisplayOverride({ mode: 'announcement', orderNumber: draft.orderNumber, items: billItems.map((item:any) => ({name:item.name,qty:item.qty})), nextMode: 'idle' });
    }
  }

  function backToEditOrder() {
    if (!savedBill) return;
    const allProducts = [...buns, ...pops];
    setCart(savedBill.items.map((item:any) => {
      const product = allProducts.find(p => p.id === item.id);
      return product ? { p: product, q: item.qty } : null;
    }).filter(Boolean) as L[]);
    setCustomer(savedBill.customerName === 'Walk-in customer' ? '' : savedBill.customerName);
    setPaymentMethod(savedBill.paymentMethod);
    setPaymentStatus(savedBill.paymentStatus);
    setSavedBill(null);
  }

  async function confirmSaveOrder() {
    if (!supabase || !savedBill || busy) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw Error('Please sign in again.');
      const id = crypto.randomUUID();
      const { error } = await supabase.from('bunpop_orders').insert({
        id, created_at: savedBill.createdAt, order_number: savedBill.orderNumber,
        business_date: savedBill.businessDate, customer_name: savedBill.customerName === 'Walk-in customer' ? null : savedBill.customerName,
        subtotal: savedBill.total, free_bun_discount: 0, reward_discount: 0, net: savedBill.total,
        payment_method: savedBill.paymentMethod, payment_status: savedBill.paymentStatus,
        order_type: savedBill.orderType || 'dine_in', kitchen_status: 'new',
        reward: { kind: 'none' }, week_key: savedBill.businessDate, special: false,
        is_test: false, created_by: user.id
      });
      if (error) throw error;
      const { error: itemError } = await supabase.from('bunpop_order_items').insert(
        savedBill.items.filter((item:any)=>item.kind!=='charge').map((item:any) => ({ order_id: id, item_id: item.id, name: item.name, unit_price: item.unitPrice, qty: item.qty, kind: item.kind }))
      );
      if (itemError) {
        await supabase.from('bunpop_orders').delete().eq('id', id);
        throw itemError;
      }
      setCart([]); setCustomer(''); setCounterOrderType('dine_in');
      setMsg('Order confirmed and saved successfully.');
      const sweetNotes = [
        'A little sweetness goes a long way. Thank you for choosing BunPop! 💗',
        'You made our day extra sweet. Come back for another happy bite! 🥰',
        'Stay sweet, keep smiling and enjoy every moment! 🍫💕',
        'Made with love, packed with happiness. See you again soon! ✨'
      ];
      const orderThanks = {
        mode: 'thankyou', orderNumber: savedBill.orderNumber, amount: savedBill.total,
        message: savedBill.paymentStatus === 'paid'
          ? sweetNotes[Math.floor(Math.random() * sweetNotes.length)]
          : 'Your order is confirmed. We’ll be happy to serve you once payment is completed! 💗'
      };
      setCashierDisplayOverride(orderThanks);
      window.setTimeout(() => setCashierDisplayOverride(null), 6500);
      setSavedBill((current:any) => current ? { ...current, confirmed: true } : null);
      if (tab === 'orders') loadOrders();
    } catch (e:any) { setMsg(e.message || 'Order save failed.'); }
    finally { setBusy(false); }
  }


  async function loadKitchenQueue() {
    if(!supabase)return;setKitchenLoading(true);
    const [counter,online]=await Promise.all([
      supabase.from('bunpop_orders').select('id,order_number,created_at,customer_name,order_type').eq('kitchen_status','new').eq('payment_status','paid').eq('is_test',false).order('created_at',{ascending:true}),
      supabase.from('bunpop_web_orders').select('id,order_number,created_at,paid_at,customer_name,customer_phone,items,order_type,payment_status').eq('kitchen_status','new').eq('payment_status','paid').order('created_at',{ascending:true})
    ]);
    const ids=(counter.data||[]).map((o:any)=>o.id);const lines=ids.length?await supabase.from('bunpop_order_items').select('order_id,name,qty').in('order_id',ids):{data:[],error:null};
    const a=(counter.data||[]).map((o:any)=>({...o,source:'counter',items:(lines.data||[]).filter((i:any)=>i.order_id===o.id)}));
    const b=(online.data||[]).map((o:any)=>({...o,source:'online',items:(o.items||[]).filter((i:any)=>i.kind!=='charge').map((i:any)=>({name:i.name,qty:i.qty}))}));
    setKitchenRows([...a,...b].sort((x:any,y:any)=>new Date(x.created_at).getTime()-new Date(y.created_at).getTime()));
    if(counter.error||online.error||lines.error)setMsg('Kitchen queue refresh failed.');setKitchenLoading(false);
  }
  async function markKitchenReady(order:any) {
    if(!supabase)return;const table=order.source==='online'?'bunpop_web_orders':'bunpop_orders';
    const {error}=await supabase.from(table).update({kitchen_status:'ready',kitchen_ready_at:new Date().toISOString(),...(order.source==='online'?{status:'completed'}:{})}).eq('id',order.id);
    if(error){setMsg('Could not mark ready: '+error.message);return;}
    const channel=supabase.channel('bunpop-kitchen-customer-display');await channel.subscribe();
    await channel.send({type:'broadcast',event:'kitchen_ready',payload:{orderId:order.id,orderNumber:order.order_number}});await supabase.removeChannel(channel);
    setKitchenRows(rows=>rows.filter((r:any)=>r.id!==order.id));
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

  useEffect(() => { if(tab==='kitchen'&&authorized){loadKitchenQueue();const timer=window.setInterval(loadKitchenQueue,5000);return()=>window.clearInterval(timer);} if (tab === 'dashboard' && authorized) loadDashboard(); if (tab === 'orders' && authorized) loadOrders(); if(tab==='expenses' && authorized) loadExpenses(); if(tab==='reports' && authorized) loadReport(); if(tab==='users' && userRole==='owner') loadStaff(); }, [tab, authorized, orderDate, userRole]);

  async function loadStaff() {
    if (!supabase || userRole !== 'owner') return;
    setStaffLoading(true);
    const { data, error } = await supabase.rpc('owner_list_bunpop_staff');
    if (error) setMsg('Could not load staff: ' + error.message);
    else setStaffRows(data || []);
    setStaffLoading(false);
  }

  async function addStaff() {
    if (!supabase || userRole !== 'owner' || !staffEmail.trim()) return;
    setBusy(true);
    const { error } = await supabase.rpc('owner_add_bunpop_staff', { p_email: staffEmail.trim() });
    if (error) setMsg(error.message);
    else { setStaffEmail(''); setMsg('Staff access granted. They can now sign in and add records.'); await loadStaff(); }
    setBusy(false);
  }

  async function removeStaff(userId: string) {
    if (!supabase || userRole !== 'owner' || !window.confirm('Remove this user’s BunPop access? Their saved records will remain.')) return;
    const { error } = await supabase.rpc('owner_remove_bunpop_staff', { p_user_id: userId });
    if (error) setMsg('Could not remove staff access: ' + error.message);
    else { setMsg('Staff access removed. Existing records were kept.'); await loadStaff(); }
  }

  async function deleteOrder(order: any) {
    if (!supabase || userRole !== 'owner' || !window.confirm(`Delete order ${order.order_number} and its item lines permanently?`)) return;
    const { error: itemError } = await supabase.from('bunpop_order_items').delete().eq('order_id', order.id);
    if (itemError) { setMsg('Could not delete order items: ' + itemError.message); return; }
    const { error } = await supabase.from('bunpop_orders').delete().eq('id', order.id);
    if (error) setMsg('Could not delete order: ' + error.message);
    else { setMsg(`Deleted ${order.order_number}.`); await loadOrders(); }
  }

  async function resetAllOrders() {
    if (!supabase || userRole !== 'owner') return;
    const confirmed = window.confirm('RESET ALL ORDERS? This permanently deletes every order and its item lines across all dates. Expenses and staff accounts will remain. This cannot be undone.');
    if (!confirmed) return;
    const finalConfirmed = window.confirm('Final confirmation: permanently delete ALL BunPop order history?');
    if (!finalConfirmed) return;
    setOrdersLoading(true);
    try {
      const { data, error } = await supabase.rpc('owner_reset_all_bunpop_orders');
      if (error) throw error;
      setOrderRows([]);
      setMsg(`All orders reset. ${Number(data || 0)} order(s) deleted. Expenses were kept.`);
    } catch (e: any) {
      setMsg(e.message || 'Could not reset orders.');
      await loadOrders();
    } finally {
      setOrdersLoading(false);
    }
  }

  async function deleteExpense(expense: any) {
    if (!supabase || userRole !== 'owner' || !window.confirm(`Delete this expense of ${money(Number(expense.amount))} permanently?`)) return;
    const { error } = await supabase.from('bunpop_expenses').delete().eq('id', expense.id);
    if (error) setMsg('Could not delete expense: ' + error.message);
    else { setMsg('Expense deleted.'); await loadExpenses(); }
  }

  async function loadOrders() {
    if (!supabase) return;
    setOrdersLoading(true);
    try {
      const [regular, online] = await Promise.all([
        supabase.from('bunpop_orders').select('id,order_number,business_date,created_at,customer_name,subtotal,net,payment_method,payment_status').eq('business_date', orderDate).order('created_at', { ascending: false }).limit(100),
        supabase.from('bunpop_web_orders').select('id,order_number,created_at,customer_name,customer_phone,items,total,status').gte('created_at', orderDate + 'T00:00:00+05:30').lt('created_at', orderDate + 'T23:59:59+05:30').order('created_at', { ascending: false }).limit(100)
      ]);
      if (regular.error) throw regular.error;
      if (online.error) throw online.error;
      setOrderRows(regular.data || []);
      setWebOrderRows(online.data || []);
    } catch (e:any) { setMsg(e.message || 'Could not load orders.'); }
    finally { setOrdersLoading(false); }
  }

  async function updateWebOrderStatus(order:any,status:'accepted'|'completed'|'cancelled') {
    if (!supabase) return;
    const {error}=await supabase.from('bunpop_web_orders').update({status}).eq('id',order.id);
    if(error) setMsg('Could not update online order: '+error.message);
    else {setMsg('Online order '+order.order_number+' updated.');await loadOrders();}
  }

  function playPaymentChime() {
    if (!paymentSoundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const context = new AudioCtx();
      const now = context.currentTime;
      [880, 1174.66].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, now + index * 0.13);
        gain.gain.setValueAtTime(0.0001, now + index * 0.13);
        gain.gain.exponentialRampToValueAtTime(0.13, now + index * 0.13 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.13 + 0.24);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now + index * 0.13);
        oscillator.stop(now + index * 0.13 + 0.26);
      });
      window.setTimeout(() => { context.close().catch(() => {}); }, 700);
    } catch { /* Visual confirmation remains available if device audio is unavailable. */ }
  }

  async function markPaid(order: any) {
    if (!supabase || !order || order.payment_status !== 'pending') return;
    const { error } = await supabase.from('bunpop_orders').update({ payment_status: 'paid' }).eq('id', order.id).eq('payment_status', 'pending');
    if (error) setMsg('Could not update payment: ' + error.message);
    else {
      playPaymentChime();
      setMsg(`✓ PAYMENT RECEIVED · ${order.order_number} · ${money(Number(order.net || 0))}. Staff-confirmed payment; please verify in your UPI/bank app first.`);
      const sweetNotes = [
        'A little sweetness goes a long way. Thank you for choosing BunPop! 💗',
        'You made our day extra sweet. Come back for another happy bite! 🥰',
        'Stay sweet, keep smiling and enjoy every moment! 🍫💕',
        'Made with love, packed with happiness. See you again soon! ✨'
      ];
      const thankyou = { mode: 'thankyou', orderNumber: order.order_number, amount: Number(order.net || 0), message: sweetNotes[Math.floor(Math.random() * sweetNotes.length)] };
      setCashierDisplayOverride(thankyou);
      window.setTimeout(() => setCashierDisplayOverride(null), 7000);
      await loadOrders();
    }
  }

  async function loadExpenses() {
    if (!supabase) return;
    setExpenseLoading(true);
    const { data, error } = await supabase.from('bunpop_expenses').select('id,business_date,created_at,category,amount,note').order('created_at', { ascending: false }).limit(100);
    if (error) setMsg('Could not load expenses: ' + error.message); else setExpenseRows(data || []);
    setExpenseLoading(false);
  }

  async function loadReport() {
    if (!supabase) return;
    setReportLoading(true); setReportError('');
    try {
      const [o,e] = await Promise.all([
        supabase.from('bunpop_orders').select('id,order_number,business_date,created_at,customer_name,net,subtotal,payment_status,payment_method').gte('business_date',reportFrom).lte('business_date',reportTo).eq('is_test',false).order('created_at',{ascending:true}),
        supabase.from('bunpop_expenses').select('id,business_date,created_at,category,amount,note').gte('business_date',reportFrom).lte('business_date',reportTo).order('created_at',{ascending:true})
      ]);
      if(o.error) throw o.error; if(e.error) throw e.error;
      const orders=o.data||[]; const items=orders.length ? await supabase.from('bunpop_order_items').select('order_id,name,qty,unit_price').in('order_id',orders.map((x:any)=>x.id)) : {data:[],error:null};
      if(items.error) throw items.error;
      setReportData({orders,expenses:e.data||[],items:items.data||[]});
    } catch(err:any) { setReportError(err.message || 'Could not load report.'); }
    finally { setReportLoading(false); }
  }

  function printA4Report() { document.body.classList.add('print-a4'); window.addEventListener('afterprint', () => document.body.classList.remove('print-a4'), { once: true }); window.print(); }

  function exportReport() {
    const rows=[['Type','Date','Reference','Customer/Category','Item/Note','Quantity','Amount','Payment status'],
      ...reportData.orders.map(o=>['Order',o.business_date,o.order_number||o.id,o.customer_name||'', '', '',o.net,o.payment_status]),
      ...reportData.items.map(i=>['Item','','', '',i.name,i.qty,i.unit_price,'']),
      ...reportData.expenses.map(e=>['Expense',e.business_date,e.id,e.category,e.note||'','',e.amount,''])];
    const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'})); const a=document.createElement('a'); a.href=url; a.download=`bunpop-report-${reportFrom}-to-${reportTo}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  const reportPaid=reportData.orders.filter(o=>o.payment_status==='paid').reduce((n,o)=>n+Number(o.net||0),0);
  const reportPending=reportData.orders.filter(o=>o.payment_status==='pending').reduce((n,o)=>n+Number(o.net||0),0);
  const reportExpense=reportData.expenses.reduce((n,e)=>n+Number(e.amount||0),0);
  const reportItems=[...reportData.items.reduce((m:any,i:any)=>m.set(i.name,(m.get(i.name)||0)+Number(i.qty||0)),new Map<string,number>()).entries()].sort((a:any,b:any)=>b[1]-a[1]);

  async function saveExpense() {
    if (!supabase) return;
    if (!Number.isFinite(+amt) || +amt <= 0) { setMsg('Enter a valid expense amount.'); return; }
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw Error('Please sign in again.');
      const now = new Date();
      const bd = getBusinessDate(now);
      const { error } = await supabase.from('bunpop_expenses').insert({
        id: crypto.randomUUID(), business_date: bd, category: cat, amount: +amt, note: note || null, created_by: user.id
      });
      if (error) throw error;
      setAmt(''); setNote(''); setMsg('Expense saved.'); await loadExpenses();
    } catch (e: any) { setMsg(e.message); }
    finally { setBusy(false); }
  }

  if (menuMode) {
    const menuSubtotal = menuCart.reduce((sum, line) => sum + line.p.price * line.q, 0);
    const parcelCharge = menuTakeaway ? 7 : 0;
    const menuTotal = menuSubtotal + parcelCharge;
    const addMenuItem = (p:P) => setMenuCart(current => {
      const found = current.find(line => line.p.id === p.id);
      return found ? current.map(line => line.p.id === p.id ? {...line,q:line.q+1} : line) : [...current,{p,q:1}];
    });
    const changeMenuQty = (id:string, delta:number) => setMenuCart(current => current.map(line => line.p.id === id ? {...line,q:line.q+delta} : line).filter(line => line.q > 0));
    async function submitMenuOrder(e:React.FormEvent) {
      e.preventDefault();
      if (!supabase || !menuCart.length) return;
      setMenuBusy(true); setMenuConfirmation('');
      const orderNumber = 'BP-' + Date.now().toString().slice(-7);
      const items = menuCart.map(line => ({id:line.p.id,name:line.p.name,kind:line.p.kind,qty:line.q,unit_price:line.p.price,line_total:line.q*line.p.price}));
      if (parcelCharge) items.push({id:'takeaway-parcel-charge',name:'Takeaway parcel charge',kind:'charge',qty:1,unit_price:7,line_total:7} as any);
      const upiUri='upi://pay?pa=9196bunqr@fbl&pn=BUN%20POP&am='+menuTotal.toFixed(2)+'&cu=INR&tn='+encodeURIComponent(orderNumber);
      const {data,error} = await supabase.from('bunpop_web_orders').insert({order_number:orderNumber,customer_name:menuCustomer.trim()||'Guest',customer_phone:menuPhone.trim()||null,items,total:menuTotal,status:'new',order_type:menuTakeaway?'takeaway':'dine_in',kitchen_status:'new',payment_status:'pending'}).select('id,created_at').single();
      if (error) setMenuConfirmation('We could not submit your order. Please try again or ask our BunPop team.');
      else {setMenuOrder({id:data.id,orderNumber,upiUri,total:menuTotal,createdAt:data.created_at,orderType:menuTakeaway?'takeaway':'dine_in'});setMenuStage('payment');window.location.href=upiUri;}
      setMenuBusy(false);
    }
    const publicMenuUrl = window.location.origin + window.location.pathname + '?menu=1';
    const mapUrl = 'https://maps.app.goo.gl/QSkPaptMVGZaBw1N6?g_st=ac';
    async function confirmMenuPayment(){
      if(!supabase||!menuOrder||menuPaymentBusy)return;setMenuPaymentBusy(true);
      const paidAt=new Date().toISOString();
      const {data:confirmed,error}=await supabase.rpc('confirm_bunpop_web_order_payment',{p_order_id:menuOrder.id});
      if(error||!confirmed){setMenuConfirmation('We could not confirm your payment status. Please show your UPI success screen to our team.');setMenuPaymentBusy(false);return;}
      setMenuOrder((o:any)=>({...o,paidAt}));setMenuStage('preparing');setMenuPaymentBusy(false);
    }
    const selectedCount=menuCart.reduce((n,l)=>n+l.q,0);
    const remaining=Math.max(0,240-Math.floor((menuNow-new Date(menuOrder?.paidAt||menuOrder?.createdAt||Date.now()).getTime())/1000));
    const clock=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
    if(menuStage==='payment') return <main className="bunpop-public-menu menu-status-page"><header className="public-menu-header"><img src="/images/bunpop-mark.svg" alt="BunPop"/><b>SECURE UPI PAYMENT</b></header><section className="menu-status-card"><div className="menu-status-icon">₹</div><small>ORDER #{menuOrder?.orderNumber}</small><h1>Complete your payment</h1><strong className="menu-status-amount">{money(menuOrder?.total||0)}</strong><p>Your UPI app should open automatically. If it did not, tap below to choose a payment app.</p><button className="public-submit" onClick={()=>window.location.href=menuOrder?.upiUri}>Open UPI payment app</button><button className="menu-paid-button" disabled={menuPaymentBusy} onClick={confirmMenuPayment}>{menuPaymentBusy?'Checking…':'I have completed the payment'}</button><small>Payment confirmation is customer-declared. Please ensure the UPI app shows Success before continuing.</small></section></main>;
    if(menuStage==='preparing') return <main className="bunpop-public-menu menu-status-page"><header className="public-menu-header"><img src="/images/bunpop-mark.svg" alt="BunPop"/><b>ORDER CONFIRMED</b></header><section className="menu-status-card preparing-card"><div className="preparing-bun">🥯</div><small>ORDER #{menuOrder?.orderNumber}</small><h1>{menuOrder?.orderType==='takeaway'?'Your parcel is getting ready!':'Your dessert is being freshly prepared!'}</h1><p>{menuOrder?.orderType==='takeaway'?'We’re carefully packing your BunPop treats so they’re ready to take away. Just a little more sweetness coming your way!':'Our team is preparing your dessert fresh with love, crunch and a generous cream filling. Please relax while we make your happy bite!'}</p><div className="prep-timer"><span>ESTIMATED PREPARATION</span><b>{clock}</b></div><div className="prep-track"><i/></div><p className="sweet-note">“A little patience, a lot of sweetness. Your happy bite is on its way!” 💗</p><small>We’ll let you know here as soon as your order is ready.</small></section></main>;
    if(menuStage==='ready') return <main className="bunpop-public-menu menu-status-page"><section className="menu-status-card ready-card"><div className="ready-check">✓</div><small>ORDER #{menuOrder?.orderNumber}</small><h1>{menuOrder?.orderType==='takeaway'?'Your parcel is ready!':'Your dessert is ready!'}</h1><p>{menuOrder?.orderType==='takeaway'?'Please collect your parcel and enjoy every delicious bite. Your BunPop happiness is packed and ready to go! 💗':'Your dessert is freshly prepared! Please enjoy it here while it’s warm, creamy and delicious. Happy cravings! 💗'}</p><div className="ready-bun-game"><span>🍞</span><span>✨</span><span>🍞</span></div><small>Taking you to our review page…</small></section></main>;
    return <main className="bunpop-public-menu">
      <header className="public-menu-header"><img src="/images/bunpop-mark.svg" alt="BunPop"/><span>BITE. CRUNCH. CREAM.</span><b>🟢 PURE VEG</b></header>
      <section className="public-menu-hero menu-compact-hero"><div><small>SIGNATURE TREATS · PURE VEG</small><h1>Bite. Crunch. Cream.</h1><p>Pick your favourites. Freshly made with love.</p></div></section>
      <div className="menu-sticky-cart"><div><b>{selectedCount} selected</b><span>{money(menuTotal)}</span></div><small>{menuCart.length?menuCart.map(l=>`${l.p.name} ×${l.q}`).join(' · '):'Your selected items will appear here'}</small></div><section className="public-menu-section menu-compact-section"><div className="public-menu-heading"><div><h2>BunPop Cream Buns &amp; Cream Pops</h2><p>Explore our freshly filled cream buns and delicious cream pops</p></div></div><div className="public-menu-grid">
        {buns.map(p=><article className={`public-menu-product ${menuCart.some(l=>l.p.id===p.id)?'selected-product':''}`} key={p.id}><div className="menu-product-image-wrap"><img src={p.image} alt={p.name}/>{menuCart.some(l=>l.p.id===p.id)&&<b className="menu-qty-badge">{menuCart.find(l=>l.p.id===p.id)?.q}</b>}</div><div><h3>{p.name}</h3><b>{money(p.price)}</b><div className="menu-product-actions"><button onClick={()=>changeMenuQty(p.id,-1)} disabled={!menuCart.some(l=>l.p.id===p.id)}>−</button><button onClick={()=>addMenuItem(p)}>＋ Add</button></div></div></article>)}
      </div></section>
      <section className="public-menu-section pops-menu-section menu-compact-section"><div className="public-menu-heading"><div><h2>Pista Kunafa Pops</h2><p>4 pieces · Rich pista cream · Crunchy kunafa</p></div></div><div className="public-menu-grid pops-menu-grid">
        {pops.map(p=><article className={`public-menu-product ${menuCart.some(l=>l.p.id===p.id)?'selected-product':''}`} key={p.id}><div className="menu-product-image-wrap"><div className="public-pop-image" style={{backgroundImage:`url(${p.image})`,backgroundPosition:p.imagePosition}}/>{menuCart.some(l=>l.p.id===p.id)&&<b className="menu-qty-badge">{menuCart.find(l=>l.p.id===p.id)?.q}</b>}</div><div><h3>{p.name}</h3><b>{money(p.price)}</b><div className="menu-product-actions"><button onClick={()=>changeMenuQty(p.id,-1)} disabled={!menuCart.some(l=>l.p.id===p.id)}>−</button><button onClick={()=>addMenuItem(p)}>＋ Add</button></div></div></article>)}
      </div></section>
      <section className="public-menu-order menu-compact-order"><div className="public-menu-heading"><div><h2>Your order</h2><p>{selectedCount} items · {money(menuTotal)}</p></div></div>
        {menuCart.length ? <><div className="public-cart-lines">{menuCart.map(line=><div key={line.p.id}><span>{line.p.name}<small>{money(line.p.price)} each</small></span><div><button onClick={()=>changeMenuQty(line.p.id,-1)}>−</button><b>{line.q}</b><button onClick={()=>changeMenuQty(line.p.id,1)}>＋</button></div><strong>{money(line.p.price*line.q)}</strong></div>)}</div><div className="public-takeaway-choice"><label><input type="checkbox" checked={menuTakeaway} onChange={e=>setMenuTakeaway(e.target.checked)}/> Takeaway / parcel <span>+ ₹7</span></label></div><div className="public-cart-total"><span>Subtotal</span><b>{money(menuSubtotal)}</b></div>{menuTakeaway && <div className="public-cart-total parcel-line"><span>Takeaway parcel charge</span><b>{money(7)}</b></div>}<div className="public-cart-total grand-total"><span>Total</span><b>{money(menuTotal)}</b></div>
          <form className="public-checkout" onSubmit={submitMenuOrder}><label>Name (optional)<input value={menuCustomer} onChange={e=>setMenuCustomer(e.target.value)} maxLength={80} placeholder="Your name"/></label><label>Phone number (optional)<input value={menuPhone} onChange={e=>setMenuPhone(e.target.value)} maxLength={20} inputMode="tel" placeholder="For order updates"/></label><button className="public-submit" disabled={menuBusy}>{menuBusy?'Sending order…':'Place order'}</button></form></> : <p className="public-empty-cart">Add your favourites above to start an order.</p>}
        {menuConfirmation && <div className="public-order-confirmation">{menuConfirmation}</div>}
      </section>
      
      <footer className="public-menu-footer"><img src="/images/bunpop-mark.svg" alt="BunPop"/><p>BITE. CRUNCH. CREAM.</p><small>Made with love in Madhapur, Hyderabad.</small></footer>
    </main>;
  }

  if (tab === 'kitchen' && authorized) return <KitchenScreen rows={kitchenRows} loading={kitchenLoading} onRefresh={loadKitchenQueue} onReady={markKitchenReady} onSignOut={signOut}/>;

  if (displayMode) {
    if (!displayAuthenticated) return <div className="display-login-page">
      <form className="display-login-card" onSubmit={e => { e.preventDefault(); if (displayLogin.trim().toUpperCase() === 'DP01' && displayPin === '1234') { setDisplayAuthenticated(true); setDisplayError(''); } else setDisplayError('Incorrect display login.'); }}>
        <img src="/images/bunpop-mark.svg" alt="BunPop"/>
        <h1>Customer Display</h1><p>Sign in to start the BunPop counter screen.</p>
        <label>Display ID<input value={displayLogin} onChange={e=>setDisplayLogin(e.target.value)} placeholder="DP01" autoCapitalize="characters" required/></label>
        <label>Display password<input type="password" value={displayPin} onChange={e=>setDisplayPin(e.target.value)} placeholder="••••" inputMode="numeric" required/></label>
        {displayError && <div className="auth-error">{displayError}</div>}
        <button className="primary" type="submit">Open customer screen</button>
        <small>Customer-facing screen only · No order or store controls</small>
      </form>
    </div>;
    const creatives = [
      { title: 'Pista Kunafa', image: '/images/bunpop-pista-kunafa.webp?v=1' },
      { title: 'Blueberry', image: '/images/bunpop-blueberry.webp?v=1' },
      { title: 'Red Velvet', image: '/images/bunpop-red-velvet.webp?v=1' },
      { title: 'White Chocolate', image: '/images/bunpop-white-chocolate.webp?v=1' },
      { title: 'Chocolate', image: '/images/bunpop-chocolate.webp?v=1' }
    ];
    return <div className="customer-display">
      <div className="display-top"><img src="/images/bunpop-mark.svg" alt="BunPop"/><span>BITE. CRUNCH. CREAM.</span></div>
      <div className="display-stage">
        <section className="display-idle">
          <div className="display-creative-art display-signature-art"><img className="display-signature-image" src={creatives[creativeIndex].image} alt={`BunPop ${creatives[creativeIndex].title} promotional poster`}/></div>
          <div className="display-dots">{creatives.map((x,i)=><i key={i} className={i===creativeIndex?'active':''}/>)}</div>
          <div className="display-idle-footer"><div className="offline-game"><span>🍞</span><i>✦</i><i>✦</i></div><b>BOUNCE INTO HAPPINESS</b><small>Our BunPop is hopping while your treats are made!</small></div>
        </section>
        {displayData.mode === 'announcement' && <div className="display-overlay"><section className="display-thankyou display-order-announcement"><div className="display-eyebrow">NEW BUNPOP ORDER · {displayData.orderNumber}</div><h1>We’re preparing your treats! 💗</h1><div className="display-order-items">{(displayData.items || []).map((item:any,i:number)=><p key={i}><b>{item.qty} ×</b> {item.name}</p>)}</div><p>Thank you for choosing BunPop!</p></section></div>}
        {displayData.mode === 'kitchen_ready' && <div className="display-overlay"><section className="display-thankyou ready-customer-notice"><div className="display-eyebrow">ORDER UPDATE · {displayData.orderNumber}</div><div className="ready-check">✓</div><h1>Your BunPop order is ready!</h1><p>Please collect your freshly prepared treats at the counter.</p><div className="ready-bun-game"><span>🍞</span><span>✨</span><span>🍞</span></div></section></div>}
        {displayData.mode === 'payment' && <div className="display-overlay"><section className="display-payment">
          <div className="display-eyebrow">THANK YOU FOR CHOOSING BUNPOP</div><h1>Scan to pay 💗</h1>
          <div className="display-amount">{money(Number(displayData.amount || 0))}</div>
          {displayData.items?.length > 0 && <div className="display-payment-items"><strong>YOUR ORDER</strong>{displayData.items.map((item:any,i:number)=><div key={i}><span>{item.qty} × {item.name}</span></div>)}</div>}
          <img className="display-qr" src={`https://quickchart.io/qr?size=520&margin=2&text=${encodeURIComponent(displayData.upiUri || '')}`} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = `https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=18&data=${encodeURIComponent(displayData.upiUri || '')}`; }} alt="UPI payment QR"/>
          <h2>Scan with any UPI app</h2><p>Pay to BUN POP · 9196bunqr@fbl</p>
          <small>Please complete payment and show the confirmation to our team. 😊</small>
        </section></div>}
        {displayData.mode === 'thankyou' && <div className="display-overlay"><section className="display-thankyou">
          <div className="display-thankyou-heart">💗</div>
          <div className="display-eyebrow">PAYMENT RECEIVED · {displayData.orderNumber || 'THANK YOU'}</div>
          <h1>Thank you for choosing BunPop!</h1>
          <div className="display-thankyou-amount">{money(Number(displayData.amount || 0))}</div>
          <p>{displayData.message || 'A little sweetness goes a long way. See you again soon! 💕'}</p>
          <div className="display-thankyou-footer">BITE. CRUNCH. CREAM. ✨</div>
        </section></div>}
      </div>
      <div className="display-connection">Display connection: {displayConnection}</div><button className="display-exit" onClick={()=>{setDisplayAuthenticated(false);setDisplayPin('');setDisplayLogin('');}}>Lock display</button>
    </div>;
  }

  if (!sessionReady) return <div className="auth-page"><div className="auth-card"><h1>BunPop</h1><p>Checking secure owner access…</p></div></div>;

  if (!supabase || !authorized) return <div className="auth-page">
    <form className="auth-card" onSubmit={signIn}>
      <div className="auth-mark"><LockKeyhole size={25}/></div>
      <div className="eyebrow">BUNPOP STORE MANAGER</div>
      <h1>BunPop login</h1>
      <p>Sign in with your approved BunPop account.</p>
      {!supabase && <div className="auth-error">Supabase is not configured. Add the project URL and publishable key to the app environment.</div>}
      <label>Email address<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      {authError && <div className="auth-error">{authError}</div>}
      <button className="primary" type="submit" disabled={!supabase || authBusy}>{authBusy ? 'Signing in…' : 'Sign in securely'}</button>
      <small>Only users approved in BunPop Admin can access the store.</small>
    </form>
  </div>;

  return <div className="app">
    <header><div className="logo"><img src="/images/bunpop-mark.svg" alt="BunPop — Bite. Crunch. Cream."/></div>
      <div className="header-actions"><button className="sound-toggle" onClick={async()=>{const link=window.location.origin+window.location.pathname+'?display=1&key='+encodeURIComponent(displayKey);try{await navigator.clipboard.writeText(link);setDisplayLinkCopied(true);window.setTimeout(()=>setDisplayLinkCopied(false),2500);}catch{window.open(link,'_blank');}}}>{displayLinkCopied?'Display link copied':'Customer display ↗'}</button><span className="status"><Cloud size={15}/> Cloud connected</span><button className="sound-toggle" aria-pressed={paymentSoundEnabled} onClick={() => setPaymentSoundEnabled(v => !v)}>{paymentSoundEnabled ? '♪ Sound on' : '♪ Sound off'}</button><button className="logout" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
    </header>
    <nav>{[[ 'order', ShoppingBag, 'New Order'], ['orders', ShoppingBag, 'Orders'], ['kitchen', ShoppingBag, 'Kitchen'], ['dashboard', LayoutDashboard, 'Dashboard'], ['expenses', Wallet, 'Expenses'], ['reports', BarChart3, 'Reports'], ...(userRole === 'owner' ? [['users', LockKeyhole, 'Users']] : [])].map(([id, I, label]: any) =>
      <button className={tab === id ? 'sel' : ''} onClick={() => setTab(id)} key={id}><I size={18}/>{label}</button>)}</nav>
    <main>{msg && <div className="msg">{msg}<button onClick={() => setMsg('')}>×</button></div>}
      {tab === 'order' && <div className="layout"><section><div className="eyebrow">STORE COUNTER</div><h1>New order</h1><h2>Cream Buns</h2>
        <div className="products">{buns.map(p => <article key={p.id} className={quantityFor(p.id) ? 'in-cart' : ''}><div className="product-art"><img className="product-image-clear" src={p.image} alt={`${p.name} cream bun`} loading="eager" />{quantityFor(p.id) > 0 && <span className="item-count">{quantityFor(p.id)}</span>}</div><b>{p.name}</b><strong>{money(p.price)}</strong><button onClick={() => add(p)}><Plus size={16}/> {quantityFor(p.id) ? `Add · ${quantityFor(p.id)}` : 'Add'}</button></article>)}</div>
        <h2>Pista Kunafa Pops</h2><div className="combos">{pops.map(p => <article key={p.id} className={quantityFor(p.id) ? 'in-cart' : ''}><div className="combo-art" role="img" aria-label={p.name} style={{ backgroundImage: `url(${p.image})`, backgroundPosition: p.imagePosition }}>{quantityFor(p.id) > 0 && <span className="item-count">{quantityFor(p.id)}</span>}</div><b>{p.name}</b><strong>{money(p.price)}</strong><button onClick={() => add(p)}><Plus size={15}/> {quantityFor(p.id) ? `Add · ${quantityFor(p.id)}` : 'Add'}</button></article>)}</div>
        </section>
        <aside className="receipt"><div className="receipt-head"><img src="/images/bunpop-mark.svg" alt="BunPop"/><small>BITE. CRUNCH. CREAM.</small><b>ORDER RECEIPT</b></div><h2>Current bill</h2><label>Customer name (optional)<input value={customer} onChange={e => setCustomer(e.target.value)} placeholder="Customer name"/></label>
          {cart.length ? cart.map(x => <div className="line" key={x.p.id}><span>{x.p.name}<small>{money(x.p.price)} each</small></span><div><button onClick={() => setCart(c => c.map(y => y.p.id === x.p.id ? {...y, q:y.q-1} : y).filter(y => y.q>0))}><Minus/></button>{x.q}<button onClick={() => add(x.p)}><Plus/></button><button onClick={() => setCart(c => c.filter(y => y.p.id !== x.p.id))}><Trash2/></button></div><b>{money(x.p.price*x.q)}</b></div>) : <p className="empty">Add menu items to begin.</p>}
          <div className="total"><span>Items ({totalItems}) · Subtotal</span><b>{money(subtotal)}</b></div>{counterParcelCharge>0&&<div className="total"><span>Takeaway parcel charge</span><b>{money(7)}</b></div>}<div className="total"><span>Grand total</span><b>{money(counterTotal)}</b></div>
          <label className="counter-order-type">Order type<select value={counterOrderType} onChange={e=>setCounterOrderType(e.target.value as 'dine_in'|'takeaway')}><option value="dine_in">Dine-in</option><option value="takeaway">Takeaway / parcel (+ ₹7)</option></select></label><div className="checkout-options"><label>Payment method<select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as 'cash'|'upi'|'card')}><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option></select></label><label>Payment status<select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value as 'paid'|'pending')}><option value="paid">Paid</option><option value="pending">Pending</option></select></label></div><div className="receipt-thanks">Thank you for choosing BunPop!</div><p className="reward">Scratch card and reward processing will be enabled after the secure server-side reward rules are connected.</p>
          <button className="primary" disabled={!cart.length || busy} onClick={save}>{busy ? 'Saving…' : 'Save order'}</button><button className="print" onClick={() => window.print()}><Printer size={16}/> Print preview</button>
        </aside></div>}
      {tab === 'orders' && <><div className="eyebrow">ORDER HISTORY</div><h1>Orders</h1><div className="report-filters"><label>Business date<input type="date" value={orderDate} onChange={e => setOrderDate(e.target.value)}/></label><button className="refresh" onClick={loadOrders} disabled={ordersLoading}>{ordersLoading ? 'Loading…' : 'Refresh'}</button>{userRole === 'owner' && <button className="danger-small" onClick={resetAllOrders} disabled={ordersLoading}>Reset all orders</button>}</div><section className="history"><div className="table-wrap"><table><thead><tr><th>Order / Customer</th><th>Amount</th><th>Payment</th><th>Action</th></tr></thead><tbody>{orderRows.map(o=><tr key={o.id}><td><b>{o.order_number}</b><small>{o.customer_name || 'Walk-in'} · {o.created_at ? new Date(o.created_at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}) : ''}</small></td><td>{money(Number(o.net||0))}</td><td>{String(o.payment_method).toUpperCase()} · {String(o.payment_status).toUpperCase()}</td><td>{userRole === 'owner' && o.payment_status === 'pending' ? <button className="refresh" onClick={() => markPaid(o)}>Confirm payment</button> : '—'} {userRole === 'owner' && <button className="danger-small" onClick={() => deleteOrder(o)}>Delete</button>}</td></tr>)}</tbody></table></div>{!ordersLoading && !orderRows.length && <p className="dash-empty">No counter orders recorded for this date.</p>}</section><div className="eyebrow" style={{marginTop:28}}>CUSTOMER QR MENU</div><h2>Online orders</h2><section className="history"><div className="table-wrap"><table><thead><tr><th>Order / Customer</th><th>Items</th><th>Total</th><th>Status / Action</th></tr></thead><tbody>{webOrderRows.map(o=><tr key={o.id}><td><b>{o.order_number}</b><small>{o.customer_name || 'Customer'}{o.customer_phone ? ' · '+o.customer_phone : ''} · {new Date(o.created_at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})}</small></td><td>{(o.items||[]).map((it:any)=>String(it.qty)+'× '+it.name).join(', ')}</td><td>{money(Number(o.total||0))}</td><td><b>{String(o.status).toUpperCase()}</b><div className="online-order-actions">{o.status==='new' && <button className="refresh" onClick={()=>updateWebOrderStatus(o,'accepted')}>Accept</button>}{o.status==='accepted' && <button className="refresh" onClick={()=>updateWebOrderStatus(o,'completed')}>Complete</button>}{!['completed','cancelled'].includes(o.status) && <button className="danger-small" onClick={()=>updateWebOrderStatus(o,'cancelled')}>Cancel</button>}</div></td></tr>)}</tbody></table></div>{!ordersLoading && !webOrderRows.length && <p className="dash-empty">No online orders yet.</p>}</section></>}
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
      {tab === 'expenses' && <><div className="eyebrow">COST CONTROL</div><h1>Expenses</h1><div className="form">
        <h2>Record new expense</h2>
        <label>Category<select value={cat} onChange={e => setCat(e.target.value)}>{['Ingredients','Packaging','Gas','Transport','Utilities','Other'].map(v => <option key={v}>{v}</option>)}</select></label>
        <label>Amount (₹)<input value={amt} onChange={e => setAmt(e.target.value)} inputMode="decimal"/></label><label>Note<input value={note} onChange={e => setNote(e.target.value)} placeholder="Optional details"/></label>
        <button className="primary" onClick={saveExpense} disabled={busy}>{busy ? 'Saving…' : 'Save expense'}</button></div>
        <section className="history"><div className="section-head"><h2>Expense history</h2><button className="refresh" onClick={loadExpenses} disabled={expenseLoading}>{expenseLoading?'Loading…':'Refresh'}</button></div>
        {expenseRows.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Category / Note</th><th>Amount</th></tr></thead><tbody>{expenseRows.map(e=><tr key={e.id}><td>{e.business_date}</td><td><b>{e.category}</b><small>{e.note||''}</small></td><td>{money(Number(e.amount))}{userRole === 'owner' && <button className="danger-small" onClick={() => deleteExpense(e)}>Delete</button>}</td></tr>)}</tbody></table></div> : <p className="dash-empty">{expenseLoading?'Loading expenses…':'No expenses loaded yet. Tap Refresh to view saved entries.'}</p>}</section></>}
      {tab === 'users' && userRole === 'owner' && <><div className="eyebrow">OWNER CONTROLS</div><h1>Staff access</h1><section className="history staff-panel"><h2>Add a staff login</h2><p className="dash-empty">Create the staff member’s login in Supabase Authentication first, then enter the same email here. Staff can view records and add orders or expenses, but cannot edit or delete saved records.</p><div className="staff-add"><label>Staff email address<input type="email" value={staffEmail} onChange={e=>setStaffEmail(e.target.value)} placeholder="staff@example.com"/></label><button className="primary" onClick={addStaff} disabled={busy || !staffEmail.trim()}>{busy?'Adding…':'Grant staff access'}</button></div><div className="section-head"><h2>Authorized users</h2><button className="refresh" onClick={loadStaff} disabled={staffLoading}>{staffLoading?'Loading…':'Refresh'}</button></div>{staffRows.length ? <div className="table-wrap"><table><thead><tr><th>Email</th><th>Role</th><th>Action</th></tr></thead><tbody>{staffRows.map(u=><tr key={u.user_id}><td>{u.email}</td><td>{u.role==='owner'?'Owner':'Staff'}</td><td>{u.role==='staff'?<button className="danger-small" onClick={()=>removeStaff(u.user_id)}>Remove access</button>:'Protected owner'}</td></tr>)}</tbody></table></div>:<p className="dash-empty">No users loaded yet.</p>}</section></>}
      {tab === 'reports' && <><div className="eyebrow">SALES & EXPENSES</div><h1>Final report</h1><div className="report-filters"><label>From<input type="date" value={reportFrom} onChange={e=>setReportFrom(e.target.value)}/></label><label>To<input type="date" value={reportTo} onChange={e=>setReportTo(e.target.value)}/></label><button className="primary" onClick={loadReport} disabled={reportLoading}>{reportLoading?'Loading…':'Generate report'}</button></div>
        {reportError&&<div className="auth-error">{reportError}</div>}
        <section className="report-sheet"><div className="report-brand"><img src="/images/bunpop-mark.svg" alt="BunPop"/><span>SALES & EXPENSE SUMMARY</span></div><p className="report-period">{reportFrom} to {reportTo}</p>
          <div className="report-metrics"><div><small>PAID SALES</small><b>{money(reportPaid)}</b></div><div><small>PENDING</small><b>{money(reportPending)}</b></div><div><small>EXPENSES</small><b>{money(reportExpense)}</b></div><div><small>NET AFTER EXPENSES</small><b>{money(reportPaid-reportExpense)}</b></div></div>
          <h2>Orders ({reportData.orders.length})</h2><div className="table-wrap"><table><thead><tr><th>Date / Order</th><th>Payment</th><th>Amount</th></tr></thead><tbody>{reportData.orders.map(o=><tr key={o.id}><td>{o.business_date}<small>{o.order_number||o.id.slice(0,8)} · {o.customer_name||'Walk-in'}</small></td><td>{o.payment_status}</td><td>{money(Number(o.net||0))}</td></tr>)}</tbody></table></div>
          <h2>Items sold</h2>{reportItems.length?<div className="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th></tr></thead><tbody>{reportItems.map(([name,qty]:any)=><tr key={name}><td>{name}</td><td>{qty}</td></tr>)}</tbody></table></div>:<p className="dash-empty">No items in this period.</p>}
          <h2>Expense details ({reportData.expenses.length})</h2>{reportData.expenses.length?<div className="table-wrap"><table><thead><tr><th>Date / Category</th><th>Note</th><th>Amount</th></tr></thead><tbody>{reportData.expenses.map(e=><tr key={e.id}><td>{e.business_date}<small>{e.category}</small></td><td>{e.note||'—'}</td><td>{money(Number(e.amount))}</td></tr>)}</tbody></table></div>:<p className="dash-empty">No expenses in this period.</p>}
        </section><div className="report-actions"><button className="refresh" onClick={exportReport}>Export CSV</button><button className="primary" onClick={printA4Report}>Print A4 report</button></div></>}
      {savedBill && <div className="bill-overlay" role="dialog" aria-modal="true" aria-label="BunPop customer bill">
        <section className="customer-bill" id="customer-bill">
          <div className="bill-top-ribbon">A LITTLE BOX OF HAPPINESS ✨</div>
          <div className="bill-brand"><img src="/images/bunpop-mark.svg" alt="BunPop logo and character"/><span>BITE. CRUNCH. CREAM.</span></div>
          <div className="bill-welcome"><span>YOUR SWEET ORDER IS READY!</span><h2>Thank you for popping by 💗</h2></div>
          {savedBill.paymentMethod === 'upi' && <div className="bill-qr bill-qr-top"><h3>SCAN & PAY WITH UPI</h3><img src={`https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=${encodeURIComponent(`upi://pay?pa=9196bunqr@fbl&pn=BUN%20POP&am=${Number(savedBill.items.reduce((sum:number,item:any)=>sum+Number(item.lineTotal||0),0)).toFixed(2)}&cu=INR&tn=${encodeURIComponent(savedBill.orderNumber)}`)}`} alt={`UPI QR code for ${money(savedBill.items.reduce((sum:number,item:any)=>sum+Number(item.lineTotal||0),0))}`}/><b>{money(savedBill.items.reduce((sum:number,item:any)=>sum+Number(item.lineTotal||0),0))}</b><small>Pay to BUN POP · 9196bunqr@fbl</small></div>}
          <div className="bill-meta"><span><small>ORDER NUMBER</small><b>{savedBill.orderNumber}</b></span><span><small>DATE & TIME</small><b>{new Date(savedBill.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})}</b></span></div>
          <p className="bill-customer">For: <b>{savedBill.customerName}</b></p>
          <div className="bill-items"><div className="bill-items-head"><span>YOUR TREATS</span><span>AMOUNT</span></div>
            {savedBill.items.map((item:any,i:number)=><div className="bill-item" key={i}><span><b>{item.name}</b><small>{item.qty} × {money(item.unitPrice)}</small></span><b>{money(item.lineTotal)}</b></div>)}
          </div>
          <div className={`bill-pay-section ${savedBill.paymentMethod === 'upi' ? 'has-upi' : 'cash-only'}`}>
            <div className="bill-pay-summary">
              <div className="bill-total"><span>TOTAL TO PAY</span><b>{money(savedBill.total)}</b></div>
              <div className="bill-payment"><span>PAYMENT</span><b>{savedBill.paymentMethod.toUpperCase()} · {savedBill.paymentStatus.toUpperCase()}</b></div>
            </div>

          </div>
          <div className="bill-sweet-note"><span>💌 A SWEET NOTE FROM BUNPOP</span><p>{savedBill.thankYou}</p></div>
          <div className="bill-footer">Baked with love. Served with a smile. 😊<br/>Come back for another happy bite! 🍩💞</div>
        </section>
        <div className="bill-actions bill-actions-stack">
          {!savedBill.confirmed && <button className="bill-back" onClick={backToEditOrder} disabled={busy}>← Back to Edit Order</button>}
          {savedBill.confirmed ? <button className="primary" onClick={()=>setSavedBill(null)}>Done · New order</button> : <button className="primary" onClick={confirmSaveOrder} disabled={busy}>{busy ? 'Saving…' : 'Confirm & Save Order'}</button>}
          <button className="print" onClick={()=>window.print()}><Printer size={16}/> Print bill</button>
        </div>
      </div>}
    </main><footer>BUNPOP STORE MANAGER <span>Fresh standalone starter</span></footer>
  </div>;
}
