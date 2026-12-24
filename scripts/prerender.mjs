#!/usr/bin/env node
/**
 * 정적 생성기 — 검색엔진과 AI(ChatGPT·Claude·Perplexity·네이버 등)가 읽을 내용을 HTML과 텍스트로 박아 넣는다.
 *
 *   node scripts/prerender.mjs
 *
 * AI 크롤러는 대부분 자바스크립트를 실행하지 않으므로, seed.json 의 레퍼런스·FAQ·글을 미리 그려 둔다.
 * 내용을 바꾸는 순서: assets/data/seed.json 또는 아래 FACTS 수정 → 이 스크립트 실행 → 배포.
 *
 * 만드는 것
 *   index.html           로고 심볼, 레퍼런스 카드, FAQ, 구조화 데이터(JSON-LD)
 *   blog.html            글 목록
 *   blog/<slug>.html     글 본문 (구조화 데이터 포함)
 *   cost.html, cost/<slug>.html   분야별 개발 비용 목록과 각 페이지 (내용은 scripts/cost-pages.mjs, cost-topics.mjs)
 *   work/<slug>.html     레퍼런스 상세페이지 (내용은 scripts/work-pages.mjs, 카드 정보는 seed.json 의 같은 id)
 *   privacy.html         개인정보 처리방침 (내용은 scripts/privacy-page.mjs)
 *   llms.txt             AI용 요약
 *   llms-full.txt        AI용 전체 정보
 *   sitemap.xml
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseCard, faqItem, privacyConsent, esc } from '../assets/js/templates.js';
import { costPages, costMain, hubMain, plain } from './cost-pages.mjs';
import { PRIVACY, privacyMain } from './privacy-page.mjs';
import { works, workMain } from './work-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => {
  const p = path.join(ROOT, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (old !== s) fs.writeFileSync(p, s);
  console.log(`${old === s ? '그대로' : '갱신  '}  ${f}  ${(Buffer.byteLength(s) / 1024).toFixed(1)}KB`);
};
/** HTML 안의 <!-- prerender:이름 --> … <!-- /prerender:이름 --> 사이를 바꾼다 */
const inject = (html, name, body) => {
  const re = new RegExp(`(<!-- prerender:${name} -->)[\\s\\S]*?(<!-- /prerender:${name} -->)`);
  if (!re.test(html)) throw new Error(`표식을 찾을 수 없습니다: prerender:${name}`);
  return html.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
};

const seed = JSON.parse(read('assets/data/seed.json'));
const cases = seed.cases.filter((c) => c.published !== false);
const faqs = seed.faqs;
const posts = seed.blog_posts.filter((p) => p.published !== false).sort((a, b) => b.published_at.localeCompare(a.published_at));
const rate = seed.pricing_rates;
const costs = costPages(rate);
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);

/* ============================================================
   사실 — 검색과 AI 답변에 그대로 인용돼도 되는 것만 적는다
   ============================================================ */
const SITE = 'https://siax.tbfa.co.kr';
const FACTS = {
  name: '함께워크 AX',
  aka: ['함께워크_SI', '함께워크 SI', 'Hamkkework AX'],
  one: '함께워크 AX는 대기업 SI를 수행한 기획자와 보안·플랫폼 풀스택 개발자가 직접 만드는 SI·AI 구축 팀입니다. 플랫폼 구축, AI 에이전트 도입, AX(AI Transformation) 전환, 운영·유지보수를 외주 없이 맡습니다.',
  slogan: '대기업 SI 결과물, 1/2 가격에. 그리고 AI까지.',
  email: 'endy0718@naver.com', tel: '010-2807-5242', telIntl: '+82-10-2807-5242',
  /* 사업자등록증(2026-07-08 발급) 기준. 함께워크 ON(744-35-01509)과는 다른 사업자다 */
  biz: { no: '869-77-00639', ceo: '박두용', region: '서울특별시', city: '강서구', street: '공항대로 426, 6층 619호 (화곡동, VIP빌딩)' },
  points: [
    '외주 0%. 계약한 기획자와 개발자가 직접 만듭니다.',
    '구성원 누적 수주 38억 원 이상. 아워홈 TQMS 10억, 신세계 LCMS 8억, 아워홈 밀케어 5억, 대한의사협회 5억은 모두 경쟁입찰 1위로 수주했습니다.',
    '같은 범위의 대기업 SI 대비 평균 50~60% 가격으로 견적합니다. AI 비중이 크면 70% 수준이 될 수 있습니다.',
    '인도 후 6개월 무상 하자보증, 소스코드 100% 양도, 운영 인계 매뉴얼을 제공합니다.',
    '직접 만들어 운영하는 AI 플랫폼 SIREN(tbfa.co.kr)은 2026년 11월 기준 API 662개, 데이터 표 196개, AI 도구 132개, 정기 자동 작업 45개 규모입니다.',
    '첫 미팅은 30분 무료입니다. 문의를 받으면 24시간 안에 연락해 미팅 시간을 잡고, 범위를 정한 뒤 항목별 견적서를 드립니다.',
  ],
  team: [
    { id: 'pm', name: '박두용', role: '대표 · 기획 · PM', bio: '총 경력 14년. 前 액트베이스 전략기획부 부장, 플레오 대표이사. 아워홈·신세계·대한의사협회·미래에셋 경쟁입찰 1위 수주.' },
    { id: 'dev', name: '장석주', role: '풀스택 개발 · PM/PL', bio: '보안·플랫폼·금융권 풀스택. 국가과제 NFLUX 스마트항만과 강릉 데이터허브 핵심 개발, 미래에셋생명 오픈소스 취약점 관리(망분리), 합동참모본부 보안훈련 시스템.' },
  ],
  services: [
    ['SI·플랫폼 구축', '회원, 결제, 운영, 관리자 화면까지 흩어진 업무를 하나의 플랫폼으로 만듭니다. 기획, 디자인, 개발, QA, 배포를 한 팀이 맡습니다.'],
    ['AI 에이전트 도입', '시스템 기능을 직접 호출해 분류, 등록, 정산 대사, 보고서 초안을 처리하는 AI를 사내 시스템에 넣습니다. 발송과 변경은 사람이 승인해야 실행됩니다.'],
    ['AX 전환 설계', '영업, CS, 마케팅, 재무, 보고 업무에서 반복되는 일을 찾아 AI가 들어간 흐름으로 다시 설계합니다.'],
    ['보안·금융권 SI', '망분리 환경, 오픈소스 취약점 관리, 보안 이벤트 연계를 구축합니다.'],
    ['운영·유지보수', '6개월 무상 하자보증 이후 구축한 팀이 그대로 유지보수를 맡습니다. 통상 개발비의 연 10~15%입니다.'],
  ],
  steps: seed.process_steps,
  updated: '2026-12-25',
};


/* ============================================================
   구조화 데이터
   ============================================================ */
const abs = (p) => (/^https?:/.test(p) ? p : `${SITE}/${p.replace(/^\//, '')}`);
const org = {
  '@type': 'Organization', '@id': `${SITE}/#org`,
  name: FACTS.name, alternateName: FACTS.aka, url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: abs('assets/images/icon-512.png'), width: 512, height: 512 },
  image: abs('assets/images/og-hamkkework-ax.jpg'),
  description: FACTS.one, slogan: FACTS.slogan, email: FACTS.email, telephone: FACTS.telIntl,
  legalName: FACTS.name, founder: { '@id': `${SITE}/#pm` },
  identifier: { '@type': 'PropertyValue', name: '사업자등록번호', value: FACTS.biz.no },
  address: { '@type': 'PostalAddress', streetAddress: FACTS.biz.street, addressLocality: FACTS.biz.city, addressRegion: FACTS.biz.region, addressCountry: 'KR' },
  areaServed: { '@type': 'Country', name: '대한민국' },
  knowsAbout: ['SI', '시스템 통합', '플랫폼 구축', 'AI 에이전트', 'AX 전환', 'AI Transformation', 'RAG', '업무 자동화', '망분리', '금융권 보안 SI'],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: FACTS.email, telephone: FACTS.telIntl, availableLanguage: ['ko'], areaServed: 'KR' },
  employee: FACTS.team.map((p) => ({ '@id': `${SITE}/#${p.id}` })),
  hasOfferCatalog: { '@id': `${SITE}/#services` },
};
const people = FACTS.team.map((p) => ({ '@type': 'Person', '@id': `${SITE}/#${p.id}`, name: p.name, jobTitle: p.role, description: p.bio, worksFor: { '@id': `${SITE}/#org` } }));
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: FACTS.name, alternateName: FACTS.aka, inLanguage: 'ko-KR', publisher: { '@id': `${SITE}/#org` } };
const homeGraph = [
  org, ...people, website,
  {
    '@type': 'WebPage', '@id': `${SITE}/#page`, url: `${SITE}/`, name: '함께워크 AX | SI 구축 · AI 에이전트 · AX 전환', description: FACTS.one,
    isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#org` }, inLanguage: 'ko-KR', dateModified: FACTS.updated,
    primaryImageOfPage: { '@type': 'ImageObject', url: abs('assets/images/og-hamkkework-ax.jpg'), width: 1200, height: 630 },
  },
  {
    // 2026-12-23 PM 결정: 공개 단가를 내리고 첫 미팅 위주로 → 서비스 목록만 둔다
    '@type': 'OfferCatalog', '@id': `${SITE}/#services`, name: '함께워크 AX 서비스', url: `${SITE}/#who`,
    itemListElement: FACTS.services.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: { '@id': `${SITE}/#org` }, areaServed: 'KR' } })),
  },
  {
    '@type': 'ItemList', '@id': `${SITE}/#cases`, name: '함께워크 AX 레퍼런스', numberOfItems: cases.length,
    itemListElement: cases.map((c, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'CreativeWork', name: `${c.client} ${c.title}`.replace(/\.$/, ''), description: c.description, image: abs(c.cover || c.image), keywords: (c.tags || []).join(', '), ...(c.year ? { dateCreated: String(c.year) } : {}), creator: { '@id': `${SITE}/#org` }, ...(c.page || c.link ? { url: c.page ? SITE + c.page : c.link } : {}) },
    })),
  },
  { '@type': 'FAQPage', '@id': `${SITE}/#faq`, mainEntity: faqs.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) },
];
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

/* ============================================================
   로고 심볼 — 색을 CSS 변수로 두어 배경 톤에 맞춰 바뀐다
   ============================================================ */
const HEX = { '#0A2B5C': 'navy', '#11457F': 'mid', '#1660A7': 'blue', '#2190CE': 'azure', '#2ABBD0': 'teal', '#7CDBE0': 'aqua', '#2C9FD2': 'l1', '#15508F': 'l2' };
const mark = read('assets/images/logo-mark.svg').replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/#[0-9A-F]{6}/g, (h) => (HEX[h] ? `var(--m-${HEX[h]})` : h));
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mark" viewBox="0 0 1136 666">${mark}</symbol></svg>`;

/* ============================================================
   index.html
   ============================================================ */
let html = read('index.html');
html = inject(html, 'jsonld', ld(homeGraph));
html = inject(html, 'sprite', sprite);
html = inject(html, 'cases', cases.map(caseCard).join('\n'));
html = inject(html, 'faq', faqs.map(faqItem).join('\n'));
html = inject(html, 'privacy', privacyConsent());
write('index.html', html);

/* ============================================================
   블로그 — 목록과 글
   ============================================================ */
/** 글에 쓰인 만큼만 다루는 작은 마크다운 변환기 */
function md(src) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of src.split('\n')) {
    const l = raw.trim(); let m;
    if (!l) { close(); continue; }
    if ((m = /^(#{2,4})\s+(.*)/.exec(l))) { close(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if ((m = /^[-*]\s+(.*)/.exec(l))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = /^\d+\.\s+(.*)/.exec(l))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); }
    else { close(); out.push(`<p>${inline(l)}</p>`); }
  }
  close();
  return out.join('\n');
}
const kdate = (d) => d.replace(/^(\d+)-0?(\d+)-0?(\d+).*$/, '$1년 $2월 $3일');
const postCard = (p) => `<a class="blog-card" href="/blog/${esc(p.slug)}">
  <div class="meta">${esc(p.author)} · ${kdate(p.published_at)} · ${p.read_min}분</div>
  <h2>${esc(p.title)}</h2>
  <p>${esc(p.excerpt)}</p>
  <div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
</a>`;

if (fs.existsSync(path.join(ROOT, 'blog.html')) && read('blog.html').includes('prerender:posts')) {
  let b = read('blog.html');
  b = inject(b, 'sprite', sprite);
  b = inject(b, 'posts', posts.map(postCard).join('\n'));
  b = inject(b, 'jsonld', ld([
    { '@type': 'Blog', '@id': `${SITE}/blog#blog`, url: `${SITE}/blog`, name: '함께워크 AX 인사이트', inLanguage: 'ko-KR', publisher: { '@id': `${SITE}/#org` }, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}`, datePublished: p.published_at })) },
    org,
  ]));
  write('blog.html', b);

  for (const p of posts) {
    const url = `${SITE}/blog/${p.slug}`;
    let t = b
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)} | 함께워크 AX</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(p.excerpt)}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(p.title)} | 함께워크 AX`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(p.excerpt)}`)
      .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
      .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
      .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, `<!-- app -->
<article class="blog-post">
  <a href="/blog" class="back">인사이트 목록</a>
  <h1>${esc(p.title)}</h1>
  <p class="post-meta"><span>${esc(p.author)}</span><time datetime="${p.published_at}">${kdate(p.published_at)}</time><span>${p.read_min}분</span></p>
  <p class="post-lead">${esc(p.excerpt)}</p>
  <div class="content">
${md(p.content)}
  </div>
  <aside class="post-cta"><p>비슷한 고민을 하고 계신가요?</p><a class="btn" href="/#contact">30분 무료 상담</a></aside>
</article>
<!-- /app -->`)
      .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, '');
    const who = FACTS.team.find((x) => x.name === p.author);
    t = inject(t, 'jsonld', ld([
      { '@type': 'BlogPosting', '@id': `${url}#post`, headline: p.title, description: p.excerpt, url, mainEntityOfPage: url, inLanguage: 'ko-KR', datePublished: p.published_at, dateModified: p.updatedAt || p.published_at, keywords: p.tags.join(', '), image: abs('assets/images/og-hamkkework-ax.jpg'), author: { '@type': 'Person', name: p.author, ...(who ? { jobTitle: who.role } : {}) }, publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'BreadcrumbList', itemListElement: [['함께워크 AX', `${SITE}/`], ['인사이트', `${SITE}/blog`], [p.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
      org,
    ]));
    write(`blog/${p.slug}.html`, t);
  }
}

/* ============================================================
   분야별 구축 비용 — blog.html 의 머리·메뉴·바닥글을 그대로 쓴다
   ============================================================ */
/* 챗봇 창은 index.html 것을 그대로 가져온다 — 고칠 곳을 한 곳으로 두려고. 추천 질문만 비용 페이지에 맞게 바꾼다 */
const chatWidget = (() => {
  const h = read('index.html').replace(/\r\n/g, '\n'), i = h.indexOf('<button class="chatbot-fab"'), j = h.indexOf('<div class="toast-container"', i);
  const w = h.slice(i, j).trimEnd().replace(/(<div class="chat-suggestions"[^>]*>)[\s\S]*?(\n  <\/div>)/, (_, a, z) => a + ['첫 미팅은 어떻게 하나요?', '기간은 얼마나 걸려요?', '우리 상황에 맞는 구성이 궁금해요', '비슷한 걸 만들어 본 적 있나요?'].map((q) => `\n    <button class="chat-suggestion">${q}</button>`).join('') + z);
  if (i < 0 || j < 0 || !w.includes('기간은 얼마나 걸려요?')) throw new Error('index.html의 챗봇 창을 찾지 못했습니다');
  return `${w}\n<div class="toast-container" id="toastContainer" role="status"></div>`;
})();
for (const p of costs) {
  const url = `${SITE}/cost/${p.slug}`, title = `${p.title}, ${p.titleTail} | 함께워크 AX`, og = abs(`assets/images/og-cost-${p.slug}-m.jpg`); // 12/23 금액 없는 공유 이미지(이미지 폴더는 1년 고정 캐시라 새 이름)
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(p.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(p.desc)}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${og}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<link rel="stylesheet" href="/assets/css/landing.css', '<link rel="stylesheet" href="/assets/css/chatbot.css?v=2">\n$&')
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=5">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">').replace('<a href="/cost">분야별 안내</a>', '<a href="/cost" aria-current="true">분야별 안내</a>')
    .replace('href="/#contact">30분 무료 미팅', 'href="#ask">30분 무료 미팅')
    .replace('<main class="blog-main">', '<main class="cost-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${costMain(p, costs)}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, () => `${chatWidget}\n<script type="module" src="/assets/js/cost.js"></script>`);
  t = inject(t, 'jsonld', ld([
    { '@type': 'WebPage', '@id': `${url}#page`, url, name: title, description: p.desc, inLanguage: 'ko-KR', dateModified: p.updated, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${url}#service` }, primaryImageOfPage: { '@type': 'ImageObject', url: og, width: 1200, height: 630 } },
    { '@type': 'Service', '@id': `${url}#service`, name: p.title.replace(/ (구축|개발) 비용$/, ' $1'), description: p.desc, provider: { '@id': `${SITE}/#org` }, areaServed: 'KR', offers: p.offers.map(([name, man]) => ({ '@type': 'Offer', name, priceCurrency: 'KRW', price: man * 10000, url })) },
    { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: p.faqs.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['함께워크 AX', `${SITE}/`], ['분야별 개발 비용', `${SITE}/cost`], [p.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    org,
  ]));
  write(`cost/${p.slug}.html`, t);
}
{
  const url = `${SITE}/cost`, title = '앱·AI·ERP·협회 시스템 분야별 개발 비용 | 함께워크 AX', desc = `앱 개발, AI 개발, 업무 프로그램과 ERP, 협회·비영리 회원관리, 품질관리, 임대관리까지 분야별 예시 견적을 공개합니다. 규모별 금액과 만들지 않아도 되는 경우를 함께 정리했습니다.`;
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=5">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">').replace('<a href="/cost">분야별 안내</a>', '<a href="/cost" aria-current="true">분야별 안내</a>')
    .replace('<main class="blog-main">', '<main class="cost-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${hubMain(costs)}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, '');
  t = inject(t, 'jsonld', ld([
    { '@type': 'CollectionPage', '@id': `${url}#page`, url, name: title, description: desc, inLanguage: 'ko-KR', isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@type': 'ItemList', itemListElement: costs.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${SITE}/cost/${p.slug}` })) } },
    org,
  ]));
  write('cost.html', t);
}

/* ============================================================
   레퍼런스 상세페이지 — 껍데기, 신청 폼, 챗봇은 비용 페이지와 같다
   ============================================================ */
const workChat = chatWidget.replace(/(<div class="chat-suggestions"[^>]*>)[\s\S]*?(\n  <\/div>)/, (_, a, z) => a + ['우리도 비슷한 걸 만들 수 있나요?', '기간은 얼마나 걸려요?', '첫 미팅은 어떻게 하나요?', '만든 뒤에 고치는 것도 해 주나요?'].map((q) => `\n    <button class="chat-suggestion">${q}</button>`).join('') + z);
for (const w of works) {
  const c = cases.find((x) => x.id === w.slug);
  if (!c?.cover || !c.video || c.page !== `/work/${w.slug}`) throw new Error(`seed.json에 ${w.slug} 레퍼런스(cover, video, page)가 있어야 합니다`);
  const url = `${SITE}/work/${w.slug}`, title = `${w.title} | 함께워크 AX`, og = abs(`assets/images/og-work-${w.slug}.jpg`);
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${esc(w.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${og}`)
    .replace(/(<meta name="theme-color" content=")[^"]*/, `$1${c.tone[0]}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<link rel="stylesheet" href="/assets/css/landing.css', `<link rel="preload" as="image" href="/${c.cover}" imagesrcset="/${c.cover.replace(/\.webp$/, '-sm.webp')} 720w, /${c.cover} 1600w" imagesizes="(max-width: 860px) 110vw, 78vw">\n<link rel="stylesheet" href="/assets/css/chatbot.css?v=2">\n$&`)
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=5">\n<link rel="stylesheet" href="/assets/css/work.css?v=1">')
    .replace('<header class="nav is-stuck">', '<header class="nav is-stuck" data-tone="dark">')
    .replace('<a href="/#cases">레퍼런스</a>', '<a href="/#cases" aria-current="true">레퍼런스</a>').replace('<a href="/blog" aria-current="true">', '<a href="/blog">')
    .replace('href="/#contact">30분 무료 미팅', 'href="#ask">30분 무료 미팅')
    .replace('<main class="blog-main">', '<main class="wk-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${workMain(w, c, works, cases)}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, () => `${workChat}\n<script type="module" src="/assets/js/work.js"></script>`);
  t = inject(t, 'jsonld', ld([
    { '@type': 'WebPage', '@id': `${url}#page`, url, name: title, description: w.desc, inLanguage: 'ko-KR', dateModified: w.updated, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${url}#work` }, primaryImageOfPage: { '@type': 'ImageObject', url: og, width: 1200, height: 630 } },
    { '@type': 'SoftwareApplication', '@id': `${url}#work`, name: w.nav, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', description: w.summary, image: abs(c.cover), creator: { '@id': `${SITE}/#org` }, ...(c.link ? { url: c.link } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [['함께워크 AX', `${SITE}/`], ['레퍼런스', `${SITE}/#cases`], [w.nav, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    org,
  ]));
  write(`work/${w.slug}.html`, t);
}

/* ============================================================
   개인정보 처리방침
   ============================================================ */
{
  const url = `${SITE}/privacy`, title = '개인정보 처리방침 | 함께워크 AX', desc = '함께워크 AX 홈페이지가 받는 정보, 쓰는 곳, 보관 기간, 맡긴 곳, 이용자의 권리와 보호책임자를 안내합니다.';
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${desc}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=5">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">')
    .replace('<main class="blog-main">', '<main class="cost-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${privacyMain(FACTS)}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, '');
  t = inject(t, 'jsonld', ld([{ '@type': 'WebPage', '@id': `${url}#page`, url, name: title, description: desc, inLanguage: 'ko-KR', datePublished: PRIVACY.effective, dateModified: PRIVACY.updated, isPartOf: { '@id': `${SITE}/#website` }, publisher: { '@id': `${SITE}/#org` } }, org]));
  write('privacy.html', t);
}

/* ============================================================
   AI용 텍스트
   ============================================================ */
const line = (c) => `- **${c.client} — ${c.title.replace(/\.$/, '')}** (${[c.amount, c.year && `${c.year}년`].filter(Boolean).join(', ')}): ${c.description} 기술: ${(c.tags || []).join(', ')}.${c.page ? ` 상세: ${SITE}${c.page}` : ''}${c.link ? ` ${c.link}` : ''}`;
write('llms.txt', `# ${FACTS.name}

> ${FACTS.one}

이전 이름은 함께워크_SI이며 2026년에 함께워크 AX로 바꿨습니다. 최종 갱신: ${FACTS.updated}.

${FACTS.points.map((p) => `- ${p}`).join('\n')}

## 핵심 페이지

- [서비스와 소개](${SITE}/): 레퍼런스, 운영 중인 AI 플랫폼, 진행 절차, 팀
- [레퍼런스](${SITE}/#cases): ${cases.length}건. 아워홈, 신세계, 대한의사협회, 미래에셋, 현대자동차 제네시스, 컬리, 국가과제 등
- [자주 묻는 질문](${SITE}/#faq): 가격, 추가금, 소스코드 소유권, 유지보수, AI 도입 범위
- [첫 미팅 신청](${SITE}/#contact): 30분 무료. 24시간 안에 연락해 미팅 시간을 잡습니다
- [전체 정보(텍스트)](${SITE}/llms-full.txt): 한 파일로 정리한 상세 정보

## 레퍼런스 상세 (실제 화면)

${works.map((w) => `- [${w.title}](${SITE}/work/${w.slug}): ${w.summary}`).join('\n')}

## 분야별 개발 비용

목록: ${SITE}/cost

${costs.map((p) => `- [${p.title}](${SITE}/cost/${p.slug}): ${p.facts}`).join('\n')}

## 글

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug})`).join('\n')}

## 연락처

- 메일: ${FACTS.email}
- 전화: ${FACTS.tel} (박두용 PM)
- 사업자: ${FACTS.name}, 대표 ${FACTS.biz.ceo}, 사업자등록번호 ${FACTS.biz.no}
- 주소: ${FACTS.biz.region} ${FACTS.biz.city} ${FACTS.biz.street}
`);

write('llms-full.txt', `# ${FACTS.name} 전체 정보

> ${FACTS.one}

- 이름: ${FACTS.name} (이전 이름: 함께워크_SI)
- 웹사이트: ${SITE}/
- 메일: ${FACTS.email} / 전화: ${FACTS.tel}
- 사업자: 대표 ${FACTS.biz.ceo}, 사업자등록번호 ${FACTS.biz.no}
- 주소: ${FACTS.biz.region} ${FACTS.biz.city} ${FACTS.biz.street}
- 서비스 지역: 대한민국
- 최종 갱신: ${FACTS.updated}

## 요약

${FACTS.points.map((p) => `- ${p}`).join('\n')}

## 서비스

${FACTS.services.map(([n, d]) => `### ${n}\n\n${d}`).join('\n\n')}

## 팀

${FACTS.team.map((p) => `- **${p.name}** (${p.role}): ${p.bio}`).join('\n')}

## 레퍼런스 ${cases.length}건

금액은 구성원이 수행·수주한 사업 또는 계약 규모입니다.

${cases.map(line).join('\n')}

${works.map((w) => `### ${w.title}\n\n${SITE}/work/${w.slug}\n\n${plain(w.body.join('\n'))}${w.note ? `\n\n${w.note}` : ''}`).join('\n\n')}

## 비용과 견적 방식

- 금액은 화면 수, 기능, 외부 연동, AI 기능의 범위와 개발 수준(MVP·소규모·정식 운영·대규모)에 따라 크게 달라집니다.
- 30분 무료 첫 미팅에서 하실 일을 듣고 범위를 정한 뒤, 화면·기능·연동·AI를 줄마다 나눈 견적서를 드립니다.
- 추가 요건은 별도 견적으로 먼저 합의합니다. 토큰, 벡터DB, GPU 같은 AI 운영비는 월 단위로 따로 정산합니다.

${costs.map((p) => `## ${p.title}\n\n${SITE}/cost/${p.slug}\n\n${plain(p.body.join('\n'))}\n\n${p.faqs.map((x) => `**${x.q}** ${x.a}`).join('\n\n')}`).join('\n\n')}

## 진행 절차

${FACTS.steps.map((s, i) => `${i + 1}. **${s.title}** (${s.duration}): ${s.desc}`).join('\n')}

## 자주 묻는 질문

${faqs.map((x) => `### ${x.q}\n\n${x.a}`).join('\n\n')}

## 글

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}) (${p.author}, ${p.published_at})`).join('\n')}
`);

/* ============================================================
   사이트맵
   ============================================================ */
const urls = [[`${SITE}/`, FACTS.updated, '1.0'], ...works.map((w) => [`${SITE}/work/${w.slug}`, w.updated, '0.9']), [`${SITE}/cost`, costs[0].updated, '0.8'], ...costs.map((p) => [`${SITE}/cost/${p.slug}`, p.updated, '0.9']), [`${SITE}/blog`, posts[0]?.published_at || FACTS.updated, '0.7'], ...posts.map((p) => [`${SITE}/blog/${p.slug}`, p.updatedAt?.slice(0, 10) || p.published_at, '0.6'])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, mod, pr]) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n    <priority>${pr}</priority>\n  </url>`).join('\n')}
</urlset>
`);

console.log(`\n레퍼런스 ${cases.length}건 · FAQ ${faqs.length}개 · 상세페이지 ${works.length}개 · 비용 페이지 ${costs.length}개 · 글 ${posts.length}편 (${today})`);
