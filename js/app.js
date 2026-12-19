/* 은혜교회 제4남전도회. 기록은 이 브라우저 localStorage 키 eunhye-men4-records-v1 에 저장됩니다. */
(function () {
  const KEY = "eunhye-men4-records-v1";
  const LIB = new Set([
    "photos/rain.jpg",
    "photos/pavilion.jpg",
    "photos/meal.jpg",
    "photos/cafe.jpg",
    "photos/formal.jpg",
  ]);
  const TABS = [
    { id: "home", label: "홈" },
    { id: "notices", label: "공지사항" },
    { id: "org", label: "조직" },
    { id: "works", label: "사업" },
    { id: "books", label: "회계보고" },
    { id: "life", label: "활동" },
    { id: "praise", label: "찬양" },
  ];
  const STORE = {
    notices: "notices",
    members: "members",
    projects: "projects",
    ledger: "ledger",
    activities: "activities",
    praises: "praises",
  };
  const ADD_LABEL = {
    notices: "공지 쓰기",
    members: "사람 추가",
    projects: "사업 추가",
    ledger: "내역 추가",
    activities: "활동 기록",
    praises: "찬양 기록",
  };
  const MODAL_TITLE = {
    notices: ["공지 쓰기", "공지 수정"],
    members: ["사람 추가", "사람 수정"],
    projects: ["사업 추가", "사업 수정"],
    ledger: ["내역 추가", "내역 수정"],
    activities: ["활동 기록", "활동 수정"],
    praises: ["찬양 기록", "찬양 수정"],
  };
  const TITLES = {
    home: "은혜교회 제4남전도회",
    notices: "공지사항 · 은혜교회 제4남전도회",
    org: "조직 · 은혜교회 제4남전도회",
    works: "사업 · 은혜교회 제4남전도회",
    books: "회계보고 · 은혜교회 제4남전도회",
    life: "활동 · 은혜교회 제4남전도회",
    praise: "찬양 · 은혜교회 제4남전도회",
  };
  const PHOTO_ALT = {
    "photos/rain.jpg": "우산을 쓰고 비 오는 들녘에 선 제4남전도회 형제들",
    "photos/pavilion.jpg": "나무 정자 벤치에 나란히 앉은 제4남전도회 형제들",
    "photos/meal.jpg": "식탁에 둘러앉아 식사하는 제4남전도회 형제들",
    "photos/cafe.jpg": "카페에 앉아 음료를 나누는 제4남전도회 형제들",
    "photos/formal.jpg": "흰 셔츠와 분홍 보타이를 하고 교회 로비에서 모인 제4남전도회 형제들",
  };

  const state = {
    tab: "home",
    editing: false,
    modal: null,
    lightbox: null,
    focusModal: false,
    query: "",
    bookType: "all",
    bookMonth: "",
    saveError: "",
    data: null,
  };
  let noteTimer = 0;

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function today() {
    const d = new Date();
    const z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function escAttr(s) {
    return esc(s).replace(/\n/g, " ");
  }

  function fmtDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
    return m ? m[1] + "." + m[2] + "." + m[3] : "";
  }

  function fmtStamp(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    const z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "." + z(d.getMonth() + 1) + "." + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
  }

  function money(n) {
    const v = Math.round(Number(n) || 0);
    const sign = v < 0 ? "−" : "";
    return sign + Math.abs(v).toLocaleString("ko-KR") + "원";
  }

  function signedMoney(e) {
    const n = Math.abs(Math.round(Number(e.amount) || 0));
    const t = n.toLocaleString("ko-KR") + "원";
    return e.type === "expense" ? "−" + t : t;
  }

  function metaLine(parts) {
    return parts.filter(Boolean).map(esc).join(" · ");
  }

  function safePhoto(src) {
    if (typeof src !== "string" || !src) return "";
    if (LIB.has(src)) return src;
    if (/^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(src) && src.length < 2500000) return src;
    return "";
  }

  function photoAlt(src, fallback) {
    return PHOTO_ALT[src] || fallback || "활동 사진";
  }

  function posClass(src) {
    if (src === "photos/rain.jpg") return "pos-rain";
    if (src === "photos/pavilion.jpg") return "pos-pavilion";
    if (src === "photos/meal.jpg") return "pos-meal";
    if (src === "photos/cafe.jpg") return "pos-cafe";
    if (src === "photos/formal.jpg") return "pos-formal";
    return "";
  }

  function statusClass(s) {
    if (s === "진행") return "is-go";
    if (s === "완료") return "is-done";
    return "is-plan";
  }

  function seed() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      accountNote: "",
      notices: [
        {
          id: "n1",
          pinned: true,
          date: "2026-12-11",
          title: "회무를 이 페이지에 남깁니다",
          body: "은혜교회 제4남전도회의 공지, 조직, 사업, 회계, 활동, 찬양을 여기서 기록합니다.\n\n오른쪽 위 「편집」을 누르면 글을 추가하고 고칠 수 있습니다. 기록은 이 브라우저에 저장됩니다. 다른 자리에서도 쓰려면 「내려받기」로 파일을 보관하고, 「불러오기」로 다시 넣으세요.",
        },
      ],
      members: [
        { id: "m1", order: 1, group: "임원", role: "회장", name: "", duty: "회무를 총괄합니다.", phone: "" },
        { id: "m2", order: 2, group: "임원", role: "부회장", name: "", duty: "회장을 돕고 사업을 살핍니다.", phone: "" },
        { id: "m3", order: 3, group: "임원", role: "총무", name: "", duty: "모임을 알리고 회의를 챙깁니다.", phone: "" },
        { id: "m7", order: 4, group: "임원", role: "협동총무", name: "", duty: "총무를 돕습니다.", phone: "" },
        { id: "m4", order: 5, group: "임원", role: "서기", name: "", duty: "회의와 활동 기록을 남깁니다.", phone: "" },
        { id: "m8", order: 6, group: "임원", role: "부서기", name: "", duty: "서기를 돕습니다.", phone: "" },
        { id: "m5", order: 7, group: "임원", role: "회계", name: "", duty: "회비와 지출을 장부에 적습니다.", phone: "" },
        { id: "m9", order: 8, group: "임원", role: "부회계", name: "", duty: "회계를 돕습니다.", phone: "" },
      ],
      projects: [
        {
          id: "p1",
          title: "헌신 예배",
          year: "2026",
          period: "매월",
          status: "진행",
          owner: "총무",
          body: "헌신 예배의 날짜와 장소를 이 기록에 맞춰 적어 주세요.",
        },
        {
          id: "p2",
          title: "애경사 심방",
          year: "2026",
          period: "연중",
          status: "진행",
          owner: "회장",
          body: "경조사 소식을 나누고, 기쁨과 슬픔의 자리에 찾아갑니다.",
        },
        {
          id: "p3",
          title: "선교와 사업",
          year: "2026",
          period: "연중",
          status: "계획",
          owner: "회계",
          body: "선교와 사업으로 맡은 일을 여기에 적고, 지출은 회계보고에 함께 남깁니다.",
        },
        {
          id: "p4",
          title: "단합 행사",
          year: "2026",
          period: "예배와 모임",
          status: "계획",
          owner: "총무",
          body: "함께 모이는 단합 행사의 일정과 자리를 여기에 기록합니다.",
        },
      ],
      ledger: [],
      activities: [
        {
          id: "a1",
          date: "2026-06-20",
          title: "정자에서",
          place: "들판 정자",
          body: "젖은 나무 마루에 앉아 사진을 남겼습니다. 등 뒤로는 푸른 들과 나무가 이어져 있었습니다.",
          photo: "photos/pavilion.jpg",
        },
        {
          id: "a2",
          date: "2026-06-20",
          title: "우산 아래 나란히",
          place: "들녘",
          body: "비가 내리는 날, 우산을 쓰고 길에 나란히 섰습니다. 무지개 우산과 검은 우산 사이로 손가락 하트가 오갔습니다.",
          photo: "photos/rain.jpg",
        },
        {
          id: "a3",
          date: "2026-06-20",
          title: "한 상에서",
          place: "식당",
          body: "고기와 채소, 옥수수를 가운데 두고 둘러앉았습니다. 식사가 길어질수록 이야기도 길어졌습니다.",
          photo: "photos/meal.jpg",
        },
        {
          id: "a4",
          date: "2026-06-20",
          title: "잔을 앞에 두고",
          place: "카페",
          body: "나무와 담쟁이, 벽돌 난로가 있는 자리에서 음료를 나누며 쉬었습니다.",
          photo: "photos/cafe.jpg",
        },
        {
          id: "a5",
          date: "2026-04-05",
          title: "분홍 보타이",
          place: "교회 로비",
          body: "흰 셔츠에 분홍 보타이를 매고 모였습니다. 로비에서 함께 손가락 하트를 하고 기념 촬영을 했습니다.",
          photo: "photos/formal.jpg",
        },
      ],
      praises: [],
    };
  }

  function looksLikeData(data) {
    if (!data || typeof data !== "object") return false;
    return ["notices", "members", "projects", "ledger", "activities", "praises"].some((k) => Array.isArray(data[k]));
  }

  function cleanNotice(r) {
    if (!r || typeof r !== "object") return null;
    return {
      id: String(r.id || uid()).slice(0, 80),
      title: String(r.title ?? "").trim().slice(0, 120),
      date: String(r.date ?? "").slice(0, 10),
      pinned: Boolean(r.pinned),
      body: String(r.body ?? "").trim().slice(0, 4000),
    };
  }

  function cleanMember(r) {
    if (!r || typeof r !== "object") return null;
    return {
      id: String(r.id || uid()).slice(0, 80),
      order: Number(r.order) || 0,
      group: r.group === "임원" ? "임원" : "회원",
      role: String(r.role ?? "").trim().slice(0, 40),
      name: String(r.name ?? "").trim().slice(0, 40),
      duty: String(r.duty ?? "").trim().slice(0, 120),
      phone: String(r.phone ?? "").trim().slice(0, 40),
    };
  }

  function cleanProject(r) {
    if (!r || typeof r !== "object") return null;
    const status = ["계획", "진행", "완료"].includes(r.status) ? r.status : "계획";
    return {
      id: String(r.id || uid()).slice(0, 80),
      title: String(r.title ?? "").trim().slice(0, 120),
      year: String(r.year ?? "").trim().slice(0, 20),
      period: String(r.period ?? "").trim().slice(0, 40),
      status,
      owner: String(r.owner ?? "").trim().slice(0, 40),
      body: String(r.body ?? "").trim().slice(0, 4000),
    };
  }

  function cleanLedger(r) {
    if (!r || typeof r !== "object") return null;
    return {
      id: String(r.id || uid()).slice(0, 80),
      date: String(r.date ?? "").slice(0, 10),
      type: r.type === "expense" ? "expense" : "income",
      category: String(r.category ?? "").trim().slice(0, 40),
      title: String(r.title ?? "").trim().slice(0, 120),
      amount: Math.abs(Math.round(Number(r.amount) || 0)),
      note: String(r.note ?? "").trim().slice(0, 1000),
    };
  }

  function cleanActivity(r) {
    if (!r || typeof r !== "object") return null;
    return {
      id: String(r.id || uid()).slice(0, 80),
      date: String(r.date ?? "").slice(0, 10),
      title: String(r.title ?? "").trim().slice(0, 120),
      place: String(r.place ?? "").trim().slice(0, 80),
      body: String(r.body ?? "").trim().slice(0, 4000),
      photo: safePhoto(r.photo),
    };
  }

  function cleanPraise(r) {
    if (!r || typeof r !== "object") return null;
    return {
      id: String(r.id || uid()).slice(0, 80),
      date: String(r.date ?? "").slice(0, 10),
      title: String(r.title ?? "").trim().slice(0, 120),
      number: String(r.number ?? "").trim().slice(0, 40),
      key: String(r.key ?? "").trim().slice(0, 20),
      body: String(r.body ?? "").trim().slice(0, 2000),
    };
  }

  function normalize(data) {
    const src = data && typeof data === "object" ? data : {};
    const list = (v, clean) => (Array.isArray(v) ? v.map(clean).filter(Boolean) : []);
    return {
      version: 1,
      updatedAt: typeof src.updatedAt === "string" ? src.updatedAt : new Date().toISOString(),
      accountNote: String(src.accountNote ?? "").slice(0, 8000),
      notices: list(src.notices, cleanNotice),
      members: list(src.members, cleanMember),
      projects: list(src.projects, cleanProject),
      ledger: list(src.ledger, cleanLedger),
      activities: list(src.activities, cleanActivity),
      praises: list(src.praises, cleanPraise),
    };
  }

  function applyOrgShape(data) {
    let changed = false;
    const kept = data.members.filter((m) => String(m.role || "").trim() !== "찬양인도");
    if (kept.length !== data.members.length) changed = true;
    data.members = kept;
    data.members.forEach((m) => {
      if (String(m.role || "").trim() === "부총무") {
        m.role = "협동총무";
        changed = true;
      }
    });
    const deputies = [
      { id: "m7", order: 4, group: "임원", role: "협동총무", name: "", duty: "총무를 돕습니다.", phone: "" },
      { id: "m8", order: 6, group: "임원", role: "부서기", name: "", duty: "서기를 돕습니다.", phone: "" },
      { id: "m9", order: 8, group: "임원", role: "부회계", name: "", duty: "회계를 돕습니다.", phone: "" },
    ];
    deputies.forEach((m) => {
      if (!data.members.some((x) => String(x.role || "").trim() === m.role)) {
        data.members.push(Object.assign({}, m));
        changed = true;
      }
    });
    data.projects.forEach((p) => {
      if (String(p.owner || "").trim() === "찬양인도") {
        p.owner = "총무";
        changed = true;
      }
    });
    return changed;
  }

  function applyProjectNames(data) {
    let changed = false;
    const renames = [
      {
        from: "형제 기도와 심방",
        to: "애경사 심방",
        oldBody: "아픈 형제와 가정의 소식을 나누고, 찾아가 기도합니다.",
        body: "경조사 소식을 나누고, 기쁨과 슬픔의 자리에 찾아갑니다.",
      },
      {
        from: "구제와 섬김",
        to: "선교와 사업",
        oldBody: "이웃과 교회를 돕기로 한 일을 여기에 적고, 지출은 회계보고에 함께 남깁니다.",
        body: "선교와 사업으로 맡은 일을 여기에 적고, 지출은 회계보고에 함께 남깁니다.",
      },
      {
        from: "정기 모임",
        to: "헌신 예배",
        oldBody: "말씀과 찬양, 회무를 나누는 정기 모임입니다. 날짜와 장소는 이 기록에 맞춰 적어 주세요.",
        body: "헌신 예배의 날짜와 장소를 이 기록에 맞춰 적어 주세요.",
      },
      {
        from: "찬양으로 섬김",
        to: "단합 행사",
        oldBody: "모임에서 부른 찬양은 찬양 탭에, 봉사 일정은 여기에 기록합니다.",
        body: "함께 모이는 단합 행사의 일정과 자리를 여기에 기록합니다.",
      },
    ];
    data.projects.forEach((p) => {
      const next = renames.find((r) => String(p.title || "").trim() === r.from);
      if (!next) return;
      p.title = next.to;
      if (String(p.body || "") === next.oldBody) p.body = next.body;
      changed = true;
    });
    return changed;
  }

  function applyActivityDates(data) {
    let changed = false;
    data.activities.forEach((a) => {
      const title = String(a.title || "").replace(/\s/g, "");
      const next = title === "분홍보타이" ? "2026-04-05" : (a.date === "2026-12-10" ? "2026-06-20" : "");
      if (!next || a.date === next) return;
      a.date = next;
      changed = true;
    });
    return changed;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      let data;
      if (!raw) {
        data = seed();
      } else {
        const parsed = JSON.parse(raw);
        data = looksLikeData(parsed) ? normalize(parsed) : seed();
      }
      const orgChanged = applyOrgShape(data);
      const namesChanged = applyProjectNames(data);
      const datesChanged = applyActivityDates(data);
      const changed = orgChanged || namesChanged || datesChanged;
      if (!raw || changed) localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    } catch (err) {
      return seed();
    }
  }

  function persist() {
    state.data.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(KEY, JSON.stringify(state.data));
      state.saveError = "";
    } catch (err) {
      state.saveError = "저장 공간이 부족합니다. 사진을 줄이거나, 내려받기로 기록을 백업해 주세요.";
    }
  }

  function currentTab() {
    const id = (location.hash || "#home").replace(/^#/, "").split("?")[0];
    return TABS.some((t) => t.id === id) ? id : "home";
  }

  function sortedNotices() {
    return state.data.notices.slice().sort((a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.date || "").localeCompare(a.date || "");
    });
  }

  function sortedProjects() {
    const rank = { 진행: 0, 계획: 1, 완료: 2 };
    return state.data.projects.slice().sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || (a.title || "").localeCompare(b.title || "", "ko"));
  }

  function sortedActivities() {
    return state.data.activities.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.id || "").localeCompare(a.id || ""));
  }

  function sortedPraises() {
    return state.data.praises.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.id || "").localeCompare(a.id || ""));
  }

  function sortedMembers() {
    return state.data.members.slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }

  function matchQuery() {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const parts = Array.prototype.slice.call(arguments);
    return parts.join("\n").toLowerCase().includes(q);
  }

  function bookTotals(list) {
    let income = 0;
    let expense = 0;
    list.forEach((e) => {
      const n = Math.abs(Number(e.amount) || 0);
      if (e.type === "expense") expense += n;
      else income += n;
    });
    return { income, expense, net: income - expense };
  }

  function visibleLedger() {
    return state.data.ledger.filter((e) => {
      if (state.bookType === "income" && e.type === "expense") return false;
      if (state.bookType === "expense" && e.type !== "expense") return false;
      if (state.bookMonth && !String(e.date || "").startsWith(state.bookMonth)) return false;
      return true;
    }).sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.id || "").localeCompare(a.id || ""));
  }

  function activityByPhoto(src) {
    return state.data.activities.find((a) => a.photo === src);
  }

  function telHref(phone) {
    const clean = String(phone).replace(/[^\d+\-]/g, "");
    return clean ? "tel:" + clean : "";
  }

  function nextOrder() {
    const nums = state.data.members.map((m) => Number(m.order) || 0);
    return nums.length ? Math.max.apply(null, nums) + 1 : 1;
  }

  function actions(type, id, withMove) {
    if (!state.editing) return "";
    const move = withMove
      ? '<button type="button" data-action="up" data-type="' + type + '" data-id="' + escAttr(id) + '">위로</button>' +
        '<button type="button" data-action="down" data-type="' + type + '" data-id="' + escAttr(id) + '">아래로</button>'
      : "";
    return '<div class="card-actions">' + move +
      '<button type="button" data-action="edit" data-type="' + type + '" data-id="' + escAttr(id) + '">수정</button>' +
      '<button type="button" data-action="delete" data-type="' + type + '" data-id="' + escAttr(id) + '">삭제</button>' +
      "</div>";
  }

  function addButton(type) {
    if (!state.editing) return "";
    return '<button type="button" class="add no-print" data-action="add" data-type="' + type + '">' + ADD_LABEL[type] + "</button>";
  }

  function emptyBox(title, text) {
    return '<div class="empty"><h2>' + esc(title) + "</h2><p>" + esc(text) + "</p></div>";
  }

  function pageIntro(kicker, title, lede, addType, extra) {
    return '<div class="page-intro">' +
      '<p class="print-only">은혜교회 제4남전도회</p>' +
      '<div class="page-head"><div><p class="kicker">' + kicker + "</p><h1>" + title + "</h1></div>" +
      '<div class="page-head-tools">' + (extra || "") + (addType ? addButton(addType) : "") + "</div></div>" +
      '<p class="lede">' + lede + "</p></div>";
  }

  function searchBox(placeholder) {
    return '<div class="filters no-print"><input id="q" type="search" placeholder="' + escAttr(placeholder) + '" value="' + escAttr(state.query) + '" autocomplete="off"></div>';
  }

  function headerHtml() {
    const editClass = state.editing ? "tool is-on" : "tool primary";
    const editLabel = state.editing ? "편집 마치기" : "편집";
    const links = TABS.map((t) => {
      const current = state.tab === t.id ? ' aria-current="page"' : "";
      return '<a href="#' + t.id + '"' + current + ">" + t.label + "</a>";
    }).join("");
    const banner = state.editing
      ? '<p class="edit-banner">편집 모드입니다. 기록은 이 브라우저에 바로 저장됩니다. 다른 컴퓨터로 옮기려면 내려받기를 사용하세요.</p>'
      : "";
    return '<header class="top"><div class="accent"></div><div class="header-row wrap">' +
      '<a class="brand" href="#home"><svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-width="1"></circle><path fill="currentColor" d="M14.2 7h3.6v7.2H25v3.6h-7.2V25h-3.6v-7.2H7v-3.6h7.2z"></path></svg>' +
      "<span><small>은혜교회</small><strong>제4남전도회</strong></span></a>" +
      '<div class="tools">' +
      '<button type="button" class="' + editClass + '" data-action="toggle-edit">' + editLabel + "</button>" +
      '<button type="button" class="tool" data-action="export">내려받기</button>' +
      '<button type="button" class="tool" data-action="import">불러오기</button>' +
      '<input id="import-file" type="file" accept="application/json,.json" hidden>' +
      "</div></div>" +
      '<div class="nav-wrap"><nav class="nav wrap" aria-label="메뉴">' + links + "</nav></div>" +
      banner + "</header>";
  }

  function footerHtml() {
    const err = state.saveError ? '<div class="wrap"><p class="save-error">' + esc(state.saveError) + "</p></div>" : "";
    return '<footer class="footer"><div class="wrap foot"><p>은혜교회 제4남전도회</p>' +
      '<p id="stamp">마지막 저장 ' + fmtStamp(state.data.updatedAt) + " · 이 브라우저에 보관됩니다</p></div>" + err + "</footer>";
  }

  function hero() {
    const act = activityByPhoto("photos/pavilion.jpg");
    const cap = act ? (fmtDate(act.date) + (act.place ? " · " + act.place : "")) : "들판 정자";
    return '<section class="hero"><div class="hero-copy"><span class="ghost-num" aria-hidden="true">4</span><div class="hero-inner">' +
      '<p class="kicker">은혜교회 · 제4남전도회</p>' +
      "<h1>은혜로 모인<br>형제들</h1>" +
      '<p class="hero-lead">함께 예배하고, 서로 섬기고, 식탁과 길 위에서 교제하는 모임입니다. 공지와 조직, 사업과 살림, 찬양과 발자취를 이 자리에 남깁니다.</p>' +
      '<blockquote class="verse"><span class="kicker">시편 133편 1절</span><p>보라 형제가 연합하여 동거함이 어찌 그리 선하고 아름다운고</p></blockquote>' +
      '<div class="hero-actions"><a class="btn solid" href="#notices">공지 보기</a><a class="btn ghost" href="#life">활동 보기</a></div>' +
      "</div></div>" +
      '<div class="hero-photo"><button type="button" class="zoom" data-action="zoom" data-photo="photos/pavilion.jpg" aria-label="정자 사진 크게 보기">' +
      '<img class="pos-pavilion" src="photos/pavilion.jpg" alt="' + esc(photoAlt("photos/pavilion.jpg")) + '"></button>' +
      '<p class="shot-cap">' + esc(cap) + "</p></div></section>";
  }

  function film() {
    const slots = [
      ["photos/rain.jpg", "pos-rain", "들녘에서"],
      ["photos/meal.jpg", "pos-meal", "한 상"],
      ["photos/cafe.jpg", "pos-cafe", "카페에서"],
    ];
    const figs = slots.map((slot) => {
      const act = activityByPhoto(slot[0]);
      const title = act ? act.title : slot[2];
      return "<figure><button type=\"button\" class=\"zoom\" data-action=\"zoom\" data-photo=\"" + slot[0] + "\" aria-label=\"" + escAttr("사진 크게 보기: " + title) + "\">" +
        '<img class="' + slot[1] + '" src="' + slot[0] + '" alt="' + esc(photoAlt(slot[0], title)) + '"></button>' +
        "<figcaption>" + esc(title) + "</figcaption></figure>";
    }).join("");
    return '<div class="block-head"><h2>최근의 자리</h2><a class="textlink" href="#life">활동 기록</a></div><div class="film">' + figs + "</div>";
  }

  function stats() {
    const bal = bookTotals(state.data.ledger).net;
    const ongoing = state.data.projects.filter((p) => p.status === "진행").length;
    const items = [
      ["#org", String(state.data.members.length), "적힌 직분"],
      ["#works", String(ongoing), "진행 중인 사업"],
      ["#life", String(state.data.activities.length), "활동 기록"],
      ["#books", money(bal), "장부 잔액"],
    ];
    return '<section class="stats">' + items.map((item) =>
      '<a href="' + item[0] + '"><strong>' + esc(item[1]) + "</strong><span>" + item[2] + "</span></a>"
    ).join("") + "</section>";
  }

  function homeNotice(n) {
    return "<article><p class=\"meta\">" + (n.pinned ? "<em>고정</em> " : "") + fmtDate(n.date) + "</p>" +
      "<h3>" + esc(n.title) + '</h3><p class="clamp-3">' + esc(n.body) + "</p>" + actions("notices", n.id) + "</article>";
  }

  function homeProject(p) {
    return "<article><span class=\"pill " + statusClass(p.status) + "\">" + esc(p.status || "계획") + "</span>" +
      "<h3>" + esc(p.title) + "</h3><p class=\"meta\">" + metaLine([p.year, p.period, p.owner]) + "</p>" +
      '<p class="clamp-3">' + esc(p.body) + "</p>" + actions("projects", p.id) + "</article>";
  }

  function homeSplit() {
    const notices = sortedNotices().slice(0, 3).map(homeNotice).join("");
    const projects = sortedProjects().slice(0, 3).map(homeProject).join("");
    return '<div class="split"><section><div class="block-head"><h2>공지</h2><a class="textlink" href="#notices">모두 보기</a></div><div class="home-list">' +
      notices + '</div></section><section><div class="block-head"><h2>사업</h2><a class="textlink" href="#works">모두 보기</a></div><div class="home-list">' +
      projects + "</div></section></div>";
  }

  function banner() {
    const act = activityByPhoto("photos/formal.jpg");
    const title = act ? act.title : "함께라서 좋은 날";
    const body = act ? act.body : "흰 셔츠와 분홍 보타이로 모인 날의 얼굴입니다.";
    return '<section class="banner"><button type="button" class="zoom" data-action="zoom" data-photo="photos/formal.jpg" aria-label="기념 사진 크게 보기">' +
      '<img class="pos-formal" src="photos/formal.jpg" alt="' + esc(photoAlt("photos/formal.jpg")) + '"></button>' +
      '<div class="banner-copy"><p class="kicker">기념</p><h2>' + esc(title) + '</h2><p class="clamp-5">' + esc(body) + "</p>" +
      '<a class="textlink" href="#life">활동에서 더 보기</a></div></section>';
  }

  function praiseTeaser() {
    const list = sortedPraises();
    if (!list.length) {
      return '<section class="invite"><p class="kicker">찬양</p><h2>다음 모임에 부를 찬양을 적어 두세요</h2>' +
        '<p class="lede">곡명과 찬송가 번호, 조를 남기면 인도하는 형제가 이어서 준비할 수 있습니다.</p>' +
        '<a class="textlink" href="#praise">찬양 기록으로</a></section>';
    }
    const p = list[0];
    return '<section class="praise-teaser"><p class="kicker">최근 찬양</p><h2>' + esc(p.title) + "</h2>" +
      '<p class="meta">' + metaLine([p.number, p.key, fmtDate(p.date)]) + "</p>" +
      (p.body ? '<p class="lede">' + esc(p.body) + "</p>" : "") +
      '<a class="textlink" href="#praise">찬양 기록</a></section>';
  }

  function homePage() {
    return hero() + '<div class="wrap home-rest">' + film() + stats() + homeSplit() + "</div>" + banner() + '<div class="wrap">' + praiseTeaser() + "</div>";
  }

  function noticeArticle(n) {
    return "<article><p class=\"meta\">" + (n.pinned ? "<em>고정</em>" : "") + fmtDate(n.date) + "</p><div><h3>" +
      esc(n.title || "(제목 없음)") + '</h3><p class="prose">' + esc(n.body) + "</p>" + actions("notices", n.id) + "</div></article>";
  }

  function noticesPage() {
    const list = sortedNotices().filter((n) => matchQuery(n.title, n.body));
    const body = list.length
      ? '<div class="bulletin">' + list.map(noticeArticle).join("") + "</div>"
      : emptyBox(state.query ? "검색 결과가 없습니다" : "공지가 없습니다", state.query ? "다른 말로 찾아 보세요." : "편집을 누른 뒤 공지 쓰기로 소식을 남기세요.");
    return '<div class="page wrap">' + pageIntro("공지", "공지사항", "모임과 섬김에 관한 소식을 남깁니다.", "notices") + searchBox("제목, 내용 검색") + body + "</div>";
  }

  function personCard(m, kind) {
    const phone = m.phone && telHref(m.phone)
      ? '<p class="person-phone"><a href="' + escAttr(telHref(m.phone)) + '">' + esc(m.phone) + "</a></p>"
      : "";
    const name = m.name
      ? "<h3>" + esc(m.name) + "</h3>"
      : (state.editing ? '<h3 class="nameless">이름을 남겨 주세요</h3>' : "");
    return '<article class="' + kind + '"><p class="role-label">' + esc(m.role || "직분") + "</p>" + name +
      (m.duty ? '<p class="person-duty">' + esc(m.duty) + "</p>" : "") + phone + actions("members", m.id, true) + "</article>";
  }

  function memberByRole(list, role) {
    return list.find((m) => String(m.role || "").trim() === role) || null;
  }

  function orgPage() {
    const members = sortedMembers();
    const officers = members.filter((m) => m.group === "임원");
    const brothers = members.filter((m) => m.group !== "임원");
    const chair = memberByRole(officers, "회장");
    const vices = officers.filter((m) => String(m.role || "").trim() === "부회장");
    const vice = vices[0] || null;
    const pairs = [["총무", "협동총무"], ["서기", "부서기"], ["회계", "부회계"]];
    const used = {};
    if (chair) used[chair.id] = true;
    if (vice) used[vice.id] = true;
    const paired = pairs.map((pair) => {
      const top = memberByRole(officers, pair[0]);
      const sub = memberByRole(officers, pair[1]);
      if (top) used[top.id] = true;
      if (sub) used[sub.id] = true;
      return { top: top, sub: sub };
    });
    const rest = officers.filter((m) => !used[m.id]);
    let chart = "";
    if (!members.length) {
      chart = emptyBox("조직이 비어 있습니다", "편집에서 임원과 회원을 추가해 주세요.");
    } else {
      const cell = (person, kind) => '<div class="chart-cell">' + (person ? personCard(person, kind) : "") + "</div>";
      const showLines = paired.some((pair) => pair.top);
      chart = '<div class="org"><p class="kicker org-kicker">임원</p><div class="org-chart">' +
        cell(null) +
        cell(chair, "chair") +
        cell(vice, "officer") +
        (showLines ? '<div class="branches" aria-hidden="true"><span></span><span class="mid"></span><span></span></div>' : "") +
        paired.map((pair) => cell(pair.top, "officer")).join("") +
        paired.map((pair) => (pair.top && pair.sub ? '<div class="chart-stem"></div>' : cell(null))).join("") +
        paired.map((pair) => cell(pair.sub, "officer")).join("") +
        "</div>" +
        (rest.length ? '<div class="officers">' + rest.map((m) => personCard(m, "officer")).join("") + "</div>" : "") +
        "</div>";
      if (brothers.length || state.editing) {
        const items = brothers.map((m) => {
          const phone = m.phone ? "<span>" + esc(m.phone) + "</span>" : "<span></span>";
          return "<li><div><p class=\"meta\">" + esc(m.role) + "</p><h3>" + esc(m.name || (state.editing ? "이름을 남겨 주세요" : "회원")) + "</h3>" +
            (m.duty ? '<p class="person-duty">' + esc(m.duty) + "</p>" : "") + "</div>" + phone + actions("members", m.id, true) + "</li>";
        }).join("");
        const hint = brothers.length ? "" : '<p class="field-hint">구분을 회원으로 두면 이 목록에 들어옵니다.</p>';
        chart += '<div class="brothers-wrap"><h2>형제들</h2><ul class="brothers">' + items + "</ul>" + hint + "</div>";
      }
    }
    const counts = "임원 " + officers.length + "명 · 회원 " + brothers.length + "명";
    return '<div class="page wrap">' + pageIntro("사람들", "조직", "직분과 이름, 맡은 일을 적습니다. 연락처는 이 페이지를 여는 사람에게 보이니, 꼭 필요할 때만 남기세요.", "members") +
      '<p class="meta" style="margin-bottom:16px">' + counts + "</p>" + chart + "</div>";
  }

  function projectCard(p) {
    return '<article class="project"><div class="project-top"><span class="pill ' + statusClass(p.status) + '">' + esc(p.status || "계획") + "</span>" +
      '<p class="meta">' + metaLine([p.year, p.period, p.owner]) + "</p></div><h2>" + esc(p.title || "(이름 없음)") + "</h2>" +
      '<p class="prose">' + esc(p.body) + "</p>" + actions("projects", p.id) + "</article>";
  }

  function worksPage() {
    const list = sortedProjects();
    const body = list.length
      ? '<div class="cards">' + list.map(projectCard).join("") + "</div>"
      : emptyBox("사업이 없습니다", "편집에서 올해 할 일을 적어 주세요.");
    return '<div class="page wrap">' + pageIntro("한 해", "사업", "하려는 일과 지금 진행을 남깁니다. 끝난 사업은 상태를 완료로 바꾸면 됩니다.", "projects") + body + "</div>";
  }

  function ledgerRows(rows) {
    if (!rows.length) return "";
    const head = "<thead><tr><th>날짜</th><th>구분</th><th>항목</th><th>적요</th><th class=\"num\">금액</th>" +
      (state.editing ? '<th class="no-print"></th>' : "") + "</tr></thead>";
    const body = rows.map((e) => {
      const kind = e.type === "expense" ? "지출" : "수입";
      const cls = e.type === "expense" ? "expense" : "income";
      return "<tr><td data-label=\"날짜\">" + fmtDate(e.date) + "</td><td data-label=\"구분\" class=\"" + cls + "\">" + kind + "</td>" +
        '<td data-label="항목">' + esc(e.category || "—") + "</td><td data-label=\"적요\"><strong>" + esc(e.title || "(적요 없음)") + "</strong>" +
        (e.note ? '<span class="sub">' + esc(e.note) + "</span>" : "") + "</td>" +
        '<td data-label="금액" class="num ' + cls + '">' + signedMoney(e) + "</td>" +
        (state.editing ? '<td class="no-print" data-label="관리">' + actions("ledger", e.id) + "</td>" : "") + "</tr>";
    }).join("");
    return '<div class="table-wrap"><table class="book">' + head + "<tbody>" + body + "</tbody></table></div>";
  }

  function booksPage() {
    const all = bookTotals(state.data.ledger);
    const rows = visibleLedger();
    const view = bookTotals(rows);
    const filtering = state.bookType !== "all" || !!state.bookMonth;
    const thirdLabel = filtering ? "이 기간 차액" : "잔액";
    const thirdClass = view.net < 0 ? "sum is-neg" : "sum";
    const types = [["all", "전체"], ["income", "수입"], ["expense", "지출"]];
    const chips = types.map((pair) =>
      '<button type="button" class="chip" data-action="book-type" data-value="' + pair[0] + '" aria-pressed="' + (state.bookType === pair[0]) + '">' + pair[1] + "</button>"
    ).join("");
    const clear = filtering ? '<button type="button" class="chip" data-action="clear-filter">필터 지우기</button>' : "";
    const hint = filtering ? '<p class="field-hint">전체 잔액 ' + money(all.net) + "</p>" : "";
    let table;
    if (!state.data.ledger.length) {
      table = emptyBox("장부가 비어 있습니다", state.editing ? "위의 내역 추가로 첫 줄을 적어 주세요." : "편집을 누른 뒤 회비와 지출을 남길 수 있습니다.");
    } else if (!rows.length) {
      table = emptyBox("이 조건에 해당하는 내역이 없습니다", "필터를 바꾸거나 지워 보세요.");
    } else {
      table = ledgerRows(rows);
    }
    const note = state.data.accountNote;
    const letter = state.editing
      ? '<section class="letter"><h2>보고 문안</h2><textarea id="account-note">' + esc(note) + '</textarea><p class="field-hint" id="note-hint">글을 쓰면 이 브라우저에 저장됩니다.</p></section>'
      : '<section class="letter"><h2>보고 문안</h2>' + (note ? '<div class="prose">' + esc(note) + "</div>" : '<p class="field-hint">편집을 누르면 회계보고 문안을 남길 수 있습니다.</p>') + "</section>";
    const printBtn = '<button type="button" class="tool no-print" data-action="print">인쇄</button>';
    return '<div class="page wrap">' +
      pageIntro("살림", "회계보고", "회비와 지출을 적으면 잔액이 맞춰집니다. 보고 문안은 회계가 전할 말을 남기는 자리입니다.", "ledger", printBtn) +
      '<section class="sums"><article class="sum"><span>수입</span><strong>' + money(view.income) + "</strong></article>" +
      '<article class="sum"><span>지출</span><strong>' + money(view.expense) + "</strong></article>" +
      '<article class="' + thirdClass + '"><span>' + thirdLabel + "</span><strong>" + money(view.net) + "</strong></article></section>" +
      hint + letter +
      '<div class="filters no-print">' + chips + '<input id="book-month" type="month" value="' + escAttr(state.bookMonth) + '" aria-label="월">' + clear + "</div>" +
      table + "</div>";
  }

  function activityArticle(a) {
    const photo = safePhoto(a.photo);
    const visual = photo
      ? '<button type="button" class="zoom" data-action="zoom" data-id="' + escAttr(a.id) + '" aria-label="' + escAttr("사진 크게 보기: " + (a.title || "활동")) + '"><img src="' + photo + '" alt="' + esc(photoAlt(photo, a.title)) + '" class="' + posClass(photo) + '"></button>'
      : '<div class="life-date"><strong>' + esc((a.date || "").slice(8, 10) || "·") + "</strong><span>" + esc(fmtDate(a.date).slice(0, 7)) + "</span></div>";
    return '<article class="life-card">' + visual + '<div class="life-body"><p class="meta">' + metaLine([fmtDate(a.date), a.place]) + "</p><h2>" +
      esc(a.title || "(제목 없음)") + "</h2>" + (a.body ? '<p class="prose">' + esc(a.body) + "</p>" : "") + actions("activities", a.id) + "</div></article>";
  }

  function lifePage() {
    const list = sortedActivities().filter((a) => matchQuery(a.title, a.place, a.body));
    const body = list.length
      ? '<div class="life-list">' + list.map(activityArticle).join("") + "</div>"
      : emptyBox(state.query ? "검색 결과가 없습니다" : "활동 기록이 없습니다", state.query ? "다른 말로 찾아 보세요." : "모인 날, 먹은 상, 찾아간 자리를 날짜와 함께 남기세요.");
    return '<div class="page wrap">' + pageIntro("발자취", "활동", "모이고, 먹고, 찾아간 일을 날짜와 함께 남깁니다. 사진도 한 장 얹을 수 있습니다.", "activities") + searchBox("제목, 장소, 내용 검색") + body + "</div>";
  }

  function hymnArticle(p) {
    return '<article class="hymn"><p class="meta">' + esc(p.number || "찬양") + (p.key ? " · " + esc(p.key) : "") + "</p><h2>" +
      esc(p.title || "(곡명 없음)") + "</h2>" + (p.body ? '<p class="prose">' + esc(p.body) + "</p>" : "") +
      '<p class="meta">' + fmtDate(p.date) + "</p>" + actions("praises", p.id) + "</article>";
  }

  function praisePage() {
    const list = sortedPraises();
    const body = list.length
      ? '<div class="hymn-list">' + list.map(hymnArticle).join("") + "</div>"
      : emptyBox("아직 찬양이 없습니다", state.editing ? "찬양 기록으로 곡명과 번호, 조를 남겨 주세요." : "편집을 누르면 함께 부른 찬송과 복음성가를 남길 수 있습니다.");
    return '<div class="page wrap">' + pageIntro("찬송", "찬양", "함께 부른 찬송과 복음성가를 곡명, 번호, 조와 함께 적습니다.", "praises") + body + "</div>";
  }

  function pageHtml() {
    switch (state.tab) {
      case "notices": return noticesPage();
      case "org": return orgPage();
      case "works": return worksPage();
      case "books": return booksPage();
      case "life": return lifePage();
      case "praise": return praisePage();
      default: return homePage();
    }
  }

  function viewHtml() {
    const mainClass = state.tab === "home" ? "is-home" : "is-page";
    return headerHtml() + '<main id="main" class="' + mainClass + '">' + pageHtml() + "</main>" + footerHtml();
  }

  function field(label, inner) {
    return '<label class="field"><span>' + label + "</span>" + inner + "</label>";
  }

  function photoPicker(rec) {
    const libs = [
      ["photos/pavilion.jpg", "정자"],
      ["photos/rain.jpg", "들녘"],
      ["photos/meal.jpg", "식사"],
      ["photos/cafe.jpg", "카페"],
      ["photos/formal.jpg", "기념"],
    ];
    const current = rec.photo || "";
    const isData = current.indexOf("data:image") === 0;
    let radios = '<label><input type="radio" name="photo" value=""' + (!current ? " checked" : "") + '><span class="frame none-frame">없음</span></label>';
    if (isData) {
      radios += '<label><input type="radio" name="photo" value="__keep__" checked><span class="frame"><img src="' + current + '" alt="현재 사진"></span></label>';
    }
    libs.forEach((item) => {
      radios += '<label><input type="radio" name="photo" value="' + item[0] + '"' + (current === item[0] ? " checked" : "") + '><span class="frame"><img src="' + item[0] + '" alt="' + item[1] + '"></span></label>';
    });
    return '<div class="field"><span>사진</span><div class="thumbs">' + radios + '</div><p class="field-hint">새 사진을 올리면 그 사진으로 저장됩니다. 긴 변을 줄여 둡니다.</p><input type="file" name="upload" accept="image/*"></div>';
  }

  function modalFields(type, rec) {
    if (type === "notices") {
      return field("제목", '<input name="title" required maxlength="120" value="' + escAttr(rec.title) + '">') +
        field("날짜", '<input type="date" name="date" required value="' + escAttr(rec.date) + '">') +
        '<label class="check"><input type="checkbox" name="pinned"' + (rec.pinned ? " checked" : "") + "> 목록 위에 고정</label>" +
        field("내용", "<textarea name=\"body\" required maxlength=\"4000\">" + esc(rec.body) + "</textarea>");
    }
    if (type === "members") {
      return field("직분", '<input name="role" required maxlength="40" placeholder="회장, 총무, 1구역" value="' + escAttr(rec.role) + '">') +
        field("이름", '<input name="name" maxlength="40" value="' + escAttr(rec.name) + '">') +
        field("맡은 일", '<input name="duty" maxlength="120" value="' + escAttr(rec.duty) + '">') +
        field("구분", '<select name="group"><option value="임원"' + (rec.group === "임원" ? " selected" : "") + '>임원</option><option value="회원"' + (rec.group !== "임원" ? " selected" : "") + ">회원</option></select>") +
        field("연락처", '<input name="phone" type="tel" maxlength="40" value="' + escAttr(rec.phone) + '">') +
        '<p class="field-hint">연락처는 이 홈페이지를 여는 사람에게 보입니다. 꼭 필요할 때만 적으세요.</p>';
    }
    if (type === "projects") {
      const opt = (v) => '<option value="' + v + '"' + (rec.status === v ? " selected" : "") + ">" + v + "</option>";
      return field("사업 이름", '<input name="title" required maxlength="120" value="' + escAttr(rec.title) + '">') +
        field("해", '<input name="year" maxlength="20" value="' + escAttr(rec.year) + '">') +
        field("기간", '<input name="period" maxlength="40" placeholder="매월, 연중" value="' + escAttr(rec.period) + '">') +
        field("상태", "<select name=\"status\">" + opt("계획") + opt("진행") + opt("완료") + "</select>") +
        field("맡은 이", '<input name="owner" maxlength="40" value="' + escAttr(rec.owner) + '">') +
        field("내용", "<textarea name=\"body\" required maxlength=\"4000\">" + esc(rec.body) + "</textarea>");
    }
    if (type === "ledger") {
      const income = rec.type !== "expense" ? " checked" : "";
      const expense = rec.type === "expense" ? " checked" : "";
      return '<div class="field"><span>구분</span><div class="radios">' +
        '<label><input type="radio" name="type" value="income"' + income + "> 수입</label>" +
        '<label><input type="radio" name="type" value="expense"' + expense + "> 지출</label></div></div>" +
        field("날짜", '<input type="date" name="date" required value="' + escAttr(rec.date) + '">') +
        field("항목", '<input name="category" maxlength="40" list="cats" placeholder="회비, 식사, 구제" value="' + escAttr(rec.category) + '">' +
          '<datalist id="cats"><option value="회비"><option value="헌금"><option value="후원"><option value="식사"><option value="행사"><option value="구제"><option value="비품"><option value="기타"></datalist>') +
        field("적요", '<input name="title" required maxlength="120" value="' + escAttr(rec.title) + '">') +
        field("금액", '<input name="amount" type="number" min="1" step="1" required value="' + escAttr(rec.amount === "" || rec.amount == null ? "" : String(rec.amount)) + '">') +
        field("메모", "<textarea name=\"note\" maxlength=\"1000\">" + esc(rec.note || "") + "</textarea>");
    }
    if (type === "activities") {
      return field("제목", '<input name="title" required maxlength="120" value="' + escAttr(rec.title) + '">') +
        field("날짜", '<input type="date" name="date" required value="' + escAttr(rec.date) + '">') +
        field("장소", '<input name="place" maxlength="80" value="' + escAttr(rec.place) + '">') +
        field("내용", "<textarea name=\"body\" maxlength=\"4000\">" + esc(rec.body) + "</textarea>") +
        photoPicker(rec);
    }
    return field("곡명", '<input name="title" required maxlength="120" value="' + escAttr(rec.title) + '">') +
      field("부른 날", '<input type="date" name="date" required value="' + escAttr(rec.date) + '">') +
      field("번호", '<input name="number" maxlength="40" placeholder="찬송가 405장" value="' + escAttr(rec.number || "") + '">') +
      field("조", '<input name="key" maxlength="20" placeholder="G" value="' + escAttr(rec.key || "") + '">') +
      field("메모", "<textarea name=\"body\" maxlength=\"2000\" placeholder=\"인도, 그 자리에서 받은 은혜\">" + esc(rec.body || "") + "</textarea>");
  }

  function modalHtml() {
    if (!state.modal) return "";
    const type = state.modal.type;
    const id = state.modal.id;
    const rec = state.modal.rec;
    const titles = MODAL_TITLE[type] || ["기록", "기록 수정"];
    const title = titles[id ? 1 : 0];
    return '<div class="overlay" data-action="close-modal"><form class="modal" id="record-form" data-action="noop" autocomplete="off" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-head"><h3 id="modal-title">' + title + '</h3><button type="button" data-action="close-modal">닫기</button></div>' +
      modalFields(type, rec) +
      '<p class="form-error" role="alert" hidden></p>' +
      '<div class="modal-actions"><button type="button" class="secondary" data-action="close-modal">취소</button><button type="submit" class="primary">저장</button></div>' +
      "</form></div>";
  }

  function lightboxHtml() {
    if (!state.lightbox) return "";
    const src = state.lightbox.src;
    const cap = state.lightbox.cap || "";
    return '<div class="lightbox" data-action="close-light"><button type="button" class="close-x" data-action="close-light">닫기</button>' +
      '<img src="' + src + '" alt="' + esc(cap || "사진") + '">' +
      (cap ? "<p>" + esc(cap) + "</p>" : "") + "</div>";
  }

  function renderPortal() {
    const portal = document.getElementById("portal");
    portal.innerHTML = modalHtml() + lightboxHtml();
    if (state.focusModal) {
      const el = portal.querySelector("input, textarea, select");
      if (el) el.focus();
      state.focusModal = false;
    }
  }

  function render(opts) {
    const top = opts && opts.scroll === "top";
    const y = top ? 0 : window.scrollY;
    const qEl = document.getElementById("q");
    const qFocus = !!(qEl && document.activeElement === qEl);
    const qPos = qFocus ? qEl.selectionStart : null;
    document.getElementById("view").innerHTML = viewHtml();
    document.title = TITLES[state.tab] || TITLES.home;
    const main = document.getElementById("main");
    if (main && opts && opts.animate) main.classList.add("rise");
    renderPortal();
    window.scrollTo({ top: y, left: 0, behavior: "auto" });
    if (qFocus) {
      const q = document.getElementById("q");
      if (q) {
        q.focus();
        const pos = qPos == null ? q.value.length : qPos;
        q.setSelectionRange(pos, pos);
      }
    }
  }

  function blank(type) {
    const date = today();
    if (type === "notices") return { title: "", date: date, pinned: false, body: "" };
    if (type === "members") return { role: "", name: "", duty: "", phone: "", group: "회원", order: nextOrder() };
    if (type === "projects") return { title: "", year: String(new Date().getFullYear()), period: "", status: "계획", owner: "", body: "" };
    if (type === "ledger") return { date: date, type: "income", category: "", title: "", amount: "", note: "" };
    if (type === "activities") return { date: date, title: "", place: "", body: "", photo: "" };
    return { date: date, title: "", number: "", key: "", body: "" };
  }

  function openModal(type, id) {
    if (!STORE[type]) return;
    const list = state.data[STORE[type]];
    const found = id ? list.find((r) => r.id === id) : null;
    if (id && !found) return;
    state.modal = { type: type, id: id || null, rec: found ? Object.assign({}, found) : blank(type) };
    state.focusModal = true;
    renderPortal();
  }

  function showError(msg) {
    const el = document.querySelector(".form-error");
    if (!el) return;
    el.hidden = false;
    el.textContent = msg;
  }

  function resizeImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        const max = 1600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.74));
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("image"));
      };
      img.src = url;
    });
  }

  async function saveForm(form) {
    const modal = state.modal;
    if (!modal) return;
    const type = modal.type;
    const fd = new FormData(form);
    const g = (k) => String(fd.get(k) ?? "").trim();
    let rec = null;
    let error = "";
    if (type === "notices") {
      rec = { title: g("title"), date: g("date"), pinned: fd.get("pinned") === "on", body: g("body") };
      if (!rec.title) error = "제목을 적어 주세요.";
      else if (!rec.date) error = "날짜를 골라 주세요.";
      else if (!rec.body) error = "내용을 적어 주세요.";
    } else if (type === "members") {
      rec = {
        role: g("role"),
        name: g("name"),
        duty: g("duty"),
        phone: g("phone"),
        group: g("group") === "임원" ? "임원" : "회원",
        order: modal.rec.order || nextOrder(),
      };
      if (!rec.role) error = "직분을 적어 주세요.";
    } else if (type === "projects") {
      const status = g("status");
      rec = {
        title: g("title"),
        year: g("year"),
        period: g("period"),
        status: ["계획", "진행", "완료"].includes(status) ? status : "계획",
        owner: g("owner"),
        body: g("body"),
      };
      if (!rec.title) error = "사업 이름을 적어 주세요.";
      else if (!rec.body) error = "내용을 적어 주세요.";
    } else if (type === "ledger") {
      rec = {
        date: g("date"),
        type: g("type") === "expense" ? "expense" : "income",
        category: g("category"),
        title: g("title"),
        amount: Math.round(Number(g("amount").replace(/,/g, ""))),
        note: g("note"),
      };
      if (!rec.date) error = "날짜를 골라 주세요.";
      else if (!rec.title) error = "적요를 적어 주세요.";
      else if (!(rec.amount > 0)) error = "금액을 0보다 큰 숫자로 적어 주세요.";
    } else if (type === "activities") {
      rec = { title: g("title"), date: g("date"), place: g("place"), body: g("body") };
      if (!rec.title) error = "제목을 적어 주세요.";
      else if (!rec.date) error = "날짜를 골라 주세요.";
    } else if (type === "praises") {
      rec = { title: g("title"), date: g("date"), number: g("number"), key: g("key"), body: g("body") };
      if (!rec.title) error = "곡명을 적어 주세요.";
      else if (!rec.date) error = "날짜를 골라 주세요.";
    }
    if (error) {
      showError(error);
      return;
    }
    if (type === "activities") {
      let photo = g("photo");
      if (photo === "__keep__") photo = modal.rec.photo || "";
      const file = fd.get("upload");
      if (file && typeof file === "object" && file.size) {
        if (!String(file.type || "").startsWith("image/")) {
          showError("사진 파일만 올릴 수 있습니다.");
          return;
        }
        try {
          photo = await resizeImage(file);
        } catch (err) {
          showError("사진을 읽지 못했습니다. jpg 또는 png로 올려 주세요.");
          return;
        }
      }
      rec.photo = safePhoto(photo);
    }
    const list = state.data[STORE[type]];
    if (modal.id) {
      const i = list.findIndex((x) => x.id === modal.id);
      if (i >= 0) list[i] = Object.assign({}, list[i], rec, { id: modal.id });
    } else {
      list.push(Object.assign({ id: uid() }, rec));
    }
    state.modal = null;
    persist();
    render();
  }

  function removeRecord(type, id) {
    const names = { notices: "공지", members: "사람", projects: "사업", ledger: "내역", activities: "활동", praises: "찬양" };
    const label = names[type] || "기록";
    if (!confirm("이 " + label + " 기록을 삭제할까요?")) return;
    const key = STORE[type];
    state.data[key] = state.data[key].filter((x) => x.id !== id);
    persist();
    render();
  }

  function moveMember(id, dir) {
    const list = sortedMembers();
    const i = list.findIndex((m) => m.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    const item = list.splice(i, 1)[0];
    list.splice(j, 0, item);
    list.forEach((m, idx) => { m.order = idx + 1; });
    state.data.members = list;
    persist();
    render();
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = "은혜교회-제4남전도회-기록-" + today() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function importFile(file) {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (err) {
      alert("기록 파일을 읽지 못했습니다.");
      return;
    }
    if (!looksLikeData(data)) {
      alert("제4남전도회 기록 파일이 아닙니다.");
      return;
    }
    if (!confirm("지금 기록을 이 파일로 바꿀까요?\n이 브라우저에 있는 기록은 대체됩니다.")) return;
    state.data = normalize(data);
    state.modal = null;
    state.lightbox = null;
    persist();
    render();
  }

  function openLight(src, cap) {
    const safe = safePhoto(src);
    if (!safe) return;
    state.lightbox = { src: safe, cap: cap || "" };
    renderPortal();
  }

  function onClick(e) {
    const t = e.target.closest("[data-action]");
    if (!t) return;
    const action = t.dataset.action;
    if (action === "noop") return;
    if ((action === "add" || action === "edit" || action === "delete" || action === "up" || action === "down") && !state.editing) return;
    if (action === "close-modal") {
      if (t.classList.contains("overlay") && e.target !== t) return;
      state.modal = null;
      renderPortal();
      return;
    }
    if (action === "close-light") {
      state.lightbox = null;
      renderPortal();
      return;
    }
    if (action === "toggle-edit") {
      state.editing = !state.editing;
      render();
      return;
    }
    if (action === "export") {
      exportData();
      return;
    }
    if (action === "import") {
      const input = document.getElementById("import-file");
      if (input) input.click();
      return;
    }
    if (action === "print") {
      window.print();
      return;
    }
    if (action === "add") {
      openModal(t.dataset.type, null);
      return;
    }
    if (action === "edit") {
      openModal(t.dataset.type, t.dataset.id);
      return;
    }
    if (action === "delete") {
      removeRecord(t.dataset.type, t.dataset.id);
      return;
    }
    if (action === "up" || action === "down") {
      moveMember(t.dataset.id, action === "up" ? -1 : 1);
      return;
    }
    if (action === "book-type") {
      state.bookType = t.dataset.value || "all";
      render();
      return;
    }
    if (action === "clear-filter") {
      state.bookType = "all";
      state.bookMonth = "";
      render();
      return;
    }
    if (action === "zoom") {
      let src = t.dataset.photo || "";
      let cap = "";
      if (t.dataset.id) {
        const a = state.data.activities.find((x) => x.id === t.dataset.id);
        if (a) {
          src = a.photo;
          cap = [a.title, fmtDate(a.date), a.place].filter(Boolean).join(" · ");
        }
      } else if (src) {
        const a = activityByPhoto(src);
        if (a) cap = [a.title, fmtDate(a.date), a.place].filter(Boolean).join(" · ");
      }
      openLight(src, cap);
    }
  }

  function onSubmit(e) {
    if (!e.target || e.target.id !== "record-form") return;
    e.preventDefault();
    const btn = e.target.querySelector("[type=submit]");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "저장 중…";
    }
    saveForm(e.target).finally(() => {
      if (btn && btn.isConnected) {
        btn.disabled = false;
        btn.textContent = "저장";
      }
    });
  }

  function onInput(e) {
    if (e.target.id === "q") {
      state.query = e.target.value;
      render();
      return;
    }
    if (e.target.id === "account-note") {
      state.data.accountNote = e.target.value.slice(0, 8000);
      const hint = document.getElementById("note-hint");
      if (hint) hint.textContent = "저장하는 중…";
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        persist();
        const hintNow = document.getElementById("note-hint");
        const stamp = document.getElementById("stamp");
        if (hintNow) hintNow.textContent = state.saveError || "저장했습니다.";
        if (stamp) stamp.textContent = "마지막 저장 " + fmtStamp(state.data.updatedAt) + " · 이 브라우저에 보관됩니다";
      }, 400);
    }
  }

  function onChange(e) {
    if (e.target.id === "import-file") {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (file) importFile(file);
    } else if (e.target.id === "book-month") {
      state.bookMonth = e.target.value;
      render();
    }
  }

  function onKey(e) {
    if (e.key !== "Escape") return;
    if (state.lightbox) {
      state.lightbox = null;
      renderPortal();
    } else if (state.modal) {
      state.modal = null;
      renderPortal();
    }
  }

  function onBlur(e) {
    if (e.target.id !== "account-note") return;
    clearTimeout(noteTimer);
    state.data.accountNote = e.target.value.slice(0, 8000);
    persist();
  }

  state.data = load();
  state.tab = currentTab();
  document.addEventListener("click", onClick);
  document.addEventListener("submit", onSubmit);
  document.addEventListener("input", onInput);
  document.addEventListener("change", onChange);
  document.addEventListener("keydown", onKey);
  document.addEventListener("focusout", onBlur);
  window.addEventListener("hashchange", () => {
    state.tab = currentTab();
    state.query = "";
    state.modal = null;
    state.lightbox = null;
    render({ scroll: "top", animate: true });
  });
  render({ scroll: "top", animate: true });
})();
