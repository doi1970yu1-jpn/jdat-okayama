/* 岡山県版：アセスメント入力の最初の画面。「次にすること」を1つ大きく出し、ほかの用事も選べるようにする。
   処理はすべて index.html にある元の機能を呼ぶだけで、設問・評価の決まり・用紙・CSVは変えない。
   元のボタンは「くわしい操作」からそのまま使える。見た目の共通部分は ../home.css */
(function () {
  const STATE_KEY = 'okayama_saishi_2_1_home_v1'; // 「データをすべて消去」で一緒に消える名前にしている
  const SAMPLE_NAME = '〇〇市立中央小学校 体育館'; // fillSampleData() の避難所名
  const EVALS = ['eval_s1', 'eval_s2', 'eval_s3', 'eval_s4', 'eval_s5'];
  const BEHIND = ['toolbar', 'easy-form-container', 'preview-auto-eval-bar', 'workspace', 'privacy-note'];
  const CSS = `
    #ok-home { z-index: 80; }
    #ok-home .hm-list .hm-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
    #ok-home .hm-list li { flex-wrap: wrap; }
    #ok-home .hm-list li > span { flex: 1 1 9em; min-width: 0; }
    #ok-home .hm-list li small { display: block; color: #334155; font-size: 14px; }
    #ok-home .hm-list button { padding: 6px 12px; }
    #ok-home .hm-list button.hm-gray { border-color: #64748b; color: #0f172a; }
    #ok-home .ok-size { margin-top: 20px; }
    #step4-drawer:not(.open), #sheets-drawer:not(.open), #help-drawer:not(.open), #step5-drawer:not(.open) { box-shadow: none; }
    /* 印刷・PDFの画面も、最初の画面に合わせて白い背景と大きな文字にする（元は style 属性で色が付いているため !important） */
    .pdf-guide-modal { background: #f1f5f9; color: #0f172a; border-color: #94a3b8; }
    .pdf-guide-modal .drawer-header { background: #0b4f7d; }
    .pdf-guide-modal .drawer-title { color: #ffffff; font-size: 18px; }
    .pdf-guide-modal .drawer-close { width: 46px; height: 46px; background: #ffffff; color: #0f172a; font-size: 24px; }
    .pdf-guide-modal .pdf-guide-body { background: #f1f5f9; }
    .pdf-guide-modal .pdf-option-card { background: #ffffff; border-color: #cbd5e1; }
    .pdf-guide-modal .pdf-option-title { color: #0b4f7d; font-size: 17px; }
    .pdf-guide-modal .pdf-option-badge { display: none; }
    .pdf-guide-modal .pdf-guide-body div { color: #1e293b !important; }
    .pdf-guide-modal .pdf-guide-body .pdf-option-title { color: #0b4f7d !important; }
    .pdf-guide-modal .pdf-guide-body [style], .pdf-guide-modal .pdf-guide-steps { font-size: 14.5px !important; line-height: 1.6; }
    .pdf-guide-modal .pdf-guide-steps, .pdf-guide-modal .pdf-guide-filename { background: #f8fafc; border-color: #cbd5e1; overflow-wrap: anywhere; }
    .pdf-guide-modal .d-btn { min-height: 50px; font-size: 16px; }
    .pdf-guide-modal .pdf-guide-footer { background: #ffffff; border-color: #cbd5e1; }
    .pdf-guide-modal .pdf-guide-footer .btn-sub { min-height: 46px; padding: 8px 20px; background: #ffffff; border: 1.5px solid #64748b; color: #0f172a; font-size: 16px; }
    #ok-back { flex-shrink: 0; }
    #ok-edit-tip, #ok-done { display: none; }
    body.ok-edit #ok-edit-tip { display: block; color: #ffffff; font-size: 14px; line-height: 1.5; }
    body.ok-edit #ok-done { display: inline-flex; }
    body.ok-edit .toolbar-inner { flex-flow: row wrap; align-items: center; justify-content: flex-start; gap: 6px 10px; }
    body.ok-edit .mobile-quick-bar { flex: 1 1 0; width: auto; }
    body.ok-edit .ef-sticky-actions .ef-act-btn { min-height: 48px; }
    body.ok-edit .toolbar-title, body.ok-edit .toolbar-right, body.ok-edit .mobile-brand, body.ok-edit .mobile-quick-actions,
    body.ok-edit #ef-card-plan, body.ok-edit .ef-top-banner, body.ok-edit .ef-act-btn.check { display: none !important; }
  `;

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, onClick, className) {
    const b = el('button', text, className);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function readState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; } catch (e) { return {}; }
  }

  function writeState(change) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ ...readState(), ...change })); } catch (e) { /* 保存できなくても使える */ }
  }

  /* 保存した全シートの目印。渡すファイルを作った後に書き足したら、「次にすること」を戻すために使う */
  function signature() {
    let hash = 0;
    for (const ch of savedSheets.map(s => sheetContentKey(s.state)).sort().join('\n')) hash = (hash * 31 + ch.codePointAt(0)) | 0;
    return hash;
  }

  const fieldsOf = state => (state && state.fields) || {};
  const nameOf = state => fieldsOf(state).shelter_name || '（避難所名が未記入）';
  const rated = state => EVALS.filter(k => state && state.groups && state.groups[k]).length;
  const finished = state => rated(state) === EVALS.length && !!fieldsOf(state).shelter_name && !!fieldsOf(state).municipality;

  /* 練習用の見本が入ったままか。本部に渡すファイルに混ざらないよう、自動では保存しない */
  const isPractice = state => !activeSheetId && fieldsOf(state).shelter_name === SAMPLE_NAME;

  const home = el('section');
  home.id = 'ok-home';
  home.setAttribute('aria-label', 'アセスメント入力の最初の画面');
  const head = el('div', '', 'hm-head');
  const topLink = el('a', '← トップページへ');
  topLink.href = '../';
  head.append(el('b', 'アセスメント入力　岡山県歯科医師会版【試験版】'), topLink);
  const body = el('div', '', 'hm-body');
  home.append(head, body);
  let screen = 'menu';
  let timer = 0;

  /* 最初の画面が出ている間は、後ろの入力欄とボタンをキーボードでも触れないようにする */
  function setBehind(on) {
    document.body.classList.toggle('ok-home-on', on); // お知らせを、下のボタンに重ならないよう上に出す
    BEHIND.forEach(id => { document.getElementById(id).inert = on; });
  }

  function show(name) {
    hideFloatingRichBar();
    closeMobileMenu();
    if (document.body.classList.contains('ok-edit') && !isPractice(collectSheetState())) keepCurrentSheet();
    screen = name;
    document.body.classList.remove('ok-edit');
    home.hidden = false;
    setBehind(true);
    render();
    home.scrollTop = 0;
    const title = body.querySelector('h1');
    if (title) title.focus({ preventScroll: true });
  }

  /* 最初の画面を閉じて、元の画面を出す。edit のときは、書くのに要るボタンだけにする */
  function hide(edit) {
    document.body.classList.toggle('ok-edit', !!edit);
    home.hidden = true;
    setBehind(false);
    if (edit) setViewMode('form'); else { updateAutoFit(); fitAllFields(); }
    window.scrollTo(0, 0);
    backButton.focus({ preventScroll: true });
  }

  /* 見本が残っていれば片付けてから、書く画面で run を行う */
  function write(run) {
    if (isPractice(collectSheetState())) clearAllFields();
    hide(true);
    if (run) run();
  }

  function heading(text) {
    const h = el('h1', text);
    h.tabIndex = -1;
    return h;
  }

  const backToMenu = () => button('← 最初に戻る', () => show('menu'), 'hm-plain');
  const pickPlaces = () => { show('places'); openPicker('plan'); };

  function row(title, sub, buttons) {
    const li = el('li');
    const text = el('span');
    text.append(el('b', title), el('small', sub));
    const acts = el('div', '', 'hm-acts');
    acts.append(...buttons);
    li.append(text, acts);
    return li;
  }

  function nextStep(cur, saved, plan) {
    if (cur && !finished(cur)) return [`「${nameOf(cur)}」の続きを書く`, '続きを書く', () => write()];
    if (!readAuthors().current && !saved.skipAuthor) return ['はじめに、記入者（自分）を登録する', '記入者を登録する', () => openAuthorDialog()];
    const half = plan.find(it => { const s = planSheet(it); return s && !finished(s.state); });
    if (half) return [`「${half.name}」の続きを書く`, '続きを書く', () => write(() => startPlan(half.id))];
    const todo = plan.find(it => !planSheet(it));
    if (todo) return [`「${todo.name}」で書き始める`, '書き始める', () => write(() => startPlan(todo.id))];
    if (!savedSheets.length && !cur) return ['行く避難所を選ぶ', '避難所を選ぶ', pickPlaces];
    if (saved.sent !== signature() || (cur && !activeSheetId)) return ['書いた記録を本部に渡す', '本部に渡す', () => show('send')];
    return ['本部に渡すファイルは作ってあります。次に行く避難所があれば、選んでください', '避難所を選ぶ', pickPlaces];
  }

  function renderMenu() {
    const now = collectSheetState();
    const practice = isPractice(now);
    const cur = hasAnyInput() && !practice ? now : null;
    const saved = readState();
    const plan = readPlan();
    const left = plan.filter(it => !planSheet(it)).length;
    const author = readAuthors();
    const me = author.list.find(a => a.id === author.current);
    const count = savedSheets.length + (cur && !activeSheetId ? 1 : 0);

    const state = el('div', '', 'hm-box');
    state.append(el('b', '今の状態　'), count ? `書いた記録${count}件` : '記録はまだありません');
    if (left) state.append(`・これから行く所${left}か所`);
    state.append(el('div', `記入者　${me ? me.name : '未登録'}`, 'hm-sub'));
    if (saved.sentAt && count) state.append(el('div', `最後に本部用のファイルを作った日時　${saved.sentAt}`, 'hm-sub'));
    if (practice) {
      const box = el('div', '練習用の見本が入っています。本部に渡すファイルには入りません。', 'hm-warn');
      box.append(button('見本を消す', () => { clearAllFields(); render(); }, 'hm-plain'));
      state.append(box);
    }

    const step = nextStep(cur, saved, plan);
    const next = el('div', '', 'hm-next');
    next.append(el('span', '次にすること'), el('b', step[0]), button(step[1], step[2], 'hm-main'));
    if (step[1] === '記入者を登録する') next.append(button('あとで登録する', () => { writeState({ skipAuthor: true }); render(); }, 'hm-plain'));

    const grid = el('div', '', 'hm-grid');
    const card = (title, sub, onClick, off) => {
      const c = button('', onClick, 'hm-card');
      c.append(el('b', title), el('small', off || sub));
      c.disabled = !!off;
      grid.append(c);
    };
    const none = !count && '記録を書くと使えます';
    const noCur = !cur && !practice && '避難所を開くと使えます';
    card('避難所を選ぶ', '行く所を決めて書き始める', () => show('places'));
    card('書いた記録を見る・直す', 'もう一度評価するときも', () => show('sheets'), none);
    card('書きもれを確かめる', nameOf(now), () => show('check'), noCur);
    card('本部に渡す', '集計用のファイルを作る', () => show('send'), none);
    card('印刷・PDF', nameOf(now), () => handlePdfExportClick(), noCur);
    card('D24Hに写す', '見ながら入力する', () => openD24h(), !count && !practice && '記録を書くと使えます');
    card('次のチームに引き継ぐ', '全部の記録を渡す・受け取る', () => show('handover'));
    card('記入者を登録・変える', me ? me.name : '未登録', () => openAuthorDialog());
    card('練習する', '架空の見本で試す', () => {
      if (!practice && !keepCurrentSheet()) return;
      hide(true);
      fillSampleData();
    });

    const title = heading('ほかにしたいこと');
    body.replaceChildren(el('p', 'こちらは富山県歯科医師会様のプロトタイプを元にしています', 'hm-by'), el('p', '試験中です。架空のデータだけを入力してください。', 'hm-warn'),
      state, next, title, grid, button('くわしい操作（すべてのボタン）', () => hide(false), 'hm-link'), sizeBox);
    state.style.marginTop = '12px';
  }

  function renderPlaces() {
    const plan = readPlan();
    const list = el('ul', '', 'hm-list');
    plan.forEach(it => {
      const s = planSheet(it);
      const go = button(s ? '開く' : '書き始める', () => write(() => startPlan(it.id)));
      const del = button('外す', () => okAsk(`「${it.name}」を、行く避難所から外します。書いた記録は残ります。`, () => {
        if (okWrite(PLAN_KEY, readPlan().filter(x => x.id !== it.id))) renderPlan();
        render();
      }, { title: '外しますか？', yes: '外す', no: 'やめる' }), 'hm-gray');
      const status = !s ? 'まだ' : finished(s.state) ? '書き終わり' : `途中（評価 ${rated(s.state)}/5）`;
      list.append(row(it.name, `${it.muni}　${status}`, [del, go]));
    });
    body.replaceChildren(heading('避難所を選ぶ'),
      el('p', '行く避難所を選んでおくと、名前・市町村・日時・記入者が自動で入ります。'),
      button(plan.length ? '避難所を加える' : '避難所の一覧から選ぶ', () => openPicker('plan'), plan.length ? 'hm-plain' : 'hm-main'),
      el('h2', `行く避難所（${plan.length}か所）`),
      plan.length ? list : el('p', 'まだありません。', 'hm-sub'),
      button('避難所を決めずに、白紙から書く', () => {
        if (!isPractice(collectSheetState()) && !keepCurrentSheet()) return;
        write(() => { clearAllFields(); fillCurrentDateTime(); fillAuthor(true); });
      }, 'hm-plain'), backToMenu());
  }

  function renderSheets() {
    if (hasAnyInput() && !activeSheetId && !isPractice(collectSheetState())) keepCurrentSheet();
    const list = el('ul', '', 'hm-list');
    savedSheets.forEach(s => {
      const f = fieldsOf(s.state);
      const day = f.eval_month && f.eval_day ? `${f.eval_month}/${f.eval_day}` : '日付なし';
      list.append(row(nameOf(s.state), `${f.municipality || '市町村が未記入'}　${day}　${finished(s.state) ? '書き終わり' : `途中（評価 ${rated(s.state)}/5）`}`, [
        button('消す', () => okAsk(`「${nameOf(s.state)}」の記録を消します。元には戻せません。`, () => { confirmDeleteSheet(s.id); render(); }), 'hm-gray'),
        button('もう一度評価', () => write(() => { reevaluateSheet(s.id); fillAuthor(true); }), 'hm-gray'),
        button('開く', () => write(() => switchToSheet(s.id)))
      ]));
    });
    body.replaceChildren(heading(`書いた記録（${savedSheets.length}件）`),
      el('p', '同じ避難所に後日また行ったときは「もう一度評価」を押してください。前の記録は残ります。'),
      savedSheets.length ? list : el('p', 'まだありません。', 'hm-sub'), backToMenu());
  }

  function renderCheck() {
    const now = collectSheetState();
    const { issues } = analyzeSheetState(now);
    const parts = [heading('書きもれを確かめる'), el('p', nameOf(now))];
    if (issues.length) {
      const list = el('ul', '', 'hm-list');
      issues.forEach(it => {
        const li = el('li');
        li.append(el('span', it.text.replace('の右列「評価」が未選択です', 'の評価が未選択です')), button('書く', () => { hide(true); focusCheckTarget(it.selector); }));
        list.append(li);
      });
      parts.push(el('p', `${issues.length}か所あります。分からない所は、そのままでもかまいません。`, 'hm-warn'), list);
    } else {
      parts.push(el('p', '書きもれはありません。', 'hm-box'));
    }
    const done = backToMenu();
    done.textContent = 'これで終わる（最初に戻る）';
    done.className = issues.length ? 'hm-plain' : 'hm-main';
    parts.push(done, button('書く画面に戻る', () => hide(true), 'hm-plain'));
    body.replaceChildren(...parts);
  }

  /* 一覧にまだ入っていない書きかけも、忘れずに入れてから書き出す */
  function exportAll(noContacts) {
    if (!isPractice(collectSheetState()) && !keepCurrentSheet()) return;
    exportAllSheetsCsv(noContacts);
    render();
  }

  function renderSend() {
    const now = collectSheetState();
    const half = savedSheets.filter(s => !finished(s.state)).length;
    const parts = [heading('本部に渡す'),
      el('p', '書いた記録を全部まとめて、集計用のファイル（CSV）を1つ作ります。作った後に、渡し方が出ます。')];
    if (half) parts.push(el('p', `書きかけの記録が${half}件あります。そのままでも渡せます。`, 'hm-warn'));
    parts.push(button('ファイルを作る（氏名・連絡先なし）', () => exportAll(true), 'hm-main'),
      el('p', '特記事項などの文章はそのまま入ります。', 'hm-sub'),
      button('氏名・連絡先も入れて作る', () => exportAll(false), 'hm-plain'));
    if (hasAnyInput() && !isPractice(now)) {
      parts.push(el('h2', '文で送る'), el('p', `「${nameOf(now)}」の内容を文にします。メールなどに貼り付けられます。`),
        el('p', '記入者の氏名・連絡先と、避難所の連絡先が入ります。', 'hm-warn'),
        button('報告文をコピーする', () => { refreshSummary(false); copySummaryText(); }, 'hm-plain'));
    }
    parts.push(backToMenu());
    body.replaceChildren(...parts);
  }

  function renderHandover() {
    const make = button('渡すファイルを作る', async () => {
      if (isPractice(collectSheetState())) clearAllFields();
      await exportHandoverFile();
    }, 'hm-main');
    make.disabled = !savedSheets.length && (!hasAnyInput() || isPractice(collectSheetState()));
    body.replaceChildren(heading('次のチームに引き継ぐ'),
      el('h2', '渡す'),
      el('p', '全部の記録を、パスワード付きのファイルにします。パスワードは、電話など別の方法で伝えてください。'),
      make,
      el('h2', '受け取る'),
      el('p', '前のチームのファイルを選びます。今ある記録は消えません。'),
      button('ファイルを読み込む', () => {
        if (isPractice(collectSheetState())) clearAllFields();
        triggerJsonImport();
      }, 'hm-plain'),
      el('h2', '活動が終わったら'),
      el('p', '本部が受け取ったことを確かめてから、この端末の記録を消します。'),
      button('この端末の記録をすべて消す', () => openWipeDialog(), 'hm-plain'), backToMenu());
  }

  function render() {
    ({ places: renderPlaces, sheets: renderSheets, check: renderCheck, send: renderSend, handover: renderHandover }[screen] || renderMenu)();
  }

  function changed() {
    if (home.hidden) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (!home.hidden) render(); }, 60);
  }

  const backButton = button('← 最初に戻る', () => show('menu'));
  backButton.id = 'ok-back';
  const tip = el('div', '書いた内容は、この端末に自動で保存されます。');
  tip.id = 'ok-edit-tip';
  const doneButton = button('書き終わった', () => show('check'), 'ef-act-btn preview');
  doneButton.id = 'ok-done';

  /* index.html の元の処理から呼ばれる */
  window.okHome = {
    show, hide, changed,
    sent() { // 本部に渡すファイルを作った
      const d = new Date();
      writeState({ sent: signature(), sentAt: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` });
      changed();
    }
  };

  document.head.append(el('style', CSS));
  document.body.append(home);
  const sizeBox = el('div'); // 文字の大きさのボタンは index.html の処理がここに入れる
  sizeBox.className = 'hm-size';
  body.append(sizeBox);
  document.querySelector('.toolbar-inner').prepend(backButton);
  document.querySelector('.ef-stack').prepend(tip);
  document.querySelector('.ef-sticky-actions').prepend(doneButton);
  ['pick-dialog', 'author-dialog', 'pass-dialog'].forEach(id => document.getElementById(id).addEventListener('close', changed));
  window.addEventListener('load', () => show('menu'));
})();
