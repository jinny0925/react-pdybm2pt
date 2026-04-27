import React, { useState, useMemo } from "react";

const USERS = [
  { id:"wife",    label:"연진 👩", emoji:"👩", color:"#F472B6" },
  { id:"husband", label:"혁주 👨", emoji:"👨", color:"#60A5FA" },
];
const DEFAULT_PINS = { wife:"1234", husband:"5678" };

const DEFAULT_EXPENSE_CATS = [
  { id:"food",      label:"🍚 식비",  color:"#FF6B6B" },
  { id:"transport", label:"🚇 교통",  color:"#4ECDC4" },
  { id:"shopping",  label:"🛍️ 쇼핑",  color:"#A855F7" },
  { id:"cafe",      label:"☕ 카페",  color:"#F59E0B" },
  { id:"health",    label:"💊 의료",  color:"#34D399" },
  { id:"housing",   label:"🏠 주거",  color:"#60A5FA" },
  { id:"education", label:"📚 교육",  color:"#FB923C" },
  { id:"leisure",   label:"🎮 여가",  color:"#E879F9" },
  { id:"etc_e",     label:"📦 기타",  color:"#94A3B8" },
];
const DEFAULT_INCOME_CATS = [
  { id:"salary",   label:"💼 월급",      color:"#34D399" },
  { id:"bonus",    label:"🎁 보너스",    color:"#F472B6" },
  { id:"side",     label:"💪 부수입",    color:"#60A5FA" },
  { id:"interest", label:"💰 이자/배당", color:"#FBBF24" },
  { id:"refund",   label:"↩️ 환급/환불",  color:"#A855F7" },
  { id:"etc_i",    label:"📦 기타",      color:"#94A3B8" },
];

const DEFAULT_ACCOUNTS = [
  { id:"kb_check",     name:"KB 국민 통장", type:"bank", balance:2450000,  color:"#FBBF24", user:"wife",    icon:"🏦" },
  { id:"nh_check",     name:"농협 통장",    type:"bank", balance:1800000,  color:"#34D399", user:"husband", icon:"🏦" },
  { id:"kb_card",      name:"KB 국민카드",  type:"card", balance:-340000,  color:"#F472B6", user:"wife",    icon:"💳" },
  { id:"samsung_card", name:"삼성카드",     type:"card", balance:-120000,  color:"#60A5FA", user:"husband", icon:"💳" },
  { id:"kakao_pay",    name:"카카오페이",   type:"pay",  balance:85000,    color:"#FFE812", user:"wife",    icon:"💛" },
  { id:"naver_pay",    name:"네이버페이",   type:"pay",  balance:32000,    color:"#03C75A", user:"husband", icon:"💚" },
  { id:"cash_wife",    name:"현금 (연진)",  type:"cash", balance:150000,   color:"#94A3B8", user:"wife",    icon:"💵" },
  { id:"cash_husband", name:"현금 (혁주)",  type:"cash", balance:80000,    color:"#94A3B8", user:"husband", icon:"💵" },
];

const DEFAULT_INVESTMENTS = [
  { id:"inv1", name:"삼성전자",    type:"stock", amount:1500000, user:"wife",    note:"100주",   color:"#F472B6" },
  { id:"inv2", name:"S&P500 ETF", type:"fund",  amount:800000,  user:"husband", note:"적립식",   color:"#60A5FA" },
  { id:"inv3", name:"공동 적금",   type:"saving",amount:3000000, user:"wife",    note:"부부 공동", color:"#34D399", shared:true },
  { id:"inv4", name:"비상금 적금", type:"saving",amount:500000,  user:"husband", note:"개인",     color:"#FBBF24" },
];

const PAYMENT_TYPE_LABELS = { cash:"💵 현금", card:"💳 카드", bank:"🏦 계좌", pay:"📱 간편페이" };
const INV_TYPES = { stock:"📈 주식", fund:"💼 펀드/ETF", saving:"🐷 저축/적금" };

const SAMPLE_RECORDS = [
  { id:1, type:"expense",  amount:65000,   category:"food",    memo:"마트 장보기", date:"2026-04-25", user:"wife",    shared:true,  secret:false, paymentAccountId:"kb_card"      },
  { id:2, type:"income",   amount:3200000, category:"salary",  memo:"월급",       date:"2026-04-01", user:"wife",    shared:false, secret:false, paymentAccountId:"kb_check"     },
  { id:3, type:"income",   amount:3800000, category:"salary",  memo:"월급",       date:"2026-04-01", user:"husband", shared:false, secret:false, paymentAccountId:"nh_check"     },
  { id:4, type:"expense",  amount:1200000, category:"housing", memo:"월세",       date:"2026-04-02", user:"wife",    shared:true,  secret:false, paymentAccountId:"kb_check"     },
  { id:5, type:"expense",  amount:45000,   category:"shopping",memo:"옷 구매",    date:"2026-04-20", user:"wife",    shared:false, secret:false, paymentAccountId:"kakao_pay"    },
  { id:6, type:"expense",  amount:8000,    category:"cafe",    memo:"스타벅스",   date:"2026-04-22", user:"husband", shared:false, secret:false, paymentAccountId:"naver_pay"    },
  { id:7, type:"expense",  amount:150000,  category:"leisure", memo:"데이트",     date:"2026-04-19", user:"husband", shared:true,  secret:false, paymentAccountId:"samsung_card" },
  { id:8, type:"expense",  amount:80000,   category:"etc_e",   memo:"비밀 선물",  date:"2026-04-18", user:"wife",    shared:false, secret:true,  paymentAccountId:"cash_wife"    },
];

const TABS      = ["대시보드","내역","자산","저축/투자","설정"];
const TAB_ICONS = ["📊","📋","🏦","💰","⚙️"];
const MONTH     = "2026-04";
const ACCT_TYPES = { bank:"은행", card:"카드", pay:"간편페이", cash:"현금" };
const CAT_COLORS = ["#FF6B6B","#F59E0B","#34D399","#60A5FA","#A855F7","#F472B6","#FB923C","#4ECDC4","#FBBF24","#94A3B8"];

function fmt(n)      { return Math.abs(n).toLocaleString("ko-KR") + "원"; }
function getUser(id) { return USERS.find(u=>u.id===id)||USERS[0]; }
function uName(id)   { return id==="wife"?"연진":"혁주"; }
function Tag({ color, text }) {
  return <span style={{ fontSize:10, background:color+"28", color, borderRadius:4, padding:"2px 6px", marginLeft:4, fontWeight:700 }}>{text}</span>;
}

function PinScreen({ onLogin, pins, setPins }) {
  const [step,setStep]       = useState("select");
  const [selUser,setSelUser] = useState(null);
  const [input,setInput]     = useState("");
  const [confirm,setConfirm] = useState("");
  const [error,setError]     = useState("");
  const [shake,setShake]     = useState(false);
  const doShake = () => { setShake(true); setTimeout(()=>setShake(false),500); };
  const selectUser = u => { setSelUser(u);setInput("");setConfirm("");setError("");setStep(pins[u.id]?"pin":"setup"); };
  const pressKey = k => {
    if (k==="⌫") { step==="confirm"?setConfirm(c=>c.slice(0,-1)):setInput(i=>i.slice(0,-1)); setError(""); return; }
    if (step==="pin") {
      if (input.length>=4) return; const n=input+k; setInput(n);
      if (n.length===4) setTimeout(()=>{ if(n===pins[selUser.id]){onLogin(selUser.id);}else{setError("PIN이 틀렸어요.");doShake();setInput("");} },120);
    } else if (step==="setup") {
      if (input.length>=4) return; const n=input+k; setInput(n);
      if (n.length===4) setTimeout(()=>{setStep("confirm");setConfirm("");setError("");},200);
    } else if (step==="confirm") {
      if (confirm.length>=4) return; const n=confirm+k; setConfirm(n);
      if (n.length===4) setTimeout(()=>{ if(n===input){setPins(p=>({...p,[selUser.id]:n}));onLogin(selUser.id);}else{setError("PIN 불일치.");doShake();setInput("");setConfirm("");setStep("setup");} },120);
    }
  };
  const dots  = step==="confirm"?confirm:input;
  const titles = { pin:"PIN 4자리를 입력하세요", setup:"새 PIN 4자리를 설정하세요", confirm:"한 번 더 입력하세요" };
  const KEYS  = ["1","2","3","4","5","6","7","8","9","","0","⌫"];
  return (
    <div style={{ minHeight:"100vh", background:"#0b0b12", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"'Apple SD Gothic Neo',sans-serif", color:"#e8e8f0", padding:24 }}>
      <div style={{ fontSize:11, letterSpacing:3, color:"#A855F7", marginBottom:6 }}>COUPLE BUDGET</div>
      <div style={{ fontSize:26, fontWeight:900, marginBottom:step==="select"?36:28 }}>💑 우리 가계부</div>
      {step==="select" && (<>
        <div style={{ fontSize:15, color:"rgba(255,255,255,0.5)", marginBottom:28 }}>누가 사용할까요?</div>
        <div style={{ display:"flex", gap:20 }}>
          {USERS.map(u=>(
            <button key={u.id} onClick={()=>selectUser(u)} style={{ width:130, height:150, borderRadius:24, border:`2px solid ${u.color}44`, background:u.color+"0d", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
              <div style={{ fontSize:46 }}>{u.emoji}</div>
              <div style={{ fontSize:15, fontWeight:800, color:u.color }}>{uName(u.id)}</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", background:"rgba(255,255,255,0.06)", borderRadius:8, padding:"3px 10px" }}>{pins[u.id]?"🔐 PIN 입력":"🔑 PIN 설정"}</div>
            </button>
          ))}
        </div>
      </>)}
      {step!=="select" && selUser && (
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", width:"100%", maxWidth:280 }}>
          <div style={{ width:60, height:60, borderRadius:18, background:selUser.color+"22", border:`2px solid ${selUser.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, marginBottom:10 }}>{selUser.emoji}</div>
          <div style={{ fontSize:15, fontWeight:800, color:selUser.color, marginBottom:4 }}>{uName(selUser.id)}</div>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:26, textAlign:"center" }}>{titles[step]}</div>
          <div style={{ display:"flex", gap:14, marginBottom:8, ...(shake?{animation:"shake 0.4s"}:{}) }}>
            {[0,1,2,3].map(i=><div key={i} style={{ width:14, height:14, borderRadius:"50%", background:dots.length>i?selUser.color:"rgba(255,255,255,0.12)", border:`2px solid ${dots.length>i?selUser.color:"rgba(255,255,255,0.2)"}`, transition:"all 0.15s" }}/>)}
          </div>
          <div style={{ height:20, marginBottom:8, fontSize:12, color:"#FF6B6B", textAlign:"center" }}>{error}</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, width:"100%" }}>
            {KEYS.map((k,i)=><button key={i} onClick={()=>k!==""&&pressKey(k)} disabled={k===""} style={{ height:60, borderRadius:14, border:k==="⌫"?"1.5px solid rgba(255,100,100,0.3)":"1.5px solid rgba(255,255,255,0.07)", background:k===""?"transparent":k==="⌫"?"rgba(255,100,100,0.07)":"rgba(255,255,255,0.05)", color:k==="⌫"?"#FF6B6B":"#e8e8f0", fontSize:k==="⌫"?20:22, fontWeight:700, cursor:k===""?"default":"pointer" }}>{k}</button>)}
          </div>
          <button onClick={()=>{setStep("select");setInput("");setConfirm("");setError("");}} style={{ marginTop:22, background:"none", border:"none", color:"rgba(255,255,255,0.3)", cursor:"pointer", fontSize:13 }}>← 사용자 선택으로</button>
          {step==="pin"&&<button onClick={()=>{setStep("setup");setInput("");setError("");}} style={{ marginTop:8, background:"none", border:"none", color:"rgba(255,255,255,0.2)", cursor:"pointer", fontSize:12 }}>PIN 재설정</button>}
        </div>
      )}
      <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}`}</style>
    </div>
  );
}

export default function App() {
  const [pins,setPins]               = useState(DEFAULT_PINS);
  const [currentUser,setCurrentUser] = useState(null);
  if (!currentUser) return <PinScreen onLogin={uid=>setCurrentUser(uid)} pins={pins} setPins={setPins}/>;
  return <MainApp currentUser={currentUser} onLogout={()=>setCurrentUser(null)} pins={pins} setPins={setPins}/>;
}

function PaymentPicker({ accounts, currentUser, value, onChange }) {
  const initType = () => { const a=accounts.find(a=>a.id===value); return a?a.type:"card"; };
  const [payType,setPayType] = useState(initType);
  const mine = accounts.filter(a=>a.user===currentUser&&a.type===payType);
  return (
    <div>
      <div style={{ display:"flex", gap:6, marginBottom:8, flexWrap:"wrap" }}>
        {Object.entries(PAYMENT_TYPE_LABELS).map(([type,label])=>(
          <button key={type} onClick={()=>{ setPayType(type); const f=accounts.find(a=>a.user===currentUser&&a.type===type); if(f)onChange(f.id); }}
            style={{ padding:"6px 12px", borderRadius:16, border:`1.5px solid ${payType===type?"#A855F7":"rgba(255,255,255,0.1)"}`, background:payType===type?"rgba(168,85,247,0.18)":"transparent", color:payType===type?"#A855F7":"rgba(255,255,255,0.45)", cursor:"pointer", fontSize:12, fontWeight:700 }}>
            {label}
          </button>
        ))}
      </div>
      {mine.length===0
        ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", padding:"6px 0" }}>해당 타입의 계좌가 없어요.</div>
        : <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {mine.map(a=>(
              <button key={a.id} onClick={()=>onChange(a.id)}
                style={{ padding:"6px 12px", borderRadius:14, border:`1.5px solid ${value===a.id?a.color:"rgba(255,255,255,0.1)"}`, background:value===a.id?a.color+"22":"transparent", color:value===a.id?a.color:"rgba(255,255,255,0.45)", cursor:"pointer", fontSize:12, fontWeight:value===a.id?700:400 }}>
                {a.icon} {a.name}
              </button>
            ))}
          </div>
      }
    </div>
  );
}

function MainApp({ currentUser, onLogout }) {
  const [tab,setTab]               = useState(0);
  const [records,setRecords]       = useState(SAMPLE_RECORDS);
  const [accounts,setAccounts]     = useState(DEFAULT_ACCOUNTS);
  const [investments,setInvestments] = useState(DEFAULT_INVESTMENTS);
  const [expenseCats,setExpenseCats] = useState(DEFAULT_EXPENSE_CATS);
  const [incomeCats,setIncomeCats]   = useState(DEFAULT_INCOME_CATS);
  const [showForm,setShowForm]     = useState(false);
  const [formType,setFormType]     = useState("expense");
  const [editId,setEditId]         = useState(null);
  const [form,setForm]             = useState({ amount:"", category:"food", memo:"", date:"2026-04-27", shared:false, secret:false, paymentAccountId:"kb_card", autoCharge:false, chargeFromId:"", chargeAmount:"" });
  const [tForm,setTForm]           = useState({ amount:"", fromAccountId:"", toAccountId:"", memo:"", date:"2026-04-27" });
  const [editAccId,setEditAccId]   = useState(null);
  const [editAccVal,setEditAccVal] = useState({ name:"", balance:"", icon:"" });
  const [editInvId,setEditInvId]   = useState(null);
  const [editInvVal,setEditInvVal] = useState({ name:"", amount:"", note:"" });
  const [showInvForm,setShowInvForm] = useState(false);
  const [newInv,setNewInv]         = useState({ name:"", type:"stock", amount:"", note:"", shared:false, color:"#FBBF24" });
  const [newCat,setNewCat]         = useState({ label:"", color:CAT_COLORS[0] });
  const [newAcc,setNewAcc]         = useState({ name:"", type:"bank", balance:"", color:"#60A5FA", icon:"🏦" });
  const [settingTab,setSettingTab] = useState("category");
  const [settingCatType,setSettingCatType] = useState("expense");
  const [filterUser,setFilterUser] = useState("all");
  const [filterType,setFilterType] = useState("all");
  const [dashUser,setDashUser]     = useState("all");

  const user       = getUser(currentUser);
  const getAccount = id => accounts.find(a=>a.id===id);
  const handleLogout = () => { setShowForm(false); onLogout(); };
  const allCats = [...expenseCats, ...incomeCats];
  const findCat = id => allCats.find(c=>c.id===id) || { id, label:"📦 기타", color:"#94A3B8" };

  const visibleRecords = useMemo(()=>
    records.filter(r=>!(r.secret&&r.user!==currentUser)),
    [records,currentUser]
  );
  const monthlyAll    = visibleRecords.filter(r=>r.date.startsWith(MONTH));
  const monthlyExpInc = monthlyAll.filter(r=>r.type!=="transfer");

  const dashRecords = useMemo(()=>
    monthlyExpInc.filter(r=>dashUser==="all"||r.user===dashUser),
    [monthlyExpInc,dashUser]
  );
  const dashIncome  = dashRecords.filter(r=>r.type==="income") .reduce((s,r)=>s+r.amount,0);
  const dashExpense = dashRecords.filter(r=>r.type==="expense").reduce((s,r)=>s+r.amount,0);
  const dashBalance = dashIncome - dashExpense;

  const totalIncome = monthlyExpInc.filter(r=>r.type==="income").reduce((s,r)=>s+r.amount,0);
  const incomeByUser = useMemo(()=>{
    const m={}; USERS.forEach(u=>{ m[u.id]=monthlyExpInc.filter(r=>r.type==="income"&&r.user===u.id).reduce((s,r)=>s+r.amount,0); }); return m;
  },[monthlyExpInc]);
  const sharedExp = monthlyExpInc.filter(r=>r.type==="expense"&&r.shared).reduce((s,r)=>s+r.amount,0);
  const expByUser = useMemo(()=>{
    const m={}; USERS.forEach(u=>{ m[u.id]=monthlyExpInc.filter(r=>r.type==="expense"&&!r.shared&&r.user===u.id).reduce((s,r)=>s+r.amount,0); }); return m;
  },[monthlyExpInc]);

  const dashAccounts = useMemo(()=>
    dashUser==="all" ? accounts : accounts.filter(a=>a.user===dashUser),
    [accounts,dashUser]
  );
  const dashBank = dashAccounts.filter(a=>a.type==="bank").reduce((s,a)=>s+a.balance,0);
  const dashPay  = dashAccounts.filter(a=>a.type==="pay") .reduce((s,a)=>s+a.balance,0);
  const dashCard = dashAccounts.filter(a=>a.type==="card").reduce((s,a)=>s+a.balance,0);
  const dashCash = dashAccounts.filter(a=>a.type==="cash").reduce((s,a)=>s+a.balance,0);

  const dashInvestments = useMemo(()=>
    dashUser==="all" ? investments : investments.filter(i=>i.user===dashUser||i.shared),
    [investments,dashUser]
  );
  const dashInvTotal = dashInvestments.filter(i=>i.type!=="saving").reduce((s,i)=>s+i.amount,0);
  const dashSavTotal = dashInvestments.filter(i=>i.type==="saving").reduce((s,i)=>s+i.amount,0);

  const catStats = useMemo(()=>
    expenseCats.map(cat=>({ cat, amount:dashRecords.filter(r=>r.type==="expense"&&r.category===cat.id).reduce((s,r)=>s+r.amount,0) }))
      .filter(x=>x.amount>0).sort((a,b)=>b.amount-a.amount),
    [dashRecords,expenseCats]
  );

  const accountUsage = useMemo(()=>{
    const m={};
    monthlyAll.filter(r=>r.type==="expense"&&r.paymentAccountId).forEach(r=>{ m[r.paymentAccountId]=(m[r.paymentAccountId]||0)+r.amount; });
    return m;
  },[monthlyAll]);

  const filteredRecords = useMemo(()=>
    visibleRecords.filter(r=>r.date.startsWith(MONTH))
      .filter(r=>filterUser==="all"||r.user===filterUser)
      .filter(r=>filterType==="all"||r.type===filterType)
      .sort((a,b)=>b.date.localeCompare(a.date)),
    [visibleRecords,filterUser,filterType]
  );

  const switchFormType = (t) => {
    setFormType(t); setEditId(null);
    setForm(f=>({ ...f, amount:"", memo:"", category: t==="income"?incomeCats[0].id:expenseCats[0].id, autoCharge:false, chargeFromId:"", chargeAmount:"" }));
    setShowForm(showForm&&formType===t?false:true);
  };

  const saveRecord = () => {
    if (!form.amount) return;
    const amount = Number(form.amount);
    const payAcc = getAccount(form.paymentAccountId);
    const isPay  = payAcc?.type === "pay";
    const useAutoCharge = isPay && form.autoCharge && form.chargeFromId && form.chargeAmount;

    if (editId) {
      setRecords(p=>p.map(r=>r.id===editId?{...r,...form,amount,autoCharge:undefined,chargeFromId:undefined,chargeAmount:undefined}:r));
      setEditId(null);
      setForm(f=>({...f,amount:"",memo:"",autoCharge:false,chargeFromId:"",chargeAmount:""}));
      setShowForm(false);
      return;
    }

    if (useAutoCharge) {
      const chargeAmt = Number(form.chargeAmount);
      const now = Date.now();
      const transferRec = { id:now, type:"transfer", amount:chargeAmt, memo:`${payAcc.name} 충전`, date:form.date, user:currentUser, fromAccountId:form.chargeFromId, toAccountId:form.paymentAccountId };
      const mainRec = { id:now+1, type:formType, amount, category:form.category, memo:form.memo, date:form.date, user:currentUser, shared:form.shared, secret:form.secret, paymentAccountId:form.paymentAccountId };
      setRecords(p=>[mainRec, transferRec, ...p]);
      setAccounts(p=>p.map(a=>{
        if (a.id === form.chargeFromId)     return { ...a, balance: a.balance - chargeAmt };
        if (a.id === form.paymentAccountId) {
          const delta = chargeAmt + (formType==="income" ? amount : -amount);
          return { ...a, balance: a.balance + delta };
        }
        return a;
      }));
    } else {
      setRecords(p=>[{ id:Date.now(), type:formType, amount, category:form.category, memo:form.memo, date:form.date, user:currentUser, shared:form.shared, secret:form.secret, paymentAccountId:form.paymentAccountId }, ...p]);
    }

    setForm(f=>({...f,amount:"",memo:"",autoCharge:false,chargeFromId:"",chargeAmount:""}));
    setShowForm(false);
  };

  const deleteRecord = id => setRecords(p=>p.filter(r=>r.id!==id));
  const startEdit = r => {
    setFormType(r.type);
    setForm({ amount:String(r.amount), category:r.category||"food", memo:r.memo||"", date:r.date, shared:r.shared||false, secret:r.secret||false, paymentAccountId:r.paymentAccountId||"", autoCharge:false, chargeFromId:"", chargeAmount:"" });
    setEditId(r.id); setShowForm(true); setTab(1);
  };

  const transferableAccounts = accounts.filter(a => a.type === "bank" || a.type === "pay");
  const addTransfer = () => {
    if (!tForm.amount||!tForm.fromAccountId||!tForm.toAccountId) return;
    const amt=Number(tForm.amount);
    setRecords(p=>[{id:Date.now(),type:"transfer",amount:amt,memo:tForm.memo||"자금 이동",date:tForm.date,user:currentUser,fromAccountId:tForm.fromAccountId,toAccountId:tForm.toAccountId},...p]);
    setAccounts(p=>p.map(a=>a.id===tForm.fromAccountId?{...a,balance:a.balance-amt}:a.id===tForm.toAccountId?{...a,balance:a.balance+amt}:a));
    setTForm({amount:"",fromAccountId:"",toAccountId:"",memo:"",date:"2026-04-27"}); setShowForm(false);
  };
  const addInvestment = () => {
    if (!newInv.name||!newInv.amount) return;
    setInvestments(p=>[{id:"inv_"+Date.now(),...newInv,amount:Number(newInv.amount),user:currentUser},...p]);
    setNewInv({name:"",type:"stock",amount:"",note:"",shared:false,color:"#FBBF24"}); setShowInvForm(false);
  };

  const card  = (x={}) => ({ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:16, marginBottom:12, ...x });
  const lbl   = { fontSize:11, color:"rgba(255,255,255,0.4)", letterSpacing:1, textTransform:"uppercase", marginBottom:8 };
  const inp   = { width:"100%", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:"10px 13px", color:"#fff", fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"inherit" };
  const sel   = { ...inp, appearance:"none" };
  const sBtn  = (active,color="#A855F7") => ({ padding:"7px 12px", borderRadius:20, border:`1.5px solid ${active?color:"rgba(255,255,255,0.1)"}`, background:active?color+"22":"transparent", color:active?color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:12, fontWeight:active?700:400 });

  const DashTabs = () => (
    <div style={{ display:"flex", gap:6, marginBottom:14 }}>
      {[{id:"all",label:"전체 👫"},{id:"wife",label:"연진 👩"},{id:"husband",label:"혁주 👨"}].map(f=>(
        <button key={f.id} onClick={()=>setDashUser(f.id)}
          style={{ flex:1, padding:"8px 0", borderRadius:20, border:`1.5px solid ${dashUser===f.id?(f.id==="wife"?"#F472B6":f.id==="husband"?"#60A5FA":"#A855F7"):"rgba(255,255,255,0.1)"}`, background:dashUser===f.id?(f.id==="wife"?"rgba(244,114,182,0.15)":f.id==="husband"?"rgba(96,165,250,0.15)":"rgba(168,85,247,0.15)"):"transparent", color:dashUser===f.id?(f.id==="wife"?"#F472B6":f.id==="husband"?"#60A5FA":"#A855F7"):"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:12, fontWeight:700 }}>
          {f.label}
        </button>
      ))}
    </div>
  );

  const currentCats = formType === "income" ? incomeCats : expenseCats;
  const currentPayAcc = getAccount(form.paymentAccountId);
  const showAutoCharge = currentPayAcc?.type === "pay" && !editId;

  return (
    <div style={{ minHeight:"100vh", background:"#0b0b12", color:"#e8e8f0", fontFamily:"'Apple SD Gothic Neo',sans-serif", display:"flex", flexDirection:"column", maxWidth:460, margin:"0 auto" }}>

      <div style={{ padding:"14px 16px 0", background:"linear-gradient(180deg,#11101e,#0b0b12)", position:"sticky", top:0, zIndex:50, backdropFilter:"blur(12px)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:2, color:"#A855F7", marginBottom:2 }}>COUPLE BUDGET</div>
            <div style={{ fontSize:18, fontWeight:800 }}>💑 우리 가계부</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, background:user.color+"18", border:`1.5px solid ${user.color}44`, borderRadius:20, padding:"5px 12px" }}>
              <span style={{ fontSize:16 }}>{user.emoji}</span>
              <span style={{ fontSize:13, fontWeight:700, color:user.color }}>{uName(currentUser)}</span>
            </div>
            <button onClick={handleLogout} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:20, padding:"5px 12px", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:12 }}>🔒 전환</button>
          </div>
        </div>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:"0 14px 100px" }}>

        {tab===0 && (
          <>
            <div style={{ marginTop:14 }}><DashTabs/></div>
            <div style={card({ background:"linear-gradient(135deg,rgba(168,85,247,0.18),rgba(96,165,250,0.1))", border:"1px solid rgba(168,85,247,0.3)" })}>
              <div style={lbl}>{dashUser==="all"?"전체 수지":uName(dashUser)+" 수지"}</div>
              <div style={{ fontSize:30, fontWeight:900, color:dashBalance>=0?"#34D399":"#FF6B6B" }}>{dashBalance>=0?"+":"-"}{fmt(dashBalance)}</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginTop:12 }}>
                <div style={{ background:"rgba(52,211,153,0.1)", borderRadius:10, padding:10 }}>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:3 }}>수입</div>
                  <div style={{ fontSize:15, fontWeight:800, color:"#34D399" }}>+{fmt(dashIncome)}</div>
                </div>
                <div style={{ background:"rgba(255,107,107,0.1)", borderRadius:10, padding:10 }}>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:3 }}>지출</div>
                  <div style={{ fontSize:15, fontWeight:800, color:"#FF6B6B" }}>-{fmt(dashExpense)}</div>
                </div>
              </div>
            </div>

            {dashUser==="all" && (
              <div style={card()}>
                <div style={lbl}>수입 현황</div>
                {USERS.map(u=>{ const inc=incomeByUser[u.id]||0; const pct=totalIncome?(inc/totalIncome)*100:0; return (
                  <div key={u.id} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:4 }}>
                      <span style={{ color:u.color, fontWeight:700 }}>{uName(u.id)} {u.emoji}</span>
                      <span style={{ color:"#34D399", fontWeight:700 }}>+{fmt(inc)}</span>
                    </div>
                    <div style={{ height:6, background:"rgba(255,255,255,0.07)", borderRadius:3 }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:u.color, borderRadius:3, transition:"width 0.5s" }}/>
                    </div>
                  </div>
                );})}
              </div>
            )}

            {dashUser==="all" && (
              <div style={card()}>
                <div style={lbl}>지출 분류</div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                  <div style={{ background:"rgba(52,211,153,0.08)", borderRadius:10, padding:10, border:"1px solid rgba(52,211,153,0.2)" }}>
                    <div style={{ fontSize:10, color:"#34D399", marginBottom:4 }}>🏠 공용</div>
                    <div style={{ fontSize:13, fontWeight:800 }}>{fmt(sharedExp)}</div>
                  </div>
                  {USERS.map(u=>(
                    <div key={u.id} style={{ background:u.color+"0d", borderRadius:10, padding:10, border:`1px solid ${u.color}33` }}>
                      <div style={{ fontSize:10, color:u.color, marginBottom:4 }}>{uName(u.id)}</div>
                      <div style={{ fontSize:13, fontWeight:800 }}>{fmt(expByUser[u.id]||0)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={card()}>
              <div style={lbl}>{dashUser==="all"?"자산 현황":uName(dashUser)+" 자산"}</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {[{label:"🏦 은행",value:dashBank,color:"#34D399"},{label:"📱 페이",value:dashPay,color:"#FBBF24"},{label:"💵 현금",value:dashCash,color:"#94A3B8"},{label:"💳 카드",value:dashCard,color:"#FF6B6B"}].map(({label,value,color})=>(
                  <div key={label} style={{ background:"rgba(255,255,255,0.04)", borderRadius:10, padding:"10px 8px", textAlign:"center" }}>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>{label}</div>
                    <div style={{ fontSize:13, fontWeight:800, color }}>{value<0?"-":""}{fmt(Math.abs(value))}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={card({ border:"1px solid rgba(251,191,36,0.2)" })}>
              <div style={lbl}>{dashUser==="all"?"저축/투자 현황":uName(dashUser)+" 저축/투자"}</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                <div style={{ background:"rgba(52,211,153,0.08)", borderRadius:10, padding:10, border:"1px solid rgba(52,211,153,0.2)" }}>
                  <div style={{ fontSize:10, color:"#34D399", marginBottom:4 }}>🐷 저축/적금</div>
                  <div style={{ fontSize:14, fontWeight:800, color:"#34D399" }}>{fmt(dashSavTotal)}</div>
                </div>
                <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:10, padding:10, border:"1px solid rgba(251,191,36,0.2)" }}>
                  <div style={{ fontSize:10, color:"#FBBF24", marginBottom:4 }}>📈 주식/펀드</div>
                  <div style={{ fontSize:14, fontWeight:800, color:"#FBBF24" }}>{fmt(dashInvTotal)}</div>
                </div>
              </div>
              {dashInvestments.map(inv=>(
                <div key={inv.id} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                  <span style={{ fontSize:14 }}>{inv.type==="saving"?"🐷":inv.type==="stock"?"📈":"💼"}</span>
                  <div style={{ flex:1 }}>
                    <span style={{ fontSize:13, fontWeight:600 }}>{inv.name}</span>
                    {inv.shared&&<Tag color="#34D399" text="공동"/>}
                  </div>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{uName(inv.user)}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:inv.color||"#FBBF24" }}>{fmt(inv.amount)}</span>
                </div>
              ))}
            </div>

            {catStats.length>0 && (
              <div style={card()}>
                <div style={lbl}>{dashUser==="all"?"카테고리 TOP":uName(dashUser)+" 카테고리"}</div>
                {catStats.slice(0,5).map(({cat,amount})=>(
                  <div key={cat.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <span style={{ fontSize:18 }}>{cat.label.split(" ")[0]}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:3 }}>
                        <span>{cat.label.split(" ").slice(1).join(" ")}</span>
                        <span style={{ color:cat.color, fontWeight:700 }}>{fmt(amount)}</span>
                      </div>
                      <div style={{ height:5, background:"rgba(255,255,255,0.07)", borderRadius:3 }}>
                        <div style={{ height:"100%", width:`${dashExpense?(amount/dashExpense)*100:0}%`, background:cat.color, borderRadius:3 }}/>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {monthlyAll.filter(r=>r.type==="transfer").length>0 && (
              <div style={card()}>
                <div style={lbl}>🔄 이번달 자금 이동</div>
                {monthlyAll.filter(r=>r.type==="transfer").map(r=>(
                  <div key={r.id} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                    <div style={{ fontSize:16 }}>🔄</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13 }}>{r.memo}</div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>{getAccount(r.fromAccountId)?.name} → {getAccount(r.toAccountId)?.name}</div>
                    </div>
                    <div style={{ fontSize:13, fontWeight:700, color:"#60A5FA" }}>{fmt(r.amount)}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab===1 && (
          <>
            <div style={{ display:"flex", gap:6, marginTop:14, marginBottom:6, flexWrap:"wrap" }}>
              {[{id:"all",label:"전체"},{id:"wife",label:"연진"},{id:"husband",label:"혁주"}].map(f=>(
                <button key={f.id} onClick={()=>setFilterUser(f.id)} style={sBtn(filterUser===f.id)}>{f.label}</button>
              ))}
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:12, flexWrap:"wrap" }}>
              {[{id:"all",label:"전체"},{id:"expense",label:"지출"},{id:"income",label:"수입"},{id:"transfer",label:"이체"}].map(f=>(
                <button key={f.id} onClick={()=>setFilterType(f.id)} style={sBtn(filterType===f.id,"#38BDF8")}>{f.label}</button>
              ))}
            </div>
            {!editId && (
              <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                {[{t:"expense",label:"❤️ 지출",color:"#FF6B6B"},{t:"income",label:"💚 수입",color:"#34D399"},{t:"transfer",label:"🔄 이체",color:"#60A5FA"}].map(({t,label,color})=>(
                  <button key={t} onClick={()=>switchFormType(t)}
                    style={{ flex:1, padding:"10px 0", borderRadius:11, border:`1.5px solid ${showForm&&formType===t&&!editId?color:"rgba(255,255,255,0.1)"}`, background:showForm&&formType===t&&!editId?color+"22":"rgba(255,255,255,0.04)", color:showForm&&formType===t&&!editId?color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:13, fontWeight:700 }}>{label}</button>
                ))}
              </div>
            )}

            {showForm && formType!=="transfer" && (
              <div style={{ ...card({ border:`1px solid ${formType==="income"?"#34D39944":"#FF6B6B44"}` }), marginBottom:12 }}>
                {editId&&<div style={{ fontSize:12, color:"#FBBF24", marginBottom:10, fontWeight:700 }}>✏️ 내역 수정 중</div>}
                <div style={{ marginBottom:10 }}><div style={lbl}>금액</div><input type="number" placeholder="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:10 }}>
                  <div style={lbl}>{formType==="income"?"수입 카테고리":"지출 카테고리"}</div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                    {currentCats.map(cat=>(
                      <button key={cat.id} onClick={()=>setForm({...form,category:cat.id})}
                        style={{ padding:"5px 10px", borderRadius:14, border:`1.5px solid ${form.category===cat.id?cat.color:"rgba(255,255,255,0.1)"}`, background:form.category===cat.id?cat.color+"22":"transparent", color:form.category===cat.id?cat.color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:12 }}>
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom:10 }}>
                  <div style={lbl}>{formType==="income"?"입금 수단":"결제 수단"}</div>
                  <PaymentPicker accounts={accounts} currentUser={currentUser} value={form.paymentAccountId} onChange={v=>setForm({...form,paymentAccountId:v,autoCharge:false})}/>
                </div>

                {showAutoCharge && (
                  <div style={{ marginBottom:10, padding:12, background:"rgba(251,191,36,0.06)", border:"1px solid rgba(251,191,36,0.3)", borderRadius:10 }}>
                    <button onClick={()=>setForm({...form,autoCharge:!form.autoCharge})}
                      style={{ width:"100%", padding:"8px", borderRadius:8, border:"none", background:form.autoCharge?"#FBBF24":"rgba(255,255,255,0.05)", color:form.autoCharge?"#0b0b12":"rgba(255,255,255,0.6)", cursor:"pointer", fontSize:13, fontWeight:700, marginBottom:form.autoCharge?12:0 }}>
                      ⚡ {form.autoCharge?"자동충전 사용 ✓":"자동충전 사용 (페이 잔액 부족 시)"}
                    </button>
                    {form.autoCharge && (
                      <>
                        <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)", marginBottom:8, lineHeight:1.5 }}>
                          💡 충전 계좌에서 충전 금액만큼 빠지고 페이로 이동, 그 후 결제가 처리돼요.
                        </div>
                        <div style={{ marginBottom:8 }}>
                          <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)", marginBottom:4 }}>충전 계좌 (어디서 출금?)</div>
                          <select value={form.chargeFromId} onChange={e=>setForm({...form,chargeFromId:e.target.value})} style={sel}>
                            <option value="" style={{background:"#1a1a2e"}}>선택하세요</option>
                            {accounts.filter(a=>a.user===currentUser&&(a.type==="bank"||a.type==="cash")).map(a=>(
                              <option key={a.id} value={a.id} style={{background:"#1a1a2e"}}>{a.icon} {a.name} ({fmt(a.balance)})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)", marginBottom:4 }}>충전 금액</div>
                          <input type="number" placeholder="예: 10000" value={form.chargeAmount} onChange={e=>setForm({...form,chargeAmount:e.target.value})} style={inp}/>
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div style={{ marginBottom:10 }}><div style={lbl}>메모</div><input placeholder="내용 입력" value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:12 }}><div style={lbl}>날짜</div><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} style={inp}/></div>
                <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                  <button onClick={()=>setForm({...form,shared:!form.shared})} style={{...sBtn(form.shared,"#34D399"),flex:1,padding:"9px 0"}}>🏠 {form.shared?"공용 ✓":"공용"}</button>
                  <button onClick={()=>setForm({...form,secret:!form.secret})} style={{...sBtn(form.secret,"#FBBF24"),flex:1,padding:"9px 0"}}>🔒 {form.secret?"비밀 ✓":"비밀"}</button>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  {editId&&<button onClick={()=>{setEditId(null);setShowForm(false);}} style={{ flex:1, padding:12, borderRadius:11, border:"1px solid rgba(255,255,255,0.15)", background:"transparent", color:"rgba(255,255,255,0.5)", fontSize:14, fontWeight:700, cursor:"pointer" }}>취소</button>}
                  <button onClick={saveRecord} style={{ flex:1, padding:12, borderRadius:11, border:"none", background:formType==="income"?"#34D399":"#FF6B6B", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer" }}>{editId?"✓ 수정 저장":"✓ 저장"}</button>
                </div>
              </div>
            )}

            {showForm && formType==="transfer" && !editId && (
              <div style={{ ...card({ border:"1px solid rgba(96,165,250,0.4)" }), marginBottom:12 }}>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:10, lineHeight:1.5 }}>💡 이체는 은행 계좌와 간편페이 사이에서만 가능해요.</div>
                <div style={{ marginBottom:10 }}><div style={lbl}>금액</div><input type="number" placeholder="0" value={tForm.amount} onChange={e=>setTForm({...tForm,amount:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:10 }}>
                  <div style={lbl}>출금 계좌 (어디서)</div>
                  <select value={tForm.fromAccountId} onChange={e=>setTForm({...tForm,fromAccountId:e.target.value})} style={sel}>
                    <option value="" style={{background:"#1a1a2e"}}>선택하세요</option>
                    {[...transferableAccounts].sort((a,b)=>(a.user===currentUser?-1:1)-(b.user===currentUser?-1:1)).map(a=><option key={a.id} value={a.id} style={{background:"#1a1a2e"}}>{a.user===currentUser?"👤":"👫"} {a.icon} {a.name}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom:10 }}>
                  <div style={lbl}>입금 계좌 (어디로)</div>
                  <select value={tForm.toAccountId} onChange={e=>setTForm({...tForm,toAccountId:e.target.value})} style={sel}>
                    <option value="" style={{background:"#1a1a2e"}}>선택하세요</option>
                    {transferableAccounts.filter(a=>a.id!==tForm.fromAccountId).map(a=><option key={a.id} value={a.id} style={{background:"#1a1a2e"}}>{a.user===currentUser?"👤":"👫"} {a.icon} {a.name}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom:10 }}><div style={lbl}>메모</div><input placeholder="예: 카카오페이 충전" value={tForm.memo} onChange={e=>setTForm({...tForm,memo:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:12 }}><div style={lbl}>날짜</div><input type="date" value={tForm.date} onChange={e=>setTForm({...tForm,date:e.target.value})} style={inp}/></div>
                <button onClick={addTransfer} style={{ width:"100%", padding:12, borderRadius:11, border:"none", background:"#60A5FA", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer" }}>🔄 이체 저장</button>
              </div>
            )}

            {filteredRecords.map(r=>{
              const u=getUser(r.user); const isMine=r.user===currentUser;
              if (r.type==="transfer") return (
                <div key={r.id} style={{ ...card({padding:"12px 14px"}), display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:38, height:38, borderRadius:10, background:"rgba(96,165,250,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>🔄</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:600 }}>{r.memo}</div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", marginTop:2 }}>{getAccount(r.fromAccountId)?.name} → {getAccount(r.toAccountId)?.name} · {r.date}</div>
                  </div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#60A5FA", flexShrink:0 }}>{fmt(r.amount)}</div>
                  {isMine&&<button onClick={()=>deleteRecord(r.id)} style={{ background:"rgba(255,100,100,0.1)", border:"none", color:"#FF6B6B", cursor:"pointer", fontSize:11, borderRadius:6, padding:"4px 8px", flexShrink:0 }}>삭제</button>}
                </div>
              );
              const cat = findCat(r.category);
              const payAcc=getAccount(r.paymentAccountId);
              return (
                <div key={r.id} style={{ ...card({padding:"12px 14px"}), display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:38, height:38, borderRadius:10, background:cat.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{cat.label.split(" ")[0]}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:600, display:"flex", alignItems:"center", flexWrap:"wrap" }}>
                      {r.memo||cat.label}
                      {r.shared&&<Tag color="#34D399" text="공용"/>}
                      {r.secret&&<Tag color="#FBBF24" text="🔒"/>}
                    </div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", marginTop:2 }}>
                      <span style={{color:u.color}}>{uName(r.user)}</span>
                      {payAcc&&<span> · {payAcc.icon} {payAcc.name}</span>}
                      <span> · {r.date}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:r.type==="income"?"#34D399":"#FF6B6B" }}>{r.type==="income"?"+":"-"}{fmt(r.amount)}</div>
                    {isMine&&(
                      <div style={{ display:"flex", gap:4, marginTop:4, justifyContent:"flex-end" }}>
                        <button onClick={()=>startEdit(r)} style={{ background:"rgba(168,85,247,0.15)", border:"none", color:"#A855F7", cursor:"pointer", fontSize:11, borderRadius:6, padding:"3px 7px" }}>수정</button>
                        <button onClick={()=>deleteRecord(r.id)} style={{ background:"rgba(255,100,100,0.1)", border:"none", color:"#FF6B6B", cursor:"pointer", fontSize:11, borderRadius:6, padding:"3px 7px" }}>삭제</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab===2 && (
          <>
            {["bank","card","pay","cash"].map(type=>{
              const items=accounts.filter(a=>a.type===type);
              if (!items.length) return null;
              const total=items.reduce((s,a)=>s+a.balance,0);
              return (
                <div key={type} style={{ marginTop:type==="bank"?14:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <div style={{ fontSize:12, fontWeight:700, color:"rgba(255,255,255,0.5)" }}>{ACCT_TYPES[type]}</div>
                    <div style={{ fontSize:12, color:type==="card"?"#FF6B6B":"#34D399", fontWeight:700 }}>합계: {total<0?"-":""}{fmt(Math.abs(total))}</div>
                  </div>
                  {items.map(acc=>{
                    const used=accountUsage[acc.id]||0;
                    const u=getUser(acc.user);
                    const isMine=acc.user===currentUser;
                    const isEditing=editAccId===acc.id;
                    return (
                      <div key={acc.id} style={card({borderLeft:`3px solid ${acc.color}`})}>
                        {!isEditing ? (
                          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                            <div style={{ width:42, height:42, borderRadius:12, background:acc.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{acc.icon}</div>
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:14, fontWeight:700 }}>{acc.name}</div>
                              <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>
                                <span style={{color:u.color}}>{uName(acc.user)}</span>
                                {used>0&&<span> · 이번달 사용 {fmt(used)}</span>}
                              </div>
                            </div>
                            <div style={{ textAlign:"right" }}>
                              <div style={{ fontSize:15, fontWeight:900, color:acc.balance<0?"#FF6B6B":"#e8e8f0" }}>{acc.balance<0?"-":""}{fmt(Math.abs(acc.balance))}</div>
                              <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginBottom:4 }}>{type==="card"?"결제 예정":type==="pay"?"충전 잔액":"잔액"}</div>
                              {isMine ? (
                                <div style={{ display:"flex", gap:4, justifyContent:"flex-end" }}>
                                  <button onClick={()=>{ setEditAccId(acc.id); setEditAccVal({name:acc.name,balance:String(acc.balance),icon:acc.icon}); }}
                                    style={{ background:"rgba(168,85,247,0.15)", border:"none", color:"#A855F7", cursor:"pointer", fontSize:10, borderRadius:5, padding:"3px 7px" }}>✏️ 수정</button>
                                  <button onClick={()=>setAccounts(p=>p.filter(a=>a.id!==acc.id))}
                                    style={{ background:"rgba(255,100,100,0.1)", border:"none", color:"#FF6B6B", cursor:"pointer", fontSize:10, borderRadius:5, padding:"3px 7px" }}>🗑️ 삭제</button>
                                </div>
                              ) : <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)" }}>🔒 수정 불가</div>}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ fontSize:12, color:"#FBBF24", fontWeight:700, marginBottom:10 }}>✏️ 계좌 수정</div>
                            <div style={{ marginBottom:8 }}><div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>아이콘</div><input value={editAccVal.icon} onChange={e=>setEditAccVal(v=>({...v,icon:e.target.value}))} style={{ ...inp, fontSize:22 }}/></div>
                            <div style={{ marginBottom:8 }}><div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>이름</div><input value={editAccVal.name} onChange={e=>setEditAccVal(v=>({...v,name:e.target.value}))} style={inp}/></div>
                            <div style={{ marginBottom:14 }}><div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>잔액</div><input type="number" value={editAccVal.balance} onChange={e=>setEditAccVal(v=>({...v,balance:e.target.value}))} style={inp}/></div>
                            <div style={{ display:"flex", gap:8 }}>
                              <button onClick={()=>setEditAccId(null)} style={{ flex:1, padding:"10px 0", borderRadius:9, border:"1px solid rgba(255,255,255,0.15)", background:"transparent", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:13, fontWeight:700 }}>취소</button>
                              <button onClick={()=>{ setAccounts(p=>p.map(a=>a.id===acc.id?{...a,name:editAccVal.name,balance:Number(editAccVal.balance),icon:editAccVal.icon}:a)); setEditAccId(null); }} style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", background:"#34D399", color:"#fff", cursor:"pointer", fontSize:13, fontWeight:700 }}>저장</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            <div style={{ ...card({border:"1px solid rgba(96,165,250,0.25)"}), marginTop:8 }}>
              <div style={lbl}>+ 내 계좌 / 카드 / 페이 추가</div>
              <input placeholder="이름 (예: 하나은행 통장)" value={newAcc.name} onChange={e=>setNewAcc({...newAcc,name:e.target.value})} style={{...inp,marginBottom:8}}/>
              <div style={{ display:"flex", gap:8, marginBottom:10 }}>
                <select value={newAcc.type} onChange={e=>setNewAcc({...newAcc,type:e.target.value})} style={{...sel,flex:1}}>
                  {Object.entries(ACCT_TYPES).map(([k,v])=><option key={k} value={k} style={{background:"#1a1a2e"}}>{v}</option>)}
                </select>
                <input type="number" placeholder="잔액" value={newAcc.balance} onChange={e=>setNewAcc({...newAcc,balance:e.target.value})} style={{...inp,flex:1}}/>
              </div>
              <button onClick={()=>{ if(!newAcc.name)return; setAccounts(p=>[...p,{id:"acc_"+Date.now(),...newAcc,balance:Number(newAcc.balance)||0,user:currentUser}]); setNewAcc({name:"",type:"bank",balance:"",color:"#60A5FA",icon:"🏦"}); }} style={{ width:"100%", padding:11, borderRadius:10, border:"none", background:"#60A5FA", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>추가</button>
            </div>
          </>
        )}

        {tab===3 && (
          <>
            <div style={{ display:"flex", gap:6, marginTop:14, marginBottom:14 }}>
              {[{id:"all",label:"전체 👫"},{id:"wife",label:"연진 👩"},{id:"husband",label:"혁주 👨"}].map(f=>(
                <button key={f.id} onClick={()=>setFilterUser(f.id)} style={sBtn(filterUser===f.id,f.id==="wife"?"#F472B6":f.id==="husband"?"#60A5FA":"#A855F7")}>{f.label}</button>
              ))}
            </div>

            <div style={card({ border:"1px solid rgba(251,191,36,0.2)" })}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                {[
                  { label:"🐷 저축", value:investments.filter(i=>i.type==="saving"&&(filterUser==="all"||i.user===filterUser||i.shared)).reduce((s,i)=>s+i.amount,0), color:"#34D399" },
                  { label:"📈 주식", value:investments.filter(i=>i.type==="stock"&&(filterUser==="all"||i.user===filterUser)).reduce((s,i)=>s+i.amount,0), color:"#FBBF24" },
                  { label:"💼 펀드", value:investments.filter(i=>i.type==="fund"&&(filterUser==="all"||i.user===filterUser)).reduce((s,i)=>s+i.amount,0), color:"#A855F7" },
                ].map(({label,value,color})=>(
                  <div key={label} style={{ background:"rgba(255,255,255,0.04)", borderRadius:10, padding:"10px 6px", textAlign:"center" }}>
                    <div style={{ fontSize:9, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>{label}</div>
                    <div style={{ fontSize:12, fontWeight:800, color }}>{fmt(value)}</div>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={()=>setShowInvForm(!showInvForm)} style={{ width:"100%", padding:12, borderRadius:12, border:"none", background:showInvForm?"rgba(255,255,255,0.08)":"linear-gradient(135deg,#FBBF24,#F59E0B)", color:showInvForm?"rgba(255,255,255,0.5)":"#0b0b12", fontSize:14, fontWeight:700, cursor:"pointer", marginBottom:12 }}>
              {showInvForm?"✕ 닫기":"+ 저축/투자 추가"}
            </button>

            {showInvForm && (
              <div style={{ ...card({border:"1px solid rgba(251,191,36,0.3)"}), marginBottom:12 }}>
                <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                  {Object.entries(INV_TYPES).map(([t,label])=>(
                    <button key={t} onClick={()=>setNewInv({...newInv,type:t})}
                      style={{ flex:1, padding:"9px 0", borderRadius:10, border:`1.5px solid ${newInv.type===t?"#FBBF24":"rgba(255,255,255,0.1)"}`, background:newInv.type===t?"rgba(251,191,36,0.12)":"transparent", color:newInv.type===t?"#FBBF24":"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:11, fontWeight:700 }}>{label}</button>
                  ))}
                </div>
                <div style={{ marginBottom:8 }}><div style={lbl}>이름</div><input placeholder="예: 삼성전자, 청약저축" value={newInv.name} onChange={e=>setNewInv({...newInv,name:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:8 }}><div style={lbl}>금액</div><input type="number" placeholder="0" value={newInv.amount} onChange={e=>setNewInv({...newInv,amount:e.target.value})} style={inp}/></div>
                <div style={{ marginBottom:12 }}><div style={lbl}>메모</div><input placeholder="예: 100주" value={newInv.note} onChange={e=>setNewInv({...newInv,note:e.target.value})} style={inp}/></div>
                <button onClick={()=>setNewInv({...newInv,shared:!newInv.shared})} style={{...sBtn(newInv.shared,"#34D399"),width:"100%",padding:"9px 0",marginBottom:12}}>🏠 {newInv.shared?"공동 자산 ✓":"공동 자산"}</button>
                <button onClick={addInvestment} style={{ width:"100%", padding:12, borderRadius:11, border:"none", background:"#FBBF24", color:"#0b0b12", fontSize:14, fontWeight:700, cursor:"pointer" }}>✓ 저장</button>
              </div>
            )}

            {Object.entries(INV_TYPES).map(([type,typeLabel])=>{
              const items=investments.filter(i=>i.type===type&&(filterUser==="all"||i.user===filterUser||(filterUser!=="all"&&i.shared)));
              if (!items.length) return null;
              return (
                <div key={type} style={{ marginBottom:4 }}>
                  <div style={{ fontSize:12, fontWeight:700, color:"rgba(255,255,255,0.5)", marginBottom:8 }}>{typeLabel}</div>
                  {items.map(inv=>{
                    const u=getUser(inv.user); const isMine=inv.user===currentUser;
                    const isEditing=editInvId===inv.id;
                    return (
                      <div key={inv.id} style={card({borderLeft:`3px solid ${inv.color||"#FBBF24"}`})}>
                        {!isEditing ? (
                          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                            <div style={{ width:38, height:38, borderRadius:10, background:(inv.color||"#FBBF24")+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>
                              {type==="saving"?"🐷":type==="stock"?"📈":"💼"}
                            </div>
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:14, fontWeight:700 }}>{inv.name}{inv.shared&&<Tag color="#34D399" text="공동"/>}</div>
                              <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>
                                <span style={{color:u.color}}>{uName(inv.user)}</span>
                                {inv.note&&<span> · {inv.note}</span>}
                              </div>
                            </div>
                            <div style={{ textAlign:"right" }}>
                              <div style={{ fontSize:15, fontWeight:800, color:inv.color||"#FBBF24" }}>{fmt(inv.amount)}</div>
                              {isMine ? (
                                <div style={{ display:"flex", gap:4, marginTop:4, justifyContent:"flex-end" }}>
                                  <button onClick={()=>{ setEditInvId(inv.id); setEditInvVal({name:inv.name,amount:String(inv.amount),note:inv.note||""}); }}
                                    style={{ background:"rgba(168,85,247,0.15)", border:"none", color:"#A855F7", cursor:"pointer", fontSize:10, borderRadius:5, padding:"3px 7px" }}>✏️ 수정</button>
                                  <button onClick={()=>setInvestments(p=>p.filter(i=>i.id!==inv.id))}
                                    style={{ background:"rgba(255,100,100,0.1)", border:"none", color:"#FF6B6B", cursor:"pointer", fontSize:10, borderRadius:5, padding:"3px 7px" }}>🗑️ 삭제</button>
                                </div>
                              ) : <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:4 }}>🔒 수정 불가</div>}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ fontSize:12, color:"#FBBF24", fontWeight:700, marginBottom:10 }}>✏️ 수정</div>
                            <div style={{ marginBottom:8 }}><input value={editInvVal.name} onChange={e=>setEditInvVal(v=>({...v,name:e.target.value}))} style={inp} placeholder="이름"/></div>
                            <div style={{ marginBottom:8 }}><input type="number" value={editInvVal.amount} onChange={e=>setEditInvVal(v=>({...v,amount:e.target.value}))} style={inp} placeholder="금액"/></div>
                            <div style={{ marginBottom:14 }}><input value={editInvVal.note} onChange={e=>setEditInvVal(v=>({...v,note:e.target.value}))} style={inp} placeholder="메모"/></div>
                            <div style={{ display:"flex", gap:8 }}>
                              <button onClick={()=>setEditInvId(null)} style={{ flex:1, padding:"10px 0", borderRadius:9, border:"1px solid rgba(255,255,255,0.15)", background:"transparent", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:13, fontWeight:700 }}>취소</button>
                              <button onClick={()=>{ setInvestments(p=>p.map(i=>i.id===inv.id?{...i,name:editInvVal.name,amount:Number(editInvVal.amount),note:editInvVal.note}:i)); setEditInvId(null); }} style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", background:"#FBBF24", color:"#0b0b12", cursor:"pointer", fontSize:13, fontWeight:700 }}>저장</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </>
        )}

        {tab===4 && (
          <>
            <div style={{ display:"flex", gap:8, marginTop:14, marginBottom:14 }}>
              {[{id:"category",label:"🏷️ 카테고리"},{id:"pin",label:"🔐 PIN"}].map(t=>(
                <button key={t.id} onClick={()=>setSettingTab(t.id)}
                  style={{ flex:1, padding:"9px 0", borderRadius:11, border:`1.5px solid ${settingTab===t.id?"#A855F7":"rgba(255,255,255,0.1)"}`, background:settingTab===t.id?"rgba(168,85,247,0.15)":"transparent", color:settingTab===t.id?"#A855F7":"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:12, fontWeight:700 }}>
                  {t.label}
                </button>
              ))}
            </div>

            {settingTab==="category" && (
              <>
                <div style={{ display:"flex", gap:8, marginBottom:14 }}>
                  {[{id:"expense",label:"❤️ 지출 카테고리",color:"#FF6B6B"},{id:"income",label:"💚 수입 카테고리",color:"#34D399"}].map(t=>(
                    <button key={t.id} onClick={()=>setSettingCatType(t.id)}
                      style={{ flex:1, padding:"9px 0", borderRadius:10, border:`1.5px solid ${settingCatType===t.id?t.color:"rgba(255,255,255,0.1)"}`, background:settingCatType===t.id?t.color+"22":"transparent", color:settingCatType===t.id?t.color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:12, fontWeight:700 }}>
                      {t.label}
                    </button>
                  ))}
                </div>

                <div style={lbl}>{settingCatType==="expense"?"지출 카테고리":"수입 카테고리"}</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:16 }}>
                  {(settingCatType==="expense"?expenseCats:incomeCats).map(cat=>(
                    <div key={cat.id} style={{ display:"flex", alignItems:"center", gap:4, background:cat.color+"18", border:`1px solid ${cat.color}44`, borderRadius:20, padding:"6px 10px" }}>
                      <span style={{ fontSize:13, color:cat.color, fontWeight:600 }}>{cat.label}</span>
                      <button onClick={()=>{
                        if (settingCatType==="expense") { if (expenseCats.length>2) setExpenseCats(p=>p.filter(c=>c.id!==cat.id)); }
                        else { if (incomeCats.length>2) setIncomeCats(p=>p.filter(c=>c.id!==cat.id)); }
                      }} style={{ background:"none", border:"none", color:"rgba(255,100,100,0.6)", cursor:"pointer", fontSize:14, padding:"0 0 0 2px" }}>×</button>
                    </div>
                  ))}
                </div>

                <div style={card({border:"1px solid rgba(168,85,247,0.25)"})}>
                  <div style={lbl}>{settingCatType==="expense"?"새 지출 카테고리":"새 수입 카테고리"}</div>
                  <input placeholder="예: 🎁 선물" value={newCat.label} onChange={e=>setNewCat({...newCat,label:e.target.value})} style={{...inp,marginBottom:10}}/>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:10 }}>
                    {CAT_COLORS.map(c=><div key={c} onClick={()=>setNewCat({...newCat,color:c})} style={{ width:26, height:26, borderRadius:8, background:c, cursor:"pointer", border:`2.5px solid ${newCat.color===c?"#fff":"transparent"}` }}/>)}
                  </div>
                  <button onClick={()=>{
                    if (!newCat.label.trim()) return;
                    const newOne = { id:"cat_"+Date.now(), label:newCat.label, color:newCat.color };
                    if (settingCatType==="expense") setExpenseCats(p=>[...p,newOne]);
                    else setIncomeCats(p=>[...p,newOne]);
                    setNewCat({label:"",color:CAT_COLORS[0]});
                  }} style={{ width:"100%", padding:11, borderRadius:10, border:"none", background:"#A855F7", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>+ 추가</button>
                </div>
              </>
            )}

            {settingTab==="pin" && (
              <div style={card({border:"1px solid rgba(168,85,247,0.25)"})}>
                <div style={lbl}>🔐 PIN 변경</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:16, lineHeight:1.6 }}>
                  현재 로그인: <span style={{color:user.color,fontWeight:700}}>{uName(currentUser)}</span><br/>
                  로그아웃 후 PIN 재설정 화면에서 변경할 수 있어요.
                </div>
                <button onClick={handleLogout} style={{ width:"100%", padding:12, borderRadius:11, border:"none", background:"linear-gradient(135deg,#A855F7,#6366F1)", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer" }}>🔒 로그아웃 → PIN 재설정</button>
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:460, background:"rgba(11,11,18,0.97)", backdropFilter:"blur(12px)", borderTop:"1px solid rgba(255,255,255,0.07)", display:"flex", zIndex:99 }}>
        {TABS.map((t,i)=>(
          <button key={t} onClick={()=>setTab(i)}
            style={{ flex:1, padding:"10px 0 8px", border:"none", background:"transparent", color:tab===i?"#A855F7":"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:10, fontWeight:tab===i?700:400, display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
            <span style={{fontSize:18}}>{TAB_ICONS[i]}</span>
            <span>{t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
