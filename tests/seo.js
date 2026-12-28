'use strict';

require('./analytics');

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { inject, validate } = require('../scripts/inject-seo');
const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'seo.config.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
validate(cfg, 'G-PG79WZK8QY');
assert.ok(source.includes('<!--SEO:HEAD-->'));
assert.ok(source.includes('js/analytics.js'));
const dicts = {};
const i18n = { register(lang, values) { Object.assign(dicts[lang] || (dicts[lang] = {}), values); return i18n; } };
const localeBox = { I18N: i18n };
localeBox.window = localeBox;
localeBox.self = localeBox;
vm.runInNewContext(fs.readFileSync(path.join(root, 'public/js/locales.js'), 'utf8'), localeBox);
const titleKey = source.match(/data-i18n-title="([^"]+)"/)[1];
const descKey = source.match(/<meta\b(?=[^>]*name="description")[^>]*data-i18n-content="([^"]+)"/)[1];
assert.equal(dicts['zh-Hant'][titleKey], cfg.title, '繁中標題必須與 SEO 設定一致');
assert.equal(dicts['zh-Hant'][descKey], cfg.description, '繁中說明必須與 SEO 設定一致');
assert.ok(dicts.en[titleKey] && dicts.en[descKey], '英文 metadata 必須完整');
// 首頁提供自然可讀的遊戲標題與開房方式，不另建誤導或重複的搜尋入口。
assert.match(source, /<h1\b[^>]*id="logo"[^>]*>你畫我猜<\/h1>/, '靜態主選單必須保留可讀的 H1');
const homeNote = source.match(/<p\b[^>]*id="home-note"[^>]*>\s*<span data-i18n="text.338">([^<]*)<\/span>/);
assert.ok(homeNote, '首頁玩法說明必須直接存在於 HTML');
assert.equal(homeNote[1], dicts['zh-Hant']['text.338']);
for (const term of ['免費網頁版', '免下載', '多人連線', '接力模式', '畫圖傳話']) {
  assert.ok((cfg.title + cfg.description).includes(term), 'SEO 文案缺少遊戲特色：' + term);
}
for (const term of ['好友', '邀請連結', '輪流', '3–8 人', '3–5 人']) {
  assert.ok(homeNote[1].includes(term), '首頁玩法說明缺少：' + term);
}
assert.match(source, /<button[^>]*id="b-online"/, '保留經典模式入口');
assert.match(source, /<button[^>]*id="b-relay"/, '保留接力模式入口');
assert.match(source, /<button[^>]*id="b-telephone"/, '保留畫圖傳話入口');
for (const locale of ['zh-Hant', 'zh-Hans', 'en']) {
  assert.ok(dicts[locale]['text.338'] && dicts[locale][titleKey] && dicts[locale][descKey], '三語系首頁說明及 SEO metadata 必須完整');
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'game-seo-'));
try {
  fs.mkdirSync(path.join(temp, 'public'));
  fs.writeFileSync(path.join(temp, 'seo.config.json'), JSON.stringify(cfg), 'utf8');
  fs.writeFileSync(path.join(temp, 'public/index.html'), source, 'utf8');
  inject(temp, {});
  const built = fs.readFileSync(path.join(temp, 'public/index.html'), 'utf8');
  assert.equal((built.match(/name="description"/g) || []).length, 1);
  assert.equal((built.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(built.includes('href="' + cfg.siteUrl + '"'));
  assert.ok(built.includes('property="og:title"'));
  assert.ok(built.includes('name="twitter:card"'));
  const ld = JSON.parse(built.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld.url, cfg.siteUrl);
  /* 接力模式：主頁標題、描述與結構化資料都要提到 */
  assert.ok(built.includes('<title>' + cfg.title + '</title>') && cfg.title.includes('接力模式'), '主頁標題要有接力模式');
  assert.ok(ld.description.includes('接力模式'), '結構化資料描述要有接力模式');
  const gameplay = JSON.parse(fs.readFileSync(path.join(root, 'seo.gameplay.json'), 'utf8'));
  assert.ok(cfg.title.includes('畫圖傳話') && ld.description.includes('畫圖傳話'), '主頁標題與結構化資料要有畫圖傳話');
  assert.doesNotMatch(built + JSON.stringify(gameplay), /(?:畫圖傳話|画图传话|Draw Telephone)\s*[（(]?Beta/i);
  assert.ok(!/你出我畫他猜/.test(built) && !/你出我畫他猜/.test(JSON.stringify(gameplay)), '已取消的你出我畫他猜不能再出現');
  assert.ok(gameplay['zh-Hant'].modes.includes('畫圖傳話') && gameplay['zh-Hans'].modes.includes('画图传话') &&
    gameplay.en.modes.includes('Draw Telephone'), '模式列表三語系都要有畫圖傳話');
  assert.ok(gameplay['zh-Hant'].modes.includes('接力模式') && gameplay['zh-Hans'].modes.includes('接力模式') &&
    gameplay.en.modes.includes('Relay'), '模式列表三語系都要有接力模式');
  if (cfg.ogImage) {
    assert.equal(ld.image, cfg.ogImage);
    assert.equal(ld.thumbnailUrl, cfg.ogImage);
    assert.ok(built.includes('property="og:image" content="' + cfg.ogImage + '"'));
    assert.ok(built.includes('property="og:image:type" content="image/webp"'));
    assert.ok(built.includes('property="og:image:width" content="1200"'));
    assert.ok(built.includes('property="og:image:height" content="675"'));
    assert.ok(built.includes('name="twitter:image" content="' + cfg.ogImage + '"'));
  }
  const sitemap = fs.readFileSync(path.join(temp, 'public/sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, 1);
  assert.ok(sitemap.includes(cfg.siteUrl));
  inject(temp, {});
  assert.equal(fs.readFileSync(path.join(temp, 'public/index.html'), 'utf8'), built, '注入必須可重複執行');
  const bootstrap = built.match(/<script>([\s\S]*?)<\/script>/)[1];
  const local = { location: { hostname: 'localhost' } };
  local.window = local;
  vm.runInNewContext(bootstrap, local);
  assert.equal(local.gtag, undefined, '本機不得初始化 GA');
  fs.writeFileSync(path.join(temp, 'public/index.html'), '<title>test</title>', 'utf8');
  assert.throws(() => inject(temp, {}), /SEO:HEAD/);
  assert.throws(() => validate({ ...cfg, siteUrl: cfg.siteUrl.slice(0, -1) }, 'G-TEST'), /siteUrl/);
  assert.throws(() => validate(cfg, 'bad'), /GA_MEASUREMENT_ID/);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
const calls = [];
const browser = { gtag: (...args) => calls.push(args) };
vm.runInNewContext(fs.readFileSync(path.join(root, 'public/js/analytics.js'), 'utf8'), { window: browser, URL });
browser.GameAnalytics.start({ mode: 'online' }, 'round-1');
browser.GameAnalytics.start({ mode: 'online' }, 'round-1');
browser.GameAnalytics.end({ result: 'win' });
browser.GameAnalytics.end({ result: 'win' });
assert.deepEqual(calls.map(c => c[1]), ['game_start', 'game_end']);
browser.GameAnalytics.start({ mode: 'online' }, 'round-1');
assert.equal(calls.length, 2, '重連快照不得重複開局');
browser.GameAnalytics.start({ mode: 'online' }, 'round-2');
assert.equal(calls.length, 3);
browser.GameAnalytics.roomRequest({ type: 'join', token: 'private-token' });
assert.equal(calls.length, 3, '失敗／尚未確認的加入不得計數');
browser.GameAnalytics.roomResponse('error', false);
browser.GameAnalytics.roomResponse('room', true);
assert.equal(calls.length, 3);
browser.GameAnalytics.roomRequest({ type: 'create', name: 'private-name' });
browser.GameAnalytics.roomResponse('joined', true);
browser.GameAnalytics.roomResponse('room', true);
assert.equal(calls.length, 4, '成功入房只送一次事件');
assert.equal(calls[3][1], 'room_create');
assert.ok(!JSON.stringify(calls).includes('private-'), '事件不得夾帶暱稱或邀請碼');
browser.GameAnalytics.sync('playing', 'spectator-round', { spectator: true });
assert.equal(calls.length, 4, '觀戰不算開局');
browser.GameAnalytics.roomAccepted('join', 'room-a', 'invite_link');
browser.GameAnalytics.roomAccepted('join', 'room-a', 'lobby');
assert.equal(calls.length, 5, '重連同房不得重複加入事件');
browser.GameAnalytics.roomLeft();
browser.GameAnalytics.roomAccepted('join', 'room-a', 'lobby');
assert.equal(calls.length, 6, '離開後重新加入要重新計數');
browser.gtag = () => { throw new Error('blocked'); };
assert.doesNotThrow(() => browser.GameAnalytics.track('room_create'));
delete browser.gtag;
assert.doesNotThrow(() => browser.GameAnalytics.track('room_join'));
console.log('✓ SEO 注入、sitemap、本機隔離與事件去重測試通過');
