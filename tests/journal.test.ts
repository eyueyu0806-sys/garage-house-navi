import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {findPublishedArticle, publishedArticles} from '../lib/journal';

test('published journal is newest first with complete, safe metadata', () => {
  const articles = publishedArticles();
  assert.ok(articles.length >= 2);
  assert.deepEqual(articles.map(article => article.publishedAt),
    articles.map(article => article.publishedAt).toSorted().reverse());
  for (const article of articles) {
    assert.match(article.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(article.title.length > 10 && article.description.length > 40);
    assert.ok(article.sections.length >= 5);
    if (article.image) assert.ok(article.imageAlt);
  }
});

test('initial costs article has usable checklist, comparison table, sources and related articles', () => {
  const article = findPublishedArticle('osaka-garage-house-initial-costs');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-16');
  assert.ok(article.checklistHeading?.includes('見積もり'));
  assert.equal(article.checklist?.length, 9);
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件の写真・見積書ではなく'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 7);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  for (const source of article.sources ?? []) {
    const url = new URL(source.url);
    assert.equal(url.protocol, 'https:');
    assert.ok(['www.pref.osaka.lg.jp', 'www.mlit.go.jp'].includes(url.hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) {
    assert.notEqual(slug, article.slug);
    assert.ok(findPublishedArticle(slug));
  }
});

test('viewing checklist article links only to HTTPS public sources', () => {
  const article = findPublishedArticle('osaka-garage-house-viewing-checklist');
  assert.ok(article);
  assert.equal(article.status, 'published');
  assert.equal(article.publishedAt, '2026-10-13');
  assert.ok((article.checklist?.length ?? 0) >= 8);
  assert.ok((article.sources?.length ?? 0) >= 3);
  for (const source of article.sources ?? []) {
    assert.equal(new URL(source.url).protocol, 'https:');
    assert.equal(source.checkedAt, article.updatedAt);
  }
});

test('rental process article includes safe application guidance, official sources and original image', () => {
  const article = findPublishedArticle('osaka-garage-house-rental-process');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-19');
  assert.ok(article.title.includes('問い合わせから契約前'));
  assert.equal(article.checklist?.length, 8);
  assert.ok(article.sections.length >= 6);
  assert.ok(article.sections.some(section => section.heading.includes('申込みは')));
  assert.ok(article.sections.some(section => section.paragraphs.some(text => text.includes('契約は成立していない'))));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('特定の物件'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 3);
  for (const source of article.sources ?? []) {
    assert.equal(new URL(source.url).protocol, 'https:');
    assert.ok(['www.pref.osaka.lg.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('lease types article compares renewal and re-contract without promising availability', () => {
  const article = findPublishedArticle('osaka-garage-house-ordinary-fixed-term-lease');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-22');
  assert.ok(article.title.includes('普通借家と定期借家'));
  assert.equal(article.checklist?.length, 9);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  assert.ok(article.sections.some(section => section.paragraphs.some(text => text.includes('再契約は自動的な更新ではなく'))));
  assert.ok(article.sections.some(section => section.paragraphs.some(text => text.includes('将来の再契約が確約'))));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('特定の物件・契約'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 3);
  for (const source of article.sources ?? []) {
    assert.equal(new URL(source.url).hostname, 'www.mlit.go.jp');
    assert.equal(source.checkedAt, article.updatedAt);
  }
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('parking certificate article distinguishes vehicle procedures and uses current official sources', () => {
  const article = findPublishedArticle('osaka-garage-house-parking-certificate');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-25');
  assert.ok(article.title.includes('車庫証明と住所変更'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('2キロメートルを超えない'));
  assert.ok(body.includes('29市'));
  assert.ok(body.includes('申請結果を保証するものではありません'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件の写真や個別の申請書ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 4);
  for (const source of article.sources ?? []) {
    const hostname = new URL(source.url).hostname;
    assert.ok(['www.npa.go.jp', 'www.police.pref.osaka.lg.jp', 'wwwtb.mlit.go.jp'].includes(hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('EV charging article separates installed equipment from installation consultation', () => {
  const article = findPublishedArticle('osaka-garage-house-ev-charging');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-28');
  assert.ok(article.title.includes('EV対応'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('延長コード'));
  assert.ok(body.includes('貸主の承諾'));
  assert.ok(body.includes('設備の利用可否や工事承諾を保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件の写真や個別の充電設備・工事計画ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 4);
  for (const source of article.sources ?? []) {
    const hostname = new URL(source.url).hostname;
    assert.ok(['www.meti.go.jp', 'www.mlit.go.jp', 'www.cev-pc.or.jp', 'www.pref.osaka.lg.jp'].includes(hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('hazard map article separates map layers and avoids safety guarantees', () => {
  const article = findPublishedArticle('osaka-garage-house-hazard-map');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-10-31');
  assert.ok(article.title.includes('ハザードマップ'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[1].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('重ねるハザードマップ'));
  assert.ok(body.includes('水害リスクがないと誤認'));
  assert.ok(body.includes('掲載情報だけで安全性を保証することはできません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件の写真・地図・災害予測ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 4);
  for (const source of article.sources ?? []) {
    const hostname = new URL(source.url).hostname;
    assert.ok(['disaportal.gsi.go.jp', 'www.mlit.go.jp', 'www.pref.osaka.lg.jp'].includes(hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('pet-friendly article turns a broad label into written, property-specific checks', () => {
  const article = findPublishedArticle('osaka-garage-house-pet-friendly');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-03');
  assert.ok(article.title.includes('ペット可'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('管理規約、賃貸借契約書、ペット飼育細則'));
  assert.ok(body.includes('原状回復'));
  assert.ok(body.includes('飼育の可否や審査結果を保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・飼育設備・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.mlit.go.jp', 'www.pref.osaka.lg.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('DIY rental article requires written approval and defines the exit before work starts', () => {
  const article = findPublishedArticle('osaka-garage-house-diy-rental');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-06');
  assert.ok(article.title.includes('DIY可'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 6);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('申請書、図面・仕様、見積書、承諾書、合意書'));
  assert.ok(body.includes('「DIY可」だから原状回復が不要とは限りません'));
  assert.ok(body.includes('工事の承認や審査結果を保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・施工例・承諾書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.mlit.go.jp', 'www.pref.osaka.lg.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('motorcycle article separates storage permission from use and requires written conditions', () => {
  const article = findPublishedArticle('osaka-garage-house-motorcycle');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-09');
  assert.ok(article.title.includes('バイク可'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('保管が認められても'));
  assert.ok(body.includes('住宅が発生場所の約46％'));
  assert.ok(body.includes('バイク保管・作業の許可や入居審査、防犯効果を保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・保管設備・防犯設備・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.police.pref.osaka.lg.jp', 'www.mlit.go.jp', 'www.pref.osaka.lg.jp', 'www.fdma.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('SOHO office article turns a broad label into specific use and written permission checks', () => {
  const article = findPublishedArticle('osaka-garage-house-soho-office');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-12');
  assert.ok(article.title.includes('SOHO・事務所利用可'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('使用目的を居住のみにするモデル'));
  assert.ok(body.includes('法人の本店登記、個人事業の届出'));
  assert.ok(body.includes('事業利用、登記、許認可、設備工事、入居審査が認められることを保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・事務所・登記書類・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.mlit.go.jp', 'www.pref.osaka.lg.jp', 'j-net21.smrj.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('noise rules article separates sound sources, timing, place and written rules', () => {
  const article = findPublishedArticle('osaka-garage-house-noise-rules');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-15');
  assert.ok(article.title.includes('騒音・アイドリング・近隣ルール'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('アイドリングストップの義務'));
  assert.ok(article.sections.some(section => section.heading.includes('「保管可」と「作業可」を分けて')));
  assert.ok(body.includes('音の感じ方、静けさ、近隣から苦情が生じないこと'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・ガレージ・防音設備・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.env.go.jp', 'www.pref.osaka.lg.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('car security article layers vehicle, key, garage and daily habit checks', () => {
  const article = findPublishedArticle('osaka-garage-house-car-security');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-18');
  assert.ok(article.title.includes('自動車盗・車上ねらい'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('自動車盗は526件'));
  assert.ok(article.introduction.includes('ガレージハウス固有の被害率を示すものではありません'));
  assert.ok(body.includes('盗難・車上ねらい・部品被害が発生しないこと'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・車両・防犯設備・被害現場の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 5);
  for (const source of article.sources ?? []) {
    assert.ok(['www.police.pref.osaka.lg.jp', 'www.npa.go.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('car wash article separates a water tap from drainage and written permission', () => {
  const article = findPublishedArticle('osaka-garage-house-car-wash');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-21');
  assert.ok(article.title.includes('洗車できる？'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(article.introduction.includes('水栓や排水口が見えても、そこで洗車できるとは限りません'));
  assert.ok(body.includes('雨水ますへ洗濯や洗車の排水を流さない'));
  assert.ok(body.includes('ホースから流し洗いする一般的な洗車で約240リットル'));
  assert.ok(body.includes('洗車、洗剤・機器の使用、設備追加、入居審査が認められることを保証するものではありません'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・洗車場・排水設備・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 6);
  for (const source of article.sources ?? []) {
    assert.ok(['www.pref.osaka.lg.jp', 'www.city.osaka.lg.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('condensation article separates exhaust safety, ventilation, moisture and written duties', () => {
  const article = findPublishedArticle('osaka-garage-house-condensation-ventilation');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-24');
  assert.ok(article.title.includes('冬の結露・湿気'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('ガレージ内での暖機、待機、整備中の連続運転が安全だと自己判断しない'));
  assert.ok(body.includes('居室の24時間換気がガレージを含むとは限りません'));
  assert.ok(body.includes('結露を放置してシミ等を生じさせた場合'));
  assert.ok(body.includes('結露・カビ・腐食・一酸化炭素中毒等が発生しないこと'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・ガレージ・換気設備・結露被害・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 7);
  for (const source of article.sources ?? []) {
    assert.ok(['www.city.osaka.lg.jp', 'www.pref.osaka.lg.jp', 'www.mlit.go.jp', 'www.nite.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('fire safety article separates hazardous storage, charging, equipment and evacuation', () => {
  const article = findPublishedArticle('osaka-garage-house-fire-safety');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-27');
  assert.ok(article.title.includes('防火は何を確認する？'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('数量基準を「ここまでなら自由に保管できる目安」'));
  assert.ok(body.includes('外出時・就寝時の充電を控える'));
  assert.ok(body.includes('ガレージが検知範囲に含まれると自己判断しない'));
  assert.ok(body.includes('危険を感じた場合は避難を優先'));
  assert.ok(body.includes('火災・事故が発生しないこと'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・ガレージ・消防設備・事故現場・契約書の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 6);
  for (const source of article.sources ?? []) {
    assert.ok(['www.city.osaka.lg.jp', 'www.nite.go.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});

test('insurance article separates building, contents, vehicles, liability and perils', () => {
  const article = findPublishedArticle('osaka-garage-house-insurance-checklist');
  assert.ok(article);
  assert.equal(article.publishedAt, '2026-11-30');
  assert.ok(article.title.includes('保険は何を確認する？'));
  assert.equal(article.checklist?.length, 10);
  assert.ok(article.sections.length >= 7);
  const table = article.sections[0].table;
  assert.ok(table);
  assert.equal(table.rows.length, 5);
  for (const row of table.rows) assert.equal(row.length, table.headers.length);
  const body = article.sections.flatMap(section => section.paragraphs).join('\n');
  assert.ok(body.includes('建物と家財を別々に契約'));
  assert.ok(body.includes('自動車は保険の対象にならない'));
  assert.ok(body.includes('借家人賠償責任'));
  assert.ok(body.includes('個人賠償責任'));
  assert.ok(body.includes('補償の確定、保険金支払い'));
  assert.ok(!body.includes('ガレージ幅'));
  assert.ok(!body.includes('ガレージ奥行'));
  assert.ok(article.image && existsSync(`public${article.image}`));
  assert.ok(article.imageCaption?.includes('実在物件・車両・保険証券・事故現場の写真ではありません'));
  const png = readFileSync(`public${article.image}`);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 150_000);
  assert.equal(article.sources?.length, 6);
  for (const source of article.sources ?? []) {
    assert.ok(['www.fsa.go.jp', 'www.sonpo.or.jp', 'soudanguide.sonpo.or.jp', 'www.mlit.go.jp'].includes(new URL(source.url).hostname));
    assert.equal(source.checkedAt, article.updatedAt);
  }
  assert.equal(article.relatedSlugs?.length, 2);
  for (const slug of article.relatedSlugs ?? []) assert.ok(findPublishedArticle(slug));
});
