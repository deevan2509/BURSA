(() => {
  const rm = (n, d = 2) =>
    "RM " +
    Number(n).toLocaleString("en-MY", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const num = (n, d = 2) =>
    Number(n).toLocaleString("en-MY", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const val = (id) => parseFloat($(id).value);

  const progress = $("#progress");
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    let current = "";
    $$("section[id]").forEach((sec) => {
      if (sec.getBoundingClientRect().top < 160) current = sec.id;
    });
    $$(".nav-links a").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = $("#navToggle");
  const links = $("#navLinks");
  toggle.addEventListener("click", () => links.classList.toggle("open"));
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") links.classList.remove("open");
  });

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = $("#heroCanvas");
  const ctx = canvas.getContext("2d");
  const series = [];
  let price = 100;
  for (let i = 0; i < 90; i++) {
    const cycle = Math.sin(i / 14) * 8 + Math.sin(i / 5) * 2;
    price = Math.max(40, price + cycle * 0.08 + Math.sin(i) * 1.4);
    const o = price;
    const c = price + Math.sin(i * 1.7) * 2.2;
    const h = Math.max(o, c) + 1.4;
    const l = Math.min(o, c) - 1.6;
    series.push({ o, h, l, c });
    price = c;
  }
  let frame = 0;
  function drawHero() {
    const w = canvas.width = canvas.clientWidth * devicePixelRatio;
    const h = canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(231,201,138,0.12)";
    ctx.lineWidth = 1;
    for (let y = 40; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(W - 16, y);
      ctx.stroke();
    }
    const visible = series.length;
    const min = Math.min(...series.map((d) => d.l));
    const max = Math.max(...series.map((d) => d.h));
    const x0 = 24;
    const plotW = W - 48;
    const yOf = (p) => 24 + ((max - p) / (max - min)) * (H - 64);
    ctx.beginPath();
    series.forEach((d, i) => {
      const x = x0 + (i / (visible - 1)) * plotW;
      i ? ctx.lineTo(x, yOf(d.c)) : ctx.moveTo(x, yOf(d.c));
    });
    ctx.strokeStyle = "#e7c98a";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const gap = plotW / visible;
    series.forEach((d, i) => {
      const x = x0 + i * gap + gap / 2;
      const up = d.c >= d.o;
      ctx.strokeStyle = up ? "#3ddec8" : "#ff8b7a";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, yOf(d.h));
      ctx.lineTo(x, yOf(d.l));
      ctx.stroke();
      const top = yOf(Math.max(d.o, d.c));
      const bot = yOf(Math.min(d.o, d.c));
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x - 3.2, top, 6.4, Math.max(2, bot - top));
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = "rgba(231,201,138,0.85)";
    ctx.font = "12px Outfit, sans-serif";
    ctx.fillText("Illustrative cycle  ·  accumulation → markup → distribution → decline", 20, 22);
    if (!reduce) {
      frame++;
      const last = series[series.length - 1];
      const base = last.base ?? (last.base = last.c);
      last.c = base + Math.sin(frame / 18) * 1.1;
      last.h = Math.max(last.o, last.c) + 1.2;
      last.l = Math.min(last.o, last.c) - 1.2;
      requestAnimationFrame(drawHero);
    }
  }
  drawHero();

  const chartDefaults = () => {
    if (!window.Chart) return;
    Chart.defaults.color = "#93a4b8";
    Chart.defaults.font.family = "Outfit, sans-serif";
    Chart.defaults.borderColor = "rgba(232,238,246,0.08)";
  };
  chartDefaults();

  const marketCanvas = $("#marketChart");
  if (window.Chart && marketCanvas) {
    new Chart(marketCanvas, {
      type: "doughnut",
      data: {
        labels: ["Main Market 811", "ACE Market 205", "LEAP Market 51"],
        datasets: [{
          data: [811, 205, 51],
          backgroundColor: ["#e7c98a", "#3ddec8", "#7eb6ff"],
          borderWidth: 0,
        }],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
        cutout: "62%",
      },
    });
  }

  const peers = {
    labels: ["Maybank", "TNB", "Top Glove", "MR DIY"],
    per: [9.5, 11, 20, 30],
    pbr: [1.2, 1.25, 1.8, 4],
    dy: [7, 5, 2, 1.5],
  };
  if (window.Chart && $("#valChart")) {
    new Chart($("#valChart"), {
      data: {
        labels: peers.labels,
        datasets: [
          { type: "bar", label: "PER (x)", data: peers.per, backgroundColor: "#e7c98a", yAxisID: "y" },
          { type: "bar", label: "PBR (x)", data: peers.pbr, backgroundColor: "#7eb6ff", yAxisID: "y" },
          { type: "line", label: "DY %", data: peers.dy, borderColor: "#3ddec8", backgroundColor: "#3ddec8", tension: 0.3, yAxisID: "y1" },
        ],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
        scales: {
          y: { title: { display: true, text: "Multiple" }, beginAtZero: true },
          y1: { position: "right", title: { display: true, text: "Yield %" }, grid: { drawOnChartArea: false }, beginAtZero: true },
        },
      },
    });
  }

  const lev = {
    labels: ["Maybank", "TNB", "MR DIY", "Top Glove"],
    ngr: [0, 60, -10, 30],
    tler: [10, 1.5, 0.4, 0.6],
  };
  if (window.Chart && $("#levChart")) {
    new Chart($("#levChart"), {
      type: "bar",
      data: {
        labels: lev.labels,
        datasets: [
          { label: "NGR %", data: lev.ngr, backgroundColor: "#e7c98a" },
          { label: "TLER (x)", data: lev.tler, backgroundColor: "#ff8b7a" },
        ],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
        scales: { y: { beginAtZero: true } },
      },
    });
  }

  function readFee() {
    const shares = val("#feeShares");
    const buy = val("#feeBuy");
    const sell = val("#feeSell");
    const rate = val("#feeRate") / 100;
    const minBrok = val("#feeMin");
    if (![shares, buy, sell, rate, minBrok].every((n) => Number.isFinite(n) && n >= 0) || shares <= 0) {
      $("#feeOut").innerHTML = "<p>Enter a share quantity and both prices.</p>";
      return;
    }
    const buyVal = shares * buy;
    const sellVal = shares * sell;
    const stamp = (v) => Math.min(1000, Math.max(v > 0 ? 1 : 0, Math.ceil(v * 0.001 - 1e-8)));
    const clear = (v) => Math.min(1000, v * 0.0003);
    const brok = (v) => Math.max(minBrok, v * rate);
    const costs = stamp(buyVal) + stamp(sellVal) + clear(buyVal) + clear(sellVal) + brok(buyVal) + brok(sellVal);
    const gross = sellVal - buyVal;
    const net = gross - costs;
    const lots = shares / 100;
    $("#feeOut").innerHTML = `
      <strong class="${net >= 0 ? "up" : "down"}">${rm(net)}</strong>
      <p>Gross ${rm(gross)} on ${num(shares, 0)} shares (${num(lots, 2)} board lots). Round-trip costs ${rm(costs)}: stamp duty ${rm(stamp(buyVal) + stamp(sellVal), 2)}, clearing ${rm(clear(buyVal) + clear(sellVal))}, brokerage ${rm(brok(buyVal) + brok(sellVal))}.</p>
      <p>${shares % 100 === 0 ? "Quantity matches the 100-share board lot." : "This quantity is not a whole number of 100-share board lots."}</p>`;
  }
  ["#feeShares", "#feeBuy", "#feeSell", "#feeRate", "#feeMin"].forEach((id) => $(id).addEventListener("input", readFee));
  readFee();

  const alloc = { etf: 60, reit: 20, etbs: 20 };
  let allocChart;
  function renderAlloc() {
    const sum = alloc.etf + alloc.reit + alloc.etbs || 1;
    ["etf", "reit", "etbs"].forEach((k) => {
      $("#a-" + k).value = Math.round(alloc[k]);
      $("#v-" + k).textContent = Math.round(alloc[k]) + "%";
    });
    const tilt =
      alloc.etf >= 55 ? "This mix keeps equity growth in the lead, with property income and fixed income as stabilisers. It matches the programme’s 60 / 20 / 20 illustration when the sliders sit there."
      : alloc.etbs >= 40 ? "Fixed income is doing the steadying work. Coupon or profit payments cushion equity swings, and the price of that calm is a slower growth rate."
      : alloc.reit >= 30 ? "Listed property is a meaningful income sleeve. Yields can look generous, and the same sleeve is sensitive to interest rates and occupancy."
      : "The three sleeves are close together. Growth, rent, and coupons each have room to matter.";
    $("#allocStory").textContent = tilt + " Weights are " + Math.round(alloc.etf) + "% equity ETFs, " + Math.round(alloc.reit) + "% REITs, " + Math.round(alloc.etbs) + "% ETBS.";
    if (!window.Chart) return;
    const data = [alloc.etf, alloc.reit, alloc.etbs];
    if (!allocChart) {
      allocChart = new Chart($("#allocChart"), {
        type: "doughnut",
        data: {
          labels: ["ETFs", "REITs", "ETBS"],
          datasets: [{ data, backgroundColor: ["#e7c98a", "#3ddec8", "#7eb6ff"], borderWidth: 0 }],
        },
        options: { plugins: { legend: { position: "bottom" } }, cutout: "58%" },
      });
    } else {
      allocChart.data.datasets[0].data = data;
      allocChart.update();
    }
  }
  let allocLock = false;
  function setAlloc(key, value) {
    if (allocLock) return;
    allocLock = true;
    value = Math.min(100, Math.max(0, value));
    const others = ["etf", "reit", "etbs"].filter((k) => k !== key);
    const rest = 100 - value;
    const base = others.reduce((s, k) => s + alloc[k], 0) || 1;
    alloc[key] = value;
    others.forEach((k) => { alloc[k] = (rest * alloc[k]) / base; });
    const drift = 100 - (alloc.etf + alloc.reit + alloc.etbs);
    alloc.etbs += drift;
    allocLock = false;
    renderAlloc();
  }
  ["etf", "reit", "etbs"].forEach((k) => {
    $("#a-" + k).addEventListener("input", (e) => setAlloc(k, parseFloat(e.target.value)));
  });
  $$("[data-profile]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [e, r, b] = btn.dataset.profile.split(",").map(Number);
      alloc.etf = e; alloc.reit = r; alloc.etbs = b;
      $$("[data-profile]").forEach((b) => b.classList.toggle("on", b === btn));
      renderAlloc();
    });
  });
  renderAlloc();

  const examples = {
    npm: { rev: 50, npmProfit: 8, note: "Maybank teaching example: RM50 billion revenue and RM8 billion net profit." },
    roa: { roaProfit: 4, assets: 180, note: "Tenaga Nasional teaching example: RM4 billion profit on RM180 billion of assets." },
    roe: { roeProfit: 0.2, roeEquity: 5, note: "Top Glove teaching example: RM200 million profit on RM5 billion of equity." },
    per: { price: 9.5, eps: 1, note: "Maybank teaching example: RM9.50 against RM1.00 of earnings." },
    pbr: { price: 10, bvps: 8, note: "Tenaga Nasional teaching example: RM10.00 against RM8.00 book value per share." },
    dy: { price: 4, dps: 0.4, note: "Public Bank teaching example: RM0.40 dividend on a RM4.00 share." },
    epsg: { now: 1.1, prev: 1, note: "Maybank teaching example: EPS from RM1.00 to RM1.10." },
    ngr: { debt: 40, cash: 10, ngrEquity: 50, note: "Tenaga Nasional teaching example: RM40 billion debt, RM10 billion cash, RM50 billion equity." },
    derst: { st: 2, stEquity: 50, note: "Public Bank teaching example: RM2 billion short-term debt against RM50 billion equity." },
    derlt: { lt: 5, ltEquity: 10, note: "Sime Darby Plantation teaching example: RM5 billion long-term debt against RM10 billion equity." },
    tler: { liab: 3, tlerEquity: 5, note: "Top Glove teaching example: RM3 billion liabilities against RM5 billion equity." },
  };

  function line(label, value, text) {
    return `<div class="stat-row"><span>${label}</span><b>${value}</b></div><p>${text}</p>`;
  }
  function ratios() {
    const parts = [];
    const rev = val("#npmRev"), np = val("#npmNp");
    if (rev > 0 && Number.isFinite(np)) {
      const npm = (np / rev) * 100;
      parts.push(line("Net profit margin", num(npm) + "%", "Each ringgit of revenue leaves " + rm(npm / 100, 2) + " of net profit. Retail examples in the programme often land around 5–10%. Banks and some technology names were shown above 15%. Compare inside one industry."));
    }
    const roaP = val("#roaP"), assets = val("#roaA");
    if (assets > 0 && Number.isFinite(roaP)) {
      const roa = (roaP / assets) * 100;
      parts.push(line("Return on assets", num(roa) + "%", "Profit produced by each ringgit of assets. Asset-heavy utilities, plantations, and oil and gas often sit near 2–5%. Asset-light businesses were described as more often above 10%."));
    }
    const roeP = val("#roeP"), eq = val("#roeE");
    if (eq > 0 && Number.isFinite(roeP)) {
      const roe = (roeP / eq) * 100;
      parts.push(line("Return on equity", num(roe) + "%", "Profit on shareholders’ funds. The programme treats something above 10% as a healthy zone for many industries, and above 12% as common for banks. A reading above 30% is a prompt to check debt, because leverage can lift ROE."));
    }
    const price = val("#vPrice"), eps = val("#vEps"), bvps = val("#vBvps"), dps = val("#vDps");
    if (eps && Number.isFinite(price)) {
      const per = price / eps;
      parts.push(line("Price earnings", num(per) + "×", eps < 0 ? "Earnings are negative, so the multiple is negative and the company is loss-making in this period." : "Investors are paying " + rm(price) + " for each ringgit of earnings. Programme ranges: banks about 8–15×, utilities 8–12×, consumer 10–20×, technology 20–50×."));
    }
    if (bvps > 0 && Number.isFinite(price)) {
      const pbr = price / bvps;
      parts.push(line("Price to book", num(pbr) + "×", pbr < 1 ? "The share is priced under book value in this example." : "The share is priced at a premium to book value. Programme ranges: banks about 0.8–1.5×, plantation 0.5–1.2×, technology 2–5×."));
    }
    if (price > 0 && Number.isFinite(dps)) {
      const dy = (dps / price) * 100;
      parts.push(line("Dividend yield", num(dy) + "%", "Cash income relative to the price paid. Above 5% was framed as income territory for banks, REITs, and utilities. Below 2% often means profits are being reinvested. A sudden jump in yield can be a falling share price."));
    }
    const now = val("#epsNow"), prev = val("#epsPrev");
    if (prev && Number.isFinite(now)) {
      const g = ((now - prev) / Math.abs(prev)) * 100;
      parts.push(line("EPS growth", num(g) + "%", "Change in earnings per share. Programme healthy zones: banks 5–15%, consumer 8–20%, technology 15–30%, utilities 3–8%. Plantation growth was described as cyclical with palm-oil prices."));
    }
    const debt = val("#ngrDebt"), cash = val("#ngrCash"), neq = val("#ngrEq");
    if (neq > 0 && [debt, cash].every(Number.isFinite)) {
      const ngr = ((debt - cash) / neq) * 100;
      parts.push(line("Net gearing", num(ngr) + "%", ngr < 0 ? "Cash exceeds debt, a net-cash position." : "Net debt is " + num(ngr) + "% of equity. Utilities in the notes can carry 50–80% because cash flow is steadier. Consumer names were often under 30%, and many technology names under 20%. Above 100% needs a hard look at cash flow."));
    }
    const st = val("#derSt"), ste = val("#derStE");
    if (ste > 0 && Number.isFinite(st)) {
      const r = st / ste;
      parts.push(line("Short-term debt / equity", num(r) + "×", "Debt due inside a year, divided by equity. Above 1.0× was flagged as heavy. Under 0.5× was called manageable, and under 0.3× more comfortable."));
    }
    const lt = val("#derLt"), lte = val("#derLtE");
    if (lte > 0 && Number.isFinite(lt)) {
      const r = lt / lte;
      parts.push(line("Long-term debt / equity", num(r) + "×", "Longer borrowing relative to equity. Under 0.3× is light. Above 0.7× is a heavier reliance, more common in capital-intensive industries."));
    }
    const liab = val("#tlerL"), te = val("#tlerE");
    if (te > 0 && Number.isFinite(liab)) {
      const r = liab / te;
      parts.push(line("Total liabilities / equity", num(r) + "×", "All liabilities, not only borrowings. Under 1.0× was described as a stronger cushion for many non-bank firms. Above 2.0× is heavy. Banks naturally print a much higher figure because deposits are liabilities."));
    }
    $("#ratioOut").innerHTML = parts.length ? parts.join("") : "<p>Enter any pair of figures. Empty boxes are ignored, so you can work one ratio at a time.</p>";
  }
  $$("#ratioLab input").forEach((input) => input.addEventListener("input", ratios));
  $$("[data-ex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ex = examples[btn.dataset.ex];
      $$("#ratioLab input").forEach((el) => { el.value = ""; });
      Object.entries(ex).forEach(([k, v]) => {
        const el = document.querySelector(`[data-k="${k}"]`);
        if (el && k !== "note") el.value = v;
      });
      $$("[data-ex]").forEach((b) => b.classList.toggle("on", b === btn));
      ratios();
      $("#exNote").textContent = ex.note;
    });
  });
  ratios();

  function corporate() {
    const kind = $("#actKind").value;
    const shares = val("#actShares");
    const price = val("#actPrice");
    const a = val("#actA");
    const b = val("#actB");
    if ((kind === "bonus" || kind === "rights") && !(b > 0)) {
      $("#actOut").innerHTML = "<p>The “for every” figure needs to be above zero.</p>";
      return;
    }
    if (kind === "consol" && !(a > 0)) {
      $("#actOut").innerHTML = "<p>The consolidation factor needs to be above zero.</p>";
      return;
    }
    const out = $("#actOut");
    if (!(shares > 0) || !(price >= 0)) {
      out.innerHTML = "<p>Enter shares held and the current price.</p>";
      return;
    }
    const worth = shares * price;
    if (kind === "bonus") {
      const extra = shares * (a / b);
      const total = shares + extra;
      const ex = worth / total;
      out.innerHTML = `<strong>${num(total, 0)} shares</strong><p>A ${num(a, 0)}-for-${num(b, 0)} bonus adds ${num(extra, 0)} shares. Market value stays ${rm(worth)} if the price adjusts from ${rm(price)} to about ${rm(ex)}. Earnings per share fall in the same proportion because profit is spread over more shares.</p>`;
    } else if (kind === "rights") {
      const extra = shares * (a / b);
      const issue = val("#actIssue");
      const cost = extra * issue;
      const total = shares + extra;
      const terp = (worth + cost) / total;
      out.innerHTML = `<strong>${rm(terp)} theoretical ex-rights</strong><p>Subscribing to a ${num(a, 0)}-for-${num(b, 0)} rights issue at ${rm(issue)} means buying ${num(extra, 0)} new shares for ${rm(cost)}. Ignoring the offer leaves the holding at ${num(shares, 0)} shares and a smaller slice of the enlarged company. Rights can also be sold during the subscription window.</p>`;
    } else if (kind === "consol") {
      const total = shares / a;
      const ex = price * a;
      out.innerHTML = `<strong>${num(total, 2)} shares at ${rm(ex)}</strong><p>A ${num(a, 0)}-into-1 consolidation cuts the share count and lifts the price by the same factor. Value at the moment of the action stays ${rm(worth)}. Odd lots can appear when the holding does not divide evenly. The programme’s examples include 30-into-1 at AT Systematization and XOX, and 15-into-1 at Ageson.</p>`;
    } else if (kind === "div") {
      const cash = shares * a;
      out.innerHTML = `<strong>${rm(cash)} cash</strong><p>A dividend of ${rm(a)} per share on ${num(shares, 0)} shares. Under Malaysia’s single-tier system, this cash dividend is exempt from tax in the shareholder’s hands. The share price typically adjusts down by about the dividend on the ex-date. Value has moved from the company to the shareholder.</p>`;
    } else {
      const left = Math.max(shares - a, 0);
      const epsOld = b / shares;
      const epsNew = left > 0 ? b / left : 0;
      out.innerHTML = `<strong>EPS ${rm(epsOld, 4)} → ${rm(epsNew, 4)}</strong><p>Buying back ${num(a, 0)} shares leaves ${num(left, 0)} shares. The same profit produces a higher earnings per share. The programme notes a ceiling of 10% of issued shares, funded from retained earnings, with bought shares held as treasury, cancelled, or used for staff schemes.</p>`;
    }
  }
  ["#actKind", "#actShares", "#actPrice", "#actA", "#actB", "#actIssue"].forEach((id) => $(id).addEventListener("input", corporate));
  $("#actKind").addEventListener("change", () => {
    const kind = $("#actKind").value;
    $("#labShares").textContent = kind === "buy" ? "Shares in issue" : "Shares you hold";
    $("#labA").textContent = { bonus: "New shares (A)", rights: "New shares (A)", consol: "Old shares per new share", div: "Dividend per share (RM)", buy: "Shares bought back" }[kind];
    $("#labB").textContent = { bonus: "For every (B) held", rights: "For every (B) held", consol: "Unused", div: "Unused", buy: "Net profit (RM)" }[kind];
    $("#issueWrap").style.display = kind === "rights" ? "block" : "none";
    corporate();
  });
  corporate();

  function warrant() {
    const mother = val("#wMother");
    const ex = val("#wEx");
    const w = val("#wPrice");
    const intrinsic = Math.max(0, mother - ex);
    const premium = mother > 0 ? ((w + ex - mother) / mother) * 100 : 0;
    $("#wOut").innerHTML = `<strong>${rm(intrinsic)} intrinsic</strong><p>The warrant trades at ${rm(w)}. Premium over the mother share is ${num(premium)}%. A warrant expires, can finish worthless, and exercise creates new shares. Company warrants in the programme were quoted with codes such as -WA and multi-year expiries.</p>`;
  }
  ["#wMother", "#wEx", "#wPrice"].forEach((id) => $(id).addEventListener("input", warrant));
  warrant();

  const scenes = {
    fear: {
      title: "Fear · glove unwind",
      text: "Top Glove, Hartalega, and Supermax rallied in 2020 on extraordinary demand, then fell hard as supply normalised. The programme uses that slide of more than 80% from the peak as a picture of panic selling after the story breaks. A pre-written exit rule gives the decision a home before the headline arrives.",
    },
    greed: {
      title: "Greed · chasing heat",
      text: "Fast moves in names such as Dagang NeXchange, and the 2020 glove rush itself, show herd buying. Margin magnifies the same impulse. The programme’s counterweight is position size: risk a small slice of capital, often 1–2% on a trade, so one story cannot spend the account.",
    },
    govern: {
      title: "Story versus accounts",
      text: "Serba Dinamik drew money on reported growth, then collapsed under governance questions. Excitement about revenue is incomplete without the quality of the numbers, the board, and whether management’s wealth sits with shareholders.",
    },
  };
  $$("[data-scene]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = scenes[btn.dataset.scene];
      $$("[data-scene]").forEach((b) => b.classList.toggle("on", b === btn));
      $("#sceneTitle").textContent = s.title;
      $("#sceneText").textContent = s.text;
    });
  });

  const phases = {
    acc: "After a decline, selling dries up and buyers quietly take control. Price looks dull. Volume is the clue that a base is forming.",
    mark: "The bullish phase. Price rises, pullbacks are bought, and trend tools such as a rising moving average and a MACD line above zero tend to agree.",
    dist: "Early buyers sell into strength. Price stalls near highs, rallies fade, and the range widens. This is where greed is most expensive.",
    dec: "Control passes back to sellers. Supports break, rallies are sold, and fear does the most damage to anyone who widened their risk after the fact.",
  };
  $$("[data-phase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-phase]").forEach((b) => b.classList.toggle("on", b === btn));
      $("#phaseText").textContent = phases[btn.dataset.phase];
    });
  });

  const ramp = [
    "RSI below 30: a weak market, and a place to watch for a possible base.",
    "RSI crosses up through 30: stand by. The washout may be ending.",
    "RSI hooks up through 50: a bullish tell. The midpoint has been reclaimed.",
    "RSI above 70: the move has strength, and it is also the zone the programme marks for possible profit-taking.",
    "RSI falls under 70 and bounces off 50: a correction that can reset another advance.",
    "RSI hooks down through 50: the ramp is losing force.",
  ];
  $$("[data-rsi]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-rsi]").forEach((b) => b.classList.toggle("on", b === btn));
      $("#rsiText").textContent = ramp[Number(btn.dataset.rsi)];
    });
  });

  function fib() {
    const hi = val("#fibHi");
    const lo = val("#fibLo");
    const up = $("#fibDir").value === "up";
    if (!(hi > lo)) {
      $("#fibOut").innerHTML = "<p>The high needs to sit above the low.</p>";
      return;
    }
    const ratios = [0, 0.236, 0.382, 0.5, 0.618, 0.764, 1];
    const span = hi - lo;
    const rows = ratios.map((r) => {
      const px = up ? hi - span * r : lo + span * r;
      return `<div class="stat-row"><span>${num(r * 100, 1)}%</span><b>${rm(px)}</b></div>`;
    }).join("");
    $("#fibOut").innerHTML = `<p>${up ? "Uptrend retracement, measured down from the high." : "Downtrend rebound, measured up from the low."} The ratios 23.6, 38.2, and 61.8 come from neighbouring and alternating Fibonacci numbers. 50 and 76.4 are the extra levels drawn on the programme charts.</p>${rows}`;
  }
  ["#fibHi", "#fibLo", "#fibDir"].forEach((id) => $(id).addEventListener("input", fib));
  $("#fibDir").addEventListener("change", fib);
  fib();

  function plan() {
    const risk = val("#pRisk");
    const entry = val("#pEntry");
    const stop = val("#pStop");
    const target = val("#pTarget");
    if (!(risk > 0) || !(entry > stop) || !(entry > 0)) {
      $("#planOut").innerHTML = "<p>For these long examples, the stop sits below the entry, and the ringgit risk is above zero.</p>";
      return;
    }
    const per = Number((entry - stop).toFixed(4));
    const raw = risk / per;
    const shares = Math.floor(raw / 100 + 1e-6) * 100;
    const spent = shares * entry;
    const loss = shares * per;
    const reward = shares * (target - entry);
    const rr = loss > 0 ? reward / loss : 0;
    const pct = (per / entry) * 100;
    $("#planOut").innerHTML = `
      <strong>${num(shares, 0)} shares</strong>
      <p>Distance to the stop is ${rm(per)} per share, or ${num(pct)}%. Risking ${rm(risk)} buys ${num(shares / 100, 0)} board lots, about ${rm(spent)} of stock, with ${rm(loss)} actually at risk after lot rounding.</p>
      <p>A target of ${rm(target)} pays ${rm(reward)}. Risk to reward is 1 to ${num(rr)}. The programme’s working minimum is 1 to 2. The showcase trade is entry RM1.00, stop RM0.95, target RM1.20, which is 1 to 4.</p>
      <p>${shares === 0 ? "The stop is so far away that one board lot already risks more than the budget." : "Shares are rounded down to the 100-share board lot."}</p>`;
  }
  ["#pRisk", "#pEntry", "#pStop", "#pTarget"].forEach((id) => $(id).addEventListener("input", plan));
  $$("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [risk, entry, stop, target] = btn.dataset.plan.split(",").map(Number);
      $("#pRisk").value = risk;
      $("#pEntry").value = entry;
      $("#pStop").value = stop;
      $("#pTarget").value = target;
      $$("[data-plan]").forEach((b) => b.classList.toggle("on", b === btn));
      plan();
    });
  });
  plan();

  function expect() {
    const trades = val("#exTrades");
    const win = val("#exWin") / 100;
    const rr = val("#exRR");
    const risk = val("#exRisk");
    const wins = trades * win;
    const losses = trades - wins;
    const profit = wins * risk * rr;
    const loss = losses * risk;
    const net = profit - loss;
    $("#exOut").innerHTML = `<strong class="${net >= 0 ? "up" : "down"}">${rm(net)}</strong><p>${num(wins, 1)} winners produce ${rm(profit)}. ${num(losses, 1)} losers cost ${rm(loss)}. The programme’s blackboard is 10 trades, a 1-to-4 payoff, a RM500 risk, and a 50% win rate: five gains of RM2,000 and five losses of RM500, a net RM7,500.</p>`;
  }
  ["#exTrades", "#exWin", "#exRR", "#exRisk"].forEach((id) => $(id).addEventListener("input", expect));
  expect();

  const band = $("#bandCanvas");
  if (band) {
    const bctx = band.getContext("2d");
    const closes = [];
    let p = 50;
    for (let i = 0; i < 80; i++) {
      const squeeze = i > 28 && i < 48;
      p += Math.sin(i / 6) * (squeeze ? 0.25 : 1.1) + (i > 48 ? 0.35 : 0);
      closes.push(p);
    }
    function sma(arr, n, i) {
      if (i < n - 1) return null;
      let s = 0;
      for (let k = 0; k < n; k++) s += arr[i - k];
      return s / n;
    }
    function sd(arr, n, i, mean) {
      if (mean == null) return null;
      let s = 0;
      for (let k = 0; k < n; k++) s += (arr[i - k] - mean) ** 2;
      return Math.sqrt(s / n);
    }
    const mid = closes.map((_, i) => sma(closes, 20, i));
    const upper = mid.map((m, i) => (m == null ? null : m + 2 * sd(closes, 20, i, m)));
    const lower = mid.map((m, i) => (m == null ? null : m - 2 * sd(closes, 20, i, m)));
    function drawBand() {
      const W = band.clientWidth;
      const H = band.clientHeight || 220;
      band.width = W * devicePixelRatio;
      band.height = H * devicePixelRatio;
      bctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      bctx.clearRect(0, 0, W, H);
      const all = closes.concat(upper.filter(Boolean), lower.filter(Boolean));
      const min = Math.min(...all) - 1;
      const max = Math.max(...all) + 1;
      const x = (i) => 12 + (i / (closes.length - 1)) * (W - 24);
      const y = (v) => 12 + ((max - v) / (max - min)) * (H - 24);
      function stroke(arr, color, width) {
        bctx.beginPath();
        arr.forEach((v, i) => {
          if (v == null) return;
          i && arr[i - 1] != null ? bctx.lineTo(x(i), y(v)) : bctx.moveTo(x(i), y(v));
        });
        bctx.strokeStyle = color;
        bctx.lineWidth = width;
        bctx.stroke();
      }
      bctx.fillStyle = "rgba(61,222,200,0.08)";
      bctx.beginPath();
      upper.forEach((v, i) => { if (v != null) bctx.lineTo(x(i), y(v)); });
      for (let i = lower.length - 1; i >= 0; i--) if (lower[i] != null) bctx.lineTo(x(i), y(lower[i]));
      bctx.fill();
      stroke(upper, "rgba(231,201,138,0.8)", 1.2);
      stroke(lower, "rgba(231,201,138,0.8)", 1.2);
      stroke(mid, "#7eb6ff", 1.4);
      stroke(closes, "#e7eef6", 1.6);
      bctx.fillStyle = "#93a4b8";
      bctx.font = "12px Outfit, sans-serif";
      bctx.fillText("Price", 14, 18);
      bctx.fillStyle = "#7eb6ff";
      bctx.fillText("SMA 20", 64, 18);
      bctx.fillStyle = "#e7c98a";
      bctx.fillText("Bands at 2 standard deviations", 130, 18);
    }
    drawBand();
    addEventListener("resize", drawBand);
  }
})();
