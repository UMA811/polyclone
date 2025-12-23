const markets = [
  {
    id: 'election-2025',
    title: '2025年 US 大統領選で民主党候補が勝利する',
    category: '政治',
    description: 'Swing State の動向と世論調査をベースに、直近 30 日の資金フローを反映。',
    probability: 0.58,
    liquidity: 76,
    endsAt: daysFromNow(120),
    volume24h: 9200,
    sentiment: 62,
    spark: randomSeries(18, 0.48, 0.64),
  },
  {
    id: 'ai-regulation',
    title: '主要G7で 2025年末までに包括的 AI 規制法が成立する',
    category: 'テクノロジー',
    description: '各国議会の審議状況とロビー活動の強さをスコア化。',
    probability: 0.41,
    liquidity: 52,
    endsAt: daysFromNow(240),
    volume24h: 6100,
    sentiment: 44,
    spark: randomSeries(16, 0.32, 0.55),
  },
  {
    id: 'olympic-records',
    title: '次のオリンピックで 3 つ以上の世界記録が更新される',
    category: 'スポーツ',
    description: '競技別の選手フォームと気候条件から統計予測。',
    probability: 0.64,
    liquidity: 63,
    endsAt: daysFromNow(60),
    volume24h: 7100,
    sentiment: 69,
    spark: randomSeries(14, 0.5, 0.72),
  },
  {
    id: 'btc-price',
    title: 'ビットコインが今年 120,000 USD を超える',
    category: 'クリプト',
    description: 'オンチェーンデータ、ハッシュレート、マクロ指数を統合。',
    probability: 0.36,
    liquidity: 81,
    endsAt: daysFromNow(180),
    volume24h: 15400,
    sentiment: 38,
    spark: randomSeries(15, 0.24, 0.54),
  },
  {
    id: 'climate-pledge',
    title: '主要都市で 2026 年までに炭素税が導入される',
    category: '気候',
    description: '政策アナウンスと投資トレンドから算出した導入確率。',
    probability: 0.47,
    liquidity: 44,
    endsAt: daysFromNow(320),
    volume24h: 4300,
    sentiment: 51,
    spark: randomSeries(13, 0.36, 0.58),
  },
  {
    id: 'jpn-baseball',
    title: '来シーズンの日本プロ野球で 60 本塁打を超える選手が出る',
    category: 'スポーツ',
    description: '打球速度・出塁率・球場パークファクターを考慮。',
    probability: 0.29,
    liquidity: 35,
    endsAt: daysFromNow(220),
    volume24h: 2200,
    sentiment: 33,
    spark: randomSeries(12, 0.2, 0.4),
  },
];

const state = {
  balance: 5000,
  activeId: markets[0].id,
  positions: {},
  trades: [],
  filters: {
    category: 'all',
    timeframe: 'all',
    liquidity: 20,
    keyword: '',
    sort: 'hot',
  },
  theme: 'dark',
};

const dom = {
  balance: document.getElementById('userBalance'),
  marketGrid: document.getElementById('marketGrid'),
  marketDetail: document.getElementById('marketDetail'),
  detailTitle: document.getElementById('detailTitle'),
  detailDescription: document.getElementById('detailDescription'),
  detailMeta: document.getElementById('detailMeta'),
  detailProbability: document.getElementById('detailProbability'),
  detailSpark: document.getElementById('detailSpark'),
  detailHistory: document.getElementById('detailHistory'),
  amountInput: document.getElementById('amountInput'),
  amountSlider: document.getElementById('amountSlider'),
  placeOrder: document.getElementById('placeOrder'),
  orderMetrics: document.getElementById('orderMetrics'),
  sentimentBar: document.getElementById('sentimentBar'),
  sentimentMeta: document.getElementById('sentimentMeta'),
  riskMeter: document.getElementById('riskMeter'),
  riskNote: document.getElementById('riskNote'),
  tradeHistory: document.getElementById('tradeHistory'),
  portfolioStats: document.getElementById('portfolioStats'),
  portfolioHealth: document.getElementById('portfolioHealth'),
  positionPreview: document.getElementById('positionPreview'),
  portfolioSpark: document.getElementById('portfolioSpark'),
  metricMarkets: document.getElementById('metricMarkets'),
  metricVolume: document.getElementById('metricVolume'),
  metricWinRate: document.getElementById('metricWinRate'),
  searchInput: document.getElementById('searchInput'),
  categoryChips: document.getElementById('categoryChips'),
  timeframeChips: document.getElementById('timeframeChips'),
  liquidityRange: document.getElementById('liquidityRange'),
  liquidityValue: document.getElementById('liquidityValue'),
  resetFilters: document.getElementById('resetFilters'),
  sortSelect: document.getElementById('sortSelect'),
  orderTabs: document.querySelectorAll('.order-toggle .btn.tab'),
  detailSection: document.getElementById('marketDetail'),
  toggleTheme: document.getElementById('toggleTheme'),
  orderNote: document.querySelector('.order .muted'),
};

init();

function init() {
  renderFilterChips();
  renderMetrics();
  renderMarkets();
  renderDetail(state.activeId);
  renderPortfolio();
  bindEvents();
  updatePortfolioSpark();
}

function renderMetrics() {
  dom.metricMarkets.textContent = `${markets.length}件`;
  const volume = markets.reduce((acc, m) => acc + m.volume24h, 0);
  dom.metricVolume.textContent = `${numberWithComma(volume)} pt`;
  dom.metricWinRate.textContent = `${Math.min(92, 64 + state.trades.length * 3)}%`;
}

function bindEvents() {
  dom.searchInput.addEventListener('input', (e) => {
    state.filters.keyword = e.target.value;
    renderMarkets();
  });

  dom.liquidityRange.addEventListener('input', (e) => {
    state.filters.liquidity = Number(e.target.value);
    dom.liquidityValue.textContent = e.target.value;
    renderMarkets();
  });

  dom.resetFilters.addEventListener('click', () => {
    state.filters = { ...state.filters, category: 'all', timeframe: 'all', keyword: '', liquidity: 20 };
    dom.searchInput.value = '';
    dom.liquidityRange.value = 20;
    dom.liquidityValue.textContent = 20;
    activateChip(dom.categoryChips, 'all');
    activateChip(dom.timeframeChips, 'all');
    renderMarkets();
  });

  dom.amountSlider.addEventListener('input', syncAmountInputs);
  dom.amountInput.addEventListener('input', syncAmountInputs);

  dom.sortSelect.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderMarkets();
  });

  dom.orderTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      dom.orderTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      updateOrderMetrics();
    });
  });

  dom.placeOrder.addEventListener('click', placeOrder);
  dom.toggleTheme.addEventListener('click', toggleTheme);
}

function renderFilterChips() {
  const categories = ['all', ...new Set(markets.map((m) => m.category))];
  dom.categoryChips.innerHTML = categories
    .map((cat) => `<button class="chip${cat === 'all' ? ' active' : ''}" data-cat="${cat}">${cat}</button>`)
    .join('');

  const timeframes = [
    { id: 'all', label: 'すべて' },
    { id: '7', label: '7日以内' },
    { id: '30', label: '30日以内' },
    { id: '180', label: '半年以内' },
  ];
  dom.timeframeChips.innerHTML = timeframes
    .map((tf) => `<button class="chip${tf.id === 'all' ? ' active' : ''}" data-tf="${tf.id}">${tf.label}</button>`)
    .join('');

  dom.categoryChips.querySelectorAll('.chip').forEach((chip) =>
    chip.addEventListener('click', () => {
      state.filters.category = chip.dataset.cat;
      activateChip(dom.categoryChips, chip.dataset.cat);
      renderMarkets();
    }),
  );

  dom.timeframeChips.querySelectorAll('.chip').forEach((chip) =>
    chip.addEventListener('click', () => {
      state.filters.timeframe = chip.dataset.tf;
      activateChip(dom.timeframeChips, chip.dataset.tf);
      renderMarkets();
    }),
  );
}

function activateChip(container, id) {
  container.querySelectorAll('.chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.cat === id || chip.dataset.tf === id);
  });
}

function renderMarkets() {
  const filtered = markets
    .filter((m) => m.liquidity >= state.filters.liquidity)
    .filter((m) => (state.filters.category === 'all' ? true : m.category === state.filters.category))
    .filter((m) =>
      state.filters.keyword
        ? m.title.toLowerCase().includes(state.filters.keyword.toLowerCase()) ||
          m.description.toLowerCase().includes(state.filters.keyword.toLowerCase())
        : true,
    )
    .filter((m) => matchTimeframe(m.endsAt, state.filters.timeframe));

  const sorted = [...filtered].sort((a, b) => sortMarkets(a, b, state.filters.sort));

  dom.marketGrid.innerHTML = sorted
    .map((market) => marketCardTemplate(market))
    .join('');

  dom.metricMarkets.textContent = `${sorted.length}件`;

  dom.marketGrid.querySelectorAll('.market-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.activeId = card.dataset.id;
      renderDetail(state.activeId);
    });
  });
}

function renderDetail(id) {
  const market = markets.find((m) => m.id === id);
  if (!market) return;

  dom.detailTitle.textContent = market.title;
  dom.detailDescription.textContent = market.description;
  dom.detailProbability.textContent = `${Math.round(market.probability * 100)}%`; 
  dom.detailSpark.innerHTML = sparkline(market.spark);

  dom.detailMeta.innerHTML = `
    <div class="meta-chip">
      <div class="label">カテゴリー</div>
      <div>${market.category}</div>
    </div>
    <div class="meta-chip">
      <div class="label">流動性</div>
      <div>${market.liquidity}</div>
    </div>
    <div class="meta-chip">
      <div class="label">終了</div>
      <div>${formatDate(market.endsAt)}</div>
    </div>
    <div class="meta-chip">
      <div class="label">24h 取引</div>
      <div>${numberWithComma(market.volume24h)} pt</div>
    </div>
  `;

  dom.sentimentBar.style.setProperty('--sent', `${market.sentiment}%`);
  dom.sentimentMeta.innerHTML = `<span>Yes ${market.sentiment}%</span><span>No ${100 - market.sentiment}%</span>`;
  dom.sentimentBar.style.setProperty('background', `linear-gradient(90deg, #60a5fa ${market.sentiment}%, #f472b6 ${market.sentiment}%)`);

  const risk = Math.min(90, Math.round((100 - market.liquidity) * 0.9));
  dom.riskMeter.style.setProperty('--risk', `${risk}%`);
  dom.riskNote.textContent = risk < 40 ? '低ボラティリティ' : risk < 70 ? '中程度のリスク' : '高ボラティリティ';

  renderDetailHistory(id);
  updateOrderMetrics();
  highlightActiveCard();
}

function renderDetailHistory(id) {
  const trades = state.trades.filter((t) => t.id === id).slice(0, 5);
  dom.detailHistory.innerHTML = trades.length
    ? trades
        .map(
          (t) => `
          <div class="mini-item">
            <span>${t.side.toUpperCase()} x${t.shares}</span>
            <span>${formatTime(t.time)}</span>
          </div>`
        )
        .join('')
    : '<p class="muted">まだ取引はありません。</p>';
}

function renderPortfolio() {
  dom.balance.textContent = `${numberWithComma(state.balance)} pt`;
  const entries = Object.keys(state.positions);
  const exposure = entries.reduce((acc, id) => acc + state.positions[id].spent, 0);
  const avgSize = entries.length ? Math.round(exposure / entries.length) : 0;
  const diversification = Math.min(100, entries.length * 20);

  dom.portfolioStats.innerHTML = `
    <div class="stat-line"><span>建玉総額</span><strong>${numberWithComma(exposure)} pt</strong></div>
    <div class="stat-line"><span>平均ポジション</span><strong>${numberWithComma(avgSize)} pt</strong></div>
    <div class="stat-line"><span>分散度</span><strong>${diversification}%</strong></div>
  `;

  dom.portfolioHealth.textContent = diversification > 60 ? 'Balanced' : '集中気味';
  dom.portfolioHealth.className = `pill soft${diversification > 60 ? '' : ' warn'}`;

  dom.tradeHistory.innerHTML = state.trades.length
    ? state.trades
        .map(
          (t) => `
            <div class="history-item">
              <div class="title">${getMarket(t.id).title}</div>
              <div class="meta">
                <span>${t.side.toUpperCase()} x${t.shares} @ ${Math.round(t.price * 100)}%</span>
                <span>${formatTime(t.time)}</span>
              </div>
              <div class="meta">
                <span>投入 ${numberWithComma(t.amount)} pt</span>
                <span>想定 ${numberWithComma(Math.round(t.payout))} pt</span>
              </div>
            </div>
          `,
        )
        .join('')
    : '<p class="muted">まだ履歴がありません。</p>';

  renderPositionPreview();
}

function renderPositionPreview() {
  const items = Object.entries(state.positions);
  dom.positionPreview.innerHTML = items.length
    ? items
        .map(([id, pos]) => {
          const market = getMarket(id);
          const exposure = numberWithComma(Math.round(pos.spent));
          const bias = pos.yes > pos.no ? 'Yes 優勢' : pos.no > pos.yes ? 'No 優勢' : 'ニュートラル';
          return `
            <div class="position">
              <div class="title">${market.title}</div>
              <div class="stat">${bias} / 投入 ${exposure} pt</div>
            </div>
          `;
        })
        .join('')
    : '<p class="muted">ポジションはまだありません。</p>';
}

function placeOrder() {
  const market = getMarket(state.activeId);
  const side = document.querySelector('.order-toggle .btn.tab.active').dataset.side;
  const amount = Number(dom.amountInput.value || 0);
  if (Number.isNaN(amount) || amount <= 0) return notify('有効なポイントを入力してください');
  if (amount > state.balance) return notify('残ポイントが不足しています');

  const price = side === 'yes' ? market.probability : 1 - market.probability;
  const shares = +(amount / price).toFixed(2);
  const payout = shares * 100;
  state.balance -= amount;

  if (!state.positions[market.id]) state.positions[market.id] = { yes: 0, no: 0, spent: 0 };
  state.positions[market.id][side] += shares;
  state.positions[market.id].spent += amount;

  state.trades.unshift({ id: market.id, side, amount, shares, price, payout, time: new Date() });
  if (state.trades.length > 24) state.trades.pop();

  adjustMarket(market, amount, side);
  renderDetail(market.id);
  renderPortfolio();
  renderMarkets();
  renderMetrics();
  notify('注文を受け付けました');
}

function adjustMarket(market, amount, side) {
  const impact = Math.min(0.12, amount / 6000);
  market.probability = clamp(
    side === 'yes' ? market.probability + impact * 0.6 : market.probability - impact * 0.6,
    0.05,
    0.95,
  );
  const next = [...market.spark, market.probability];
  market.spark = next.slice(-18);
  market.sentiment = clamp(Math.round(market.sentiment + (side === 'yes' ? 5 : -5)), 10, 90);
}

function updateOrderMetrics() {
  const market = getMarket(state.activeId);
  const side = document.querySelector('.order-toggle .btn.tab.active').dataset.side;
  const amount = Number(dom.amountInput.value || 0);
  const price = side === 'yes' ? market.probability : 1 - market.probability;
  const shares = amount > 0 ? amount / price : 0;
  const payout = shares * 100;
  const breakeven = Math.round(price * 100);

  dom.orderMetrics.innerHTML = `
    <div class="row"><span>参考価格</span><strong>${Math.round(price * 100)}%</strong></div>
    <div class="row"><span>獲得シェア</span><strong>${shares.toFixed(2)} 枚</strong></div>
    <div class="row"><span>最大リターン</span><strong>${numberWithComma(Math.round(payout))} pt</strong></div>
    <div class="row"><span>損益分岐</span><strong>${breakeven}%</strong></div>
  `;

  dom.orderNote.textContent = amount > state.balance ? '残ポイント不足です' : '架空ポイントのみ。金銭は一切発生しません。';
}

function highlightActiveCard() {
  dom.marketGrid.querySelectorAll('.market-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.id === state.activeId);
  });
}

function syncAmountInputs(e) {
  const value = Number(e.target.value || 0);
  dom.amountInput.value = value;
  dom.amountSlider.value = value;
  updateOrderMetrics();
}

function marketCardTemplate(market) {
  return `
    <article class="market-card" data-id="${market.id}">
      <div class="market-title">${market.title}</div>
      <div class="market-meta">
        <span>${market.category}</span>
        <span>終了 ${daysUntil(market.endsAt)}日</span>
      </div>
      <div class="market-prob">
        <span class="badge yes">Yes ${Math.round(market.probability * 100)}%</span>
        <span class="badge no">No ${100 - Math.round(market.probability * 100)}%</span>
      </div>
      <div class="market-meta">
        <span>流動性 ${market.liquidity}</span>
        <span>24h ${numberWithComma(market.volume24h)}pt</span>
      </div>
    </article>
  `;
}

function renderDetailHistoryPreview() {
  renderDetailHistory(state.activeId);
}

function renderPortfolioSpark() {
  dom.portfolioSpark.innerHTML = sparkline(randomSeries(16, 0.4, 0.85));
}

function updatePortfolioSpark() {
  renderPortfolioSpark();
  setInterval(renderPortfolioSpark, 8000);
}

function toggleTheme() {
  const body = document.body;
  const isLight = body.dataset.theme === 'light';
  if (isLight) {
    body.dataset.theme = 'dark';
    body.style.background = '';
    state.theme = 'dark';
  } else {
    body.dataset.theme = 'light';
    body.style.background = '#f5f7fb';
    state.theme = 'light';
  }
}

function notify(message) {
  dom.orderNote.textContent = message;
  dom.orderNote.style.color = '#fcd34d';
  setTimeout(() => {
    dom.orderNote.style.color = '';
    dom.orderNote.textContent = '架空ポイントのみ。金銭は一切発生しません。';
  }, 2200);
}

function getMarket(id) {
  return markets.find((m) => m.id === id);
}

function sortMarkets(a, b, sort) {
  if (sort === 'probability') return b.probability - a.probability;
  if (sort === 'ending') return a.endsAt - b.endsAt;
  return b.volume24h - a.volume24h;
}

function matchTimeframe(date, filter) {
  if (filter === 'all') return true;
  const days = daysUntil(date);
  return days <= Number(filter);
}

function sparkline(values) {
  const width = 320;
  const height = 80;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const scaleX = (width - 20) / (values.length - 1);
  const scaleY = (height - 20) / (max - min || 1);
  const points = values
    .map((v, i) => `${10 + i * scaleX},${height - 10 - (v - min) * scaleY}`)
    .join(' ');
  const lastValue = values[values.length - 1];
  return `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="grad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#f472b6" stop-opacity="0.9" />
        </linearGradient>
      </defs>
      <polyline points="${points}" fill="none" stroke="url(#grad)" stroke-width="3" stroke-linecap="round" />
      <circle cx="${10 + (values.length - 1) * scaleX}" cy="${height - 10 - (lastValue - min) * scaleY}" r="5" fill="#fff" stroke="#0ea5e9" stroke-width="2" />
    </svg>
  `;
}

function randomSeries(length, min = 0.3, max = 0.7) {
  const series = [];
  let current = (min + max) / 2;
  for (let i = 0; i < length; i += 1) {
    const change = (Math.random() - 0.5) * 0.06;
    current = clamp(current + change, min, max);
    series.push(Number(current.toFixed(3)));
  }
  return series;
}

function numberWithComma(num) {
  return Number(num || 0).toLocaleString('en-US');
}

function daysUntil(date) {
  return Math.max(1, Math.ceil((date - Date.now()) / (1000 * 60 * 60 * 24)));
}

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date) {
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

function formatTime(date) {
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
