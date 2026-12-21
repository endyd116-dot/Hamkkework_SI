/**
 * 바뀐 주소를 검색엔진에 알린다 (IndexNow: 네이버·Bing 등이 받는 공개 규격. 계정과 비용이 없다)
 *
 *   node scripts/indexnow.mjs               sitemap.xml 의 모든 주소
 *   node scripts/indexnow.mjs cost/web blog 고른 주소만 (앞에 / 를 붙이지 말 것: Git Bash가 윈도 경로로 바꿔 버린다)
 *
 * 배포가 끝난 뒤에 실행한다. 소유 확인용 키 파일(<KEY>.txt)이 라이브에 올라가 있어야 받아 준다.
 * 구글은 이 규격을 받지 않는다. 구글은 서치콘솔에서 따로 요청해야 한다.
 */
import { readFileSync } from 'node:fs';

const HOST = 'siax.tbfa.co.kr';
const KEY = 'd5f095cd50377dbcb732a3b626911f4e';
const ENGINES = { '네이버': 'https://searchadvisor.naver.com/indexnow', 'Bing 등 (공용 창구)': 'https://api.indexnow.org/indexnow' };

const picked = process.argv.slice(2);
const urlList = picked.length
  ? picked.map((p) => new URL(p, `https://${HOST}`).href)
  : [...readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const keyLocation = `https://${HOST}/${KEY}.txt`;

const live = await fetch(keyLocation).then((r) => (r.ok ? r.text() : ''), () => '');
if (live.trim() !== KEY) { console.error('키 파일이 라이브에 없습니다. 먼저 배포하세요:', keyLocation); process.exit(1); }

console.log(`알릴 주소 ${urlList.length}개\n${urlList.map((u) => '  ' + u).join('\n')}`);
for (const [name, api] of Object.entries(ENGINES)) {
  const r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList }) }).catch((e) => ({ status: 0, text: async () => e.message }));
  /* 200 = 받음, 202 = 받았고 키 확인 중 */
  console.log(`${name}: ${[200, 202].includes(r.status) ? '접수됨' : '실패'} (${r.status}) ${(await r.text()).slice(0, 120)}`);
}
