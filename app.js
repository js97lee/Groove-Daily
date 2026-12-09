"use strict";

const episodes = [...aibEpisodes, ...sampleEpisodes];
const channels = {
  aib: {
    name: "AIB상!",
    cover: "AIB<span>상!</span>",
    label: "AIB상!",
    description: "AIB Inc. · AI 뉴스 팟캐스트",
  },
  daily: {
    name: "Daily Frequency",
    cover: "Daily<br><em>Frequency</em>",
    label: "데일리 브리핑",
    description: "오늘의 AI·IT 이슈",
  },
  decoded: {
    name: "Tech Decoded",
    cover: "Tech<br>Decoded",
    label: "테크 디코디드",
    description: "기술을 풀어 듣는 시간",
  },
  future: {
    name: "Future Notes",
    cover: "Future<br><em>Notes</em>",
    label: "퓨처 노츠",
    description: "기술이 바꾸는 일상",
  },
};
const paths = {
  headphones:
    '<path d="M3.5 15v-3a8.5 8.5 0 0 1 17 0v3"/><rect x="3.5" y="12" width="4" height="7.5" rx="1.8"/><rect x="16.5" y="12" width="4" height="7.5" rx="1.8"/>',
  stack:
    '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M7 4h10M8 12h8M8 16h5"/>',
  bookmark:
    '<path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 17.2 6.5 21Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 4.8 4.8"/>',
  settings:
    '<path d="m10 3-.5 2-2 .9-1.9-.6-2 3.4L5 10.1v2.5L3.6 14l2 3.5 2-.5 2 1 .4 2h4l.5-2 2-1 1.9.5 2-3.5-1.4-1.4v-2.5l1.4-1.5-2-3.4-1.9.6-2-.9-.5-2Z"/><circle cx="12" cy="11.6" r="2.8"/>',
  play: '<path d="M6.5 4.4c0-.9.9-1.4 1.7-.9l12.1 7.6c.7.5.7 1.4 0 1.9L8.2 20.6c-.8.5-1.7 0-1.7-.9z"/>',
  pause:
    '<rect x="5.5" y="4" width="4.8" height="16" rx="1.3"/><rect x="13.7" y="4" width="4.8" height="16" rx="1.3"/>',
  wave: '<path d="M2 10v4m5-8v12m5-16v20m5-17v14m5-9v4"/>',
  back: '<path d="M7.5 7.5h-4v-4M4 7.5a8.8 8.8 0 1 1-.5 8"/><text x="11.5" y="15.8" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial,sans-serif" font-size="8" font-weight="700">15</text>',
  forward:
    '<path d="M16.5 7.5h4v-4M20 7.5a8.8 8.8 0 1 0 .5 8"/><text x="12.5" y="15.8" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial,sans-serif" font-size="8" font-weight="700">15</text>',
  volume:
    '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  expand: '<path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  next: '<path d="m5 5 11 7-11 7z"/><rect x="17" y="5" width="2.6" height="14" rx=".7"/>',
};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));
const icon = (key) =>
  '<svg class="icon ' +
  (["play", "pause", "next"].includes(key) ? "fill" : "") +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  paths[key] +
  "</svg>";
const formatTime = (seconds) => {
  const t = Math.max(0, Math.floor(seconds || 0));
  return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
};
const dateLabel = (date) => {
  const [, m, d] = date.split("-");
  return Number(m) + "월 " + Number(d) + "일";
};
const episodeById = new Map(episodes.map((e) => [e.id, e]));
const square = (channel) => "assets/" + channel + "-square.webp";
const episodeCover = (ep) => `assets/episode-${ep.id}.webp`;
const artMark = (channel) =>
  '<span class="cover-imprint">' +
  icon("wave") +
  (channel === "aib" ? "AIB INC." : "GROOVE AUDIO") +
  "</span>";
const audio = $("#audio");
const sheet = $("#sheet");
const rates = [0.75, 1, 1.25, 1.5, 2];
const storageKey = "groove-audio-v1";
let stored = {};
try {
  stored = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {}
const saved = new Set(
  (Array.isArray(stored.saved) ? stored.saved : []).filter((id) =>
    episodeById.has(id),
  ),
);
const prefs = {
  rate: rates.includes(stored.rate) ? stored.rate : 1,
  volume: Number.isFinite(stored.volume)
    ? Math.min(1, Math.max(0, stored.volume))
    : 0.8,
  autoplay: stored.autoplay === true,
};
const positions =
  stored.positions && typeof stored.positions === "object"
    ? stored.positions
    : {};
let current = episodeById.get(stored.current) || episodes[0];
let pendingSeek = null,
  previousVolume = 0.8,
  lastSave = 0,
  dialogEpisode = null,
  filter = "all",
  query = "",
  noticeTimer;
const playing = () => !audio.paused && !audio.ended;
const at = (ep) =>
  ep.id === current.id
    ? (pendingSeek ?? audio.currentTime)
    : Number(positions[ep.id]) || 0;
const clamp = (time, ep) =>
  Math.min(Math.max(0, Number(time) || 0), ep.duration);
function persist() {
  positions[current.id] = audio.ended ? 0 : clamp(at(current), current);
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        ...prefs,
        current: current.id,
        saved: [...saved],
        positions,
      }),
    );
  } catch {}
}
function showNotice(message) {
  clearTimeout(noticeTimer);
  const n = $("#notice");
  n.textContent = message;
  n.classList.add("show");
  noticeTimer = setTimeout(() => n.classList.remove("show"), 1800);
}
const navItems = [
  ["home", "headphones", "둘러보기"],
  ["episodes", "stack", "에피소드"],
  ["saved", "bookmark", "보관함"],
];
function route() {
  return location.hash.slice(1) || "home";
}
function navMarkup() {
  return navItems
    .map(
      ([id, ic, label]) =>
        '<a href="#' +
        id +
        '" class="nav-item ' +
        (route() === id ? "active" : "") +
        '" ' +
        (route() === id ? 'aria-current="page"' : "") +
        ' aria-label="' +
        label +
        '">' +
        icon(ic) +
        '<span class="nav-name">' +
        label +
        "</span></a>",
    )
    .join("");
}
function renderNavigation() {
  $("#side-nav").innerHTML = navMarkup();
  $("#bottom-nav").innerHTML =
    navMarkup() +
    '<button class="nav-item" data-action="settings">' +
    icon("settings") +
    '<span class="nav-name">설정</span></button>';
  $("#channel-nav").innerHTML = Object.entries(channels)
    .map(
      ([id, c]) =>
        '<a href="#channel/' +
        id +
        '" class="channel-link ' +
        (route() === "channel/" + id ? "active" : "") +
        '" aria-label="' +
        c.name +
        '"><img src="' +
        square(id) +
        '" alt=""><span>' +
        c.name +
        "</span></a>",
    )
    .join("");
}
function searchButton() {
  return (
    '<button class="search-launch" data-action="search">' +
    icon("search") +
    '에피소드 검색<kbd aria-hidden="true">/</kbd></button>'
  );
}
function heading(title) {
  document.title = "Groove Daily — " + title;
  return (
    '<div class="topbar"><h1>' +
    title +
    "</h1>" +
    (route() === "search" ? "" : searchButton()) +
    "</div>"
  );
}
function saveButton(ep, cls = "icon-btn") {
  const yes = saved.has(ep.id);
  return (
    '<button class="' +
    cls +
    (yes ? " is-saved" : "") +
    '" data-save="' +
    ep.id +
    '" aria-pressed="' +
    yes +
    '" aria-label="' +
    ep.title +
    " " +
    (yes ? "저장 해제" : "저장") +
    '" title="' +
    (yes ? "저장 해제" : "보관함에 저장") +
    '">' +
    icon("bookmark") +
    "</button>"
  );
}
function playButton(ep, cls, label = "") {
  const active = ep.id === current.id && playing(),
    verb = active ? "일시 정지" : "재생";
  return (
    '<button class="' +
    cls +
    '" data-play="' +
    ep.id +
    '" aria-label="' +
    ep.title +
    " " +
    verb +
    '">' +
    icon(active ? "pause" : "play") +
    (label ? "<span>" + (active ? "일시 정지" : label) + "</span>" : "") +
    "</button>"
  );
}
function channelCards() {
  return (
    '<section class="section channels-sec"><div class="section-head"><h2>채널 둘러보기</h2></div><div class="channel-grid">' +
    Object.entries(channels)
      .map(
        ([id, c]) =>
          '<a class="channel-card" href="#channel/' +
          id +
          '" aria-label="' +
          c.name +
          ' 채널 보기"><div class="cover ' +
          id +
          '">' +
          artMark(id) +
          '<span class="cover-name" lang="en">' +
          c.cover +
          '</span><span class="cover-hover">' +
          icon("chevron") +
          '</span></div><div class="card-caption"><h3>' +
          c.label +
          "</h3><span>" +
          c.description +
          "</span></div></a>",
      )
      .join("") +
    "</div></section>"
  );
}
function rows(items) {
  const cards = items.map((ep) => {
    const active = playing() && current.id === ep.id;
    const date = dateLabel(ep.date);
    return `
      <article class="ep-row ${active ? "playing" : ""}" data-row="${ep.id}">
        <div class="ep-art">
          <button class="art-open" data-detail="${ep.id}" aria-label="${ep.title} 상세 보기">
            <img class="thumb" loading="lazy" src="${episodeCover(ep)}" alt="" width="508" height="508">
          </button>
          ${playButton(ep, "round-btn episode-play")}
        </div>
        <button class="ep-open" data-detail="${ep.id}">
          <span class="ep-info">
            <strong>${ep.title}</strong>
            <small>${channels[ep.channel].name}${ep.source ? " · AIB Inc." : " · 샘플"}<span class="row-date"> · ${date}</span></small>
          </span>
        </button>
        <span class="ep-duration"><span class="gallery-date">${date} · </span>${formatTime(ep.duration)}</span>
        ${saveButton(ep)}
      </article>`;
  });
  return `<div class="ep-list">${cards.join("")}</div>`;
}
function filterButtons() {
  return (
    '<div class="catalog-tools" role="group" aria-label="채널 필터">' +
    [["all", { name: "전체" }], ...Object.entries(channels)]
      .map(
        ([id, c]) =>
          '<button data-filter="' +
          id +
          '" class="filter ' +
          (id === filter ? "active" : "") +
          '" aria-pressed="' +
          (id === filter) +
          '">' +
          c.name +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function empty(title, description, link = false) {
  return (
    '<div class="empty">' +
    icon(link ? "bookmark" : "search") +
    "<h2>" +
    title +
    "</h2><p>" +
    description +
    "</p>" +
    (link ? '<a class="pill" href="#episodes">에피소드 둘러보기</a>' : "") +
    "</div>"
  );
}
function searchResults() {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = episodes.filter((e) =>
    terms.every((w) =>
      [
        e.title,
        channels[e.channel].name,
        channels[e.channel].label,
        ...e.chapters.map((c) => c.name),
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(w),
    ),
  );
  return (
    '<div class="section-head"><h2>' +
    (terms.length ? "검색 결과 " + matches.length + "개" : "모든 에피소드") +
    "</h2></div>" +
    (matches.length
      ? rows(matches)
      : empty(
          "일치하는 에피소드가 없어요",
          "다른 제목이나 채널 이름으로 검색해 보세요.",
        ))
  );
}
function mainContent() {
  const page = route(),
    channel = page.startsWith("channel/") ? page.split("/")[1] : null;
  if (page === "about") return aboutPage();
  if (page === "episodes")
    return (
      heading("에피소드") +
      filterButtons() +
      rows(episodes.filter((e) => filter === "all" || e.channel === filter))
    );
  if (page === "saved") {
    const items = episodes.filter((e) => saved.has(e.id));
    return (
      heading("보관함") +
      (items.length
        ? '<p class="section-desc">저장한 에피소드 ' +
          items.length +
          "개</p>" +
          rows(items)
        : empty(
            "저장한 에피소드가 없어요",
            "다시 듣고 싶은 브리핑의 북마크를 눌러 보세요.",
            true,
          ))
    );
  }
  if (page === "search")
    return (
      heading("검색") +
      '<label class="search-field">' +
      icon("search") +
      '<input id="query" type="search" aria-label="에피소드 검색" placeholder="에피소드 제목, 채널, 주제 검색" autocomplete="off"><button type="button" class="icon-btn" data-action="clear-search" aria-label="검색어 지우기">' +
      icon("close") +
      '</button></label><div id="search-results">' +
      searchResults() +
      "</div>"
    );
  if (channel && Object.hasOwn(channels, channel)) {
    const c = channels[channel];
    return (
      heading(c.label) +
      '<div class="detail-banner ' +
      channel +
      '">' +
      artMark(channel) +
      '<b class="cover-name">' +
      c.cover +
      "</b><p>" +
      c.description +
      '</p></div><div class="section-head"><h2>채널 에피소드</h2></div>' +
      rows(episodes.filter((e) => e.channel === channel))
    );
  }
  if (page.startsWith("collection/"))
    return collectionPage(page.slice("collection/".length));
  return discoveryHome();
}
function renderMain() {
  const about = route() === "about";
  document.body.classList.toggle("is-about", about);
  document.body.classList.toggle("about-playing", about && playing());
  renderNavigation();
  $("#content").classList.toggle(
    "catalog-view",
    ["episodes", "saved", "search"].includes(route()) ||
      route().startsWith("collection/") ||
      route().startsWith("channel/"),
  );
  $("#content").innerHTML = mainContent();
  $$(".shelf-track").forEach(syncShelfButtons);
  const field = $("#query");
  if (field) {
    field.value = query;
    field.focus({ preventScroll: true });
  }
}
const actionBtn = (action, ic, label, cls = "icon-btn") =>
  '<button class="' +
  cls +
  '" data-action="' +
  action +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(ic) +
  "</button>";
function controls(ep, focus = false) {
  return (
    '<div class="transport-buttons">' +
    actionBtn(focus ? "detail-back" : "back", "back", "15초 뒤로") +
    playButton(ep, "play-main") +
    actionBtn(focus ? "detail-forward" : "forward", "forward", "15초 앞으로") +
    "</div>"
  );
}
function seekControl(ep, cls = "timeline") {
  return (
    '<div class="' +
    cls +
    '"><span class="time" data-elapsed="' +
    ep.id +
    '">' +
    formatTime(at(ep)) +
    '</span><input class="slider" type="range" step="0.1" min="0" max="' +
    ep.duration +
    '" value="' +
    clamp(at(ep), ep) +
    '" data-seek="' +
    ep.id +
    '" aria-label="재생 위치"><span class="time">' +
    formatTime(ep.duration) +
    "</span></div>"
  );
}
function volumeControl() {
  return (
    '<input class="slider" type="range" min="0" max="1" step=".01" value="' +
    prefs.volume +
    '" data-volume aria-label="음량">'
  );
}
function renderPlayer() {
  const e = current;
  $("#player").innerHTML =
    '<div class="mobile-progress" aria-hidden="true"><span></span></div><div class="now-info"><button class="now-main" data-detail="' +
    e.id +
    '" aria-label="' +
    e.title +
    ' 플레이어 열기"><img src="' +
    episodeCover(e) +
    '" alt=""><span><strong>' +
    e.title +
    "</strong><small>" +
    channels[e.channel].name +
    "</small></span></button>" +
    saveButton(e) +
    '</div><div class="transport">' +
    controls(e) +
    seekControl(e) +
    '</div><div class="player-extras"><button class="rate-btn" data-action="rate" aria-label="재생 속도 변경">' +
    prefs.rate +
    '×</button><div class="volume">' +
    actionBtn(
      "mute",
      prefs.volume ? "volume" : "mute",
      prefs.volume ? "음소거" : "음소거 해제",
    ) +
    volumeControl() +
    "</div>" +
    actionBtn("expand", "expand", "플레이어 펼치기") +
    '</div><div class="mobile-controls">' +
    playButton(e, "play-main") +
    actionBtn("next", "next", "다음 에피소드") +
    "</div>";
  syncProgress();
  syncVolume();
}
function syncProgress() {
  $$("[data-elapsed]").forEach(
    (el) =>
      (el.textContent = formatTime(at(episodeById.get(el.dataset.elapsed)))),
  );
  $$("[data-seek]").forEach((input) => {
    const ep = episodeById.get(input.dataset.seek);
    if (document.activeElement !== input || !input.matches(":active"))
      input.value = clamp(at(ep), ep);
    input.style.setProperty(
      "--fill",
      (Number(input.value) / ep.duration) * 100 + "%",
    );
    input.setAttribute("aria-valuetext", formatTime(Number(input.value)));
  });
  const bar = $(".mobile-progress span");
  if (bar)
    bar.style.width =
      (clamp(at(current), current) / current.duration) * 100 + "%";
}
function syncPlayback() {
  if (route() === "about" && playing())
    document.body.classList.add("about-playing");
  $$("[data-play]").forEach((b) => {
    const active = b.dataset.play === current.id && playing(),
      label = b.querySelector("span");
    const art = b.querySelector("svg");
    if (art) art.outerHTML = icon(active ? "pause" : "play");
    b.setAttribute(
      "aria-label",
      episodeById.get(b.dataset.play).title +
        " " +
        (active ? "일시 정지" : "재생"),
    );
    if (label) label.textContent = active ? "일시 정지" : "브리핑 듣기";
  });
  $$("[data-row]").forEach((el) =>
    el.classList.toggle("playing", el.dataset.row === current.id && playing()),
  );
  if ("mediaSession" in navigator)
    navigator.mediaSession.playbackState = playing() ? "playing" : "paused";
}
function syncSaved() {
  $$("[data-save]").forEach((btn) => {
    const id = btn.dataset.save,
      yes = saved.has(id);
    btn.classList.toggle("is-saved", yes);
    btn.setAttribute("aria-pressed", String(yes));
    btn.setAttribute(
      "aria-label",
      episodeById.get(id).title + " " + (yes ? "저장 해제" : "저장"),
    );
    btn.title = yes ? "저장 해제" : "보관함에 저장";
  });
}
function syncVolume() {
  $$("[data-volume]").forEach((el) => {
    el.value = prefs.volume;
    el.style.setProperty("--fill", prefs.volume * 100 + "%");
  });
  const b = $('[data-action="mute"]');
  if (b) {
    b.innerHTML = icon(prefs.volume ? "volume" : "mute");
    b.title = prefs.volume ? "음소거" : "음소거 해제";
    b.setAttribute("aria-label", b.title);
  }
}
function setRate(rate) {
  prefs.rate = rate;
  audio.playbackRate = rate;
  $$(".rate-btn").forEach((b) => (b.textContent = rate + "×"));
  $$("[data-rate]").forEach((b) => {
    const on = Number(b.dataset.rate) === rate;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  persist();
}
function setVolume(value) {
  prefs.volume = Math.min(1, Math.max(0, value));
  audio.volume = prefs.volume;
  syncVolume();
  persist();
}
function updateMedia() {
  if ("mediaSession" in navigator && "MediaMetadata" in window)
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: channels[current.channel].name,
      album: "Groove",
      artwork: [
        {
          src: new URL(episodeCover(current), location.href).href,
          sizes: "508x508",
          type: "image/webp",
        },
      ],
    });
}
function loadSource(ep, initialTime) {
  current = ep;
  pendingSeek = clamp(initialTime, ep);
  if (pendingSeek >= ep.duration - 0.3) pendingSeek = 0;
  audio.src = ep.stream ? ep.originalAudio : "audio/" + ep.id + ".mp3";
  audio.playbackRate = prefs.rate;
  audio.volume = prefs.volume;
  audio.load();
  updateMedia();
}
function selectEpisode(ep) {
  if (current.id === ep.id) return;
  persist();
  audio.pause();
  loadSource(ep, positions[ep.id]);
  renderPlayer();
  if (route() === "about") drawListeningMode(selectedMode);
  syncPlayback();
}
async function startPlayback() {
  const src = audio.src;
  if (audio.error) loadSource(current, at(current));
  try {
    await audio.play();
  } catch (err) {
    if (err.name !== "AbortError" && src === audio.src)
      showNotice(
        current.stream
          ? "원본 스트리밍에 연결하지 못했어요. 인터넷 연결을 확인한 뒤 다시 눌러 주세요."
          : "오디오를 재생할 수 없어요. 다시 눌러 주세요.",
      );
  }
}
function togglePlay(ep) {
  if (ep.id === current.id && playing()) {
    audio.pause();
    return;
  }
  selectEpisode(ep);
  if (audio.ended) seek(ep, 0);
  void startPlayback();
}
function seek(ep, time) {
  selectEpisode(ep);
  const t = clamp(time, ep);
  if (audio.readyState >= 1) {
    pendingSeek = null;
    audio.currentTime = Math.min(
      t,
      Number.isFinite(audio.duration) ? audio.duration : t,
    );
  } else pendingSeek = t;
  positions[ep.id] = t;
  syncProgress();
  persist();
}
function nextEpisode(auto = false) {
  const i = episodes.indexOf(current);
  if (auto && i === episodes.length - 1) return;
  const ep = episodes[(i + 1) % episodes.length];
  selectEpisode(ep);
  seek(ep, 0);
  void startPlayback();
  if (sheet.open && dialogEpisode) showDetail(ep);
}
function openSheet(html) {
  sheet.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function episodeNotes(ep) {
  if (ep.source) {
    return `<div class="broadcast-source">
      <p><strong>AIB상!</strong> · AIB Inc. 제작</p>
      <p>${dateLabel(ep.date)} 발행 · ${formatTime(ep.duration)} · ${ep.stream ? "원본 스트리밍" : "로컬 저장"}</p>
      <a href="${ep.source}" target="_blank" rel="noopener noreferrer">방송 출처 보기</a>
    </div>`;
  }
  return (
    '<div class="chapter-list"><h3>챕터</h3>' +
    ep.chapters
      .map(
        (ch, i) =>
          '<button class="chapter" data-chapter="' +
          i +
          '"><time>' +
          formatTime(ch.start) +
          "</time>" +
          ch.name +
          "</button>",
      )
      .join("") +
    '</div><details class="transcript"><summary>방송 원문</summary>' +
    ep.chapters.map((ch) => "<p>" + ch.text + "</p>").join("") +
    '</details><p class="production">Groove 제작 샘플 · AI 음성</p>'
  );
}
function showDetail(ep) {
  dialogEpisode = ep;
  const c = channels[ep.channel];
  openSheet(
    '<div class="sheet-body"><div class="dialog-bar"><h2 id="sheet-title">에피소드 플레이어</h2>' +
      actionBtn("close", "close", "닫기") +
      '</div><div class="dialog-art ' +
      ep.channel +
      '"><b class="cover-name">' +
      c.cover +
      '</b></div><h3 class="detail-title">' +
      ep.title +
      '</h3><p class="meta">' +
      c.name +
      " · " +
      ep.date.replaceAll("-", ".") +
      '</p><div class="detail-buttons"><button class="rate-btn" data-action="rate" aria-label="재생 속도 변경">' +
      prefs.rate +
      "×</button>" +
      controls(ep, true) +
      saveButton(ep, "round-btn") +
      "</div>" +
      seekControl(ep, "timeline dialog-timeline") +
      episodeNotes(ep) +
      "</div>",
  );
  syncProgress();
}
function showSettings() {
  dialogEpisode = null;
  openSheet(
    '<div class="sheet-body"><div class="dialog-bar"><h2 id="sheet-title">재생 설정</h2>' +
      actionBtn("close", "close", "닫기") +
      '</div><div class="settings-block"><h3>재생 속도</h3><div class="rate-options">' +
      rates
        .map(
          (r) =>
            '<button data-rate="' +
            r +
            '" class="' +
            (prefs.rate === r ? "active" : "") +
            '" aria-pressed="' +
            (prefs.rate === r) +
            '">' +
            r +
            "×</button>",
        )
        .join("") +
      '</div></div><div class="settings-block"><h3>음량</h3>' +
      volumeControl() +
      '</div><div class="settings-block"><label class="toggle-setting">다음 에피소드 자동 재생<input type="checkbox" data-autoplay ' +
      (prefs.autoplay ? "checked" : "") +
      "></label></div></div>",
  );
  syncVolume();
}
function openSearch() {
  if (sheet.open) sheet.close();
  if (route() === "search") $("#query")?.focus();
  else location.hash = "search";
}
document.addEventListener("click", (event) => {
  const b = event.target.closest("button");
  if (!b) return;
  if (b.dataset.shift) {
    shiftShelf(b);
    return;
  }
  if (b.dataset.listenMode) {
    drawListeningMode(b.dataset.listenMode);
    return;
  }
  if (b.dataset.scene) {
    const destination = document.getElementById(b.dataset.scene);
    document.querySelector(".scene-menu")?.removeAttribute("open");
    if (destination)
      destination.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    return;
  }
  if (b.dataset.save) {
    const id = b.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    persist();
    if (route() === "saved") renderMain();
    syncSaved();
    showNotice(saved.has(id) ? "보관함에 저장했어요" : "보관함에서 삭제했어요");
    return;
  }
  if (b.dataset.play) {
    togglePlay(episodeById.get(b.dataset.play));
    return;
  }
  if (b.dataset.detail) {
    showDetail(episodeById.get(b.dataset.detail));
    return;
  }
  if (b.dataset.filter) {
    filter = b.dataset.filter;
    renderMain();
    return;
  }
  if (b.dataset.rate) {
    setRate(Number(b.dataset.rate));
    return;
  }
  if (b.hasAttribute("data-chapter") && dialogEpisode) {
    seek(
      dialogEpisode,
      dialogEpisode.chapters[Number(b.dataset.chapter)].start,
    );
    void startPlayback();
    return;
  }
  switch (b.dataset.action) {
    case "search":
      openSearch();
      break;
    case "clear-search":
      query = "";
      $("#query").value = "";
      $("#query").focus();
      $("#search-results").innerHTML = searchResults();
      break;
    case "settings":
      showSettings();
      break;
    case "close":
      sheet.close();
      break;
    case "expand":
      showDetail(current);
      break;
    case "rate":
      setRate(rates[(rates.indexOf(prefs.rate) + 1) % rates.length]);
      break;
    case "mute":
      if (prefs.volume > 0) {
        previousVolume = prefs.volume;
        setVolume(0);
      } else setVolume(previousVolume || 0.8);
      break;
    case "next":
      nextEpisode();
      break;
    case "back":
      seek(current, at(current) - 15);
      break;
    case "forward":
      seek(current, at(current) + 15);
      break;
    case "detail-back":
      if (dialogEpisode) seek(dialogEpisode, at(dialogEpisode) - 15);
      break;
    case "detail-forward":
      if (dialogEpisode) seek(dialogEpisode, at(dialogEpisode) + 15);
      break;
  }
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "query") {
    query = el.value;
    $("#search-results").innerHTML = searchResults();
  }
  if (el.hasAttribute("data-volume")) setVolume(Number(el.value));
  if (el.dataset.seek) seek(episodeById.get(el.dataset.seek), Number(el.value));
  if (el.hasAttribute("data-autoplay")) {
    prefs.autoplay = el.checked;
    persist();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    document.getElementById("account-dialog").open ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.target.closest("input,textarea,select,[contenteditable=true]")
  )
    return;
  if (e.key === "/" && !sheet.open) {
    e.preventDefault();
    openSearch();
  }
  if (
    e.code === "Space" &&
    !e.target.closest("button,a,summary,dialog") &&
    !sheet.open
  ) {
    e.preventDefault();
    togglePlay(current);
  }
});
sheet.addEventListener("click", (e) => {
  if (e.target === sheet) {
    const r = sheet.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      sheet.close();
  }
});
sheet.addEventListener("close", () => {
  dialogEpisode = null;
});
document.addEventListener(
  "scroll",
  (event) => {
    if (
      event.target instanceof Element &&
      event.target.classList.contains("shelf-track")
    )
      syncShelfButtons(event.target);
  },
  true,
);
window.addEventListener("resize", () => {
  $$(".shelf-track").forEach(syncShelfButtons);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const menu = document.querySelector(".scene-menu[open]");
    if (menu) {
      menu.removeAttribute("open");
      menu.querySelector("summary").focus();
    }
  }
});
window.addEventListener("hashchange", () => {
  if (sheet.open) sheet.close();
  filter = "all";
  renderMain();
  window.scrollTo({ top: 0, behavior: "instant" });
});
audio.addEventListener("loadedmetadata", () => {
  if (pendingSeek !== null) {
    const t = pendingSeek;
    pendingSeek = null;
    audio.currentTime = Math.min(t, audio.duration);
  }
  audio.playbackRate = prefs.rate;
  syncProgress();
});
audio.addEventListener("play", syncPlayback);
audio.addEventListener("pause", () => {
  syncPlayback();
  persist();
});
audio.addEventListener("timeupdate", () => {
  syncProgress();
  if (Date.now() - lastSave > 1600) {
    lastSave = Date.now();
    persist();
  }
});
audio.addEventListener("ended", () => {
  persist();
  syncPlayback();
  if (prefs.autoplay) nextEpisode(true);
});
window.addEventListener("pagehide", persist);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) persist();
});
if ("mediaSession" in navigator) {
  const handlers = {
    play: () => void startPlayback(),
    pause: () => audio.pause(),
    seekbackward: () => seek(current, at(current) - 15),
    seekforward: () => seek(current, at(current) + 15),
    seekto: (e) => seek(current, e.seekTime),
    nexttrack: () => nextEpisode(),
  };
  for (const [key, fn] of Object.entries(handlers))
    try {
      navigator.mediaSession.setActionHandler(key, fn);
    } catch {}
}
$$("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
loadSource(current, positions[current.id]);
renderMain();
renderPlayer();
