/* ============================================================
   CREDORA - Application Logic
   Connects to Flask backend at /predict
   ============================================================ */

'use strict';

const state = {
  step: 1,
  no_of_dependents: 0,
  education: 'Graduate',
  self_employed: 'No',
  income_annum: null,
  loan_amount: null,
  loan_term: 10,
  cibil_score: 750,
  residential_assets_value: null,
  commercial_assets_value: null,
  luxury_assets_value: null,
  bank_asset_value: null,
};

const CIBIL_MIN = 223;
const CIBIL_MAX = 1011;
const GAUGE_ARC_LEN = 377;

function formatINR(n) {
  if (n === null || n === '' || isNaN(n)) return '';
  const s = Math.round(Number(n)).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const formatted = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return '\u20b9' + formatted;
}

function parseINR(str) { return parseInt((str || '').replace(/[^0-9]/g, ''), 10) || 0; }
function generateRef() { return 'CRD' + Date.now().toString(36).toUpperCase(); }
let summaryRef = generateRef();
function q(id) { return document.getElementById(id); }

// NAV
const nav = document.querySelector('.nav');
const navToggle = q('navToggle');
const navLinks = document.querySelector('.nav__links');

window.addEventListener('scroll', () => {
  nav.classList.toggle('nav--scrolled', window.scrollY > 20);
  const sections = ['home','how-it-works','application','model-insights','about'];
  let active = 'home';
  for (const id of sections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < 120) active = id;
  }
  document.querySelectorAll('.nav__link').forEach(a => {
    a.classList.toggle('nav__link--active', a.getAttribute('href') === '#' + active);
  });
}, { passive: true });

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('nav--open', !expanded);
  });
}
document.querySelectorAll('.nav__link').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('nav--open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  });
});

// STEPS
function updateProgress(step) {
  state.step = step;
  const fill = Math.round(((step - 1) / 4) * 100);
  q('progressFill').style.width = fill + '%';
  q('progressWrap').setAttribute('aria-valuenow', step);
  document.querySelectorAll('.ps').forEach(btn => {
    const s = parseInt(btn.dataset.step);
    btn.classList.remove('ps--active', 'ps--done');
    if (s === step) btn.classList.add('ps--active');
    else if (s < step) btn.classList.add('ps--done');
  });
}

function showStep(n) {
  document.querySelectorAll('.form-step').forEach(el => el.classList.add('form-step--hidden'));
  const target = q('step' + n);
  if (target) { target.classList.remove('form-step--hidden'); }
  updateProgress(n);
  if (n === 5) {
    buildReview();
    updateAnalyzeBtn();
  }
}

document.querySelectorAll('.ps').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = parseInt(btn.dataset.step);
    if (t < state.step) showStep(t);
  });
});

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-go]');
  if (!btn) return;
  const to = parseInt(btn.dataset.go);
  if (to > state.step && !validateStep(state.step)) return;
  showStep(to);
});

// VALIDATION
function setErr(id, msg) { const el = q(id); if (el) el.textContent = msg || ''; }

function validateStep(step) {
  let ok = true;
  if (step === 2) {
    const inc = parseINR(q('income_annum').value);
    const lam = parseINR(q('loan_amount').value);
    if (!inc) { setErr('ierr', 'Please enter a valid annual income.'); ok = false; } else setErr('ierr', '');
    if (!lam) { setErr('lerr', 'Please enter a valid loan amount.'); ok = false; } else setErr('lerr', '');
  }
  if (step === 3) {
    const score = parseInt(q('cibil_score').value);
    if (isNaN(score) || score < CIBIL_MIN || score > CIBIL_MAX) {
      setErr('cibil_err', 'CIBIL score must be between ' + CIBIL_MIN + ' and ' + CIBIL_MAX + '.');
      ok = false;
    } else setErr('cibil_err', '');
  }
  if (step === 4) {
    ['residential_assets_value','commercial_assets_value','luxury_assets_value','bank_asset_value'].forEach((fid, i) => {
      const v = q(fid).value.replace(/[^0-9]/g,'');
      if (v === '' || v === null) { setErr(['rerr','cerr','xerr','berr'][i], 'Please enter a value (0 if none).'); ok = false; }
      else setErr(['rerr','cerr','xerr','berr'][i], '');
    });
  }
  return ok;
}

// STEP 1: DEPENDENTS
let depCount = 0;
q('depDec').addEventListener('click', () => {
  if (depCount > 0) { depCount--; q('no_of_dependents').value = depCount; q('depNum').textContent = depCount; state.no_of_dependents = depCount; updateSummary(); }
});
q('depInc').addEventListener('click', () => {
  if (depCount < 10) { depCount++; q('no_of_dependents').value = depCount; q('depNum').textContent = depCount; state.no_of_dependents = depCount; updateSummary(); }
});

// SEGMENTED CONTROLS
document.querySelectorAll('.seg__btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const field = btn.dataset.field;
    const val = btn.dataset.value;
    btn.closest('.seg').querySelectorAll('.seg__btn').forEach(b => { b.classList.remove('seg__btn--on'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('seg__btn--on');
    btn.setAttribute('aria-pressed', 'true');
    q(field).value = val;
    state[field] = val;
    updateSummary();
  });
});

// CURRENCY INPUTS
function setupCurr(inputId, fmtId, stateKey) {
  const input = q(inputId);
  const fmt = q(fmtId);
  if (!input) return;
  input.addEventListener('input', () => {
    const raw = input.value.replace(/[^0-9]/g, '');
    if (raw) { const num = parseInt(raw, 10); state[stateKey] = num; if (fmt) fmt.textContent = formatINR(num) + ' (Indian Rupees)'; }
    else { state[stateKey] = null; if (fmt) fmt.textContent = ''; }
    updateSummary();
  });
}

setupCurr('income_annum', 'ifmt', 'income_annum');
setupCurr('loan_amount', 'lfmt', 'loan_amount');
setupCurr('residential_assets_value', 'rfmt', 'residential_assets_value');
setupCurr('commercial_assets_value', 'cfmt', 'commercial_assets_value');
setupCurr('luxury_assets_value', 'xfmt', 'luxury_assets_value');
setupCurr('bank_asset_value', 'bfmt', 'bank_asset_value');

// LOAN TERM SLIDER
const termSlider = q('loan_term');
const termBig = q('termBig');
if (termSlider) {
  termSlider.addEventListener('input', () => {
    const val = parseInt(termSlider.value);
    state.loan_term = val;
    if (termBig) termBig.textContent = val;
    termSlider.setAttribute('aria-valuetext', val + ' years');
    updateSummary();
  });
}

// CIBIL GAUGE
function updateCibilGauge(score) {
  const s = Math.max(CIBIL_MIN, Math.min(CIBIL_MAX, isNaN(score) ? CIBIL_MIN : score));
  state.cibil_score = s;
  const valEl = q('cibilVal');
  if (valEl) valEl.textContent = s;
  const ratio = (s - CIBIL_MIN) / (CIBIL_MAX - CIBIL_MIN);
  const filled = ratio * GAUGE_ARC_LEN;
  const gaugeFill = q('gaugeFill');
  if (gaugeFill) {
    gaugeFill.setAttribute('stroke-dasharray', filled + ' ' + GAUGE_ARC_LEN);
    if (s < 500) gaugeFill.setAttribute('stroke', '#c8a9a9');
    else if (s < 750) gaugeFill.setAttribute('stroke', '#c9a84c');
    else gaugeFill.setAttribute('stroke', '#1a4d3a');
  }
  const angle = -90 + ratio * 180;
  const needle = q('needle');
  if (needle) needle.setAttribute('transform', 'rotate(' + angle + ',150,175)');
  const qualEl = q('cibilQual');
  if (qualEl) {
    qualEl.className = 'cibil-qual';
    if (s < 500) { qualEl.textContent = 'Low'; qualEl.classList.add('cibil-qual--low'); }
    else if (s < 750) { qualEl.textContent = 'Moderate'; qualEl.classList.add('cibil-qual--mod'); }
    else { qualEl.textContent = 'Strong'; qualEl.classList.add('cibil-qual--str'); }
  }
  updateSummary();
}

const cibilInput = q('cibil_score');
if (cibilInput) { cibilInput.addEventListener('input', () => updateCibilGauge(parseInt(cibilInput.value))); updateCibilGauge(750); }

// LIVE SUMMARY
function updateSummary() {
  q('sumRef').textContent = summaryRef;
  q('s_dep').textContent = state.no_of_dependents;
  q('s_edu').textContent = state.education || 'Graduate';
  q('s_emp').textContent = state.self_employed === 'Yes' ? 'Self-Employed' : 'Salaried';
  q('s_inc').textContent = state.income_annum ? formatINR(state.income_annum) : '—';
  q('s_lam').textContent = state.loan_amount ? formatINR(state.loan_amount) : '—';
  q('s_ltr').textContent = state.loan_term ? state.loan_term + ' years' : '—';
  q('s_cib').textContent = state.cibil_score || '—';
  q('s_res').textContent = state.residential_assets_value != null ? formatINR(state.residential_assets_value) : '—';
  q('s_com').textContent = state.commercial_assets_value != null ? formatINR(state.commercial_assets_value) : '—';
  q('s_lux').textContent = state.luxury_assets_value != null ? formatINR(state.luxury_assets_value) : '—';
  q('s_bnk').textContent = state.bank_asset_value != null ? formatINR(state.bank_asset_value) : '—';
}
updateSummary();

// REVIEW BUILDER
function buildReview() {
  const grid = q('reviewGrid');
  if (!grid) return;
  const sections = [
    { title: 'Applicant Profile', step: 1, rows: [{ k: 'Dependents', v: state.no_of_dependents }, { k: 'Education', v: state.education }, { k: 'Employment', v: state.self_employed === 'Yes' ? 'Self-Employed' : 'Salaried' }] },
    { title: 'Income & Loan', step: 2, rows: [{ k: 'Annual Income', v: formatINR(state.income_annum) }, { k: 'Loan Amount', v: formatINR(state.loan_amount) }, { k: 'Loan Term', v: state.loan_term + ' years' }] },
    { title: 'Credit Profile', step: 3, rows: [{ k: 'CIBIL Score', v: state.cibil_score }] },
    { title: 'Asset Profile', step: 4, rows: [{ k: 'Residential', v: formatINR(state.residential_assets_value) }, { k: 'Commercial', v: formatINR(state.commercial_assets_value) }, { k: 'Luxury', v: formatINR(state.luxury_assets_value) }, { k: 'Bank & Liquid', v: formatINR(state.bank_asset_value) }] },
  ];
  grid.innerHTML = sections.map(sec =>
    '<div class="review-section"><div class="review-section__title">' + sec.title + '</div>' +
    sec.rows.map(r => '<div class="review-row"><span class="rr-k">' + r.k + '</span><span class="rr-v">' + (r.v != null ? r.v : '—') + '</span></div>').join('') +
    '<button class="review-edit-btn" data-go="' + sec.step + '" type="button">Edit section</button></div>'
  ).join('');
}

// CONFIRM CHECKBOX
const confirmChk = q('confirmChk');
const analyzeBtn = q('analyzeBtn');

function updateAnalyzeBtn() {
  if (analyzeBtn && confirmChk) {
    analyzeBtn.disabled = !confirmChk.checked;
  }
}

if (confirmChk) {
  confirmChk.addEventListener('change', updateAnalyzeBtn);
  confirmChk.addEventListener('click', updateAnalyzeBtn);
  confirmChk.addEventListener('input', updateAnalyzeBtn);
}

// SAMPLE APPLICATION
q('sampleBtn').addEventListener('click', () => {
  depCount = 2; q('no_of_dependents').value = 2; q('depNum').textContent = 2; state.no_of_dependents = 2;
  state.education = 'Graduate'; q('education').value = 'Graduate';
  document.querySelectorAll('[data-field="education"]').forEach(b => { b.classList.remove('seg__btn--on'); b.setAttribute('aria-pressed','false'); if(b.dataset.value==='Graduate'){b.classList.add('seg__btn--on');b.setAttribute('aria-pressed','true');} });
  state.self_employed = 'No'; q('self_employed').value = 'No';
  document.querySelectorAll('[data-field="self_employed"]').forEach(b => { b.classList.remove('seg__btn--on'); b.setAttribute('aria-pressed','false'); if(b.dataset.value==='No'){b.classList.add('seg__btn--on');b.setAttribute('aria-pressed','true');} });
  state.income_annum = 5000000; q('income_annum').value = '5000000'; q('ifmt').textContent = formatINR(5000000) + ' (Indian Rupees)';
  state.loan_amount = 2000000; q('loan_amount').value = '2000000'; q('lfmt').textContent = formatINR(2000000) + ' (Indian Rupees)';
  state.loan_term = 10; q('loan_term').value = 10; if(q('termBig')) q('termBig').textContent = 10;
  q('cibil_score').value = 750; updateCibilGauge(750);
  [['residential_assets_value','rfmt',3000000],['commercial_assets_value','cfmt',1000000],['luxury_assets_value','xfmt',800000],['bank_asset_value','bfmt',1200000]].forEach(([id,fid,val]) => {
    q(id).value = val; state[id] = val; q(fid).textContent = formatINR(val) + ' (Indian Rupees)';
  });
  updateSummary();
  showToast('Sample values applied. All fields pre-filled with realistic data.');
  showStep(1);
  document.querySelector('#application').scrollIntoView({ behavior: 'smooth' });
});

// TOAST
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('toast--on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('toast--on'), 3500);
}
const ts = document.createElement('style');
ts.textContent = '.toast{position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(20px);background:#1a4d3a;color:#fff;padding:12px 24px;border-radius:8px;font-size:13px;font-weight:500;opacity:0;transition:opacity .3s ease,transform .3s ease;z-index:2000;pointer-events:none;white-space:nowrap}.toast--on{opacity:1;transform:translateX(-50%) translateY(0)}';
document.head.appendChild(ts);

// SUBMIT APPLICATION
if (analyzeBtn) analyzeBtn.addEventListener('click', submitApplication);

async function submitApplication() {
  let allOk = true;
  for (let s = 1; s <= 4; s++) { if (!validateStep(s)) { allOk = false; showStep(s); showToast('Please complete step ' + s + ' before analyzing.'); break; } }
  if (!allOk) return;
  const payload = {
    no_of_dependents: state.no_of_dependents,
    education: state.education,
    self_employed: state.self_employed,
    income_annum: state.income_annum || 0,
    loan_amount: state.loan_amount || 0,
    loan_term: state.loan_term,
    cibil_score: state.cibil_score,
    residential_assets_value: state.residential_assets_value || 0,
    commercial_assets_value: state.commercial_assets_value || 0,
    luxury_assets_value: state.luxury_assets_value || 0,
    bank_asset_value: state.bank_asset_value || 0,
  };
  showLoading(true);
  try {
    await animateLoadingSteps();
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let errDetail = '';
      try { const errJson = await res.json(); if (errJson && errJson.error) errDetail = ': ' + errJson.error; } catch(_) {}
      throw new Error('Server responded with status ' + res.status + errDetail);
    }
    const data = await res.json();
    if (!data.loan_status) throw new Error('Unexpected response from prediction server.');
    showLoading(false);
    displayResult(data, payload);
    saveHistory({ ...payload, loan_status: data.loan_status, timestamp: new Date().toISOString(), ref: summaryRef });
  } catch (err) {
    showLoading(false);
    const isConn = err.message.toLowerCase().includes('fetch') || err.message.toLowerCase().includes('network') || err.message.toLowerCase().includes('failed') || err.message.toLowerCase().includes('connect');
    displayError(isConn ? 'Unable to connect to the prediction service. Please make sure the Flask server is running.' : err.message);
  }
}

// LOADING
function showLoading(on) {
  const ov = q('loadingOverlay');
  if (on) {
    ov.removeAttribute('aria-hidden'); ov.classList.add('loading-overlay--on');
    ['ls1','ls2','ls3','ls4'].forEach(id => { const el = q(id); el.classList.remove('lstep--active','lstep--done'); });
    q('ls1').classList.add('lstep--active');
  } else { ov.setAttribute('aria-hidden','true'); ov.classList.remove('loading-overlay--on'); }
}

async function animateLoadingSteps() {
  const steps = ['ls1','ls2','ls3','ls4'];
  const delay = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < steps.length; i++) {
    if (i > 0) { q(steps[i-1]).classList.remove('lstep--active'); q(steps[i-1]).classList.add('lstep--done'); q(steps[i]).classList.add('lstep--active'); }
    await delay(650);
  }
  await delay(350);
}

// DISPLAY RESULT
function displayResult(data, payload) {
  const isOk = data.loan_status === 'Approved';
  const chk = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M22 4L12 14.01l-3-3" stroke="#1a4d3a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="#1a4d3a" stroke-width="2" stroke-linecap="round"/></svg>';
  const cross = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#9b3a3a" stroke-width="2"/><path d="M15 9l-6 6M9 9l6 6" stroke="#9b3a3a" stroke-width="2" stroke-linecap="round"/></svg>';
  q('resultStatus').innerHTML =
    '<div class="result-icon result-icon--' + (isOk?'ok':'no') + '" aria-hidden="true">' + (isOk?chk:cross) + '</div>' +
    '<h2 class="result-headline result-headline--' + (isOk?'ok':'no') + '">' + (isOk?'Loan Approved':'Loan Not Approved') + '</h2>';
  q('resultMsg').textContent = isOk
    ? 'Your application shows a positive approval prediction according to the trained Decision Tree model.'
    : 'The trained model did not predict approval for this application. Consider reviewing your financial profile.';
  q('resultData').innerHTML =
    '<div class="result-data-row"><span class="rdr-k">Loan Amount</span><span class="rdr-v">' + formatINR(payload.loan_amount) + '</span></div>' +
    '<div class="result-data-row"><span class="rdr-k">Annual Income</span><span class="rdr-v">' + formatINR(payload.income_annum) + '</span></div>' +
    '<div class="result-data-row"><span class="rdr-k">CIBIL Score</span><span class="rdr-v">' + payload.cibil_score + '</span></div>' +
    '<div class="result-data-row"><span class="rdr-k">Loan Term</span><span class="rdr-v">' + payload.loan_term + ' years</span></div>';
  const sc = q('resultScreen');
  sc.removeAttribute('aria-hidden');
  sc.classList.add('result-screen--on');
}

function displayError(msg) {
  const errIcon = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#9b3a3a" stroke-width="2"/><path d="M12 8v4M12 16h.01" stroke="#9b3a3a" stroke-width="2" stroke-linecap="round"/></svg>';
  q('resultStatus').innerHTML = '<div class="result-icon result-icon--no" aria-hidden="true">' + errIcon + '</div><h2 class="result-headline result-headline--no">Connection Error</h2>';
  q('resultMsg').textContent = msg;
  q('resultData').innerHTML = '';
  const sc = q('resultScreen');
  sc.removeAttribute('aria-hidden');
  sc.classList.add('result-screen--on');
}

// RESET
const newAppBtn = q('newAppBtn');
if (newAppBtn) newAppBtn.addEventListener('click', resetApp);

function resetApp() {
  q('resultScreen').classList.remove('result-screen--on');
  q('resultScreen').setAttribute('aria-hidden','true');
  depCount=0; q('no_of_dependents').value=0; q('depNum').textContent=0;
  state.no_of_dependents=0; state.education='Graduate'; state.self_employed='No';
  state.income_annum=null; state.loan_amount=null; state.loan_term=10;
  state.cibil_score=750; state.residential_assets_value=null; state.commercial_assets_value=null;
  state.luxury_assets_value=null; state.bank_asset_value=null;
  ['income_annum','loan_amount','residential_assets_value','commercial_assets_value','luxury_assets_value','bank_asset_value'].forEach(id => q(id) && (q(id).value=''));
  ['ifmt','lfmt','rfmt','cfmt','xfmt','bfmt'].forEach(id => q(id) && (q(id).textContent=''));
  ['ierr','lerr','cibil_err','rerr','cerr','xerr','berr'].forEach(id => q(id) && (q(id).textContent=''));
  if(q('loan_term')){q('loan_term').value=10;} if(q('termBig')) q('termBig').textContent=10;
  document.querySelectorAll('[data-field="education"]').forEach(b=>{b.classList.remove('seg__btn--on');b.setAttribute('aria-pressed','false');if(b.dataset.value==='Graduate'){b.classList.add('seg__btn--on');b.setAttribute('aria-pressed','true');}});
  document.querySelectorAll('[data-field="self_employed"]').forEach(b=>{b.classList.remove('seg__btn--on');b.setAttribute('aria-pressed','false');if(b.dataset.value==='No'){b.classList.add('seg__btn--on');b.setAttribute('aria-pressed','true');}});
  if(confirmChk) confirmChk.checked=false;
  if(analyzeBtn) analyzeBtn.disabled=true;
  summaryRef = generateRef();
  updateCibilGauge(750); if(q('cibil_score')) q('cibil_score').value=750;
  updateSummary();
  showStep(1);
  document.querySelector('#application').scrollIntoView({ behavior: 'smooth' });
}

// DOWNLOAD
const dlBtn = q('downloadBtn');
if (dlBtn) dlBtn.addEventListener('click', () => {
  const lines = [
    'CREDORA — LOAN APPLICATION SUMMARY', '====================================',
    'Reference: ' + summaryRef, 'Date: ' + new Date().toLocaleString('en-IN'), '',
    'APPLICANT PROFILE', 'Dependents: ' + state.no_of_dependents, 'Education: ' + state.education, 'Employment: ' + (state.self_employed==='Yes'?'Self-Employed':'Salaried'), '',
    'INCOME & LOAN', 'Annual Income: ' + formatINR(state.income_annum), 'Loan Amount: ' + formatINR(state.loan_amount), 'Loan Term: ' + state.loan_term + ' years', '',
    'CREDIT PROFILE', 'CIBIL Score: ' + state.cibil_score, '',
    'ASSETS', 'Residential: ' + formatINR(state.residential_assets_value), 'Commercial: ' + formatINR(state.commercial_assets_value), 'Luxury: ' + formatINR(state.luxury_assets_value), 'Bank & Liquid: ' + formatINR(state.bank_asset_value), '',
    'DISCLAIMER', 'This prediction is generated by a trained Decision Tree model.', 'It does not constitute an official lending decision or financial advice.',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'credora-' + summaryRef + '.txt'; a.click();
  URL.revokeObjectURL(url);
});

// HISTORY
function saveHistory(entry) {
  try { const h = JSON.parse(localStorage.getItem('credora_h')||'[]'); h.unshift(entry); if(h.length>20) h.length=20; localStorage.setItem('credora_h',JSON.stringify(h)); } catch(e){}
}


// FEATURE IMPORTANCE — bars are static HTML with real model values.
// IntersectionObserver animates .fbar__fill bars and .mrow__bar metric bars on scroll.

// Initialize all metric bars to 0 so they can animate in
document.querySelectorAll('.mrow__bar').forEach(bar => {
  const target = bar.style.width;
  bar.dataset.w = parseFloat(target) || 0;
  bar.style.width = '0';
});

const obs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Animate feature importance fills using data-w attribute
      entry.target.querySelectorAll('.fbar__fill').forEach(bar => {
        const w = bar.dataset.w;
        if (w) bar.style.width = w + '%';
      });
      // Animate metric bars
      entry.target.querySelectorAll('.mrow__bar').forEach(bar => {
        const w = bar.dataset.w;
        if (w) bar.style.width = w + '%';
      });
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.insight-card').forEach(c => obs.observe(c));

// INIT
showStep(1);
updateSummary();
