'use strict';
/* ================================================================
   CryptoOracle PRO – ADDITIONS (safe drop-in, no existing code touched)
   ▸ Section 1: Chart Image Analyzer  (AI vision → PUMP / DUMP / WAIT)
   ▸ Section 2: Trading Calculator    (position size, P&L, R:R, liq price)

   HOW TO USE:
     Add ONE line at the bottom of your HTML, after your main app.js:
       <script src="additions.js"></script>
   ================================================================ */

(function () {

  /* ────────────────────────────────────────────────────────────────
     1.  INJECT CSS
  ──────────────────────────────────────────────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
    /* ── wrapper ── */
    #additionSections {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0 16px 60px;
    }

    /* ── shared section card ── */
    .add-card {
      background: var(--bg2, #131629);
      border: 1px solid var(--b, rgba(255,255,255,0.09));
      border-radius: 18px;
      padding: 28px 30px;
      margin: 28px 0;
    }
    .add-card-header { margin-bottom: 20px; }
    .add-card-header h2 {
      font-size: 1.25rem; font-weight: 700;
      margin: 0 0 5px; color: var(--text1, #e2e8f0);
    }
    .add-card-sub {
      color: var(--text3, #64748b);
      font-size: 0.84rem; margin: 0;
    }

    /* ══════════════ IMAGE ANALYZER ══════════════ */
    .ia-upload-zone {
      border: 2px dashed var(--b, rgba(255,255,255,0.15));
      border-radius: 12px; padding: 36px 20px;
      text-align: center; cursor: pointer;
      transition: border-color .2s, background .2s;
      margin-bottom: 14px;
    }
    .ia-upload-zone:hover, .ia-upload-zone.drag {
      border-color: var(--accent, #38bdf8);
      background: rgba(56,189,248,0.05);
    }
    .ia-upload-zone .ia-icon { font-size: 2.6rem; margin-bottom: 10px; }
    .ia-upload-zone .ia-text {
      font-size: 0.98rem; font-weight: 600;
      color: var(--text1, #e2e8f0);
    }
    .ia-upload-zone .ia-sub {
      font-size: 0.79rem;
      color: var(--text3, #64748b); margin-top: 4px;
    }
    .ia-preview-wrap {
      position: relative; margin-bottom: 14px;
    }
    .ia-preview-img {
      width: 100%; max-height: 360px;
      object-fit: contain; border-radius: 10px;
      border: 1px solid var(--b, rgba(255,255,255,0.1));
    }
    .ia-clear-btn {
      position: absolute; top: 10px; right: 10px;
      background: rgba(0,0,0,0.72); color: #fff;
      border: none; border-radius: 6px;
      padding: 4px 11px; cursor: pointer; font-size: 0.8rem;
    }
    .ia-analyze-btn {
      width: 100%; padding: 14px; border: none;
      border-radius: 10px; cursor: pointer; margin-bottom: 16px;
      background: linear-gradient(90deg,#38bdf8,#818cf8);
      color: #fff; font-size: 1rem; font-weight: 700;
      letter-spacing: .02em; transition: opacity .2s;
    }
    .ia-analyze-btn:disabled { opacity: .35; cursor: not-allowed; }
    .ia-analyze-btn:not(:disabled):hover { opacity: .88; }

    /* loading */
    .ia-loading {
      display: flex; align-items: center; gap: 12px;
      justify-content: center; padding: 22px;
      color: var(--text2, #94a3b8);
    }
    .ia-spinner {
      width: 22px; height: 22px;
      border: 3px solid rgba(255,255,255,0.1);
      border-top-color: #38bdf8;
      border-radius: 50%;
      animation: iaSpin .8s linear infinite;
      flex-shrink: 0;
    }
    @keyframes iaSpin { to { transform: rotate(360deg); } }

    /* verdict */
    .ia-verdict-box {
      display: flex; flex-direction: column;
      align-items: center; padding: 26px 20px;
      border-radius: 14px; margin-bottom: 16px;
      border: 2px solid transparent; text-align: center;
    }
    .ia-verdict-box.pump {
      background: rgba(34,197,94,0.09);
      border-color: rgba(34,197,94,0.38);
    }
    .ia-verdict-box.dump {
      background: rgba(239,68,68,0.09);
      border-color: rgba(239,68,68,0.38);
    }
    .ia-verdict-box.wait {
      background: rgba(234,179,8,0.09);
      border-color: rgba(234,179,8,0.38);
    }
    .ia-v-icon  { font-size: 3.2rem; margin-bottom: 8px; }
    .ia-v-label { font-size: 1.65rem; font-weight: 800; }
    .ia-verdict-box.pump .ia-v-label { color: #22c55e; }
    .ia-verdict-box.dump .ia-v-label { color: #ef4444; }
    .ia-verdict-box.wait .ia-v-label { color: #eab308; }
    .ia-v-conf  {
      font-size: .88rem;
      color: var(--text2, #94a3b8); margin-top: 6px;
    }

    /* reasons */
    .ia-reasons-box {
      background: rgba(0,0,0,0.22); border-radius: 11px;
      padding: 16px; margin-bottom: 12px;
    }
    .ia-reasons-title {
      font-weight: 700; font-size: .84rem;
      color: var(--text2, #94a3b8); margin-bottom: 10px;
    }
    .ia-reason-row {
      display: flex; gap: 9px; margin-bottom: 7px;
      font-size: .87rem; color: var(--text1, #e2e8f0);
      line-height: 1.55;
    }
    .ia-reason-row span:first-child { flex-shrink: 0; color: #38bdf8; }
    .ia-chips { display: flex; flex-wrap: wrap; gap: 7px; }
    .ia-chip {
      padding: 5px 12px; border-radius: 20px;
      font-size: .77rem; font-weight: 600;
      background: rgba(255,255,255,0.06);
      color: var(--text2, #94a3b8);
    }
    .ia-chip.bull { background: rgba(34,197,94,0.14); color: #22c55e; }
    .ia-chip.bear { background: rgba(239,68,68,0.14); color: #ef4444; }
    .ia-chip.neut { background: rgba(234,179,8,0.14);  color: #eab308; }

    /* ══════════════ TRADING CALCULATOR ══════════════ */
    .tc-grid-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
    }
    .tc-field { display: flex; flex-direction: column; gap: 5px; }
    .tc-label {
      font-size: .76rem; font-weight: 700;
      color: var(--text3, #64748b);
      text-transform: uppercase; letter-spacing: .05em;
    }
    .tc-input {
      background: rgba(0,0,0,0.28);
      border: 1px solid var(--b, rgba(255,255,255,0.1));
      border-radius: 8px; padding: 10px 14px;
      color: var(--text1, #e2e8f0); font-size: .95rem;
      outline: none; transition: border-color .2s;
      width: 100%; box-sizing: border-box;
    }
    .tc-input:focus { border-color: var(--accent, #38bdf8); }
    .tc-input option { background: #1a1a2e; }
    .tc-direction-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 0;
      border-radius: 9px; overflow: hidden;
      border: 1px solid var(--b, rgba(255,255,255,0.1));
      margin-bottom: 16px;
    }
    .tc-dir-btn {
      padding: 11px; border: none; cursor: pointer;
      font-weight: 700; font-size: .9rem; transition: background .2s, color .2s;
      background: rgba(0,0,0,0.22);
      color: var(--text3, #64748b);
    }
    .tc-dir-btn.active-long  { background: rgba(34,197,94,0.18); color: #22c55e; }
    .tc-dir-btn.active-short { background: rgba(239,68,68,0.18); color: #ef4444; }
    .tc-calc-btn {
      width: 100%; padding: 13px; border: none;
      border-radius: 10px; cursor: pointer;
      background: linear-gradient(90deg,#38bdf8,#818cf8);
      color: #fff; font-size: .98rem; font-weight: 700;
      transition: opacity .2s; margin-top: 4px;
    }
    .tc-calc-btn:hover { opacity: .88; }

    /* results */
    .tc-result-banner {
      padding: 15px 18px; border-radius: 11px;
      font-size: 1rem; font-weight: 700;
      margin-bottom: 16px; text-align: center;
      line-height: 1.5;
    }
    .tc-result-banner.long {
      background: rgba(34,197,94,0.1);
      border: 1px solid rgba(34,197,94,0.28);
      color: #22c55e;
    }
    .tc-result-banner.short {
      background: rgba(239,68,68,0.1);
      border: 1px solid rgba(239,68,68,0.28);
      color: #ef4444;
    }
    .tc-cards {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 14px;
    }
    .tc-card {
      background: rgba(0,0,0,0.22);
      border: 1px solid var(--b, rgba(255,255,255,0.08));
      border-radius: 11px; padding: 14px 16px;
    }
    .tc-card.profit { border-color: rgba(34,197,94,0.22); }
    .tc-card.loss   { border-color: rgba(239,68,68,0.22); }
    .tc-card.warn   { border-color: rgba(234,179,8,0.22); }
    .tc-card-title {
      font-size: .75rem; font-weight: 700;
      color: var(--text3, #64748b);
      text-transform: uppercase; letter-spacing: .05em;
      margin-bottom: 10px;
    }
    .tc-row-item {
      display: flex; justify-content: space-between;
      align-items: center; font-size: .84rem;
      margin-bottom: 5px;
    }
    .tc-rl { color: var(--text3, #64748b); }
    .tc-rv { font-weight: 700; color: var(--text1, #e2e8f0); }
    .tc-rv.g { color: #22c55e; }
    .tc-rv.r { color: #ef4444; }
    .tc-rv.y { color: #eab308; }

    /* R:R bar */
    .tc-rr-wrap {
      background: rgba(0,0,0,0.2); border-radius: 11px;
      padding: 15px 17px; margin-bottom: 12px;
    }
    .tc-rr-header {
      display: flex; justify-content: space-between;
      font-size: .83rem; margin-bottom: 8px;
    }
    .tc-rr-title { font-weight: 700; color: var(--text2, #94a3b8); }
    .tc-rr-ratio { font-weight: 800; color: var(--accent, #38bdf8); }
    .tc-rr-track {
      background: rgba(255,255,255,0.06);
      border-radius: 6px; height: 11px;
      overflow: hidden; display: flex;
    }
    .tc-rr-p { background: #22c55e; transition: width .4s; }
    .tc-rr-l { background: #ef4444; transition: width .4s; }
    .tc-rr-labels {
      display: flex; justify-content: space-between;
      margin-top: 6px; font-size: .77rem;
    }

    /* advice */
    .tc-advice {
      background: rgba(56,189,248,0.07);
      border: 1px solid rgba(56,189,248,0.18);
      border-radius: 11px; padding: 15px 17px;
      font-size: .87rem;
      color: var(--text2, #94a3b8); line-height: 1.65;
    }
    .tc-advice strong { color: var(--text1, #e2e8f0); }

    /* utility */
    .ia-hidden { display: none !important; }

    @media (max-width: 620px) {
      .tc-grid-inputs, .tc-cards { grid-template-columns: 1fr; }
      .tc-direction-row { grid-template-columns: 1fr 1fr; }
    }
  `;
  document.head.appendChild(style);

  /* ────────────────────────────────────────────────────────────────
     2.  INJECT HTML
  ──────────────────────────────────────────────────────────────── */
  const wrapper = document.createElement('div');
  wrapper.id = 'additionSections';
  wrapper.innerHTML = `

    <!-- ══════════ CHART IMAGE ANALYZER ══════════ -->
    <div class="add-card">
      <div class="add-card-header">
        <h2>📸 Chart Image Analyzer</h2>
        <p class="add-card-sub">Upload any trading chart — AI reads it using technical parameters and returns PUMP / DUMP / WAIT with full reasoning</p>
      </div>

      <!-- upload zone -->
      <div class="ia-upload-zone" id="iaZone">
        <input type="file" id="iaFile" accept="image/*" style="display:none">
        <div class="ia-icon">📊</div>
        <div class="ia-text">Click or drag & drop your chart image here</div>
        <div class="ia-sub">PNG · JPG · WEBP · GIF supported</div>
      </div>

      <!-- preview -->
      <div class="ia-preview-wrap ia-hidden" id="iaPreviewWrap">
        <img id="iaPreview" src="" alt="Chart preview" class="ia-preview-img"/>
        <button class="ia-clear-btn" id="iaClearBtn">✕ Remove</button>
      </div>

      <!-- action -->
      <button class="ia-analyze-btn" id="iaAnalyzeBtn" disabled>🔍 Analyze Chart with AI</button>

      <!-- loading -->
      <div class="ia-loading ia-hidden" id="iaLoading">
        <div class="ia-spinner"></div>
        <span>AI is analyzing your chart — reading patterns, indicators & structure…</span>
      </div>

      <!-- result -->
      <div id="iaResult" class="ia-hidden">
        <div class="ia-verdict-box" id="iaVerdictBox">
          <div class="ia-v-icon"  id="iaVerdictIcon"></div>
          <div class="ia-v-label" id="iaVerdictLabel"></div>
          <div class="ia-v-conf"  id="iaVerdictConf"></div>
        </div>
        <div class="ia-reasons-box" id="iaReasonsBox"></div>
        <div class="ia-chips"       id="iaChips"></div>
      </div>
    </div>

    <!-- ══════════ TRADING CALCULATOR ══════════ -->
    <div class="add-card">
      <div class="add-card-header">
        <h2>🧮 Trading Calculator</h2>
        <p class="add-card-sub">Enter your trade details to instantly calculate position size, profit at each target, loss at each stop, liquidation price, and risk/reward ratio</p>
      </div>

      <!-- direction toggle -->
      <div class="tc-direction-row">
        <button class="tc-dir-btn active-long" id="tcLongBtn"  onclick="tcSetDir('long')">📈 LONG</button>
        <button class="tc-dir-btn"             id="tcShortBtn" onclick="tcSetDir('short')">📉 SHORT</button>
      </div>

      <!-- inputs -->
      <div class="tc-grid-inputs">
        <div class="tc-field">
          <label class="tc-label">Coin / Symbol</label>
          <input class="tc-input" id="tcCoin"       type="text"   placeholder="e.g. BTC"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Entry Price ($)</label>
          <input class="tc-input" id="tcEntry"      type="number" placeholder="e.g. 65000" min="0" step="any"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Investment Amount ($)</label>
          <input class="tc-input" id="tcInvest"     type="number" placeholder="e.g. 500"   min="0" step="any"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Leverage (×)</label>
          <input class="tc-input" id="tcLev"        type="number" placeholder="e.g. 10"    min="1" max="125" step="1" value="10"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Target 1 ($)</label>
          <input class="tc-input" id="tcT1"         type="number" placeholder="e.g. 68000" min="0" step="any"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Target 2 ($)</label>
          <input class="tc-input" id="tcT2"         type="number" placeholder="e.g. 72000" min="0" step="any"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Stop Loss 1 ($)</label>
          <input class="tc-input" id="tcSL1"        type="number" placeholder="e.g. 63000" min="0" step="any"/>
        </div>
        <div class="tc-field">
          <label class="tc-label">Stop Loss 2 ($)</label>
          <input class="tc-input" id="tcSL2"        type="number" placeholder="e.g. 60000" min="0" step="any"/>
        </div>
      </div>

      <button class="tc-calc-btn" onclick="tcCalculate()">⚡ Calculate Trade</button>

      <!-- results -->
      <div id="tcResults" class="ia-hidden" style="margin-top:22px;">
        <div class="tc-result-banner" id="tcBanner"></div>
        <div class="tc-cards">

          <!-- position -->
          <div class="tc-card">
            <div class="tc-card-title">📦 Position Details</div>
            <div id="tcCardPos"></div>
          </div>

          <!-- liquidation -->
          <div class="tc-card warn">
            <div class="tc-card-title">⚠️ Liquidation Risk</div>
            <div id="tcCardLiq"></div>
          </div>

          <!-- target 1 -->
          <div class="tc-card profit">
            <div class="tc-card-title">🎯 Target 1 — Profit</div>
            <div id="tcCardT1"></div>
          </div>

          <!-- target 2 -->
          <div class="tc-card profit">
            <div class="tc-card-title">🎯 Target 2 — Profit</div>
            <div id="tcCardT2"></div>
          </div>

          <!-- stop loss 1 -->
          <div class="tc-card loss">
            <div class="tc-card-title">🛑 Stop Loss 1 — Risk</div>
            <div id="tcCardSL1"></div>
          </div>

          <!-- stop loss 2 -->
          <div class="tc-card loss">
            <div class="tc-card-title">🛑 Stop Loss 2 — Risk</div>
            <div id="tcCardSL2"></div>
          </div>

        </div>

        <!-- R:R bar -->
        <div class="tc-rr-wrap">
          <div class="tc-rr-header">
            <span class="tc-rr-title">Risk / Reward Ratio</span>
            <span class="tc-rr-ratio" id="tcRRLabel">—</span>
          </div>
          <div class="tc-rr-track">
            <div class="tc-rr-p" id="tcRRProfit" style="width:50%"></div>
            <div class="tc-rr-l" id="tcRRLoss"   style="width:50%"></div>
          </div>
          <div class="tc-rr-labels">
            <span style="color:#22c55e" id="tcRRPLabel">—</span>
            <span style="color:#ef4444" id="tcRRLLabel">—</span>
          </div>
        </div>

        <!-- advice -->
        <div class="tc-advice" id="tcAdvice"></div>
      </div>
    </div>
  `;

  /* insert after #dashboard if it exists, else append to body */
  const anchor = document.getElementById('dashboard');
  if (anchor && anchor.parentNode) {
    anchor.parentNode.insertBefore(wrapper, anchor.nextSibling);
  } else {
    document.body.appendChild(wrapper);
  }

  /* ────────────────────────────────────────────────────────────────
     3.  IMAGE ANALYZER — LOGIC
  ──────────────────────────────────────────────────────────────── */
  let _iaB64   = null;
  let _iaMime  = 'image/jpeg';
  let _tcDir   = 'long';   // shared direction state

  /* wire up file input */
  const iaZone    = document.getElementById('iaZone');
  const iaFile    = document.getElementById('iaFile');
  const iaPreWrap = document.getElementById('iaPreviewWrap');
  const iaPreview = document.getElementById('iaPreview');
  const iaClear   = document.getElementById('iaClearBtn');
  const iaBtn     = document.getElementById('iaAnalyzeBtn');
  const iaLoad    = document.getElementById('iaLoading');
  const iaResult  = document.getElementById('iaResult');

  iaZone.addEventListener('click', () => iaFile.click());

  iaZone.addEventListener('dragover', e => {
    e.preventDefault();
    iaZone.classList.add('drag');
  });
  iaZone.addEventListener('dragleave', () => iaZone.classList.remove('drag'));
  iaZone.addEventListener('drop', e => {
    e.preventDefault();
    iaZone.classList.remove('drag');
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) _iaLoadFile(f);
  });

  iaFile.addEventListener('change', e => {
    const f = e.target.files[0];
    if (f) _iaLoadFile(f);
  });

  iaClear.addEventListener('click', () => {
    _iaB64 = null;
    iaFile.value = '';
    iaPreWrap.classList.add('ia-hidden');
    iaZone.classList.remove('ia-hidden');
    iaBtn.disabled = true;
    iaResult.classList.add('ia-hidden');
  });

  iaBtn.addEventListener('click', _iaAnalyze);

  function _iaLoadFile(file) {
    _iaMime = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target.result;
      _iaB64 = dataUrl.split(',')[1];
      iaPreview.src = dataUrl;
      iaZone.classList.add('ia-hidden');
      iaPreWrap.classList.remove('ia-hidden');
      iaBtn.disabled = false;
      iaResult.classList.add('ia-hidden');
    };
    reader.readAsDataURL(file);
  }

  async function _iaAnalyze() {
    if (!_iaB64) return;
    iaLoad.classList.remove('ia-hidden');
    iaResult.classList.add('ia-hidden');
    iaBtn.disabled = true;

    const PROMPT = `You are an expert cryptocurrency technical analyst specializing in futures trading.
Analyze this trading chart image using ALL of the following parameters:

TREND ANALYSIS:
• Market structure: Higher Highs (HH), Higher Lows (HL) = uptrend | Lower Highs (LH), Lower Lows (LL) = downtrend
• EMA alignment: are short EMAs above long EMAs (bullish stack) or below (bearish stack)?

CANDLESTICK PATTERNS:
• Look for: Hammer, Shooting Star, Engulfing (bullish/bearish), Morning Star, Evening Star,
  Doji, Marubozu, Three White Soldiers, Three Black Crows, Pin Bar, Inside Bar, Harami,
  Kicker, Tweezer Top/Bottom, and any other patterns visible.

VOLUME ANALYSIS:
• Is volume increasing or decreasing?
• Does volume confirm price direction?
• Any volume anomalies (whale candles, exhaustion)?

MOMENTUM INDICATORS (if visible on chart):
• RSI: below 30 (oversold/bullish), above 70 (overbought/bearish)
• MACD: histogram expanding up (bullish) or down (bearish), crossovers
• Bollinger Bands: price at lower band (possible bounce), upper band (possible rejection)
• Stochastic: oversold cross-up (bullish), overbought cross-down (bearish)

SMART MONEY SIGNALS:
• Stop hunts (wicks that sweep a level then reverse)
• Order blocks (large candles followed by strong moves)
• Fair Value Gaps (FVG)
• Liquidity sweeps

SUPPORT & RESISTANCE:
• Key levels, round numbers, previous highs/lows

Give a verdict: PUMP (go long), DUMP (go short), or WAIT (no clear setup).

Respond ONLY in this JSON (no markdown, no extra text):
{
  "verdict": "PUMP" | "DUMP" | "WAIT",
  "confidence": <integer 0-100>,
  "summary": "<one concise sentence>",
  "reasons": [
    "<specific observation 1>",
    "<specific observation 2>",
    "<specific observation 3>",
    "<specific observation 4>",
    "<specific observation 5>"
  ],
  "indicators": [
    { "name": "<label>", "signal": "bull" | "bear" | "neut", "note": "<brief>" }
  ],
  "entry_advice": "<entry zone, stop placement, and target suggestion based on chart>"
}`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1200,
          messages: [{
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: _iaMime, data: _iaB64 } },
              { type: 'text', text: PROMPT }
            ]
          }]
        })
      });

      if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
      const data = await res.json();
      const raw  = (data.content || []).map(b => b.text || '').join('');
      const m    = raw.match(/\{[\s\S]*\}/);
      if (!m) throw new Error('No JSON returned from AI');
      _iaRender(JSON.parse(m[0]));

    } catch (err) {
      _iaRenderError(err.message);
    } finally {
      iaLoad.classList.add('ia-hidden');
      iaBtn.disabled = false;
    }
  }

  function _iaRender(r) {
    const verdict = (r.verdict || 'WAIT').toUpperCase();
    const cls     = verdict === 'PUMP' ? 'pump' : verdict === 'DUMP' ? 'dump' : 'wait';
    const icon    = verdict === 'PUMP' ? '🚀'   : verdict === 'DUMP' ? '💀'   : '⏸';
    const label   = verdict === 'PUMP' ? '🚀 PUMP — BULLISH SIGNAL'
                  : verdict === 'DUMP' ? '💀 DUMP — BEARISH SIGNAL'
                  :                      '⏸ WAIT — NO CLEAR ENTRY';

    document.getElementById('iaVerdictBox').className   = `ia-verdict-box ${cls}`;
    document.getElementById('iaVerdictIcon').textContent = icon;
    document.getElementById('iaVerdictLabel').textContent = label;
    document.getElementById('iaVerdictConf').textContent =
      `AI Confidence: ${r.confidence ?? '—'}%  ·  ${r.summary || ''}`;

    /* reasons */
    const reasons = (r.reasons || []).map(t =>
      `<div class="ia-reason-row"><span>▸</span><span>${t}</span></div>`
    ).join('');
    const advice  = r.entry_advice
      ? `<div class="ia-reason-row" style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.07)">
           <span>💡</span><span>${r.entry_advice}</span>
         </div>`
      : '';
    document.getElementById('iaReasonsBox').innerHTML =
      `<div class="ia-reasons-title">📋 Detailed Analysis</div>${reasons}${advice}`;

    /* indicator chips */
    document.getElementById('iaChips').innerHTML =
      (r.indicators || []).map(ind =>
        `<div class="ia-chip ${ind.signal}">${ind.name}: ${ind.note}</div>`
      ).join('');

    iaResult.classList.remove('ia-hidden');
  }

  function _iaRenderError(msg) {
    document.getElementById('iaVerdictBox').className    = 'ia-verdict-box wait';
    document.getElementById('iaVerdictIcon').textContent  = '⚠️';
    document.getElementById('iaVerdictLabel').textContent = 'Analysis Failed';
    document.getElementById('iaVerdictConf').textContent  = msg;
    document.getElementById('iaReasonsBox').innerHTML = '';
    document.getElementById('iaChips').innerHTML      = '';
    iaResult.classList.remove('ia-hidden');
  }

  /* ────────────────────────────────────────────────────────────────
     4.  TRADING CALCULATOR — LOGIC
  ──────────────────────────────────────────────────────────────── */

  /* direction toggle (exposed globally for onclick) */
  window.tcSetDir = function(dir) {
    _tcDir = dir;
    document.getElementById('tcLongBtn').className  =
      'tc-dir-btn' + (dir === 'long'  ? ' active-long'  : '');
    document.getElementById('tcShortBtn').className =
      'tc-dir-btn' + (dir === 'short' ? ' active-short' : '');
  };

  window.tcCalculate = function() {
    const coin   = (document.getElementById('tcCoin').value   || 'COIN').toUpperCase().replace('USDT','');
    const entry  = parseFloat(document.getElementById('tcEntry').value);
    const invest = parseFloat(document.getElementById('tcInvest').value);
    const lev    = Math.max(1, parseFloat(document.getElementById('tcLev').value) || 1);
    const t1     = parseFloat(document.getElementById('tcT1').value);
    const t2     = parseFloat(document.getElementById('tcT2').value);
    const sl1    = parseFloat(document.getElementById('tcSL1').value);
    const sl2    = parseFloat(document.getElementById('tcSL2').value);

    if (!entry || !invest) {
      alert('⚠️  Please enter at least an Entry Price and Investment Amount.');
      return;
    }

    const dir      = _tcDir;
    const position = invest * lev;          // total position value
    const qty      = position / entry;      // coin units

    /* Liquidation price (no fee buffer — simplified) */
    const liqPrice = dir === 'long'
      ? entry * (1 - 1 / lev)
      : entry * (1 + 1 / lev);
    const liqDist = ((Math.abs(liqPrice - entry) / entry) * 100).toFixed(2);

    /* P&L calculator */
    const pnl = price => {
      if (!price || isNaN(price)) return null;
      const move    = dir === 'long' ? price - entry : entry - price;
      const usd     = move * qty;
      const pct     = (move / entry) * lev * 100;
      const balance = invest + usd;
      return { price, usd, pct, balance };
    };

    const r1 = pnl(t1), r2 = pnl(t2);
    const s1 = pnl(sl1), s2 = pnl(sl2);

    /* Formatters */
    const fd = n => {
      if (n === null || isNaN(n)) return '—';
      const a = Math.abs(n);
      const prefix = n < 0 ? '-$' : '$';
      if (a >= 1e9) return prefix + (a/1e9).toFixed(2)  + 'B';
      if (a >= 1e6) return prefix + (a/1e6).toFixed(2)  + 'M';
      if (a >= 1e3) return prefix + a.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });
      if (a >= 1)   return prefix + a.toFixed(4);
      return prefix + a.toFixed(8);
    };
    const fp = n => (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
    const ri = (l, v, c='') =>
      `<div class="tc-row-item"><span class="tc-rl">${l}</span><span class="tc-rv ${c}">${v}</span></div>`;

    /* ── Banner */
    const banner = document.getElementById('tcBanner');
    banner.className = `tc-result-banner ${dir}`;
    banner.innerHTML =
      `${dir === 'long' ? '📈 LONG' : '📉 SHORT'} ${coin}USDT&nbsp;&nbsp;|&nbsp;&nbsp;` +
      `Entry: <strong>${fd(entry)}</strong>&nbsp;&nbsp;|&nbsp;&nbsp;` +
      `Leverage: <strong>${lev}×</strong>&nbsp;&nbsp;|&nbsp;&nbsp;` +
      `Position: <strong>${fd(position)}</strong>`;

    /* ── Position card */
    document.getElementById('tcCardPos').innerHTML =
      ri('Units / Contracts', qty.toFixed(6) + ' ' + coin) +
      ri('Position Size (USD)', fd(position)) +
      ri('Margin Used', fd(invest)) +
      ri('Leverage', lev + '×');

    /* ── Liquidation card */
    document.getElementById('tcCardLiq').innerHTML =
      ri('Liquidation Price', fd(liqPrice), 'y') +
      ri('Distance to Entry', liqDist + '%', 'y') +
      ri('Max Possible Loss', fd(invest), 'r') +
      ri('Safety Tip', lev >= 20 ? '⚠️ Very high leverage' : lev >= 10 ? '⚠️ Use tight SL' : '✅ Manageable');

    /* ── Target cards */
    const tCard = (el, res) => {
      if (!res) { document.getElementById(el).innerHTML = '<span style="color:#64748b;font-size:.82rem">Not set</span>'; return; }
      const c = res.usd >= 0 ? 'g' : 'r';
      document.getElementById(el).innerHTML =
        ri('Target Price', fd(res.price)) +
        ri('Profit (USD)', fd(res.usd), c) +
        ri('Return %', fp(res.pct), c) +
        ri('New Balance', fd(res.balance));
    };
    tCard('tcCardT1', r1);
    tCard('tcCardT2', r2);

    /* ── Stop loss cards */
    const sCard = (el, res) => {
      if (!res) { document.getElementById(el).innerHTML = '<span style="color:#64748b;font-size:.82rem">Not set</span>'; return; }
      document.getElementById(el).innerHTML =
        ri('Stop Price', fd(res.price)) +
        ri('Loss (USD)', fd(res.usd), 'r') +
        ri('Return %', fp(res.pct), 'r') +
        ri('Remaining Balance', fd(res.balance));
    };
    sCard('tcCardSL1', s1);
    sCard('tcCardSL2', s2);

    /* ── R:R bar */
    const bestP = r1 || r2
      ? Math.max(r1 ? r1.usd : -Infinity, r2 ? r2.usd : -Infinity)
      : 0;
    const worstL = s1 || s2
      ? Math.abs(Math.min(s1 ? s1.usd : Infinity, s2 ? s2.usd : Infinity))
      : 0;
    const total = (bestP > 0 ? bestP : 0) + (worstL > 0 ? worstL : 0) || 1;
    const pPct  = (((bestP > 0 ? bestP : 0) / total) * 100).toFixed(1);
    const lPct  = (((worstL > 0 ? worstL : 0) / total) * 100).toFixed(1);
    const rr    = worstL > 0 ? (bestP / worstL).toFixed(2) : '∞';

    document.getElementById('tcRRLabel').textContent   = `1 : ${rr}`;
    document.getElementById('tcRRProfit').style.width  = pPct + '%';
    document.getElementById('tcRRLoss').style.width    = lPct + '%';
    document.getElementById('tcRRPLabel').textContent  = `Max Profit: ${fd(bestP > 0 ? bestP : 0)}`;
    document.getElementById('tcRRLLabel').textContent  = `Max Loss: ${fd(worstL)}`;

    /* ── Advice */
    let adv = `<strong>${coin} ${dir.toUpperCase()} Trade Summary</strong><br>`;
    adv += `You're risking <strong>${fd(invest)}</strong> as margin with <strong>${lev}× leverage</strong>, opening a <strong>${fd(position)}</strong> position. `;
    if (liqPrice) adv += `Your liquidation is at <strong>${fd(liqPrice)}</strong> (${liqDist}% from entry) — if price reaches this, your entire margin is lost. `;
    if (rr !== '∞') {
      const rrNum = parseFloat(rr);
      if (rrNum >= 3)      adv += `✅ Excellent R:R of <strong>1:${rr}</strong> — this is a high-quality setup. `;
      else if (rrNum >= 2) adv += `✅ Good R:R of <strong>1:${rr}</strong> — acceptable risk setup. `;
      else if (rrNum >= 1) adv += `⚠️ R:R of <strong>1:${rr}</strong> is low — consider moving targets or tightening stop loss. `;
      else                 adv += `🚫 R:R of <strong>1:${rr}</strong> is unfavorable — risk outweighs reward. Adjust your levels. `;
    }
    if (lev >= 50) adv += `🚨 <strong>Extremely high leverage (${lev}×)!</strong> A ${(100/lev).toFixed(1)}% adverse move wipes your margin. Use with extreme caution. `;
    else if (lev >= 20) adv += `⚠️ <strong>High leverage (${lev}×).</strong> Small moves have amplified impact — always use a stop loss. `;

    document.getElementById('tcAdvice').innerHTML = adv;
    document.getElementById('tcResults').classList.remove('ia-hidden');
  };

})();
