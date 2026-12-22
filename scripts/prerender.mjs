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
import { summaryMain } from './summary-page.mjs';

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
    '상담은 30분 무료이며 24시간 안에 회신합니다.',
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
  updated: '2026-12-22',
};

const won = (man) => `${man.toLocaleString('ko-KR')}만 원`;
const PRICES = [
  ['단순 페이지', '페이지', rate.pages_simple], ['복잡 페이지(대시보드·관리자·차트)', '페이지', rate.pages_complex],
  ['기본 모듈(회원·로그인·CMS·게시판)', '모듈', rate.mod_basic], ['고급 모듈(결제·구독·정산·알림·검색)', '모듈', rate.mod_advanced],
  ['외부 연동(PG·SSO·ERP·API)', '연동', rate.integrations],
  ['단순 LLM 호출(분류·요약·번역)', '식', rate.ai.llm_simple], ['RAG 구축(사내 문서 검색)', '식', rate.ai.rag],
  ['AI 에이전트(도구 호출·워크플로우)', '식', rate.ai.agent], ['자체 모델 파인튜닝·이미지 모델', '식', rate.ai.finetune],
];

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
    '@type': 'WebPage', '@id': `${SITE}/#page`, url: `${SITE}/`, name: '함께워크 AX | 업무 자동화 · 사내 AI · 홈페이지·앱 개발', description: FACTS.one,
    isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#org` }, inLanguage: 'ko-KR', dateModified: FACTS.updated,
    primaryImageOfPage: { '@type': 'ImageObject', url: abs('assets/images/og-hamkkework-ax.jpg'), width: 1200, height: 630 },
  },
  {
    '@type': 'OfferCatalog', '@id': `${SITE}/#services`, name: '함께워크 AX 서비스와 단가', url: `${SITE}/#pricing`,
    itemListElement: [
      ...FACTS.services.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: { '@id': `${SITE}/#org` }, areaServed: 'KR' } })),
      ...PRICES.map(([name, unit, price]) => ({ '@type': 'Offer', name, priceCurrency: 'KRW', price: price * 10000, priceSpecification: { '@type': 'UnitPriceSpecification', price: price * 10000, priceCurrency: 'KRW', unitText: unit } })),
    ],
  },
  {
    '@type': 'ItemList', '@id': `${SITE}/#cases`, name: '함께워크 AX 레퍼런스', numberOfItems: cases.length,
    itemListElement: cases.map((c, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'CreativeWork', name: `${c.client} ${c.title}`.replace(/\.$/, ''), description: c.description, image: abs(c.cover || c.image), keywords: (c.tags || []).join(', '), ...(c.year ? { dateCreated: String(c.year) } : {}), creator: { '@id': `${SITE}/#org` }, ...(c.link ? { url: c.link } : {}) },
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
/* 첫 화면 바로 아래 «무엇을 해 드리나요» — 금액은 비용 페이지의 예시 견적과 같은 값 */
{
  const ex = (slug, i = 0) => costs.find((x) => x.slug === slug).ex[i], man = (v) => `${v.toLocaleString('ko-KR')}만 원`;
  const card = (d, video, alt, k, h3, p, start, href) => `      <article class="who-card rv"${d ? ` style="--d:${d}s"` : ''} data-video="assets/video/covers/${video}.mp4"><img src="assets/images/covers/${video}.webp" alt="${alt}" width="960" height="1200" loading="lazy" decoding="async"><div><p class="k">${k}</p><h3>${h3}</h3><p class="d">${p}</p><p class="start"><b>${start}</b>부터</p><a class="go" href="${href}">자세히</a></div></article>`;
  html = inject(html, 'who', [
    card(0, 'who-ax', '엉킨 선이 가지런한 흐름으로 펴지는 모습', '작은 자동화 1건', '반복되는 일 하나부터 덜어 드립니다.', '문의 분류, 엑셀 정리, 보고서 초안처럼 매일 하는 일 하나에 AI를 붙입니다.', man(ex('ai', 0)), '/cost/ai'),
    card(.1, 'who-agent', '빛나는 중심이 여러 모듈에 신호를 보내는 모습', '사내 AI 챗봇', '우리 회사 문서로 답하는 AI.', '규정, 매뉴얼, 지난 제안서를 근거로 답하고, 근거 문서를 함께 보여 줍니다.', man(ex('ai', 1)), '/cost/ai'),
    card(.2, 'who-platform', '흩어진 조각이 하나로 모이는 모습', '홈페이지·앱', '회사 홈페이지부터 주문 앱까지.', `회사 소개 홈페이지는 ${man(ex('web', 0))}, 핵심 기능부터 확인하는 앱은 ${man(ex('app', 0))}부터입니다.`, man(ex('web', 0)), '/cost/web'),
  ].join('\n'));
}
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
for (const p of costs) {
  const url = `${SITE}/cost/${p.slug}`, title = `${p.title}, ${p.titleTail} | 함께워크 AX`, og = abs(`assets/images/og-cost-${p.slug}.jpg`);
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(p.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(p.desc)}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${og}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=3">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">').replace('<a href="/#pricing">견적</a>', '<a href="/#pricing" aria-current="true">견적</a>')
    .replace('href="/#contact">30분 무료 상담', 'href="#ask">무료로 견적 받기')
    .replace('<main class="blog-main">', '<main class="cost-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${costMain(p, costs)}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, '<script type="module" src="/assets/js/cost.js"></script>');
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
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=3">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">').replace('<a href="/#pricing">견적</a>', '<a href="/#pricing" aria-current="true">견적</a>')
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
   한 장 요약 — 찾아온 직원이 대표에게 보고할 때 쓰는 페이지 (검색에는 내보내지 않는다)
   ============================================================ */
{
  const url = `${SITE}/summary`, title = '함께워크 AX 소개 한 장 | 함께워크 AX', desc = '업무 자동화, 사내 AI 챗봇, 홈페이지·앱 개발의 시작 가격과 팀, 레퍼런스, 진행 순서를 한 장에 정리했습니다.';
  let t = read('blog.html')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, follow')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${desc}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1함께워크 AX 소개 한 장`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=3">')
    .replace('<a href="/blog" aria-current="true">', '<a href="/blog">')
    .replace('<main class="blog-main">', '<main class="cost-main sum-main">')
    .replace(/<!-- app -->[\s\S]*?<!-- \/app -->/, () => `<!-- app -->\n${summaryMain({ facts: FACTS, costs, cases: seed.cases })}\n<!-- /app -->`)
    .replace(/<!-- script -->[\s\S]*?<!-- \/script -->/, '');
  t = inject(t, 'jsonld', ld([{ '@type': 'WebPage', '@id': `${url}#page`, url, name: title, description: desc, inLanguage: 'ko-KR', isPartOf: { '@id': `${SITE}/#website` } }, org]));
  write('summary.html', t);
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
    .replace(/<link rel="stylesheet" href="\/assets\/css\/blog\.css[^>]*>/, '$&\n<link rel="stylesheet" href="/assets/css/cost.css?v=3">')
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
const line = (c) => `- **${c.client} — ${c.title.replace(/\.$/, '')}** (${[c.amount, c.year && `${c.year}년`].filter(Boolean).join(', ')}): ${c.description} 기술: ${(c.tags || []).join(', ')}.${c.link ? ` ${c.link}` : ''}`;
write('llms.txt', `# ${FACTS.name}

> ${FACTS.one}

이전 이름은 함께워크_SI이며 2026년에 함께워크 AX로 바꿨습니다. 최종 갱신: ${FACTS.updated}.

${FACTS.points.map((p) => `- ${p}`).join('\n')}

## 핵심 페이지

- [서비스와 소개](${SITE}/): 레퍼런스, 운영 중인 AI 플랫폼, 견적 계산기, 진행 절차, 팀
- [레퍼런스](${SITE}/#cases): ${cases.length}건. 아워홈, 신세계, 대한의사협회, 미래에셋, 현대자동차 제네시스, 컬리, 국가과제 등
- [견적 계산기](${SITE}/#pricing): 페이지, 모듈, 연동, AI 기능별 단가와 예상 견적
- [자주 묻는 질문](${SITE}/#faq): 가격, 추가금, 소스코드 소유권, 유지보수, AI 도입 범위
- [상담 신청](${SITE}/#contact): 30분 무료, 24시간 안에 회신
- [전체 정보(텍스트)](${SITE}/llms-full.txt): 한 파일로 정리한 상세 정보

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

## 단가와 견적 방식

| 항목 | 단위 | 단가 |
|---|---|---|
${PRICES.map(([n, u, p]) => `| ${n} | ${u} | ${won(p)} |`).join('\n')}

- 페이지·모듈·연동 합계에 개발 수준 가중치를 곱합니다. MVP 0.5배, 소규모 0.75배, 중규모 1배, 대규모 2배. AI 기능에는 곱하지 않습니다.
- 여기에 QA·PM ${rate.overhead_ratio * 100}%를 더하고, 실제 견적은 요구사항 확인 후 ±${rate.range_ratio * 100}% 안에서 조정합니다.
- 토큰, 벡터DB, GPU 같은 AI 운영비는 월 단위로 따로 정산합니다.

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
const urls = [[`${SITE}/`, FACTS.updated, '1.0'], [`${SITE}/cost`, costs[0].updated, '0.8'], ...costs.map((p) => [`${SITE}/cost/${p.slug}`, p.updated, '0.9']), [`${SITE}/blog`, posts[0]?.published_at || FACTS.updated, '0.7'], ...posts.map((p) => [`${SITE}/blog/${p.slug}`, p.updatedAt?.slice(0, 10) || p.published_at, '0.6'])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, mod, pr]) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n    <priority>${pr}</priority>\n  </url>`).join('\n')}
</urlset>
`);

console.log(`\n레퍼런스 ${cases.length}건 · FAQ ${faqs.length}개 · 비용 페이지 ${costs.length}개 · 글 ${posts.length}편 (${today})`);
