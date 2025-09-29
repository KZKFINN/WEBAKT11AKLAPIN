
const DB_KEY = "akuntansi_multi_v1";
const defaultAccounts = [
  {id:'cash', name:'Kas', type:'asset'},
  {id:'accRec', name:'Piutang', type:'asset'},
  {id:'inv', name:'Persediaan', type:'asset'},
  {id:'rev', name:'Pendapatan', type:'revenue'},
  {id:'exp', name:'Beban', type:'expense'},
  {id:'equity', name:'Modal', type:'equity'}
];

let state = {accounts: defaultAccounts, tx: []};

function load() {
  const data = localStorage.getItem(DB_KEY);
  if(data) state = JSON.parse(data);
}

function save() {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
}

function formatIDR(v) {
  return 'Rp ' + Number(v).toLocaleString('id-ID', {maximumFractionDigits:2});
}

function addTransaction(date, desc, debit, credit, amount) {
  state.tx.push({date, desc, debit, credit, amount:Number(amount)});
  save();
}

// compute balances
function computeBalances() {
  const balances = {};
  state.accounts.forEach(a => balances[a.id] = 0);
  state.tx.forEach(t => {
    const debitAcc = state.accounts.find(a => a.id === t.debit);
    const creditAcc = state.accounts.find(a => a.id === t.credit);

    if(["asset","expense"].includes(debitAcc.type)) balances[t.debit]+=Number(t.amount);
    else balances[t.debit]-=Number(t.amount);

    if(["asset","expense"].includes(creditAcc.type)) balances[t.credit]-=Number(t.amount);
    else balances[t.credit]+=Number(t.amount);
  });
  return balances;
}

function getSummary() {
  const pendapatan = state.tx.reduce((s,t)=>{
    const c = state.accounts.find(x=>x.id===t.credit);
    return s + ((c && c.type==='revenue') ? Number(t.amount) : 0);
  },0);

  const beban = state.tx.reduce((s,t)=>{
    const d = state.accounts.find(x=>x.id===t.debit);
    return s + ((d && d.type==='expense') ? Number(t.amount) : 0);
  },0);

  return {pendapatan, beban, laba: pendapatan - beban};
}

load();
