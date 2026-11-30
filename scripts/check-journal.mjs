import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const output=process.env.JOURNAL_QA_DIR||'/tmp/garage-journal-qa';
await mkdir(output,{recursive:true});
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:3111';
const slug=process.env.JOURNAL_SLUG||'osaka-garage-house-initial-costs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try {
 for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
  const page=await browser.newPage({viewport}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const list=await page.goto(base+'/journal',{waitUntil:'domcontentloaded'});assert.equal(list.status(),200);
  const articleLink=page.locator(`a[href="/journal/${slug}"]`).filter({hasText:'記事を読む'});
  assert.equal(await articleLink.count(),1);
  await articleLink.click();
  await page.waitForURL(`**/journal/${slug}`);
  assert.equal(await page.locator('article h1').count(),1);
  assert.ok(await page.locator('article section').count()>=5);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),`https://garagehouse-navi.com/journal/${slug}`);
  assert.ok(!(await page.locator('meta[name="robots"]').getAttribute('content')).includes('noindex'));
  const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());assert.equal(graph['@graph'][0]['@type'],'BlogPosting');
  assert.equal(graph['@graph'][0].mainEntityOfPage,`https://garagehouse-navi.com/journal/${slug}`);
  const hero=page.locator('.journal-hero img');
  await hero.scrollIntoViewIfNeeded();
  await hero.evaluate(img=>img.decode());
  assert.ok(await hero.evaluate(img=>img.complete&&img.naturalWidth>0));
  assert.ok(await hero.getAttribute('alt'));
  assert.ok(await page.locator('.journal-hero figcaption').textContent());
  if(slug==='osaka-garage-house-initial-costs'){
    assert.equal(await page.locator('.journal-checklist li').count(),9);
    assert.equal(await page.locator('.journal-table tbody tr').count(),7);
    assert.equal(await page.locator('.journal-sources li').count(),4);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('見積もり'));
    assert.ok(!(await page.locator('.journal-sources').textContent()).includes('2026年10月13日'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-16');
  }
  if(slug==='osaka-garage-house-rental-process'){
    assert.equal(await page.locator('.journal-checklist li').count(),8);
    assert.equal(await page.locator('.journal-sources li').count(),3);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('申込み・契約'));
    assert.ok((await page.locator('article').textContent()).includes('預り金'));
    assert.ok((await page.locator('article').textContent()).includes('契約は成立していない'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-19');
  }
  if(slug==='osaka-garage-house-ordinary-fixed-term-lease'){
    assert.equal(await page.locator('.journal-checklist li').count(),9);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),3);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('契約期間'));
    assert.ok((await page.locator('article').textContent()).includes('再契約は自動的な更新ではなく'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-22');
  }
  if(slug==='osaka-garage-house-parking-certificate'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),4);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('車庫証明'));
    assert.ok((await page.locator('article').textContent()).includes('申請結果を保証するものではありません'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-25');
  }
  if(slug==='osaka-garage-house-ev-charging'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),4);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('EV対応'));
    assert.ok((await page.locator('article').textContent()).includes('貸主の承諾'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-28');
  }
  if(slug==='osaka-garage-house-hazard-map'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),4);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('ハザードマップ'));
    assert.ok((await page.locator('article').textContent()).includes('重ねるハザードマップ'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-10-31');
  }
  if(slug==='osaka-garage-house-pet-friendly'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('ペット可'));
    assert.ok((await page.locator('article').textContent()).includes('管理規約・契約書・特約'));
    assert.ok((await page.locator('article').textContent()).includes('飼育の可否や審査結果を保証するものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-03');
  }
  if(slug==='osaka-garage-house-diy-rental'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('DIY可'));
    assert.ok((await page.locator('article').textContent()).includes('申請書、図面・仕様、見積書、承諾書、合意書'));
    assert.ok((await page.locator('article').textContent()).includes('工事の承認や審査結果を保証するものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-06');
  }
  if(slug==='osaka-garage-house-motorcycle'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('バイク可'));
    assert.ok((await page.locator('article').textContent()).includes('住宅が発生場所の約46％'));
    assert.ok((await page.locator('article').textContent()).includes('バイク保管・作業の許可や入居審査、防犯効果を保証するものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-09');
  }
  if(slug==='osaka-garage-house-soho-office'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('SOHO・事務所利用可'));
    assert.ok((await page.locator('article').textContent()).includes('使用目的を居住のみにするモデル'));
    assert.ok((await page.locator('article').textContent()).includes('事業利用、登記、許認可、設備工事、入居審査が認められることを保証するものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-12');
  }
  if(slug==='osaka-garage-house-noise-rules'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('騒音・アイドリング・近隣ルール'));
    assert.ok((await page.locator('article').textContent()).includes('アイドリングストップの義務'));
    assert.ok((await page.locator('article').textContent()).includes('音の感じ方、静けさ、近隣から苦情が生じないこと'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-15');
  }
  if(slug==='osaka-garage-house-car-security'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),5);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('自動車盗・車上ねらい対策'));
    assert.ok((await page.locator('article').textContent()).includes('自動車盗認知件数は526件'));
    assert.ok((await page.locator('article').textContent()).includes('ガレージハウス固有の被害率を示すものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-18');
  }
  if(slug==='osaka-garage-house-car-wash'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),6);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('洗車可否'));
    assert.ok((await page.locator('article').textContent()).includes('雨水ますへ洗濯や洗車の排水を流さない'));
    assert.ok((await page.locator('article').textContent()).includes('洗車、洗剤・機器の使用、設備追加、入居審査が認められることを保証するものではありません'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-21');
  }
  if(slug==='osaka-garage-house-condensation-ventilation'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),7);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('冬の結露・換気・排気'));
    assert.ok((await page.locator('article').textContent()).includes('居室の24時間換気がガレージを含むとは限りません'));
    assert.ok((await page.locator('article').textContent()).includes('結露・カビ・腐食・一酸化炭素中毒等が発生しないこと'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-24');
  }
  if(slug==='osaka-garage-house-fire-safety'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),6);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('防火・保管物・避難動線'));
    assert.ok((await page.locator('article').textContent()).includes('ガレージが検知範囲に含まれると自己判断しない'));
    assert.ok((await page.locator('article').textContent()).includes('火災・事故が発生しないこと'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-27');
  }
  if(slug==='osaka-garage-house-insurance-checklist'){
    assert.equal(await page.locator('.journal-checklist li').count(),10);
    assert.equal(await page.locator('.journal-table tbody tr').count(),5);
    assert.equal(await page.locator('.journal-sources li').count(),6);
    assert.equal(await page.locator('.journal-related a').count(),2);
    assert.ok((await page.locator('#article-checklist-heading').textContent()).includes('保険・補償範囲'));
    assert.ok((await page.locator('article').textContent()).includes('自動車は保険の対象にならない'));
    assert.ok((await page.locator('article').textContent()).includes('保険金支払い'));
    assert.ok(!(await page.locator('article').textContent()).includes('ガレージ幅'));
    assert.equal(await page.locator('meta[property="article:published_time"]').getAttribute('content'),'2026-11-30');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:`${output}/journal-${viewport.width}.png`,fullPage:true});
  assert.equal(await page.getByRole('link',{name:'希望条件を相談する',exact:true}).getAttribute('href'),'/request?prefecture=osaka');
  await page.getByRole('link',{name:'希望条件を相談する',exact:true}).click();
  assert.equal(await page.locator('select[name="prefecture"]').inputValue(),'osaka');
  assert.deepEqual(errors,[]); await page.close();
  console.log(`PASS journal listing -> article -> Osaka request, ${viewport.width}px, metadata and no overflow`);
 }
 const missing=await fetch(base+'/journal/does-not-exist');
 // With the root loading boundary, Next.js may stream a 200 before notFound().
 const missingHtml=await missing.text();
 assert.ok([200,404].includes(missing.status));
 assert.match(missingHtml, /<meta name="robots" content="noindex"/);
 assert.ok(!missingHtml.includes('application/ld+json'));
 const notFoundPage=await browser.newPage();
 await notFoundPage.goto(base+'/journal/does-not-exist',{waitUntil:'domcontentloaded'});
 await notFoundPage.getByRole('heading',{name:'ページが見つかりませんでした。'}).waitFor();
 await notFoundPage.close();
 const sitemap=await (await fetch(base+'/sitemap.xml')).text();assert.ok(sitemap.includes(`/journal/${slug}`));assert.ok(!sitemap.includes('does-not-exist'));
 console.log('PASS unknown article not-found/noindex and article sitemap entry');
}finally{await browser.close();}
