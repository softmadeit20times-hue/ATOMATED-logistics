import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ArrowRight, Package, Globe2, ShieldCheck, Plane, Ship, Truck, Search, Menu, X, Calculator, MapPin, Clock3, Box, ChevronRight, LayoutDashboard, Users, ClipboardList, TrendingUp, Filter, Download, Plus, MoreHorizontal, RefreshCw } from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const money = n => new Intl.NumberFormat('en-NG', { style:'currency', currency:'NGN', maximumFractionDigits:0 }).format(n);
const nav = ['Home','Track shipment','Get a quote','Book shipment','Admin dashboard'];

export default function App() {
  const [page,setPage] = useState('Home');
  const [mobile,setMobile] = useState(false);
  const [tracking,setTracking] = useState('');
  const [trackingResult,setTrackingResult] = useState(null);
  const [form,setForm] = useState({sender_name:'',email:'',phone:'',origin:'',destination:'',weight:'',service:'Standard',description:''});
  const [quote,setQuote] = useState({origin:'',destination:'',weight:'2',service:'Standard'});
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [adminSearch,setAdminSearch] = useState('');
  const [adminFilter,setAdminFilter] = useState('All shipments');
  const [adminRows,setAdminRows] = useState([
    {id:'ATM-0001248',customer:'Amina Yusuf',route:'Kano, NG → Lagos, NG',service:'Standard',date:'08 Dec 2026',status:'In transit',amount:'₦28,500'},
    {id:'ATM-0001247',customer:'Northstar Stores',route:'Lagos, NG → London, UK',service:'Air freight',date:'08 Dec 2026',status:'Pending',amount:'₦184,000'},
    {id:'ATM-0001246',customer:'David Okafor',route:'Abuja, NG → Port Harcourt, NG',service:'Express',date:'07 Dec 2026',status:'Delivered',amount:'₦42,000'},
    {id:'ATM-0001245',customer:'Mira Textiles',route:'Kano, NG → Accra, GH',service:'Economy',date:'07 Dec 2026',status:'On hold',amount:'₦96,500'},
    {id:'ATM-0001244',customer:'Brightline Tech',route:'Lagos, NG → Dubai, UAE',service:'Air freight',date:'06 Dec 2026',status:'In transit',amount:'₦210,000'},
  ]);

  const estimate = useMemo(() => {
    const rate = quote.service === 'Express' ? 3500 : quote.service === 'Economy' ? 1200 : 2000;
    return Math.max(0, Number(quote.weight)||0) * rate;
  },[quote]);
  const update = (setter,key,value) => setter(old=>({...old,[key]:value}));

  async function track() {
    setTrackingResult(null); setNotice('');
    if (!tracking.trim()) return;
    if (!supabase) { setNotice('Tracking will be available after the database is connected.'); return; }
    const {data,error} = await supabase.functions.invoke('track-shipment', { body: { tracking_number: tracking.trim().toUpperCase() } });
    if (error) setNotice('Could not check tracking right now. Please try again.');
    else if (!data) setNotice('No shipment was found for that tracking number.');
    else setTrackingResult(data);
  }

  async function book(e) {
    e.preventDefault(); setNotice('');
    if (!supabase) { setNotice('Booking is in preview mode. Connect Supabase to accept real shipment requests.'); return; }
    setBusy(true);
    const {error} = await supabase.functions.invoke('create-booking', { body: {
      sender_name:form.sender_name, sender_email:form.email, sender_phone:form.phone,
      origin:form.origin, destination:form.destination, weight_kg:Number(form.weight),
      service:form.service, description:form.description
    }});
    setBusy(false);
    setNotice(error ? 'We could not save your booking. Please check your details and try again.' : 'Booking request received. Our team will contact you to confirm the shipment.');
    if (!error) setForm({sender_name:'',email:'',phone:'',origin:'',destination:'',weight:'',service:'Standard',description:''});
  }

  const go = p => {setPage(p);setMobile(false);setNotice('');};
  return <div className="app">
    <div className="topline">NIGERIA HEADQUARTERS <span>·</span> LOCAL & INTERNATIONAL DELIVERY</div>
    <header className="header wrap">
      <button className="brand" onClick={()=>go('Home')} aria-label="ATOMATED home"><span className="brand-icon"><Package size={23}/></span><span>ATOMATED<small>LOGISTICS</small></span></button>
      <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>go(n)} key={n}>{n}</button>)}</nav>
      <button className="nav-cta" onClick={()=>go('Book shipment')}>Ship a package <ArrowRight size={16}/></button>
      <button className="menu" onClick={()=>setMobile(!mobile)} aria-label="Toggle navigation">{mobile?<X/>:<Menu/>}</button>
    </header>
    {mobile&&<div className="mobile-nav">{nav.map(n=><button key={n} onClick={()=>go(n)}>{n}</button>)}</div>}

    {page==='Home' && <>
      <section className="hero">
        <div className="hero-bg"></div><div className="wrap hero-content">
          <div className="eyebrow"><span></span> SHIPPING WITHOUT BOUNDARIES</div>
          <h1>Your world.<br/><em>Our delivery.</em></h1>
          <p className="hero-copy">Move goods with confidence. ATOMATED connects people and businesses across Nigeria and around the world with dependable logistics.</p>
          <div className="hero-actions"><button className="primary" onClick={()=>go('Book shipment')}>Book a shipment <ArrowRight size={17}/></button><button className="ghost" onClick={()=>go('Get a quote')}>Calculate shipping <Calculator size={17}/></button></div>
          <div className="hero-proof"><span><ShieldCheck size={17}/> Careful handling</span><span><Globe2 size={17}/> Global reach</span><span><Clock3 size={17}/> Clear updates</span></div>
        </div>
        <div className="hero-stamp"><Package size={23}/><span>FROM NIGERIA<br/><b>TO EVERYWHERE</b></span></div>
      </section>
      <section className="track-band"><div className="wrap track-inner"><div><div className="eyebrow dark">KNOW WHERE IT IS</div><h2>Track your shipment</h2><p>Enter your ATOMATED tracking reference for the latest available update.</p></div><div className="track-form"><input value={tracking} onChange={e=>setTracking(e.target.value)} placeholder="e.g. ATM-00001234"/><button className="primary" onClick={()=>{go('Track shipment');track();}}>Track package <Search size={17}/></button></div></div></section>
      <section className="wrap services section"><div className="section-head"><div><div className="eyebrow dark">WHAT WE MOVE</div><h2>Logistics that moves<br/>business forward.</h2></div><p>Flexible delivery options designed around your cargo, timeline and destination.</p></div><div className="service-grid">
        <Service icon={<Truck/>} title="Local delivery" desc="Reliable pickup and delivery across Nigerian cities."/>
        <Service icon={<Plane/>} title="Air freight" desc="Time-conscious shipping for international destinations."/>
        <Service icon={<Ship/>} title="Sea freight" desc="Practical cargo solutions for larger consignments."/>
      </div></section>
      <section className="why"><div className="wrap why-inner"><div><div className="eyebrow">THE ATOMATED STANDARD</div><h2>Every shipment<br/>deserves <em>care.</em></h2></div><div className="why-points"><p><ShieldCheck/> <span><b>Handled with care</b><small>Clear processes from pickup to delivery.</small></span></p><p><Globe2/><span><b>Connected destinations</b><small>One logistics partner for local and global needs.</small></span></p><p><Clock3/><span><b>Updates that matter</b><small>Shipment visibility as your delivery progresses.</small></span></p></div></div></section>
    </>}

    {page==='Admin dashboard' && <AdminDashboard
      client={supabase}
      rows={adminRows} setRows={setAdminRows}
      search={adminSearch} setSearch={setAdminSearch}
      filter={adminFilter} setFilter={setAdminFilter}
    />}

    {page==='Track shipment' && <section className="wrap page"><div className="eyebrow dark">SHIPMENT VISIBILITY</div><h1>Track a package.</h1><p className="lead">Use the tracking number provided when your shipment is confirmed.</p><div className="panel"><label>Tracking number</label><div className="inline-form"><input value={tracking} onChange={e=>setTracking(e.target.value)} placeholder="ATM-00001234"/><button className="primary" onClick={track}>Find shipment <Search size={16}/></button></div>{notice&&<p className="notice">{notice}</p>}{trackingResult&&<div className="result"><span className="status">{trackingResult.status}</span><h3>{trackingResult.tracking_number}</h3><div className="route"><b>{trackingResult.origin}</b><ArrowRight/><b>{trackingResult.destination}</b></div><small>Last updated: {new Date(trackingResult.updated_at).toLocaleString()}</small></div>}</div></section>}

    {page==='Get a quote' && <section className="wrap page"><div className="eyebrow dark">PLAN YOUR DELIVERY</div><h1>Get a shipping estimate.</h1><p className="lead">An indicative estimate to help plan your shipment. Final rates require route and parcel verification.</p><div className="panel form-grid"><Field label="Pickup city / country"><input value={quote.origin} onChange={e=>update(setQuote,'origin',e.target.value)} placeholder="e.g. Kano, Nigeria"/></Field><Field label="Destination city / country"><input value={quote.destination} onChange={e=>update(setQuote,'destination',e.target.value)} placeholder="e.g. London, UK"/></Field><Field label="Weight (kg)"><input type="number" min="0.1" value={quote.weight} onChange={e=>update(setQuote,'weight',e.target.value)}/></Field><Field label="Service"><select value={quote.service} onChange={e=>update(setQuote,'service',e.target.value)}><option>Standard</option><option>Express</option><option>Economy</option></select></Field><div className="estimate"><small>INDICATIVE ESTIMATE · NGN</small><strong>{money(estimate)}</strong><span>Illustrative only. Not a carrier quote; distance, dimensions, customs and surcharges are not yet calculated.</span></div><button className="primary" onClick={()=>{setForm(f=>({...f,origin:quote.origin,destination:quote.destination,weight:quote.weight,service:quote.service}));go('Book shipment');}}>Continue to booking <ArrowRight size={17}/></button></div></section>}

    {page==='Book shipment' && <section className="wrap page"><div className="eyebrow dark">START A SHIPMENT</div><h1>Tell us what you're sending.</h1><p className="lead">Submit a request and our operations team can confirm availability, final pricing and pickup details.</p><form className="panel form-grid" onSubmit={book}>
      <Field label="Sender name"><input required value={form.sender_name} onChange={e=>update(setForm,'sender_name',e.target.value)} placeholder="Full name"/></Field><Field label="Email address"><input type="email" required value={form.email} onChange={e=>update(setForm,'email',e.target.value)} placeholder="you@example.com"/></Field>
      <Field label="Phone number"><input required value={form.phone} onChange={e=>update(setForm,'phone',e.target.value)} placeholder="+234..."/></Field><Field label="Package weight (kg)"><input type="number" min="0.1" step="0.1" required value={form.weight} onChange={e=>update(setForm,'weight',e.target.value)} placeholder="e.g. 3.5"/></Field>
      <Field label="Pickup location"><input required value={form.origin} onChange={e=>update(setForm,'origin',e.target.value)} placeholder="City, country"/></Field><Field label="Delivery destination"><input required value={form.destination} onChange={e=>update(setForm,'destination',e.target.value)} placeholder="City, country"/></Field>
      <Field label="Shipping service"><select value={form.service} onChange={e=>update(setForm,'service',e.target.value)}><option>Standard</option><option>Express</option><option>Economy</option></select></Field><Field label="Package description"><input value={form.description} onChange={e=>update(setForm,'description',e.target.value)} placeholder="General goods, documents..."/></Field>
      <button className="primary submit" disabled={busy}>{busy?'Submitting…':'Request shipment'} <ArrowRight size={17}/></button>{notice&&<p className="notice full">{notice}</p>}
    </form></section>}

    <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span className="brand-icon"><Package size={22}/></span><span>ATOMATED<small>LOGISTICS</small></span></div><p>Shipping without boundaries.</p><span>Headquartered in Nigeria · © {new Date().getFullYear()} ATOMATED Logistics</span></div></footer>
  </div>;
}
function Service({icon,title,desc}){return <article className="service-card"><div className="service-icon">{icon}</div><h3>{title}</h3><p>{desc}</p><span className="learn">Explore service <ChevronRight size={15}/></span></article>}
function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}



function AdminDashboard({client,rows,setRows,search,setSearch,filter,setFilter}) {
  const [session,setSession] = useState(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [authBusy,setAuthBusy] = useState(false);
  const [loading,setLoading] = useState(false);
  const [adminError,setAdminError] = useState('');
  const [live,setLive] = useState(false);
  const [statusNote,setStatusNote] = useState('');
  const filters = ['All shipments','Pending','Confirmed','Picked up','In transit','Out for delivery','Delivered','On hold','Cancelled'];

  useEffect(() => {
    if (!client) return;
    client.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = client.auth.onAuthStateChange((_event,next) => setSession(next));
    return () => subscription.unsubscribe();
  },[client]);

  const loadShipments = async () => {
    if (!client || !session) return;
    setLoading(true); setAdminError('');
    const {data,error} = await client.from('shipments')
      .select('id,tracking_number,sender_name,origin,destination,service,created_at,status,weight_kg')
      .order('created_at',{ascending:false}).limit(100);
    setLoading(false);
    if (error) {setAdminError('Could not load shipments. Confirm your staff account has an admin or operations role.');setLive(false);return;}
    setRows(data.map(r=>({
      id:r.tracking_number, dbId:r.id, customer:r.sender_name,
      route:`${r.origin} → ${r.destination}`, service:r.service,
      date:new Date(r.created_at).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),
      status:r.status.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase()),
      amount:'Quote pending', weight:r.weight_kg
    })));
    setLive(true);
  };

  useEffect(() => { if (session) loadShipments(); },[session]);

  const signIn = async e => {
    e.preventDefault(); if (!client) return;
    setAuthBusy(true); setAdminError('');
    const {error} = await client.auth.signInWithPassword({email,password});
    setAuthBusy(false);
    if (error) setAdminError('Sign-in failed. Check your email and password, and confirm your staff account has been created.');
    else setPassword('');
  };
  const signOut = async () => { await client?.auth.signOut(); setSession(null);setLive(false); };

  const updateStatus = async row => {
    if (!client || !row.dbId) return;
    const dbStatus = row.status.toLowerCase().replaceAll(' ','_');
    const order = ['pending','confirmed','picked_up','in_transit','out_for_delivery','delivered'];
    const next = order[(order.indexOf(dbStatus)+1)%order.length];
    const {error} = await client.from('shipments').update({status:next,updated_at:new Date().toISOString()}).eq('id',row.dbId);
    if (error) {setStatusNote('Status update was not saved. Check staff permissions.');return;}
    // The database trigger records the status change in shipment_events.
    setStatusNote(`${row.id} updated to ${next.replaceAll('_',' ')}.`);
    loadShipments();
  };

  const visible = rows.filter(r => (filter==='All shipments' || r.status.toLowerCase()===filter.toLowerCase()) &&
    (r.id+' '+r.customer+' '+r.route).toLowerCase().includes(search.toLowerCase()));

  if (!client) return <section className="admin-page"><div className="admin-wrap"><div className="admin-top"><div><div className="eyebrow dark">OPERATIONS CONTROL CENTRE</div><h1>Admin sign in.</h1><p>Connect the Supabase project to enable secure staff access.</p></div></div><div className="admin-panel"><h2>Database connection required</h2><p>Add your Supabase project URL and anon key to the website environment, then redeploy. No secret service-role key belongs in the browser.</p></div></div></section>;

  if (!session) return <section className="admin-page"><div className="admin-wrap admin-auth-wrap"><div className="admin-auth-card"><div className="admin-auth-icon"><ShieldCheck size={25}/></div><div className="eyebrow dark">SECURE OPERATIONS ACCESS</div><h1>Admin sign in.</h1><p>Use your authorized ATOMATED staff account to manage shipments.</p><form onSubmit={signIn}><label className="field"><span>Work email</span><input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="staff@atomatedlogistics.com"/></label><label className="field"><span>Password</span><input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label><button className="primary submit" disabled={authBusy}>{authBusy?'Signing in…':'Sign in securely'} <ArrowRight size={16}/></button></form>{adminError&&<p className="notice">{adminError}</p>}<small>Staff accounts must be created and assigned a role by a project administrator in Supabase. Public registration is disabled.</small></div></div></section>;

  return <section className="admin-page"><div className="admin-wrap">
    <div className="admin-top"><div><div className="eyebrow dark">OPERATIONS CONTROL CENTRE</div><h1>Admin dashboard.</h1><p>Signed in as {session.user.email}. Manage live shipment records.</p></div><div className="admin-actions"><span className="demo-label">{live?'LIVE DATABASE':'CONNECTING'}</span><button className="outline-btn" onClick={signOut}>Sign out</button><button className="primary" onClick={loadShipments}><RefreshCw size={15}/> Refresh</button></div></div>
    <div className="admin-notice"><ShieldCheck size={18}/><span><b>Protected area:</b> Shipment access is controlled by Supabase authentication and database row-level security.</span></div>
    {adminError&&<p className="notice">{adminError}</p>}{statusNote&&<p className="notice">{statusNote}</p>}
    <div className="admin-stats"><Stat icon={<ClipboardList/>} label="Loaded shipments" value={rows.length} note="Latest 100 records"/><Stat icon={<Clock3/>} label="Awaiting action" value={rows.filter(r=>r.status==='Pending').length} note="Pending requests"/><Stat icon={<Truck/>} label="In transit" value={rows.filter(r=>r.status==='In Transit').length} note="Active shipments"/><Stat icon={<TrendingUp/>} label="Delivered" value={rows.filter(r=>r.status==='Delivered').length} note="Completed shipments"/></div>
    <div className="admin-panel"><div className="admin-panel-head"><div><h2>Shipment management</h2><p>Search, filter and review real shipment requests.</p></div><button className="outline-btn" onClick={()=>{setFilter('All shipments');setSearch('')}}><Filter size={15}/> Reset filters</button></div>
      <div className="admin-toolbar"><div className="admin-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tracking ID, customer or route"/></div><select value={filter} onChange={e=>setFilter(e.target.value)}>{filters.map(f=><option key={f}>{f}</option>)}</select></div>
      <div className="table-scroll"><table className="ship-table"><thead><tr><th>TRACKING ID</th><th>CUSTOMER / ROUTE</th><th>SERVICE</th><th>BOOKED</th><th>WEIGHT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
      {visible.map(r=><tr key={r.dbId||r.id}><td><b>{r.id}</b></td><td><strong>{r.customer}</strong><small>{r.route}</small></td><td>{r.service}</td><td>{r.date}</td><td>{r.weight} kg</td><td><span className={'admin-status '+r.status.toLowerCase().replaceAll(' ','-')}>{r.status}</span></td><td><button className="row-action" onClick={()=>updateStatus(r)} disabled={!r.dbId}>Advance status</button></td></tr>)}
      {!loading&&visible.length===0&&<tr><td colSpan="7" className="empty-row">No shipments match your search.</td></tr>}
      </tbody></table></div><div className="table-foot">Showing {visible.length} of {rows.length} loaded records <span>{loading?'Loading…':'Changes are saved to Supabase.'}</span></div>
    </div>
    <div className="admin-panel mini-panel"><h2>Operations security</h2><p>Staff accounts and permissions are managed through Supabase Auth and the staff_roles table. Never share a service-role key with the browser.</p></div>
  </div></section>;
}
function Stat({icon,label,value,note}){return <article className="admin-stat"><div className="stat-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{note}</small></article>}
