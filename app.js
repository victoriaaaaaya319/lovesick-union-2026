/* 癡情工會年度回顧：填數字、換頁、自動播放。數字請到 recap-data.js 改。 */
(() => {
  const D = RECAP;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) + "%" : "0%");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 背景：愛心漣漪 ----------
     愛心一層包一層，每層是外面那層的 1/1.3 倍，顏色四個一輪（style.css 的 .h0～.h3）。
     流動的動畫在 style.css 的 hearts */
  const HEART = "M0,-6C-2.5,-10.5 -10,-8.5 -10,-2.5C-10,2 -5,5 0,8.5C5,5 10,2 10,-2.5C10,-8.5 2.5,-10.5 0,-6Z";
  const LEVELS = 28;
  let nest = "";
  for (let n = LEVELS - 1; n >= 0; n--) {
    nest = `<path class="h${n % 4}" d="${HEART}"/>` + (nest ? `<g transform="scale(${(1 / 1.3).toFixed(5)})">${nest}</g>` : "");
  }
  $$(".blob").forEach((el) => {
    el.innerHTML = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><g class="rings"><g transform="scale(2.6)">${nest}</g></g></svg>`;
  });

  /* ---------- 算數字 ---------- */
  const { gold, silver } = D.members;
  const total = gold.total + silver.total;
  const joined = gold.joined + silver.joined;
  const ten = total ? (joined / total) * 10 : 0; // 每 10 位裡有幾位是今年加入的
  const tenNum = Math.round(ten);
  const tenWord = ten < tenNum - 0.05 ? "將近" : ten > tenNum + 0.05 ? "超過" : "剛好";

  // 會跳動的數字
  const nums = { total, joined, goldTotal: gold.total, silverTotal: silver.total, published: D.news.published };
  // 直接顯示的文字
  const texts = {
    year: D.year,
    nextYear: D.year + 1,
    totalText: fmt(total),
    goldJoined: fmt(gold.joined),
    silverJoined: fmt(silver.joined),
    goldPct: pct(gold.total, total),
    silverPct: pct(silver.total, total),
    joinedPct: pct(joined, total),
    tenWord,
    tenNum,
    top: D.news.top,
  };
  $$("[data-num]").forEach((el) => {
    el.dataset.count = nums[el.dataset.num];
    el.textContent = fmt(nums[el.dataset.num]);
  });
  $$("[data-text]").forEach((el) => { el.textContent = texts[el.dataset.text]; });
  $("#top-year").textContent = D.year;
  $("#split-gold").style.setProperty("--p", pct(gold.total, total));

  // 十顆愛心，前幾顆會亮
  $("#hearts").innerHTML = Array.from({ length: 10 }, (_, i) =>
    `<img src="images/deco-heart.webp" alt="" ${i < tenNum ? `class="on" style="--n:${i}"` : ""} />`).join("");

  /* ---------- 癡心情報 ---------- */
  const issues = D.news.issues;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rateText = (r) => (r == null ? "" : Number(r).toFixed(1) + "%");

  // 封面牆：只放有封面的期數，分成上下兩排
  const covers = issues.filter((x) => x.img);
  const half = Math.ceil(covers.length / 2);
  const reel = (list) => list.concat(list).map((x) => `<img src="${esc(x.img)}" alt="" />`).join(""); // 重複一輪才能無縫循環
  $("#reel-a").innerHTML = reel(covers.slice(0, half));
  $("#reel-b").innerHTML = reel(covers.slice(half));

  // 排行榜：照開信人數排，還沒有數字的期數不算
  const counted = issues.filter((x) => x.opens != null);
  const ranked = counted.slice().sort((a, b) => b.opens - a.opens).slice(0, D.news.top);
  $("#rank").innerHTML = ranked.map((x, i) => `
    <li class="rise${i === 0 ? " first" : ""}" style="--i:${ranked.length - i + 1}">
      <span class="rk">${i + 1}</span>
      ${x.img ? `<img src="${esc(x.img)}" alt="" />` : `<img class="ph" src="images/deco-heart.webp" alt="" />`}
      <span class="rk-text"><small>OverLove #${esc(x.no)}</small><b>${esc(x.title)}</b></span>
      <span class="rk-val">${fmt(x.opens)}<small>${rateText(x.rate)}</small></span>
    </li>`).join("");
  $("#rank-until").textContent = counted.length ? "#" + counted[counted.length - 1].no : "";
  if (ranked[0]) {
    if (ranked[0].img) $("#top1-img").src = ranked[0].img;
    else $("#top1-img").hidden = true;
    $("#top1-no").textContent = `OverLove #${ranked[0].no}`;
    $("#top1-title").textContent = ranked[0].title;
    $("#top1-views").textContent = fmt(ranked[0].opens);
    $("#top1-rate").textContent = rateText(ranked[0].rate);
  }
  if (!D.news.mock) $$("[data-mock]").forEach((el) => { el.hidden = true; });

  /* ---------- 精選留言：一組一組排成頁面，插在結尾前面 ---------- */
  const MAX_PER_PAGE = 3;   // 一頁最多幾則
  const MAX_CHARS = 150;    // 一頁最多幾個字，超過就分到下一頁
  const MAX_CHARS_IMG = 125; // 有橫幅圖的頁面放得比較少
  // 留言頁插在第三章（癡情百貨）前面；沒有第三章的話就插在結尾前面
  const addPage = (page) => $("#stage").insertBefore(page, $(".slide.shop") || $(".slide.ending"));
  (D.news.comments || []).forEach((group) => {
    // 過場的一句話
    if (group.say) {
      const page = $("#tpl-say").content.firstElementChild.cloneNode(true);
      page.querySelector('[data-c="say"]').textContent = group.say;
      addPage(page);
      return;
    }
    // 一個大數字（例如總共收到幾則小心得）
    if (group.stat) {
      const st = group.stat;
      const page = document.createElement("section");
      page.className = "slide stat";
      page.dataset.dur = 7000;
      page.dataset.chapter = "第二章 癡心情報";
      page.innerHTML =
        `<p class="lead pre rise" style="--i:0">${esc(st.lead || "")}</p>` +
        `<p class="huge neon rise" style="--i:1" data-count="${Number(st.num)}">${fmt(Number(st.num))}</p>` +
        `<p class="lead rise" style="--i:2">${esc(st.unit || "")}</p>` +
        ((st.parts || []).length
          ? `<div class="parts">` +
            st.parts.map((x, n) => `<p class="part rise" style="--i:${n + 4}"><span>${esc(x.label)}</span><b>${fmt(Number(x.num))}<small>${esc(x.unit || "")}</small></b></p>`).join("") +
            `</div>`
          : "");
      addPage(page);
      return;
    }
    // 主打某一期（例如回饋最多的一期）
    if (group.best) {
      const b = group.best;
      const it = issues.find((x) => String(x.no) === String(b.no));
      const name = b.title || (it && it.title) || "";
      const page = document.createElement("section");
      page.className = "slide best";
      page.dataset.dur = 7000;
      page.dataset.chapter = "第二章 癡心情報";
      page.innerHTML =
        `<p class="lead rise" style="--i:0">${esc(b.lead || "")}</p>` +
        (b.img ? `<img class="banner rise" style="--i:1" src="${esc(b.img)}" alt="OverLove #${esc(b.no)} ${esc(name)}" />` : "") +
        `<p class="eyebrow rise" style="--i:2">OverLove #${esc(b.no)}</p>` +
        `<p class="title-md neon rise" style="--i:3">${esc(name)}</p>` +
        (b.count != null ? `<p class="lead rise" style="--i:4">共 <span class="num-inline neon">${fmt(Number(b.count))}</span> ${esc(b.unit || "")}</p>` : "") +
        (b.note ? `<p class="sub rise" style="--i:6">${esc(b.note)}</p>` : "");
      addPage(page);
      return;
    }
    const issue = issues.find((x) => String(x.no) === String(group.no));
    const title = group.title || (issue && issue.title) || "";
    // 分頁：照則數和字數
    const pages = [];
    let cur = [];
    let used = 0;
    group.list.map((c) => (typeof c === "string" ? { text: c } : c)).forEach((c) => {
      const len = (c.text || "").length + (c.note || "").length;
      const limit = group.img ? MAX_CHARS_IMG : MAX_CHARS;
      if (cur.length && (cur.length >= MAX_PER_PAGE || used + len > limit)) {
        pages.push(cur);
        cur = [];
        used = 0;
      }
      cur.push(c);
      used += len;
    });
    if (cur.length) pages.push(cur);

    pages.forEach((items, pageNo) => {
      const page = $("#tpl-comments").content.firstElementChild.cloneNode(true);
      const set = (key, text) => {
        const el = page.querySelector(`[data-c="${key}"]`);
        el.textContent = text || "";
        el.hidden = !text;
      };
      if (!D.news.commentsMock) page.querySelector("[data-mock-comments]").hidden = true;
      // 有橫幅圖就每一頁都放圖（圖上已經有期數和標題）；沒有圖才顯示文字
      const showImg = !!group.img;
      if (showImg) {
        const img = page.querySelector('[data-c="img"]');
        img.src = group.img;
        img.alt = `OverLove #${group.no} ${title}`;
        img.hidden = false;
      }
      set("no", !showImg && group.no ? `OverLove #${group.no}` : "");
      set("title", showImg ? "" : title);
      set("intro", pageNo === 0 ? group.intro : "");
      items.forEach((c, n) => {
        const fig = document.createElement("figure");
        fig.className = "quote rise";
        fig.style.setProperty("--i", n * 2 + 3);
        const quote = document.createElement("blockquote");
        quote.textContent = c.text; // 用 textContent：留言裡就算有符號也只會當成文字
        fig.appendChild(quote);
        if (c.name) {
          const cap = document.createElement("figcaption");
          cap.textContent = "— " + c.name;
          fig.appendChild(cap);
        }
        if (c.note) {
          const note = document.createElement("small");
          note.textContent = c.note;
          fig.appendChild(note);
        }
        page.querySelector(".quotes").appendChild(fig);
      });
      // 字多的頁面停久一點，讓人讀得完
      const chars = items.reduce((sum, c) => sum + (c.text || "").length + (c.note || "").length, 0);
      page.dataset.dur = Math.max(Number(page.dataset.dur), 4000 + chars * 60);
      addPage(page);
    });
  });

  /* ---------- 換頁 ---------- */
  const stage = $("#stage");
  const slides = $$(".slide");
  const blobs = $$(".blob");
  const bars = slides.map(() => {
    const i = document.createElement("i");
    const b = document.createElement("b");
    i.appendChild(b);
    $("#bars").appendChild(i);
    return b;
  });

  // 背景愛心在每一頁的位置：[x%, y%, 傾斜角度, 大小]，四組輪流
  const scenes = [
    [[20, 6, -14, 1], [86, 96, 12, 1.05], [-14, 62, 20, 0.55]],
    [[84, 8, 16, 1.1], [12, 97, -10, 1], [110, 52, -18, 0.6]],
    [[50, 0, 0, 1.2], [50, 103, 8, 1.2], [-20, 44, -12, 0.5]],
    [[6, 16, -20, 0.9], [96, 88, 14, 0.95], [56, 108, 6, 0.7]],
  ];

  let idx = 0;
  let elapsed = 0;
  let paused = false;
  let guideOpen = false; // 操作提示開著的時候不計時
  let guideSeen = false;

  // 結尾的續約按鈕
  const renew = D.renew || {};
  $("#btn-renew").textContent = renew.label || "";
  if (renew.url) $("#btn-renew").href = renew.url;
  $("#btn-renew").hidden = !renew.url;

  // 操作提示：第一次從封面進到下一頁時出現，點一下關掉
  const guide = $("#guide");
  function closeGuide() {
    guide.hidden = true;
    guideOpen = false;
    stage.classList.remove("guiding"); // 底下那頁的文字這時候才浮上來
    elapsed = 0;
  }
  guide.addEventListener("click", closeGuide);
  let last = performance.now();

  function countUp(el) {
    const target = Number(el.dataset.count);
    if (reduced) { el.textContent = fmt(target); return; }
    const t0 = performance.now() + 450; // 等文字浮上來再開始跳
    const dur = 1300;
    el.textContent = "0";
    const step = (now) => {
      if (!el.closest(".slide").classList.contains("active")) { el.textContent = fmt(target); return; }
      const p = Math.min(Math.max((now - t0) / dur, 0), 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 留言頁放不下的時候（比較矮的手機），把字、間距、橫幅一起縮小一點（style.css 的 --fit）
  function fit(slide) {
    if (!slide.classList.contains("comments")) return;
    slide.style.setProperty("--fit", 1);
    const cs = getComputedStyle(slide);
    const room = slide.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const kids = [...slide.children].filter((el) => !el.hidden && getComputedStyle(el).position !== "absolute");
    if (!kids.length) return;
    // 用 offset 量：不會被浮上來的動畫和卡片的傾斜影響
    const last = kids[kids.length - 1];
    const used = () => last.offsetTop + last.offsetHeight - kids[0].offsetTop;
    for (let f = 0.96; used() > room && f >= 0.7; f -= 0.04) slide.style.setProperty("--fit", f.toFixed(2));
  }
  window.addEventListener("resize", () => fit(slides[idx]));

  function show(i) {
    idx = Math.min(Math.max(i, 0), slides.length - 1);
    const slide = slides[idx];
    slides.forEach((s, n) => s.classList.toggle("active", n === idx));
    fit(slide);
    scenes[idx % scenes.length].forEach(([x, y, r, s], n) => {
      const st = blobs[n].style;
      st.setProperty("--x", x + "%");
      st.setProperty("--y", y + "%");
      st.setProperty("--r", r + "deg");
      st.setProperty("--s", s);
    });
    $("#chapter-label").textContent = slide.dataset.chapter || "";
    const noTimer = reduced || !Number(slide.dataset.dur);
    const last_ = idx === slides.length - 1;
    bars.forEach((b, n) => { b.style.width = n < idx || (n === idx && noTimer && idx > 0) ? "100%" : "0"; });
    $("#end-actions").hidden = !last_;
    if (idx === 1 && !guideSeen) {
      guideSeen = true;
      guideOpen = true;
      guide.hidden = false;
      stage.classList.add("guiding");
      $("#guide-ok").focus({ preventScroll: true });
    }
    $("#tap-next").hidden = last_;
    elapsed = 0;
    slide.querySelectorAll("[data-count]").forEach(countUp);
  }

  function tick(now) {
    const dt = Math.min(now - last, 100); // 切到別的分頁再回來時不會一次跳好幾頁
    last = now;
    const dur = Number(slides[idx].dataset.dur);
    if (dur && !paused && !guideOpen && !reduced) {
      elapsed += dt;
      bars[idx].style.width = Math.min(elapsed / dur, 1) * 100 + "%";
      if (elapsed >= dur) show(idx + 1);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 操作：點左右換頁、左右滑動換頁，按住暫停 ---------- */
  let holdTimer = 0;
  let held = false;
  let startX = 0;
  let startY = 0;
  let swiped = false;
  const press = (e) => {
    held = false;
    swiped = false;
    startX = e.clientX;
    startY = e.clientY;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* 舊瀏覽器沒有就算了 */ }
    holdTimer = setTimeout(() => { held = true; paused = true; }, 220);
  };
  const release = () => { clearTimeout(holdTimer); paused = false; };
  // 手指橫向移動超過 45px 就當成滑動：往左滑看下一頁，往右滑回上一頁
  const lift = (e) => {
    release();
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true;
      held = false;
      show(idx + (dx < 0 ? 1 : -1));
    }
  };
  [["#tap-prev", -1], ["#tap-next", 1]].forEach(([sel, dir]) => {
    const el = $(sel);
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerup", lift);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("click", (e) => {
      if (e.detail) el.blur(); // 用點的不留焦點框（用鍵盤操作時才保留）
      if (swiped) { swiped = false; return; } // 剛剛是滑動，已經換過頁了
      if (held) { held = false; return; } // 剛剛是按住暫停，放開不換頁
      show(idx + dir);
    });
  });
  $("#btn-replay").addEventListener("click", () => show(0));

  /* ---------- 背景音樂 ----------
     瀏覽器不准網頁一打開就自己出聲，要使用者先點一下、滑一下或按鍵才行，
     所以第一次操作（通常是在封面點「開始」）的時候才開始播，播了才顯示右上角的開關。 */
  const bgm = $("#bgm");
  const soundBtn = $("#btn-sound");
  const firstTouches = ["pointerup", "touchend", "click", "keydown"];
  let soundOn = true; // 使用者要不要聽（按右上角的按鈕切換）
  let started = false;
  bgm.volume = 0.6;
  function playMusic() {
    if (!soundOn || document.hidden) return;
    const p = bgm.play();
    if (!p) return;
    p.then(() => {
      if (started) return;
      started = true;
      soundBtn.hidden = false;
      firstTouches.forEach((t) => document.removeEventListener(t, playMusic, true));
    }).catch(() => { /* 還不能播（還沒被當成使用者操作），下一次操作再試 */ });
  }
  firstTouches.forEach((t) => document.addEventListener(t, playMusic, true));
  soundBtn.addEventListener("click", (e) => {
    if (e.detail) soundBtn.blur();
    soundOn = !soundOn;
    if (soundOn) playMusic(); else bgm.pause();
    soundBtn.classList.toggle("muted", !soundOn);
    soundBtn.setAttribute("aria-label", soundOn ? "關閉音樂" : "開啟音樂");
    soundBtn.setAttribute("aria-pressed", String(soundOn));
  });
  // 切到別的分頁或把手機螢幕關掉就先停，回來再接著播
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) bgm.pause();
    else if (started) playMusic();
  });
  document.addEventListener("keydown", (e) => {
    if (guideOpen) { if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Escape") closeGuide(); return; }
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });

  show(0);
  requestAnimationFrame(tick);
})();
