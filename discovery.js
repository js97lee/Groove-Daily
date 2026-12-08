const discoveryTopics = [
  {
    id: "markets",
    title: "기업과 투자",
    cover: "Market<br><i>Signals</i>",
    tag: "경제 브리핑",
    headline: "AI 기업을 움직이는 돈의 흐름",
    pattern: /투자|증시|주가|상장|IPO|인수|매출|시총/i,
    art: 2,
  },
  {
    id: "devices",
    title: "로봇과 디바이스",
    cover: "Physical<br><i>World</i>",
    tag: "테크 컬렉션",
    headline: "연구실 밖으로 나온 로봇들",
    pattern: /로봇|휴머노이드|피지컬|자율주행|Watch|워치|기기|키보드/i,
    art: 8,
  },
  {
    id: "research",
    title: "연구와 발견",
    cover: "Lab<br><i>Notes</i>",
    tag: "리서치 컬렉션",
    headline: "실험실에서 발견한 다음 기술",
    pattern: /연구|과학|수학|의료|환자|실증|의학|신약|세포|DNA|평가/i,
    art: 1,
  },
  {
    id: "society",
    title: "정책과 사회",
    cover: "Public<br><i>Interest</i>",
    tag: "이슈 컬렉션",
    headline: "AI를 둘러싼 새로운 규칙",
    pattern:
      /정책|보안|책임|소송|국회|저작권|규정|안전|정부|보호|금지|교사|교육/i,
    art: 11,
  },
];
const topicEpisodes = (topic) =>
  aibEpisodes.filter((ep) => topic.pattern.test(ep.title));
const cardRoute = (id) => "#collection/" + id;
function shelfArrows(label) {
  return `<div class="shelf-arrows" aria-label="${label} 카드 이동"><button data-shift="-1" aria-label="${label} 이전 카드">${icon("chevron")}</button><button data-shift="1" aria-label="${label} 다음 카드">${icon("chevron")}</button></div>`;
}
function featuredRail() {
  const latest = aibEpisodes[0];
  const first = `<article class="editorial-item"><div class="editorial-caption"><small>오늘의 브리핑</small><h2>귀로 듣는 오늘의 AI·IT 뉴스</h2></div>
    <div class="feature-cover lead-feature"><button class="poster-link" data-detail="${latest.id}" aria-label="${latest.title} 상세 보기"><strong lang="en">Groove<br><i>Daily</i></strong></button>
    ${playButton(latest, "poster-play")}</div></article>`;
  const cards = discoveryTopics
    .map(
      (topic) => `<article class="editorial-item">
    <div class="editorial-caption"><small>${topic.tag}</small><h2><a href="${cardRoute(topic.id)}">${topic.headline}</a></h2></div>
    <a class="feature-cover themed-feature ${topic.id}" href="${cardRoute(topic.id)}" aria-label="${topic.title} 모아 듣기"><img alt="" src="${episodeCover(aibEpisodes[topic.art])}"><strong lang="en">${topic.cover}</strong></a></article>`,
    )
    .join("");
  return `<section class="featured-shelf" aria-label="추천 브리핑과 컬렉션"><div class="shelf-track feature-track" tabindex="0" aria-label="추천 카드">${first}${cards}</div>${shelfArrows("추천")}</section>`;
}
function coverCard(ep) {
  return `<article class="sleeve-card" data-row="${ep.id}">
    <div class="sleeve-image"><button data-detail="${ep.id}" aria-label="${ep.title} 상세 보기"><img src="${episodeCover(ep)}" alt="" loading="lazy" width="400" height="400"></button>${playButton(ep, "poster-play")}</div>
    <button class="sleeve-title" data-detail="${ep.id}">${ep.title}</button>
    <p>${dateLabel(ep.date)} <span>·</span> ${formatTime(ep.duration)}</p></article>`;
}
function episodeShelf(title, items, href) {
  return `<section class="record-shelf"><div class="shelf-heading"><h2><a href="${href}">${title}${icon("chevron")}</a></h2>${shelfArrows(title)}</div><div class="shelf-track sleeve-track" tabindex="0" aria-label="${title}">${items.map(coverCard).join("")}</div></section>`;
}
function discoveryHome() {
  // Give each thematic shelf a different selection, even when a story covers several subjects.
  const recent = aibEpisodes.slice(0, 9);
  const used = new Set(recent.map((ep) => ep.id));
  const shelves = discoveryTopics.map((topic) => {
    const items = topicEpisodes(topic)
      .filter((ep) => !used.has(ep.id))
      .slice(0, 8);
    items.forEach((ep) => used.add(ep.id));
    return episodeShelf(topic.title, items, cardRoute(topic.id));
  });
  return (
    heading("둘러보기") +
    `<div class="discover-home">${featuredRail()}${episodeShelf("최근 브리핑", recent, "#channel/aib")}${shelves.slice(0, 2).join("")}${channelCards()}${shelves.slice(2).join("")}${episodeShelf("1분 안에 듣는 Groove 샘플", sampleEpisodes, "#collection/samples")}</div>`
  );
}
function collectionPage(id) {
  if (id === "samples") return heading("Groove 샘플") + rows(sampleEpisodes);
  const topic = discoveryTopics.find((t) => t.id === id);
  if (!topic) return discoveryHome();
  const items = topicEpisodes(topic);
  return (
    heading(topic.title) +
    `<p class="section-desc">AIB상! · 방송 ${items.length}편</p>` +
    rows(items)
  );
}
function shiftShelf(button) {
  const rail = button.closest("section").querySelector(".shelf-track");
  const first = rail.firstElementChild;
  if (!first) return;
  const step =
    first.getBoundingClientRect().width +
    (parseFloat(getComputedStyle(rail).columnGap) || 0);
  const cards = Math.max(1, Math.floor(rail.clientWidth / step));
  rail.scrollBy({
    left: Number(button.dataset.shift) * cards * step,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
function syncShelfButtons(track) {
  const toolbar = track.closest("section").querySelector(".shelf-arrows");
  if (!toolbar) return;
  toolbar.querySelector('[data-shift="-1"]').disabled = track.scrollLeft < 2;
  toolbar.querySelector('[data-shift="1"]').disabled =
    track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}
