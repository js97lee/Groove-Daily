const stageLinks = [
  ["opening", "서비스 소개"],
  ["outside", "이동 중 듣기"],
  ["desktop-listen", "작업 중 듣기"],
  ["on-hand", "모바일 플레이어"],
  ["archive-count", "방송 아카이브"],
  ["interests", "관심 주제"],
  ["listening-tools", "청취 도구"],
  ["questions", "자주 묻는 질문"],
];
const listeningModes = [
  [
    "speed",
    "재생 속도",
    "익숙한 주제는 빠르게, 낯선 주제는 천천히. 선택한 배속은 다음 회차에도 적용됩니다.",
  ],
  [
    "seek",
    "15초 이동",
    "지나친 문장은 15초 뒤로, 다시 알고 싶은 대목은 원하는 위치에서 들어보세요.",
  ],
  [
    "save",
    "보관함",
    "관심 있는 회차를 북마크하면 이 브라우저의 보관함에서 다시 찾을 수 있습니다.",
  ],
];
let selectedMode = "speed";
const sceneBrand = () =>
  '<a class="brand wordmark" href="#about" aria-label="Groove daily 서비스 소개"><img src="assets/groove.svg" alt="" /><span>Groove daily</span></a>';
function listeningPanel(mode) {
  const ep = mode === "save" ? aibEpisodes[0] : current;
  let control;
  if (mode === "speed")
    control = `<div class="rate-options">${rates.map((r) => `<button data-rate="${r}" class="${prefs.rate === r ? "active" : ""}" aria-pressed="${prefs.rate === r}">${r}×</button>`).join("")}</div>`;
  if (mode === "seek") control = controls(ep);
  if (mode === "save")
    control = `<div class="tool-save">${saveButton(ep, "round-btn")}<a href="#saved">보관함 열기</a></div>`;
  return `<div class="tool-record"><img src="${episodeCover(ep)}" alt="" loading="lazy"><div><small>${channels[ep.channel].name}</small><strong>${ep.title}</strong></div></div>${control}`;
}
function drawListeningMode(mode) {
  const tab = listeningModes.find((t) => t[0] === mode);
  if (!tab) return;
  selectedMode = mode;
  document.querySelectorAll("[data-listen-mode]").forEach((btn) => {
    const active = btn.dataset.listenMode === mode;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("selected", active);
  });
  const desc = document.querySelector("#tool-description"),
    panel = document.querySelector("#tool-screen");
  if (desc && panel) {
    desc.textContent = tab[2];
    panel.innerHTML = listeningPanel(mode);
  }
}
function sceneDock() {
  return `<div class="scene-dock"><details class="scene-menu"><summary aria-label="소개 목차 열기"><i></i><i></i></summary><nav aria-label="서비스 소개 목차">${stageLinks.map(([id, title]) => `<button data-scene="${id}">${title}</button>`).join("")}</nav></details>
 <button data-scene="opening" class="dock-mark" aria-label="소개 처음으로"><img src="assets/groove.svg" alt=""></button><a class="dock-open" href="#home">둘러보기</a></div>`;
}
function aboutPage() {
  document.title = "Groove Daily — 서비스 소개";
  const latest = aibEpisodes[0],
    mode = listeningModes.find((m) => m[0] === selectedMode);
  return `<div class="about-page">
 <section class="flow-hero flow-scene" id="opening" aria-labelledby="about-title">
  <header class="flow-brand">${sceneBrand()}<groove-account></groove-account></header>
  <h1 id="about-title">오늘의 기술을,<br>귀로 <span class="headline-wave" aria-hidden="true">${icon("wave")}</span> 듣다.</h1>
  <div class="hero-foot"><div class="flow-intro"><p>출근길과 일하는 사이, AI·IT 뉴스를 듣는 시간.<br>Groove에서 한국어 오디오 브리핑을 만나보세요.</p>
  <div class="scene-actions">${playButton(latest, "scene-pill intro-play", "브리핑 듣기")}<button class="down-scene" data-scene="outside" aria-label="다음 장면으로">↓</button></div></div>
  <button class="issue-mini" data-detail="${latest.id}" aria-label="최근 방송 상세 보기"><span><small>최근 방송 · AIB상!</small><b>${formatTime(latest.duration)}</b></span><img src="${episodeCover(latest)}" alt=""></button></div>
 </section>
 <section class="flow-scene life-scene commute-scene" id="outside"><div class="scene-text"><h2>시선은 창밖에,<br>뉴스는 귀에.</h2><p>환승하는 사이에도 화면을 넘길 필요 없이,<br>이어폰으로 하루의 기술 소식을 따라가세요.</p></div></section>
 <section class="flow-scene life-scene desk-scene" id="desktop-listen"><div class="scene-text"><h2>두 손이 바쁜<br>책상 위에서도.</h2><p>작업을 이어가는 동안 하단 플레이어에서<br>재생을 멈추거나 놓친 문장을 되감아 보세요.</p></div></section>
 <section class="hand-scene" id="on-hand"><h2>Groove <img src="assets/scene-hand.webp" alt=""> on<br><em>the move.</em></h2>
  <figure><img src="assets/scene-hand.webp" alt="보랏빛 배경 앞에서 손끝으로 이어버드를 들고 있는 모습" loading="lazy"></figure>
  <p>밖에서는 모바일 갤러리로. 커버를 누르면 회차 정보가,<br>재생 버튼을 누르면 방송이 열립니다.</p><a class="slim-link" href="#episodes">모바일 갤러리 둘러보기</a></section>
 <section class="count-scene" id="archive-count"><div><span class="scene-caption">AIB상! 아카이브</span><h2>${aibEpisodes.length}<small>편</small></h2></div>
 <div class="count-copy"><p>${dateLabel(aibEpisodes.at(-1).date)}부터 ${dateLabel(latest.date)}까지 발행된 한국어 AI 뉴스 방송을 모았습니다.</p><a class="slim-link" href="#channel/aib">전체 방송 보기</a></div></section>
 <section class="interest-scene" id="interests"><h2>관심 있는 주제부터<br>골라 들어보세요.</h2>
 <div class="interest-tiles">${discoveryTopics.map((t) => `<a href="${cardRoute(t.id)}"><img src="${episodeCover(aibEpisodes[t.art])}" alt="" loading="lazy"><span>${t.title}</span></a>`).join("")}</div></section>
 <section class="tool-scene" id="listening-tools"><h2>나에게 맞는<br>듣기의 속도.</h2><div class="tool-layout"><div class="tool-select"><div class="mode-choices">${listeningModes.map(([id, title]) => `<button class="${id === selectedMode ? "selected" : ""}" data-listen-mode="${id}" aria-pressed="${id === selectedMode}">${title}</button>`).join("")}</div><p id="tool-description">${mode[2]}</p></div>
 <div class="tool-screen" id="tool-screen">${listeningPanel(selectedMode)}</div></div></section>
 <section class="more-scene"><h2>다음에 들을 방송까지.</h2><div class="more-pair"><a href="#episodes"><div class="mini-sleeves">${aibEpisodes
   .slice(1, 5)
   .map((ep) => `<img src="${episodeCover(ep)}" alt="" loading="lazy">`)
   .join(
     "",
   )}</div><h3>에피소드 갤러리</h3><p>커버를 넘기며 방송을 고르고 원래 발행처도 확인하세요.</p></a>
 <a href="#saved"><div class="library-symbol">${icon("bookmark")}</div><h3>나의 보관함</h3><p>북마크한 방송을 모아두고, 마지막 재생 위치에서 이어 들으세요.</p></a></div></section>
 <section class="question-scene" id="questions"><h2>궁금한 점</h2><div class="question-list"><details><summary>어디에서 제작한 방송인가요?</summary><p>AIB상!은 AIB Inc.가 제작한 뉴스 팟캐스트입니다. Groove 제작 샘플은 별도로 표시하며, AIB 회차 정보에서 방송 출처를 열 수 있습니다.</p></details><details><summary>인터넷 없이 들을 수 있나요?</summary><p>AIB 방송은 제작사의 원본 음원에서 스트리밍합니다. 방송을 들으려면 인터넷에 연결해 주세요.</p></details><details><summary>듣던 위치는 어디에 저장되나요?</summary><p>재생 위치, 배속과 북마크는 지금 사용하는 브라우저에 저장됩니다. 같은 브라우저로 돌아오면 이어 들을 수 있습니다.</p></details></div></section>
 <footer class="flow-footer"><h2>오늘의 브리핑을<br>들어보세요.</h2><a class="scene-pill" href="#home">Groove 둘러보기</a><div class="footer-line">${sceneBrand()}<a href="https://www.aib.vote/news" target="_blank" rel="noopener noreferrer">방송 출처 · AIB 뉴스</a></div></footer>
 ${sceneDock()}</div>`;
}
