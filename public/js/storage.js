/* ===== storage.js — 本機偏好與戰績 =====
 * localStorage 在無痕視窗、封鎖第三方資料的瀏覽器裡可能會丟例外，
 * 所以每一次存取都包 try/catch，失敗就當作「沒有存過」繼續玩。
 */
(function (w) {
  'use strict';

  var KEY = {
    nick: 'dg_nick',
    clientId: 'dg_client',
    tutorialDone: 'dg_tutorial',
    firstStroke: 'dg_first_stroke',
    diff: 'dg_diff',
    category: 'dg_category',
    wordLang: 'dg_word_lang',
    stats: 'dg_stats',
    reduceMotion: 'dg_reduce_motion',
    bigTools: 'dg_big_tools',
    tool: 'dg_tool',
    color: 'dg_color',
    width: 'dg_width',
    recent: 'dg_recent_drawings'
  };
  var RECENT_MAX = 6;
  var RECENT_TEXT_MAX = 300000;   // 單一作品存檔字數上限，太大的不放進瀏覽器（還是可以下載存檔）

  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function getJson(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function setJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function getFlag(k, d) { var v = get(k, null); return v === null ? d : v === '1'; }
  function setFlag(k, v) { set(k, v ? '1' : '0'); }
  function getInt(k, d, lo, hi) {
    var v = parseInt(get(k, ''), 10);
    if (!isFinite(v)) return d;
    return Math.max(lo, Math.min(hi, v));
  }

  /** 這台裝置的身分：重新整理後要靠它回到原本的座位 */
  function clientId() {
    var id = get(KEY.clientId, '');
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = 'c' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      set(KEY.clientId, id);
    }
    return id;
  }

  var EMPTY_STATS = {
    solo: { games: 0, win: 0, correct: 0, drawn: 0, best: 0 },
    online: { games: 0, win: 0, correct: 0, drawn: 0, best: 0 },
    relay: { games: 0, win: 0, correct: 0, drawn: 0, best: 0 },
    telephone: { games: 0, win: 0, correct: 0, drawn: 0, best: 0 }
  };
  var STAT_MODES = ['solo', 'online', 'relay', 'telephone'];

  function stats() {
    var s = getJson(KEY.stats, null);
    if (!s || !s.solo || !s.online) return JSON.parse(JSON.stringify(EMPTY_STATS));
    /* 舊版只有 solo／online 兩欄：缺的模式補成 0（以前的接力局記在 online 裡，分不回來就留著） */
    STAT_MODES.forEach(function (k) { if (!s[k]) s[k] = JSON.parse(JSON.stringify(EMPTY_STATS[k])); });
    return s;
  }

  /**
   * 記一場的結果。
   * @param {'solo'|'online'|'relay'|'telephone'} mode
   * @param {{win:boolean, correct:number, drawn:number, score:number}} result
   */
  function recordGame(mode, result) {
    var s = stats();
    var b = s[STAT_MODES.indexOf(mode) >= 0 ? mode : 'solo'];
    b.games += 1;
    if (result.win) b.win += 1;
    b.correct += Math.max(0, Number(result.correct) || 0);
    b.drawn += Math.max(0, Number(result.drawn) || 0);
    b.best = Math.max(b.best || 0, Math.max(0, Number(result.score) || 0));
    setJson(KEY.stats, s);
    return s;
  }

  /* 沒取名字的人不能全都叫「玩家」——猜題紀錄與席位卡會完全分不出誰是誰。
     第一次要用到名字時，自動配一個「形容詞＋小動物」的可愛暱稱並記起來，
     使用者隨時可以在大廳或設定裡改掉。 */
  var NICK_ADJ = [
    '快樂', '愛睏', '勇敢', '迷糊', '害羞', '貪吃', '安靜', '調皮', '溫柔', '神祕',
    '閃亮', '認真', '悠哉', '熱血', '冷靜', '幸運', '好奇', '努力', '慢吞吞', '急驚風'
  ];
  var NICK_ANIMAL = [
    '小貓', '小狗', '兔子', '企鵝', '狐狸', '水獺', '浣熊', '刺蝟', '海豚', '貓熊',
    '樹懶', '鸚鵡', '松鼠', '山羊', '袋鼠', '海豹', '章魚', '蜜蜂', '烏龜', '羊駝'
  ];
  var NICK_ADJ_HANS = [
    '快乐', '爱困', '勇敢', '迷糊', '害羞', '贪吃', '安静', '调皮', '温柔', '神秘',
    '闪亮', '认真', '悠哉', '热血', '冷静', '幸运', '好奇', '努力', '慢吞吞', '急惊风'
  ];
  var NICK_ANIMAL_HANS = [
    '小猫', '小狗', '兔子', '企鹅', '狐狸', '水獭', '浣熊', '刺猬', '海豚', '猫熊',
    '树懒', '鹦鹉', '松鼠', '山羊', '袋鼠', '海豹', '章鱼', '蜜蜂', '乌龟', '羊驼'
  ];
  function randomNick() {
    if (globalThis.I18N && globalThis.I18N.lang === 'en') return ['Cozy', 'Brave', 'Happy', 'Quick'][Math.floor(Math.random() * 4)] + ' ' + ['Artist', 'Bunny', 'Otter', 'Fox'][Math.floor(Math.random() * 4)];
    if (globalThis.I18N && globalThis.I18N.lang === 'zh-Hans') return NICK_ADJ_HANS[Math.floor(Math.random() * NICK_ADJ_HANS.length)] + NICK_ANIMAL_HANS[Math.floor(Math.random() * NICK_ANIMAL_HANS.length)];
    return NICK_ADJ[Math.floor(Math.random() * NICK_ADJ.length)] +
      NICK_ANIMAL[Math.floor(Math.random() * NICK_ANIMAL.length)];
  }
  /* 舊版沒取名字的人會被伺服器叫做「玩家」／「觀眾」，那不是名字，看到就換掉 */
  var GENERIC_NICKS = ['玩家', '觀眾', '觀戰者', '你'];

  /** 一定拿得到名字：沒有（或還是舊版的通稱）就現配一個並存起來 */
  function ensureNick() {
    var n = get(KEY.nick, '');
    if (n && GENERIC_NICKS.indexOf(n) < 0) return n;
    n = randomNick();
    set(KEY.nick, n);
    return n;
  }

  w.Store = {
    /* 題目語系：第一次用到時跟著當下的介面語系並記下來，之後兩者各自獨立 ——
       改介面語系不會動到題目語系，改題目語系也不會動到介面。 */
    wordLang: function (v) {
      var ok = ['zh-Hant', 'zh-Hans', 'en'];
      if (v === undefined) {
        var saved = get(KEY.wordLang, '');
        if (ok.indexOf(saved) >= 0) return saved;
        var initial = w.I18N && ok.indexOf(w.I18N.lang) >= 0 ? w.I18N.lang : 'zh-Hant';
        set(KEY.wordLang, initial);
        return initial;
      }
      if (ok.indexOf(v) < 0) return this.wordLang();
      set(KEY.wordLang, v);
      return v;
    },
    category: function (v) {
      if (v === undefined) return get(KEY.category, '');
      set(KEY.category, v);
      return v;
    },
    KEY: KEY,
    clientId: clientId,
    nick: function (v) { if (v === undefined) return get(KEY.nick, ''); set(KEY.nick, v); return v; },
    randomNick: randomNick,
    ensureNick: ensureNick,
    /* 單機練習不設限（次數與秒數都吃引擎上限，見 app.js 的 startSolo），
       線上房間的規則存在伺服器上，所以這裡不再需要記練習次數與每題秒數。 */
    diff: function (v) { if (v === undefined) return getInt(KEY.diff, 0, 0, 3); set(KEY.diff, v); return v; },
    tutorialDone: function (v) { if (v === undefined) return getFlag(KEY.tutorialDone, false); setFlag(KEY.tutorialDone, v); return v; },
    /* 第一次輪到自己畫時的「第一筆示範」看過沒（畫了第一筆或按略過就算看過） */
    firstStroke: function (v) { if (v === undefined) return getFlag(KEY.firstStroke, false); setFlag(KEY.firstStroke, v); return v; },
    reduceMotion: function (v) { if (v === undefined) return getFlag(KEY.reduceMotion, false); setFlag(KEY.reduceMotion, v); return v; },
    bigTools: function (v) { if (v === undefined) return getFlag(KEY.bigTools, false); setFlag(KEY.bigTools, v); return v; },
    tool: function (v) { if (v === undefined) return get(KEY.tool, 'pen'); set(KEY.tool, v); return v; },
    color: function (v) { if (v === undefined) return getInt(KEY.color, 0, 0, 31); set(KEY.color, v); return v; },
    width: function (v) { if (v === undefined) return getInt(KEY.width, 1, 0, 3); set(KEY.width, v); return v; },
    stats: stats,
    recordGame: recordGame,
    /* 最近存檔的作品（單機設定頁的縮圖列）：只留最新幾張，同一份內容不重複放 */
    recentDrawings: function () {
      var list = getJson(KEY.recent, []);
      return Array.isArray(list) ? list.filter(function (it) { return it && typeof it.text === 'string'; }).slice(0, RECENT_MAX) : [];
    },
    addRecentDrawing: function (item) {
      if (!item || typeof item.text !== 'string' || item.text.length > RECENT_TEXT_MAX) return false;
      var list = this.recentDrawings().filter(function (it) { return it.text !== item.text; });
      list.unshift({ text: item.text, word: String(item.word || ''), at: item.at || Date.now() });
      setJson(KEY.recent, list.slice(0, RECENT_MAX));
      return true;
    },
    resetDefaults: function () {
      setFlag(KEY.reduceMotion, false);
      setFlag(KEY.bigTools, false);
    }
  };
}(window));
