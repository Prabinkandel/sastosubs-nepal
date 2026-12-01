(function () {
  "use strict";

  var WA = "9779705985657";
  var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
  var MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function fmt(n) {
    return "Rs " + Number(n).toLocaleString("en-IN");
  }

  function orderText(p, plan) {
    var lines = [
      "\uD83D\uDED2 New Order \u2014 SastoSubs Nepal",
      "Product: " + p.name,
      "Variety: " + plan.label,
      "Price: " + fmt(plan.price)
    ];
    if (plan.was) {
      lines.push("Original price: " + fmt(plan.was));
      lines.push("You save: " + fmt(plan.was - plan.price));
    }
    lines.push("Category: " + p.cat);
    var dateStr;
    try {
      dateStr = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kathmandu", day: "numeric", month: "short", year: "numeric"
      }).format(new Date());
    } catch (e) {
      dateStr = new Date().toDateString();
    }
    lines.push("Date: " + dateStr);
    return lines.join("\n");
  }

  function waLink(p, plan) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(orderText(p, plan));
  }

  function track(name, data) {
    try {
      window.dataLayer = window.dataLayer || [];
      var payload = { event: name };
      if (data) { for (var k in data) payload[k] = data[k]; }
      window.dataLayer.push(payload);
      document.dispatchEvent(new CustomEvent("sasto:" + name, { detail: data || {} }));
    } catch (e) {}
  }

  // 1. Theme Toggle (Always defaults to OG Cream light theme; switches to dark only on user click)
  (function initTheme() {
    var root = document.documentElement;
    var btn = document.getElementById("themeToggle");

    function currentTheme() {
      return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }
    function syncBtn() {
      if (!btn) return;
      var dark = currentTheme() === "dark";
      btn.innerHTML = dark ? SUN_SVG : MOON_SVG;
      btn.setAttribute("aria-label", dark ? "Switch to cream light theme" : "Switch to dark theme");
      btn.setAttribute("title", dark ? "Switch to cream light theme" : "Switch to dark theme");
    }
    try {
      var stored = localStorage.getItem("ssTheme");
      if (stored === "dark") root.setAttribute("data-theme", "dark");
    } catch (e) {}
    syncBtn();
    if (btn) {
      btn.addEventListener("click", function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        if (next === "dark") root.setAttribute("data-theme", "dark");
        else root.removeAttribute("data-theme");
        try { localStorage.setItem("ssTheme", next); } catch (e) {}
        syncBtn();
      });
    }
  })();

  // 2. Mobile Navigation Drawer
  (function initMobileNav() {
    var btn = document.getElementById("menuToggle");
    var nav = document.getElementById("mobileNav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  })();

  // 3. Announcement Ticker (rotating + dismissible + hide on scroll)
  (function initTicker() {
    var t = document.getElementById("ticker");
    var msgEl = document.getElementById("tickerMsg");
    var closeBtn = document.getElementById("tickerClose");
    if (!t) return;

    function hideBar() {
      t.hidden = true;
      document.body.classList.add("no-ticker");
    }
    try {
      if (localStorage.getItem("ssTickerOff") === "1") { hideBar(); return; }
    } catch (e) {}

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        hideBar();
        try { localStorage.setItem("ssTickerOff", "1"); } catch (e) {}
      });
    }

    var bolt = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>';
    var msgs = [
      bolt + '<span><b>SUPER SALE</b> — Netflix 4K 1 Month · <b>Rs 299</b> (Private Profile)</span>',
      bolt + '<span>Spotify Premium from <b>Rs 300</b> · 1M, 6M &amp; 1Y on your own email</span>',
      bolt + '<span>Prime Video 1 Month <b>Rs 99</b> · Save 67% in NPR</span>',
      bolt + '<span>ChatGPT Plus from <b>Rs 650</b> · No dollar card needed</span>',
      bolt + '<span>Pay with <b>eSewa, Khalti or Bank QR</b> · Activated in 10 minutes</span>'
    ];
    if (msgEl) {
      var i = 0;
      setInterval(function () {
        if (t.hidden) return;
        i = (i + 1) % msgs.length;
        msgEl.classList.remove("swap");
        void msgEl.offsetWidth;
        msgEl.innerHTML = msgs[i];
        msgEl.classList.add("swap");
      }, 4000);
    }

    var scrolled = false;
    window.addEventListener("scroll", function () {
      var dismissed = false;
      try { dismissed = localStorage.getItem("ssTickerOff") === "1"; } catch (e) {}
      if (dismissed) return;
      var y = window.scrollY || 0;
      if (y > 70 && !scrolled) { scrolled = true; hideBar(); }
      else if (y <= 40 && scrolled) { scrolled = false; t.hidden = false; document.body.classList.remove("no-ticker"); }
    }, { passive: true });
  })();

  // 4. Floating WhatsApp scroll hide/show
  (function initFloat() {
    var b = document.querySelector(".wa-float");
    if (!b) return;
    var lastY = window.scrollY || 0, hidden = false;
    window.addEventListener("scroll", function () {
      var y = window.scrollY || 0;
      if (y > lastY + 8 && y > 140 && !hidden) { hidden = true; b.classList.add("wa-hide"); }
      else if (y < lastY - 8 && hidden) { hidden = false; b.classList.remove("wa-hide"); }
      lastY = y;
    }, { passive: true });
  })();

  // 5. Copy-message buttons on product/price subpages
  document.querySelectorAll("[data-copy-msg]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var msg = btn.getAttribute("data-copy-msg") || "";
      if (!msg) return;
      var prev = btn.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          btn.textContent = "Copied!";
          setTimeout(function () { btn.textContent = prev; }, 1800);
        });
      }
    });
  });

  var openSheetById = null;

  // 5b. Automatic Random Social-Proof Recent Order Alert
  (function initSocialProof() {
    try {
      if (sessionStorage.getItem("ss_proof_off") === "1") return;
    } catch (e) {}

    var NAMES = [
      "Aashish", "Bibek", "Sujata", "Rima", "Prakash", "Anisha",
      "Dipesh", "Sabina", "Roshan", "Menuka", "Sagar", "Prerana",
      "Nabin", "Asmita", "Kiran", "Sunita", "Suman", "Pooja",
      "Bishal", "Kritika", "Rohan", "Shreya", "Sandip", "Manisha",
      "Aayush", "Nisha"
    ];
    var CITIES = [
      "Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur", "Butwal",
      "Chitwan", "Biratnagar", "Dharan", "Hetauda", "Nepalgunj",
      "Itahari", "Damak", "Dhangadhi", "Birgunj"
    ];
    var VERBS = ["just ordered", "just bought", "just ordered", "just bought", "just activated"];
    var TIMES = [
      "Just now", "1 min ago", "2 min ago", "3 min ago", "4 min ago",
      "6 min ago", "8 min ago", "11 min ago", "14 min ago", "18 min ago"
    ];

    var FALLBACK_ITEMS = [
      { id: "netflix", slug: "netflix", name: "Netflix 4K", label: "1 Month", price: 299, bg: "#141414", img: "/assets/products/netflix.webp" },
      { id: "netflix", slug: "netflix", name: "Netflix 4K", label: "3 Months", price: 1000, bg: "#141414", img: "/assets/products/netflix.webp" },
      { id: "netflix", slug: "netflix", name: "Netflix 4K", label: "6 Months", price: 1975, bg: "#141414", img: "/assets/products/netflix.webp" },
      { id: "spotify", slug: "spotify-premium", name: "Spotify Premium", label: "1 Month", price: 300, bg: "#0E2A1A", img: "/assets/products/spotify-premium.webp" },
      { id: "spotify", slug: "spotify-premium", name: "Spotify Premium", label: "3 Months (Readymade)", price: 850, bg: "#0E2A1A", img: "/assets/products/spotify-premium.webp" },
      { id: "spotify", slug: "spotify-premium", name: "Spotify Premium", label: "6 Months", price: 1600, bg: "#0E2A1A", img: "/assets/products/spotify-premium.webp" },
      { id: "spotify", slug: "spotify-premium", name: "Spotify Premium", label: "1 Year", price: 3100, bg: "#0E2A1A", img: "/assets/products/spotify-premium.webp" },
      { id: "prime", slug: "prime-video", name: "Prime Video", label: "1 Month", price: 99, bg: "#0F1B2D", img: "/assets/products/prime-video.webp" },
      { id: "prime", slug: "prime-video", name: "Prime Video", label: "6 Months", price: 400, bg: "#0F1B2D", img: "/assets/products/prime-video.webp" },
      { id: "chatgpt", slug: "chatgpt-plus", name: "ChatGPT Plus", label: "Without Warranty · 1 Month", price: 650, bg: "#0B0B0B", img: "/assets/products/chatgpt-plus.webp" },
      { id: "chatgpt", slug: "chatgpt-plus", name: "ChatGPT Plus", label: "With Warranty · 1 Month", price: 1399, bg: "#0B0B0B", img: "/assets/products/chatgpt-plus.webp" },
      { id: "capcut", slug: "capcut-pro", name: "CapCut Pro", label: "1 Device · 7 Days", price: 59, bg: "#0B0B0B", img: "/assets/products/capcut-pro.webp" },
      { id: "capcut", slug: "capcut-pro", name: "CapCut Pro", label: "2 Devices PC · 1 Month", price: 325, bg: "#0B0B0B", img: "/assets/products/capcut-pro.webp" },
      { id: "muse", slug: "muse-ai", name: "Muse AI", label: "1 Billion Tokens — No Warranty", price: 50, bg: "#0D1117", img: "/assets/products/muse-ai.webp" },
      { id: "muse", slug: "muse-ai", name: "Muse AI", label: "1 Billion Tokens — Full Warranty", price: 250, bg: "#0D1117", img: "/assets/products/muse-ai.webp" },
      { id: "claudeapi", slug: "claude-ai-api-access", name: "Claude AI API Access", label: "2M tokens", price: 75, bg: "#2A1B14", img: "/assets/products/claude-ai-api-access.webp" },
      { id: "claudeapi", slug: "claude-ai-api-access", name: "Claude AI API Access", label: "10M tokens", price: 175, bg: "#2A1B14", img: "/assets/products/claude-ai-api-access.webp" },
      { id: "geminipro", slug: "gemini-ai-pro", name: "Gemini AI Pro", label: "3 Months", price: 350, bg: "#101B2E", img: "/assets/products/gemini-ai-pro.webp" },
      { id: "geminiplus", slug: "gemini-plus", name: "Gemini Plus", label: "6 Months", price: 225, bg: "#0E162B", img: "/assets/products/gemini-plus.webp" },
      { id: "elevenlabs", slug: "elevenlabs-starter", name: "ElevenLabs Starter", label: "1 Month", price: 300, bg: "#0B0B0B", img: "/assets/products/elevenlabs-starter.webp" },
      { id: "canva", slug: "canva-edu", name: "Canva Edu", label: "1 Year", price: 99, bg: "#0D2430", img: "/assets/products/canva-edu.webp" },
      { id: "duolingo", slug: "super-duolingo", name: "Super Duolingo", label: "12 Months", price: 350, bg: "#142610", img: "/assets/products/super-duolingo.webp" },
      { id: "office", slug: "microsoft-office-windows-pro", name: "Office + Windows Pro", label: "Lifetime", price: 350, bg: "#131C2B", img: "/assets/products/microsoft-office-windows-pro.webp" },
      { id: "domain", slug: "com-domain", name: ".com Domain", label: "1 Year", price: 399, bg: "#141A2E", img: "/assets/products/com-domain.webp" }
    ];

    function getItems() {
      var catalogEl = document.getElementById("catalog-data");
      if (catalogEl) {
        try {
          var prods = JSON.parse(catalogEl.textContent || "[]");
          var list = [];
          prods.forEach(function (p) {
            (p.plans || []).forEach(function (pl) {
              if (!pl.oos) {
                list.push({
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  label: pl.label,
                  price: pl.price,
                  bg: p.bg || "#141B2E",
                  img: p.img
                });
              }
            });
          });
          if (list.length) return list;
        } catch (e) {}
      }
      return FALLBACK_ITEMS;
    }

    var ITEMS = getItems();
    if (!ITEMS.length) return;

    var el = document.createElement("div");
    el.className = "ss-proof";
    el.id = "ssProof";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-atomic", "true");
    document.body.appendChild(el);

    var stopped = false;
    var hovering = false;
    var hideTimer = null;
    var nextTimer = null;
    var lastName = "";
    var lastCity = "";
    var lastProdId = "";

    function pickDistinct(arr, prev, getKey) {
      if (arr.length <= 1) return arr[0];
      var chosen = arr[0];
      for (var tries = 0; tries < 6; tries++) {
        chosen = arr[Math.floor(Math.random() * arr.length)];
        var key = getKey ? getKey(chosen) : chosen;
        if (key !== prev) break;
      }
      return chosen;
    }

    function hideToast() {
      el.classList.remove("show");
    }

    function scheduleNext(delayMs) {
      if (stopped) return;
      clearTimeout(nextTimer);
      nextTimer = setTimeout(showToast, delayMs);
    }

    function showToast() {
      if (stopped) return;
      if (document.hidden || document.body.classList.contains("sheet-open")) {
        scheduleNext(8000);
        return;
      }

      var name = pickDistinct(NAMES, lastName);
      var city = pickDistinct(CITIES, lastCity);
      var item = pickDistinct(ITEMS, lastProdId, function (x) { return x.id; });
      var verb = VERBS[Math.floor(Math.random() * VERBS.length)];
      var time = TIMES[Math.floor(Math.random() * TIMES.length)];

      lastName = name;
      lastCity = city;
      lastProdId = item.id;

      el.textContent = "";

      var link = document.createElement("a");
      link.className = "ss-proof-link";
      link.href = "/product/" + item.slug + "/";
      link.addEventListener("click", function (ev) {
        if (openSheetById && openSheetById(item.id, item.label, link)) {
          ev.preventDefault();
          hideToast();
        }
      });

      var ico = document.createElement("span");
      ico.className = "ss-proof-ico";
      ico.style.background = item.bg;
      var img = document.createElement("img");
      img.src = item.img;
      img.alt = "";
      img.width = 28;
      img.height = 28;
      img.decoding = "async";
      img.loading = "lazy";
      ico.appendChild(img);

      var body = document.createElement("span");
      body.className = "ss-proof-body";

      var txt = document.createElement("p");
      txt.className = "ss-proof-txt";
      var bName = document.createElement("b");
      bName.textContent = name;
      txt.appendChild(bName);
      txt.appendChild(document.createTextNode(" from " + city + " " + verb + " "));
      var itemSpan = document.createElement("span");
      itemSpan.className = "ss-proof-item";
      itemSpan.textContent = item.name + " \u00B7 " + item.label;
      txt.appendChild(itemSpan);
      txt.appendChild(document.createTextNode(" (" + fmt(item.price) + ")"));

      var meta = document.createElement("span");
      meta.className = "ss-proof-meta";
      var dot = document.createElement("span");
      dot.className = "ss-proof-dot";
      dot.setAttribute("aria-hidden", "true");
      var timeSpan = document.createElement("span");
      timeSpan.textContent = time + " \u00B7 Verified order";
      meta.appendChild(dot);
      meta.appendChild(timeSpan);

      body.appendChild(txt);
      body.appendChild(meta);
      link.appendChild(ico);
      link.appendChild(body);

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ss-proof-x";
      closeBtn.setAttribute("aria-label", "Dismiss recent order notification");
      closeBtn.textContent = "\u00D7";
      closeBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        stopped = true;
        clearTimeout(hideTimer);
        clearTimeout(nextTimer);
        hideToast();
        try { sessionStorage.setItem("ss_proof_off", "1"); } catch (e) {}
      });

      el.appendChild(link);
      el.appendChild(closeBtn);

      requestAnimationFrame(function () {
        if (!stopped && !document.body.classList.contains("sheet-open")) {
          el.classList.add("show");
        }
      });

      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        if (!hovering) hideToast();
      }, 6500);

      scheduleNext(14000 + Math.floor(Math.random() * 12000));
    }

    el.addEventListener("mouseenter", function () {
      hovering = true;
      clearTimeout(hideTimer);
    });
    el.addEventListener("mouseleave", function () {
      hovering = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hideToast, 2200);
    });

    scheduleNext(4500);
  })();

  // 6. Interactive Store Grid, Search, Category Filter, Sort & Plan Sheet
  var dataEl = document.getElementById("catalog-data");
  var grid = document.getElementById("grid");
  if (!dataEl || !grid) return;

  var PRODUCTS = [];
  try { PRODUCTS = JSON.parse(dataEl.textContent || "[]"); } catch (e) { return; }
  var prodById = {};
  PRODUCTS.forEach(function (p) { prodById[p.id] = p; });

  var searchEl = document.getElementById("search");
  var clearEl = document.getElementById("searchClear");
  var sortEl = document.getElementById("sortSelect");
  var chipsEl = document.getElementById("chips");
  var noteEl = document.getElementById("resultNote");
  var emptyEl = document.getElementById("emptyState");
  var resetBtn = document.getElementById("resetFilters");

  var activeCat = "All";
  var query = "";
  var sortBy = "featured";

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card[data-id]"));

  function applyFilters() {
    var q = query.trim().toLowerCase();
    var visible = [];
    cards.forEach(function (card) {
      var id = card.getAttribute("data-id");
      var p = prodById[id];
      if (!p) return;
      var catOk = activeCat === "All" || p.cat === activeCat;
      var hay = (p.name + " " + p.cat + " " + p.desc + " " + (p.keywords || "") + " " + p.plans.map(function (x) { return x.label; }).join(" ")).toLowerCase();
      var qOk = !q || hay.indexOf(q) !== -1;
      var show = catOk && qOk;
      card.hidden = !show;
      if (show) visible.push({ card: card, p: p });
    });

    // Sort visible cards
    if (sortBy === "price-asc") {
      visible.sort(function (a, b) { return a.p.minPrice - b.p.minPrice; });
    } else if (sortBy === "discount-desc") {
      visible.sort(function (a, b) { return (b.p.maxSavePct || 0) - (a.p.maxSavePct || 0); });
    } else {
      visible.sort(function (a, b) { return a.p.order - b.p.order; });
    }
    visible.forEach(function (item) { grid.appendChild(item.card); });

    if (emptyEl) emptyEl.hidden = visible.length > 0;
    if (noteEl) {
      noteEl.innerHTML = '<span>Showing <b>' + visible.length + '</b> of ' + PRODUCTS.length + ' subscriptions · Prices in NPR</span><span>eSewa · Khalti · IME Pay · Bank QR</span>';
    }
  }

  function setCat(cat) {
    activeCat = cat;
    if (chipsEl) {
      chipsEl.querySelectorAll(".chip").forEach(function (c) {
        c.setAttribute("aria-pressed", String(c.getAttribute("data-cat") === cat));
      });
    }
    applyFilters();
  }

  if (chipsEl) {
    chipsEl.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        setCat(chip.getAttribute("data-cat") || "All");
      });
    });
  }

  if (searchEl) {
    searchEl.addEventListener("input", function () {
      query = searchEl.value;
      if (clearEl) clearEl.classList.toggle("show", query.length > 0);
      applyFilters();
    });
  }
  if (clearEl && searchEl) {
    clearEl.addEventListener("click", function () {
      searchEl.value = "";
      query = "";
      clearEl.classList.remove("show");
      searchEl.focus();
      applyFilters();
    });
  }
  if (sortEl) {
    sortEl.addEventListener("change", function () {
      sortBy = sortEl.value;
      applyFilters();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (searchEl) searchEl.value = "";
      if (clearEl) clearEl.classList.remove("show");
      if (sortEl) sortEl.value = "featured";
      query = "";
      sortBy = "featured";
      setCat("All");
    });
  }

  // Read URL ?q= and ?cat= for Google SearchAction & deep links!
  try {
    var params = new URLSearchParams(window.location.search);
    var urlQ = params.get("q");
    var urlCat = params.get("cat");
    if (urlCat) setCat(urlCat);
    if (urlQ && searchEl) {
      searchEl.value = urlQ;
      query = urlQ;
      if (clearEl) clearEl.classList.add("show");
      applyFilters();
      var storeEl = document.getElementById("store");
      if (storeEl) storeEl.scrollIntoView({ behavior: "smooth" });
    }
  } catch (e) {}

  // Variety Chooser Sheet
  var sheetOverlay = document.getElementById("sheetOverlay");
  var sheetImg = document.getElementById("sheetImg");
  var sheetImgWrap = document.getElementById("sheetImgWrap");
  var sheetTitle = document.getElementById("sheetTitle");
  var sheetSub = document.getElementById("sheetSub");
  var sheetList = document.getElementById("sheetList");
  var sheetBuy = document.getElementById("sheetBuy");
  var sheetBuyText = document.getElementById("sheetBuyText");
  var sheetClose = document.getElementById("sheetClose");
  var sheetCopy = document.getElementById("sheetCopy");
  var sheetMore = document.getElementById("sheetMore");
  var lastFocus = null;
  var currentOrderText = "";

  function closeSheet() {
    if (!sheetOverlay || sheetOverlay.hidden) return;
    sheetOverlay.hidden = true;
    document.body.classList.remove("sheet-open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function openSheet(p, trigger, preferredLabel) {
    if (!sheetOverlay) return;
    track("product_view", { product: p.name });
    lastFocus = trigger || document.activeElement;
    document.body.classList.add("sheet-open");
    document.body.style.overflow = "hidden";

    if (sheetImg) {
      sheetImg.src = p.img;
      sheetImg.alt = p.name + " Nepal";
    }
    if (sheetImgWrap) sheetImgWrap.style.background = p.bg || "#141B2E";
    if (sheetTitle) sheetTitle.textContent = p.name;
    if (sheetSub) {
      sheetSub.textContent = p.cat + " · " + p.plans.length + (p.plans.length === 1 ? " plan" : " plans") + " · Prices in NPR";
    }
    if (sheetMore) {
      sheetMore.href = "/product/" + p.slug + "/";
      sheetMore.textContent = "Full " + p.name + " details & FAQ \u2192";
    }

    var selIdx = -1;
    if (preferredLabel) {
      for (var j = 0; j < p.plans.length; j++) {
        if (!p.plans[j].oos && p.plans[j].label === preferredLabel) {
          selIdx = j;
          break;
        }
      }
    }
    if (selIdx === -1) {
      selIdx = 0;
      var bestPrice = Infinity;
      for (var i = 0; i < p.plans.length; i++) {
        if (!p.plans[i].oos && p.plans[i].price < bestPrice) {
          bestPrice = p.plans[i].price;
          selIdx = i;
        }
      }
    }

    var rows = [];
    sheetList.innerHTML = "";

    function syncBuy() {
      var pl = p.plans[selIdx];
      currentOrderText = orderText(p, pl);
      sheetBuyText.textContent = "Order on WhatsApp \u00B7 " + pl.label + " \u00B7 " + fmt(pl.price);
      sheetBuy.href = waLink(p, pl);
      sheetBuy.setAttribute("aria-label", "Order " + p.name + " " + pl.label + " for " + fmt(pl.price) + " on WhatsApp");
      rows.forEach(function (r, idx) {
        var active = idx === selIdx;
        r.classList.toggle("is-selected", active);
        r.setAttribute("aria-checked", String(active));
      });
    }

    p.plans.forEach(function (pl, idx) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "variety-row" + (pl.oos ? " is-oos" : "");
      row.setAttribute("role", "radio");
      row.setAttribute("aria-checked", "false");
      if (pl.oos) row.disabled = true;

      var saveHtml = "";
      if (pl.was && pl.was > pl.price) {
        var pct = Math.round(((pl.was - pl.price) / pl.was) * 100);
        saveHtml = '<span class="v-badge">Save ' + pct + "%</span>";
      }
      var oosHtml = pl.oos ? '<span class="v-oos">Out of stock</span>' : "";
      var noteHtml = pl.note ? '<span class="v-note">' + pl.note + "</span>" : "";
      var wasHtml = pl.was ? "<s>" + fmt(pl.was) + "</s>" : "";
      var wmHtml = pl.oos ? '<span class="v-watermark" aria-hidden="true">OUT OF STOCK</span>' : "";

      row.innerHTML =
        '<span class="v-radio" aria-hidden="true">' + CHECK_SVG + "</span>" +
        '<span class="v-main">' +
          '<span class="v-line"><span class="v-label">' + pl.label + "</span>" + saveHtml + oosHtml + "</span>" +
          noteHtml +
        "</span>" +
        '<span class="v-price">' + wasHtml + '<span class="v-now">' + fmt(pl.price) + "</span></span>" +
        wmHtml;

      if (!pl.oos) {
        row.addEventListener("click", function () {
          selIdx = idx;
          syncBuy();
        });
      }
      rows.push(row);
      sheetList.appendChild(row);
    });

    syncBuy();
    sheetOverlay.hidden = false;
    if (sheetClose) sheetClose.focus();
  }

  openSheetById = function (id, planLabel, trigger) {
    var p = prodById[id];
    if (!p) return false;
    openSheet(p, trigger, planLabel);
    return true;
  };

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-open-sheet]");
    if (!btn) return;
    var id = btn.getAttribute("data-open-sheet");
    var p = prodById[id];
    if (p) openSheet(p, btn);
  });

  if (sheetClose) sheetClose.addEventListener("click", closeSheet);
  if (sheetOverlay) {
    sheetOverlay.addEventListener("click", function (e) {
      if (e.target === sheetOverlay) closeSheet();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSheet();
  });
  if (sheetCopy) {
    sheetCopy.addEventListener("click", function () {
      if (!currentOrderText) return;
      var prev = sheetCopy.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(currentOrderText).then(function () {
          sheetCopy.textContent = "Copied order text!";
          setTimeout(function () { sheetCopy.textContent = prev; }, 1800);
        });
      }
    });
  }
  if (sheetBuy) {
    sheetBuy.addEventListener("click", function () {
      track("order_click", { product: sheetTitle ? sheetTitle.textContent : "" });
    });
  }
})();

