/* 岡山県版：総括表の最初の画面。「次にすること」を1つ大きく出し、ほかの用事も選べるようにする。
   処理はすべて index.html にある元の機能を呼ぶだけで、数え方・用紙・CSVは変えない。
   元のボタンは「くわしい操作」からそのまま使える */
(function () {
  const STATE_KEY = 'okayama_saishi_2_2_2_3_home_v1'; // 「データをすべて消去」で一緒に消える名前にしている
  const CSS = `
    #ok-home { position: fixed; inset: 0; z-index: 130; overflow-y: auto; overscroll-behavior: contain; background: #f1f5f9; color: #0f172a; font-size: 16px; line-height: 1.6; overflow-wrap: anywhere; }
    #ok-home[hidden] { display: none; }
    #ok-home .hm-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 14px; padding: 12px 16px; background: #0b4f7d; color: #ffffff; }
    #ok-home .hm-head b { font-size: 18px; }
    #ok-home .hm-head a { padding: 8px 0; color: #ffffff; font-size: 15px; }
    #ok-home .hm-body { box-sizing: border-box; max-width: 760px; margin: 0 auto; padding: 14px 14px 40px; }
    #ok-home h1, #ok-home h2 { margin: 18px 0 10px; font-size: 20px; line-height: 1.4; }
    #ok-home h1:focus { outline: none; }
    #ok-home p { margin: 8px 0; }
    #ok-home .hm-box { margin: 0 0 12px; padding: 12px 14px; border: 1.5px solid #cbd5e1; border-radius: 12px; background: #ffffff; }
    #ok-home .hm-sub { color: #334155; font-size: 14px; }
    #ok-home .hm-warn { margin: 8px 0 0; padding: 8px 12px; border-left: 4px solid #d97706; border-radius: 4px; background: #fffbeb; color: #78350f; font-size: 15px; font-weight: 700; }
    #ok-home .hm-next { padding: 14px; border: 3px solid #0369a1; border-radius: 12px; background: #eff6ff; }
    #ok-home .hm-next b { display: block; margin: 0 0 10px; font-size: 20px; line-height: 1.4; }
    #ok-home .hm-next span { color: #0b4f7d; font-size: 14px; font-weight: 700; }
    #ok-home button { font-family: inherit; cursor: pointer; }
    #ok-home button:focus-visible, #ok-home a:focus-visible, #ok-back:focus-visible, .hm-foot button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
    #ok-home .hm-main, .hm-foot .hm-main { display: block; width: 100%; min-height: 54px; padding: 10px 14px; border: 0; border-radius: 10px; background: #0369a1; color: #ffffff; font-size: 18px; font-weight: 700; }
    #ok-home .hm-plain, .hm-foot .hm-plain { display: block; width: 100%; min-height: 48px; margin-top: 10px; padding: 8px 14px; border: 1.5px solid #64748b; border-radius: 10px; background: #ffffff; color: #0f172a; font-size: 16px; font-weight: 700; }
    #ok-home .hm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: 10px; }
    #ok-home .hm-card { min-height: 84px; padding: 12px; border: 1.5px solid #94a3b8; border-radius: 12px; background: #ffffff; color: #0f172a; text-align: left; }
    #ok-home .hm-card b { display: block; font-size: 17px; line-height: 1.4; }
    #ok-home .hm-card small { display: block; margin-top: 3px; color: #334155; font-size: 14px; line-height: 1.4; }
    #ok-home .hm-card:disabled { border-style: dashed; background: #e2e8f0; color: #475569; cursor: default; }
    #ok-home .hm-link { display: block; margin: 20px auto 0; min-height: 44px; padding: 8px; border: 0; background: none; color: #0b4f7d; font-size: 16px; text-decoration: underline; }
    #ok-home .hm-list { margin: 8px 0 0; padding: 0; list-style: none; }
    #ok-home .hm-list li { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 0; border-top: 1px solid #e2e8f0; }
    #ok-home .hm-list button { flex-shrink: 0; min-width: 76px; min-height: 44px; border: 1.5px solid #0369a1; border-radius: 9px; background: #ffffff; color: #0369a1; font-size: 16px; font-weight: 700; }
    #ok-home label { display: block; font-weight: 700; }
    #ok-home input[type="text"] { display: block; box-sizing: border-box; width: 100%; margin: 4px 0 10px; padding: 10px; border: 1px solid #64748b; border-radius: 8px; background: #ffffff; color: #0f172a; font: inherit; }
    .hm-foot { flex-shrink: 0; padding: 10px 14px 14px; border-top: 1px solid #cbd5e1; background: #ffffff; }
    .hm-foot .hm-main:empty { display: none; }
    #stats-drawer[data-view="stats"] section:nth-of-type(4), #stats-drawer[data-view="report"] section:not(:nth-of-type(4)) { display: none; }
    #stats-drawer:not([data-view]) .hm-foot { display: none; }
    #ok-back { min-height: 44px; padding: 8px 14px; border: 0; border-radius: 8px; background: #ffffff; color: #0b4f7d; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
    #ok-edit-tip { display: none; color: #ffffff; font-size: 14px; line-height: 1.5; }
    body.ok-edit #ok-edit-tip { display: block; }
    body.ok-edit .toolbar-left .step-badge, body.ok-edit .toolbar-right .tb-sep, body.ok-edit [aria-label="データ連携と集計"], body.ok-edit .ink-color-group,
    body.ok-edit #btn-guide, body.ok-edit #btn-clear-trigger, body.ok-edit .btn-print, body.ok-edit .btn-help { display: none !important; }
    #csv-drawer:not(.open), #sheets-drawer:not(.open), #stats-drawer:not(.open), #help-drawer:not(.open) { box-shadow: none; }
    body.ok-home-on #toast-notice { top: 12px; right: 76px; bottom: auto; left: 12px; font-size: 15px; }
    @media print { #ok-home { display: none !important; } }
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

  /* 表の中身の目印。集計を見た後や報告した後に記録が変わったら、「次にすること」を戻すために使う */
  function signature() {
    const { rows22, rows23 } = collectSummaryState();
    let hash = 0;
    for (const ch of JSON.stringify([rows22, rows23])) hash = (hash * 31 + ch.codePointAt(0)) | 0;
    return hash;
  }

  const home = el('section');
  home.id = 'ok-home';
  home.setAttribute('aria-label', '総括表の最初の画面');
  const head = el('div', '', 'hm-head');
  const topLink = el('a', '← トップページへ');
  topLink.href = '../';
  head.append(el('b', '総括表　岡山県歯科医師会版【試験版】'), topLink);
  const body = el('div', '', 'hm-body');
  home.append(head, body);
  let screen = 'menu';
  let timer = 0;

  /* 最初の画面が出ている間は、後ろの表とボタンをキーボードでも触れないようにする */
  function setBehind(on) {
    document.body.classList.toggle('ok-home-on', on); // お知らせを、下のボタンに重ならないよう上に出す
    ['toolbar', 'workspace'].forEach(id => { document.getElementById(id).inert = on; });
  }

  function show(name) {
    screen = name;
    setBehind(true);
    document.body.classList.remove('ok-edit');
    home.hidden = false;
    render();
    home.scrollTop = 0;
    const title = body.querySelector('h1');
    if (title) title.focus({ preventScroll: true });
  }

  /* 最初の画面を閉じて、元の画面（表とボタン）を出す */
  function hide(edit) {
    closeEvalPicker();
    setCsvImportMode('append');
    document.body.classList.toggle('ok-edit', !!edit);
    home.hidden = true;
    setBehind(false);
    updateAutoFit();
    fitAllOverlayFields();
    window.scrollTo(0, 0);
    backButton.focus({ preventScroll: true });
  }

  function heading(text) {
    const h = el('h1', text);
    h.tabIndex = -1;
    return h;
  }

  const backToMenu = () => button('← 最初に戻る', () => show('menu'), 'hm-plain');

  function openStats(view) {
    openStatsDrawer();
    const drawer = document.getElementById('stats-drawer');
    drawer.dataset.view = view;
    document.getElementById('stats-drawer-title').textContent = view === 'report' ? '本部に報告する' : '人数と、困っている避難所';
    footMain.textContent = view === 'report' ? '' : '次へ：本部に報告する';
    document.getElementById('stats-drawer-body').scrollTop = 0;
    drawer.querySelector('.csv-drawer-close').focus({ preventScroll: true });
  }

  function chooseCsv(mode) {
    setCsvImportMode(mode);
    triggerCsvFileInput();
  }

  function filterBox() {
    const box = el('div', `今は${getFilteredCsvRecords().length}件だけに絞り込んでいます（全${importedCsvRecords.length}件）。集計も報告も、絞り込んだ分だけになります。`, 'hm-warn');
    box.id = 'hm-filter';
    box.append(button('絞り込みをやめて、全部にする', () => { clearCsvFilter(); applyImportedCsvToTables(false); render(); }, 'hm-plain'));
    return box;
  }

  function renderMenu() {
    const st = computeSummaryStats();
    const has = st.rowCount > 0;
    const saved = readState();
    const sig = has ? signature() : 0;

    const state = el('div', '', 'hm-box');
    state.append(el('b', '今の状態　'), has ? `記録${st.totalRowCount}件・避難所${st.rowCount}か所` : '記録はまだありません');
    if (has && saved.importedAt) state.append(el('div', `最後に取り込んだ日時　${saved.importedAt}`, 'hm-sub'));
    if (has && isCsvFilterActive()) state.append(filterBox());
    if (st.unsureRows.length) state.append(el('div', `どちらが新しいか決めにくい評価が${st.unsureRows.length}か所あります。集計の黄色い注意を見てください。`, 'hm-warn'));

    let step;
    if (!has) step = ['集まった記録を取り込む', '記録を取り込む', () => show('import')];
    else if (saved.reported === sig) step = ['報告は済んでいます。新しい記録が届いたら、追加してください', '記録を追加する', () => show('import')];
    else if (saved.seen === sig) step = ['本部に報告する', '報告文を見る', () => openStats('report')];
    else step = ['人数と、困っている避難所を見る', '集計を見る', () => openStats('stats')];
    const next = el('div', '', 'hm-next');
    next.append(el('span', '次にすること'), el('b', step[0]), button(step[1], step[2], 'hm-main'));

    const grid = el('div', '', 'hm-grid');
    const card = (title, sub, onClick, needsData) => {
      const c = button('', onClick, 'hm-card');
      c.append(el('b', title), el('small', needsData && !has ? '記録を入れると使えます' : sub));
      c.disabled = !!needsData && !has;
      grid.append(c);
    };
    if (has) card('記録を追加する', '各班のCSVを取り込む', () => show('import'));
    card('集計を見る', '人数と、困っている避難所', () => openStats('stats'), true);
    card('本部に報告する', '報告文をコピー・保存', () => openStats('report'), true);
    card('印刷・PDF・Excel', '総括表2-2、2-3', () => show('print'), true);
    if (importedCsvRecords.length) card('D24Hに写す', '見ながら入力する', () => openD24h());
    card('保存する・開く', '名前を付けて残す', () => show('save'));
    card('表を直す', '手で書き足す・直す', () => hide(true));

    const title = heading('ほかにしたいこと');
    body.replaceChildren(state, next, title, grid, button('くわしい操作（すべてのボタン）', () => hide(false), 'hm-link'));
  }

  function renderImport() {
    const n = importedCsvRecords.length;
    const parts = [heading('集まった記録を取り込む'),
      el('p', '各班から届いたCSVファイルを選んでください。いくつでも一度に選べます。'),
      el('p', 'ファイル名の例：JDAT岡山_…_災歯2-1まとめ….csv', 'hm-sub'),
      button('ファイルを選ぶ', () => chooseCsv('append'), 'hm-main')];
    if (n) {
      const box = el('div', '', 'hm-box');
      box.style.marginTop = '14px';
      box.append(el('b', `今、${n}件の記録が入っています`), el('div', '同じ記録をもう一度選んでも、二重には入りません。', 'hm-sub'));
      const list = el('ul', '', 'hm-list');
      importedCsvRecords.forEach(rec => {
        const li = el('li');
        li.append(el('span', rec.shelter_name || '（避難所名が未記入）'), el('span', formatRecordEvalDate(rec), 'hm-sub'));
        list.append(li);
      });
      const details = el('details');
      details.append(el('summary', '入っている避難所を見る'), list);
      details.firstChild.style.cssText = 'padding:10px 0;cursor:pointer';
      box.append(details);
      const next = button('次へ：集計を見る', () => { show('menu'); openStats('stats'); }, 'hm-main');
      parts.push(box);
      if (isCsvFilterActive()) parts.push(filterBox());
      parts.push(next, button('今の記録を消して、別のファイルに入れ替える', () => okAsk(
        `今入っている${n}件と総括表の内容が、次に選ぶファイルの記録に入れ替わります。残したいときは、先に「保存する・開く」で保存してください。`,
        () => chooseCsv('replace'), { title: '入れ替えますか？', yes: 'ファイルを選ぶ', no: 'やめる' }), 'hm-plain'));
    }
    parts.push(button('練習用の見本を入れる（架空の20件）', () => askSample(), 'hm-plain'), backToMenu());
    body.replaceChildren(...parts);
  }

  function printSheet(tab) {
    if (tab !== 'both') switchSummarySheet(tab);
    openPrintModal(); // ファイル名の用意をしてくれるので、開いてすぐ次へ進む
    if (tab === 'both') executeBothSheetsPrint(); else executeCurrentSheetPrint();
  }

  function renderPrint() {
    body.replaceChildren(heading('総括表を印刷・PDFにする'),
      el('p', '選ぶと、印刷の画面が開きます。PDFにするときは、そこで「PDFに保存」を選んでください。用紙はA4の横です。'),
      button('概観版（災歯2-3）', () => printSheet('2-3'), 'hm-main'),
      button('総括表・くわしい版（災歯2-2）', () => printSheet('2-2'), 'hm-plain'),
      button('両方まとめて', () => printSheet('both'), 'hm-plain'),
      el('h2', 'Excelで使う'),
      button('概観版（災歯2-3）をExcel用に保存', () => exportTable23Csv(), 'hm-plain'),
      button('総括表（災歯2-2）をExcel用に保存', () => exportTable22Csv(), 'hm-plain'),
      backToMenu());
  }

  function renderSave() {
    const titleInput = document.getElementById('sheet-save-title-input'); // 元の「シート管理」の保存名欄
    const active = savedSummarySheets.find(s => s.id === activeSavedSheetId);
    const has = computeSummaryStats().rowCount > 0;
    const label = el('label', '名前（空欄なら自動で付きます）');
    const name = el('input');
    name.type = 'text';
    name.id = 'hm-save-name';
    name.placeholder = '例：第1回集計';
    label.append(name);

    const box = el('div', '', 'hm-box');
    box.append(label, button('名前を付けて保存する', () => { titleInput.value = name.value; saveCurrentAsNewSheet(); render(); }, 'hm-main'));
    if (active) box.append(button(`「${active.title}」に上書きする`, () => { titleInput.value = name.value; overwriteActiveSavedSheet(); render(); }, 'hm-plain'));
    box.querySelectorAll('button').forEach(b => { if (!has) b.disabled = true; });

    const open = sheet => {
      const go = () => { loadSavedSheetById(sheet.id); writeState({ importedAt: '' }); show('menu'); };
      if (!has) { go(); return; }
      okAsk('今の内容は、保存してあるものに入れ替わります。残したいときは、先に「名前を付けて保存する」を押してください。', go,
        { title: `「${sheet.title}」を開きますか？`, yes: '開く', no: 'やめる' });
    };
    const list = el('ul', '', 'hm-list');
    savedSummarySheets.forEach(sheet => {
      const li = el('li');
      li.append(el('span', sheet.title), button('開く', () => open(sheet)));
      list.append(li);
    });

    const openFile = () => triggerImportSummaryJson();
    const importFile = () => {
      if (!has) { openFile(); return; }
      okAsk('今の内容は、選んだファイルの内容に入れ替わります。', openFile, { title: 'ファイルから開きますか？', yes: 'ファイルを選ぶ', no: 'やめる' });
    };
    const fileButton = button('渡すファイルを作る', () => { titleInput.value = name.value; exportCurrentSummaryJson(); }, 'hm-plain');
    fileButton.disabled = !has;

    body.replaceChildren(heading('保存する・開く'),
      el('p', '今の内容は、この端末に自動で残っています。「第1回」「第2回」のように分けて残したいときに、名前を付けて保存します。'),
      box, el('h2', `保存したもの（${savedSummarySheets.length}件）`),
      savedSummarySheets.length ? list : el('p', 'まだありません。', 'hm-sub'),
      el('h2', '別の端末とやり取りする'),
      el('p', '作ったファイルは暗号化されません。取り扱いに注意してください。', 'hm-warn'),
      fileButton, button('ファイルから開く', importFile, 'hm-plain'), backToMenu());
  }

  function render() {
    if (screen === 'import') renderImport();
    else if (screen === 'print') renderPrint();
    else if (screen === 'save') renderSave();
    else renderMenu();
  }

  /* 集計画面の下のボタン。最初の画面から開いたときだけ出る */
  const foot = el('div', '', 'hm-foot');
  const footMain = button('', () => openStats('report'), 'hm-main');
  foot.append(footMain, button('← 最初に戻る', () => { closeStatsDrawer(); show('menu'); }, 'hm-plain'));

  const backButton = button('← 最初に戻る', () => show('menu'));
  backButton.id = 'ok-back';
  const tip = el('div', '直したいマスを押して書き込みます。自動で保存されます。');
  tip.id = 'ok-edit-tip';

  /* index.html の元の処理から呼ばれる */
  window.okHome = {
    show, hide,
    statsOpened() { // くわしい操作から開いたときは、元の見出しで全部を出す
      delete document.getElementById('stats-drawer').dataset.view;
      document.getElementById('stats-drawer-title').textContent = '📊 全体集計サマリー ＆ 本部報告文';
      if (computeSummaryStats().rowCount) writeState({ seen: signature() });
    },
    statsClosed() { if (!home.hidden) render(); },
    reported() { writeState({ seen: signature(), reported: signature() }); },
    imported() {
      const d = new Date();
      writeState({ importedAt: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` });
      setCsvImportMode('append');
    },
    opened() { // ファイルから開いた
      writeState({ importedAt: '' });
      if (!home.hidden) show('menu');
    },
    changed() { // 表か取り込んだ記録が変わった。名前を書いている途中の「保存」画面は描き直さない
      if (home.hidden || screen === 'save') return;
      clearTimeout(timer);
      timer = setTimeout(render, 60);
    }
  };

  document.head.append(el('style', CSS));
  document.body.append(home);
  document.getElementById('stats-drawer').append(foot);
  document.querySelector('.toolbar-left').prepend(backButton, tip);
  window.addEventListener('load', () => show('menu'));
})();
