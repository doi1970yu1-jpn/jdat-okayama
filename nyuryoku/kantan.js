/* 岡山県版：アセスメント入力の「かんたん」モード。1画面に1問ずつ出し、聞き方・見る所・迷ったときの選び方を添える。
   答えは index.html の元の入力欄とボタンにそのまま入れるので、設問・選択肢・自動評価・用紙・CSV は元と同じ。
   聞き方などの文は岡山県版の案（監修前）。直すときは PAGES を書き換える。
   PAGES の say・model は練習用の架空の話と見本の答え（index.html の fillSampleData() と同じ内容にしている） */
(function () {
  const SECTIONS = ['はじめに', '人数', '調べ方と記入者', '歯科にかかれるか', '水と場所', '歯みがきの用具', '歯みがき・介助', '困っている方', '伝えること'];
  const STOCK_TIP = '見た印象で、おおまかに選んでかまいません。残りの数が分かれば、あとの「特記事項」に書けます。';
  const DOING_TIP = '全員に聞かなくてかまいません。見聞きした印象で、おおまかに選んでください。';
  const COUNT_TIP = '同じ方が重なるときは、それぞれの質問に数えてください。人数はだいたいでかまいません。';
  const MARKS = {
    eval_s1: { '◎': 'ほぼいつでも可能', '○': '3日に1回は可能', '△': '週に1回以下・困難', '×': '不可能', '－': '不明' },
    eval_s2: { '◎': '不自由ない', '○': 'おおむねあるが制限あり', '△': '特定用途・短時間のみ', '×': 'ない・使えない', '－': '不明' },
    eval_s3: { '◎': '避難者の90％以上', '○': '避難者の70～90％', '△': '避難者の40～70％', '×': '避難者の40％以下', '－': '不明' },
    eval_s4: { '◎': '避難者の90％以上', '○': '避難者の70～90％', '△': '避難者の40～70％', '×': '避難者の40％以下', '－': '不明' },
    eval_s5: { '◎': '90％以上が問題なし', '○': '問題なしが70～90％', '△': '問題なしが40～70％', '×': '問題なしが40％以下', '－': '不明' }
  };
  /* s:区分  k:入力欄の名前  t:質問  form:用紙での名前  who:だれに  ask:聞き方の例  see:見る所  tip:迷ったとき */
  const PAGES = [
    { s: 0, type: 'place', k: 'shelter_name', t: 'この避難所で合っていますか？', form: '避難所等の名称・市町村名・連絡先' },
    { s: 0, type: 'when', k: 'eval_year', t: '調べた日時はこれでよいですか？', form: '評価年月日・時間' },
    { s: 1, type: 'num', k: 'evacuee_total', t: '避難している方は、全部で何人ですか？', form: '避難者等の人数（登録人数）', who: '責任者に聞く', ask: '「名簿に載っている方は、全部で何人ですか」', tip: '夜だけ泊まる方も入れた、名簿の人数です。', say: '責任者「名簿では120人です」', model: '120' },
    { s: 1, type: 'bd', k: 'bd_a', t: '小学校に入る前のお子さんは何人ですか？', form: '内訳a 乳幼児（就学前）', who: '責任者に聞く', ask: '「小さなお子さんは、だいたい何人いますか」', say: '責任者「8人くらいかな」', model: '8' },
    { s: 1, type: 'bd', k: 'bd_b', t: '妊娠中の方は何人ですか？', form: '内訳b 妊婦', who: '責任者に聞く', ask: '「妊娠中の方はいますか」', say: '責任者「2人います」', model: '2' },
    { s: 1, type: 'bd', k: 'bd_c', t: '75歳以上の方は何人ですか？', form: '内訳c 高齢者（75歳以上）', who: '責任者に聞く', ask: '「75歳以上の方は、だいたい何人ですか」', tip: '人数が分からないときは、「全体の何％くらい」でもかまいません。', say: '責任者「45人くらいです」', model: '45' },
    { s: 1, type: 'bd', k: 'bd_d', t: '障がいや介護の必要な方は何人ですか？', form: '内訳d 障がい児者・要介護者', who: '責任者に聞く', ask: '「お手伝いや介護が必要な方は、何人くらいですか」', say: '責任者「12人ほどです」', model: '12' },
    { s: 1, type: 'num', k: 'present_count', t: 'いま、ここにいる方は何人くらいですか？', form: '評価時に在所していた避難者等数（概数）', see: '見渡して、だいたいの人数を数えます。', tip: '昼は仕事や片付けで出ている方がいるので、名簿より少ないことがあります。', say: '見渡すと、85人くらいいます', model: '85' },
    { s: 2, type: 'info', k: 'info_1', t: 'どうやって調べましたか？', form: '情報収集法（複数選択可）', tip: 'あてはまるものを全部押してください。', say: '責任者と、避難者10人ほどから話を聞き、洗面所も見ました', model: '責任者等・避難者等からの聞き取り、現場の観察' },
    { s: 2, type: 'author', k: 'author_name', t: '記入する人はだれですか？', form: '記載者 氏名・所属・職種・連絡先' },
    { s: 3, type: 'pick', k: 'q1', t: '近くに、かかれる歯科はありますか？', form: '1. 受診可能な近隣の歯科診療所・歯科救護所・仮設歯科診療所等', who: '責任者に聞く', ask: '「近くで、いま診てもらえる歯医者さんはありますか」', tip: '開いているか分からないときは「不明」でかまいません。', say: '責任者「近くの歯科医院が、午前だけ開いています」', model: 'a' },
    { s: 3, type: 'pick', k: 'q2', t: '歯科のチームは、回って来ていますか？', form: '2. 巡回歯科チームの訪問', who: '責任者に聞く', ask: '「歯科のチームは来ましたか。来る日は決まっていますか」', tip: '来る日が決まっていれば「定期的」、決まっていなければ「不定期」です。', say: '責任者「先週来てくれました。次の日は決まっていません」', model: 'a2' },
    { s: 3, type: 'note', k: 'note_s1', ev: 'eval_s1', t: '歯科にかかれるかについて、書き足すことはありますか？', form: '特記事項（１）・評価（１）歯科医療の受療機会', tip: '診療所の名前や時間、チームが来る回数など。', say: '近くの歯科医院は午前だけ診療しています' },
    { s: 4, type: 'pick', k: 'q3', t: '歯みがきに使う水は足りていますか？', form: '3. 歯磨き用の水', who: '責任者に聞く・自分で見る', ask: '「歯みがきやうがいの水は、足りていますか」', see: '蛇口から水が出るか、給水の水があるか。', say: '責任者「給水車が来るので、だいたい足りています」', model: 'b' },
    { s: 4, type: 'pick', k: 'q4', t: '歯みがきをする場所は足りていますか？', form: '4. 歯磨き等の場所', who: '自分で見る', ask: '「歯みがきは、どこでしていますか」', see: '洗面所の数、行列、足の悪い方も行ける所か。', say: '洗面台は2つだけで、朝は行列になるそうです', model: 'c' },
    { s: 4, type: 'note', k: 'note_s2', ev: 'eval_s2', t: '水や場所について、書き足すことはありますか？', form: '特記事項（２）・評価（２）うがい水 and/or 洗面所', tip: '何がどう足りないか。', say: '洗面台が混み合い、高齢の方が使いにくいようです' },
    { s: 5, type: 'pick', k: 'q5', t: '大人の歯ブラシは足りていますか？', form: '5. 歯ブラシ（成人用）', who: '責任者に聞く・自分で見る', ask: '「歯ブラシがなくて困っている方はいますか」', see: '物資の置き場に、大人用が残っているか。', tip: STOCK_TIP, say: '大人用は、ほとんどの方に行き渡っています', model: 'b' },
    { s: 5, type: 'pick', k: 'q6', kids: 'bd_a', t: '子どもの歯ブラシは足りていますか？', form: '6. 歯ブラシ（乳幼児用）', who: '責任者に聞く・自分で見る', ask: '「子ども用の歯ブラシはありますか」', see: '物資の置き場に、子ども用があるか。', tip: '乳幼児がいない避難所では「不要」を選びます。', say: '責任者「子ども用は届いていません」', model: 'd' },
    { s: 5, type: 'pick', k: 'q7', t: '歯みがき剤は足りていますか？', form: '7. 歯磨き剤', who: '責任者に聞く・自分で見る', ask: '「歯みがき粉は足りていますか」', see: '物資の置き場に残っているか。', tip: STOCK_TIP, say: '歯みがき剤は、だいたい足りています', model: 'b' },
    { s: 5, type: 'pick', k: 'q8', t: 'うがい用のコップは足りていますか？', form: '8. うがい用コップ', who: '責任者に聞く・自分で見る', ask: '「うがいに使うコップは、一人ずつありますか」', see: '紙コップなどが残っているか。', tip: STOCK_TIP, say: '紙コップが、少なくなってきています', model: 'c' },
    { s: 5, type: 'pick', k: 'q9', t: '入れ歯を洗う薬は足りていますか？', form: '9. 義歯洗浄剤', who: '責任者に聞く・自分で見る', ask: '「入れ歯の洗浄剤はありますか」', see: '物資の置き場にあるか。', tip: '入れ歯の方がいない避難所では「不要」を選びます。', say: '責任者「入れ歯の洗浄剤は、ありません」', model: 'd' },
    { s: 5, type: 'pick', k: 'q10', t: '入れ歯を入れるケースは足りていますか？', form: '10. 義歯ケース', who: '責任者に聞く・自分で見る', ask: '「寝るとき、入れ歯はどこに置いていますか」', see: '物資の置き場にあるか。', tip: '入れ歯の方がいない避難所では「不要」を選びます。', say: '入れ歯を、ティッシュに包んでいる方がいます。ケースはありません', model: 'd' },
    { s: 5, type: 'note', k: 'note_s3', ev: 'eval_s3', t: '用具について、書き足すことはありますか？', form: '特記事項（３）・評価（３）清掃用具・義歯用品の確保割合', tip: '足りない物のだいたいの数や、今日渡した物。', say: '入れ歯のケースと洗浄剤が30個ずつ、子ども用の歯ブラシが15本足りません' },
    { s: 6, type: 'pick', k: 'q11', t: 'みなさん、歯みがきをしていますか？', form: '11. 歯みがき', who: '避難者・責任者に聞く', ask: '「歯みがきは、できていますか」', tip: DOING_TIP, say: '聞いた方の多くは、1日1回はみがいています', model: 'b' },
    { s: 6, type: 'pick', k: 'q12', t: '入れ歯の方は、入れ歯を洗っていますか？', form: '12. 義歯清掃', who: '避難者に聞く', ask: '「入れ歯は、外して洗えていますか」', tip: '入れ歯の方がいないときの選択肢は、用紙にありません。どう書くかは本部に確かめてください。', say: '人目が気になって、外して洗っていない方が多いようです', model: 'c' },
    { s: 6, type: 'pick', k: 'q13', kids: 'bd_a', t: '小さなお子さんの歯みがきを、大人が手伝っていますか？', form: '13. 乳幼児の介助', who: '保護者に聞く', ask: '「お子さんの仕上げみがきは、できていますか」', tip: '乳幼児がいない避難所では「不要」を選びます。', say: '保護者「仕上げみがきは、だいたいしています」', model: 'b' },
    { s: 6, type: 'pick', k: 'q14', kids: 'bd_d', t: '介護の必要な方の口の手入れを、だれかが手伝っていますか？', form: '14. 障害児者・要介護者の介助', who: '家族・介助する人に聞く', ask: '「歯みがきや入れ歯の手入れは、だれが手伝っていますか」', tip: 'あてはまる方がいない避難所では「不要」を選びます。', say: '家族「手が回らず、あまりできていません」', model: 'c' },
    { s: 6, type: 'note', k: 'note_s4', ev: 'eval_s4', t: '歯みがきや介助について、書き足すことはありますか？', form: '特記事項（４）・評価（４）歯や義歯の清掃・介助の確保割合', say: '夜も入れ歯を外せない方が、何人かいます' },
    { s: 7, type: 'pick', k: 'q15', num: 'q16_num', urgent: true, t: '歯や口に、痛みのある方はいますか？', form: '15. 痛みがある者・16. 人数', who: '避難者・責任者に聞く', ask: '「歯や口が痛い方はいませんか」', tip: COUNT_TIP, say: '3人の方が「歯が痛い」と話しました', model: 'a', modelNum: '3' },
    { s: 7, type: 'pick', k: 'q17', num: 'q18_num', t: '入れ歯をなくした方、壊れた方はいますか？', form: '17. 義歯紛失や義歯破折・18. 人数', who: '避難者・責任者に聞く', ask: '「入れ歯をなくした方、割れた方はいませんか」', tip: '「合わない」「ゆるい」だけの方は、ここに数えません。このあとの特記事項で「義歯不適合」を押してください。', say: 'なくした方が2人、割れた方が2人いました', model: 'a', modelNum: '4' },
    { s: 7, type: 'pick', k: 'q19', num: 'q20_num', t: '食べにくい方、飲み込みにくい方はいますか？', form: '19. 食事等で不自由な者（咀嚼や嚥下の機能低下等による）・20. 人数', who: '避難者・責任者に聞く', ask: '「配られた食事は、食べられていますか。むせることはありませんか」', tip: COUNT_TIP, say: '「おにぎりが硬くて食べにくい」という方が5人いました', model: 'a', modelNum: '5' },
    { s: 7, type: 'note', k: 'note_s5', ev: 'eval_s5', t: '困っている方について、書き足すことはありますか？', form: '特記事項（５）・評価（５）痛み、義歯問題、食事不自由', tip: '症状や、その場でした手当て。氏名は書きません。', say: '奥歯が痛い方が1人いて、応急対応をしました' },
    { s: 8, type: 'note', k: 'other_issues', t: 'ほかに伝えることはありますか？', form: 'その他の問題・他チームへの伝達事項', tip: '停電やトイレのこと、保健師さんや次のチームに伝えたいこと。', say: 'やわらかい食事を増やしてほしいと、保健師さんに伝えました' }
  ];
  /* 答えに合いそうな定型文（文は index.html の OKAYAMA_PHRASES と同じもの） */
  const HINTS = [['q1', 'b', '近隣の歯科医院は休診中'], ['q2', 'b', '巡回歯科チームの訪問が必要'], ['q3', 'cd', 'うがい用の水が不足'], ['q5', 'cd', '成人用歯ブラシが不足'],
    ['q6', 'cd', '乳幼児用歯ブラシが不足'], ['q7', 'cd', '歯磨き剤が不足'], ['q8', 'cd', 'コップが不足'], ['q9', 'cd', '義歯洗浄剤が不足'], ['q10', 'cd', '義歯ケースが不足'],
    ['q12', 'cd', '義歯清掃が不十分'], ['q13', 'cd', '口腔ケアの介助が必要'], ['q14', 'cd', '口腔ケアの介助が必要']];

  const CSS = `
    /* 質問と答えが1画面に収まりやすいよう、見出しの帯を隠す。お知らせは下のボタンの上に出す */
    body.ok-easy #ok-home .hm-head { display: none; }
    body.ok-easy #ok-home .hm-body { padding: 4px 14px 0; }
    body.ok-easy #toast-notice { top: auto; right: 12px; bottom: 100px; left: 12px; pointer-events: none; }
    #ok-home .ez-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; }
    #ok-home .ez-top button { min-height: 44px; padding: 4px 0; border: 0; background: none; color: #0b4f7d; font-size: 15px; font-weight: 700; text-decoration: underline; }
    #ok-home .ez-top span { color: #334155; font-size: 14px; font-weight: 700; }
    #ok-home progress { display: block; width: 100%; height: 12px; accent-color: #15803d; }
    #ok-home h1.ez-q { margin: 14px 0 4px; font-size: 23px; line-height: 1.45; }
    #ok-home .ez-form { margin: 0 0 12px; color: #334155; font-size: 14px; }
    #ok-home .ez-help { margin: 0 0 14px; padding: 10px 12px; border-radius: 12px; background: #e0f2fe; font-size: 16px; }
    #ok-home .ez-help div + div { margin-top: 6px; }
    #ok-home .ez-help b { display: inline-block; margin-right: 8px; padding: 0 8px; border-radius: 6px; background: #075985; color: #ffffff; font-size: 14px; }
    #ok-home .ez-say { margin: 0 0 12px; padding: 10px 12px; border: 2px dashed #a16207; border-radius: 12px; background: #fefce8; }
    #ok-home .ez-say b { display: block; color: #713f12; font-size: 14px; }
    #ok-home .ez-opts { display: grid; gap: 10px; }
    #ok-home .hm-warn + .ez-opts { margin-top: 12px; }
    #ok-home .ez-opt { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 8px 14px; border: 2px solid #64748b; border-radius: 12px; background: #ffffff; color: #0f172a; font-size: 18px; font-weight: 700; text-align: left; }
    #ok-home .ez-opt::before { content: ''; flex: none; box-sizing: border-box; width: 24px; height: 24px; border: 2px solid #64748b; border-radius: 50%; }
    #ok-home .ez-opt.box::before { border-radius: 6px; }
    #ok-home .ez-opt[aria-pressed="true"] { border-color: #0369a1; background: #dbeafe; }
    #ok-home .ez-opt[aria-pressed="true"]::before { content: '✓'; border-color: #0369a1; background: #0369a1; color: #ffffff; font-size: 16px; line-height: 20px; text-align: center; }
    #ok-home .ez-opt.soft { border-style: dashed; }
    #ok-home .ez-num { display: flex; align-items: center; gap: 10px; margin: 6px 0 12px; font-size: 20px; font-weight: 700; }
    #ok-home .ez-num input[type="text"] { width: 130px; margin: 0; padding: 10px; font-size: 26px; font-weight: 700; text-align: center; }
    #ok-home .ez-row { display: flex; flex-wrap: wrap; gap: 10px; }
    #ok-home .ez-row > * { flex: 1 1 88px; }
    #ok-home .ez-row .ez-opt { min-height: 50px; }
    #ok-home textarea { display: block; box-sizing: border-box; width: 100%; min-height: 96px; margin: 6px 0 4px; padding: 10px; border: 1px solid #64748b; border-radius: 8px; background: #ffffff; color: #0f172a; font: inherit; font-size: 17px; }
    #ok-home .ez-phr { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 12px; }
    #ok-home .ez-phr button { min-height: 44px; padding: 6px 14px; border: 1.5px solid #0369a1; border-radius: 22px; background: #ffffff; color: #075985; font-size: 16px; font-weight: 700; text-align: left; }
    #ok-home .ez-phr button[aria-pressed="true"] { background: #0369a1; color: #ffffff; }
    #ok-home .ez-mark { display: flex; align-items: center; gap: 12px; }
    #ok-home .ez-mark strong { font-size: 38px; line-height: 1.1; }
    #ok-home details { margin: 14px 0; }
    #ok-home summary { min-height: 44px; box-sizing: border-box; padding: 9px 0; color: #0b4f7d; font-weight: 700; cursor: pointer; }
    #ok-home .ez-jump { display: grid; gap: 6px; }
    #ok-home .ez-jump button { min-height: 44px; padding: 6px 10px; border: 1px solid #94a3b8; border-radius: 8px; background: #ffffff; color: #0f172a; font-size: 15px; text-align: left; }
    #ok-home .ez-jump h2 { margin: 10px 0 0; font-size: 16px; }
    #ok-home .ez-ok { margin: 12px 0; padding: 10px 12px; border-left: 4px solid #15803d; border-radius: 4px; background: #f0fdf4; color: #14532d; font-weight: 700; }
    #ok-home .ez-nav { position: sticky; bottom: 0; z-index: 2; display: flex; gap: 10px; margin: 16px -14px 0; padding: 10px 14px; border-top: 1px solid #cbd5e1; background: #ffffff; }
    #ok-home .ez-nav .hm-plain { flex: 0 0 32%; width: auto; margin: 0; padding: 8px 4px; }
    #ok-home .ez-nav .hm-main, #ok-home .ez-nav .ez-later { flex: 1; width: auto; }
    #ok-home .ez-mode { display: flex; gap: 8px; margin: 12px 0 0; }
    #ok-home .ez-mode button { flex: 1; min-height: 58px; padding: 6px 8px; border: 2px solid #64748b; border-radius: 10px; background: #ffffff; color: #0f172a; font-size: 16px; font-weight: 700; line-height: 1.35; }
    #ok-home .ez-mode button small { display: block; color: #334155; font-size: 14px; font-weight: 400; }
    #ok-home .ez-mode button[aria-pressed="true"] { border-color: #0369a1; background: #dbeafe; }
  `;

  const el = (tag, text = '', className = '') => { const e = document.createElement(tag); e.textContent = text; e.className = className; return e; };
  const button = (text, onClick, className) => { const b = el('button', text, className); b.type = 'button'; b.addEventListener('click', onClick); return b; };
  const state = () => buildCurrentStatePayload();
  const ef = (kind, key, val) => document.querySelector(`#easy-form-container [data-ef-${kind}="${key}"]${val === undefined ? '' : `[data-ef-val="${val}"]`}`);
  const half = v => v.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  const digits = v => half(v).replace(/\D/g, '');
  const filled = v => !!String(v || '').trim();

  /* 元の入力欄へ入れる。欄の連動（曜日・自動評価など）は元の処理がそのまま働く */
  function setText(key, value) {
    const e = ef('field', key);
    if (e.dataset.rich) { setFieldContent(e, value, ''); handleRichEditorInput(e); } else { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  function choose(key, val) { // 元のボタンは、もう一度押すと外れるため、選んであれば押さない
    if (state().groups[key] !== val) ef('group', key, val).click();
  }

  function isAnswered(p, s) {
    const { fields: f, groups: g, checks: c = {} } = s;
    if (p.type === 'note') return true;
    if (p.type === 'place') return filled(f.shelter_name) && filled(f.municipality);
    if (p.type === 'when') return filled(f.eval_year) && filled(f.eval_month) && filled(f.eval_day);
    if (p.type === 'bd') return filled(f[`${p.k}_num`]) || g[`${p.k}_unit`] === '不明';
    if (p.type === 'info') return [1, 2, 3, 4, 5].some(i => c[`info_${i}`]);
    if (p.type === 'pick') return !!g[p.k] && !(p.num && g[p.k] === 'a' && !filled(f[p.num]));
    return filled(f[p.k]);
  }

  let at = 0;
  let onlyOpen = false; // 「書きもれを確かめる」から来たときは、まだの質問だけを回る
  let moving = 0;
  let ctx = null; // home.js から受け取る { body, show, normal, isPractice, sizeBox }

  const optionText = b => b.textContent.trim().replace(/^[a-ex]\d?[.\s]\s*/, '');
  const options = key => [...document.querySelectorAll(`#easy-form-container [data-ef-group="${key}"]`)].map(b => [b.dataset.efVal, optionText(b)]);
  const answerText = (p, s) => {
    if (p.type === 'pick' && s.groups[p.k]) return options(p.k).find(([v]) => v === s.groups[p.k])[1] + (p.num && filled(s.fields[p.num]) ? `・約${s.fields[p.num]}人` : '');
    if (p.type === 'num' && filled(s.fields[p.k])) return `${s.fields[p.k]}人`;
    if (p.type === 'bd' && isAnswered(p, s)) return s.groups[`${p.k}_unit`] === '不明' ? '不明' : `約${s.fields[`${p.k}_num`]}${s.groups[`${p.k}_unit`] || ''}`;
    return '';
  };

  function go(i) {
    clearTimeout(moving);
    moving = 0;
    at = Math.max(0, i);
    render(true);
  }

  function next() {
    if (!onlyOpen) return at + 1 < PAGES.length ? go(at + 1) : ctx.show('check');
    const s = state();
    const i = PAGES.findIndex((p, n) => n > at && !isAnswered(p, s));
    return i === -1 ? ctx.show('check') : go(i);
  }

  function back() {
    if (onlyOpen || at === 0) ctx.show(onlyOpen ? 'check' : 'menu'); else go(at - 1);
  }

  function input(key, label, opts = {}) {
    const wrap = el('label', label);
    const i = el('input');
    i.type = 'text';
    i.value = state().fields[key] || '';
    if (opts.num) i.inputMode = 'numeric';
    i.addEventListener('input', () => setText(key, opts.num ? digits(i.value) : i.value));
    wrap.append(i);
    return wrap;
  }

  function numberBox(key, unit, after) {
    const row = el('label', '', 'ez-num');
    const i = el('input');
    i.type = 'text';
    i.inputMode = 'numeric';
    i.value = state().fields[key] || '';
    i.setAttribute('aria-label', '人数');
    i.addEventListener('input', () => { setText(key, digits(i.value)); if (after) after(); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) next(); });
    row.append('約', i, el('span', unit));
    return row;
  }

  const opt = (text, on, onClick, extra = '') => {
    const b = button(text, onClick, `ez-opt ${extra}`);
    b.setAttribute('aria-pressed', String(!!on));
    return b;
  };

  /* 質問ごとの答える所 */
  const BODY = {
    place(p, s, practice) {
      const f = s.fields;
      const known = filled(f.shelter_name) && filled(f.municipality);
      const box = el('div');
      if (known) {
        const card = el('div', '', 'hm-box');
        card.append(el('b', f.shelter_name), el('div', f.municipality));
        box.append(card);
      } else box.append(button('避難所を一覧・近くから選ぶ', () => openPicker('fill'), 'hm-main'));
      if (practice) return [box];
      const d = el('details');
      d.open = !known;
      d.append(el('summary', known ? '名前や市町村を直す' : '一覧にないときは、手で書く'), input('shelter_name', '避難所の名前'), input('municipality', '市町村'));
      return [box, d, input('shelter_contact', '避難所の連絡先（分かるときだけ）')];
    },
    when(p, s) {
      const f = s.fields;
      const card = el('div', '', 'hm-box');
      card.append(el('b', isAnswered(p, s) ? `${f.eval_year}年${f.eval_month}月${f.eval_day}日（${f.eval_weekday || ''}）` : 'まだ入っていません'),
        el('div', filled(f.eval_hour) ? `${s.groups.ampm === 'PM' ? '午後' : '午前'} ${f.eval_hour}時${f.eval_min || '0'}分ごろ` : ''));
      const d = el('details');
      const row = el('div', '', 'ez-row');
      [['eval_year', '年'], ['eval_month', '月'], ['eval_day', '日'], ['eval_hour', '時'], ['eval_min', '分']].forEach(([k, t]) => row.append(input(k, t, { num: true })));
      const half = el('div', '', 'ez-row');
      [['AM', '午前'], ['PM', '午後']].forEach(([v, t]) => half.append(opt(t, s.groups.ampm === v, () => { choose('ampm', v); render(); keepOpen(); })));
      d.append(el('summary', '日時を手で直す'), row, half);
      const keepOpen = () => { ctx.body.querySelector('details').open = true; };
      return [card, button('今の日時にする', () => { fillCurrentDateTime(); render(); }, 'hm-plain'), d];
    },
    num: p => [numberBox(p.k, '人')],
    bd(p, s) {
      const num = `${p.k}_num`;
      const unit = `${p.k}_unit`;
      const row = el('div', '', 'ez-row');
      const units = [['人', '人'], ['%', '％（全体の）']].map(([v, t]) => {
        const b = opt(t, s.groups[unit] === v || (v === '人' && !['%', '不明'].includes(s.groups[unit])), () => { choose(unit, v); render(); });
        return b;
      });
      row.append(...units);
      const quick = el('div', '', 'ez-row');
      quick.style.marginTop = '10px';
      quick.append(opt('いない（0人）', s.fields[num] === '0', () => { choose(unit, '人'); setText(num, '0'); answered(); }, 'soft'),
        opt('不明', s.groups[unit] === '不明', () => { choose(unit, '不明'); answered(); }, 'soft'));
      return [numberBox(num, s.groups[unit] === '%' ? '％' : '人', () => { const u = state().groups[unit]; if (!u || u === '不明') choose(unit, '人'); }), row, quick];
    },
    info(p, s) {
      const c = s.checks || {};
      const list = el('div', '', 'ez-opts');
      [['info_1', '責任者等からの聞き取り'], ['info_2', '避難者等からの聞き取り'], ['info_3', '現場の観察'], ['info_4', '支援活動等を通じて把握'], ['info_5', 'その他']].forEach(([k, t]) => {
        list.append(opt(t, c[k], () => { ef('chk', k).click(); render(); }, 'box'));
        if (!c[k]) return;
        if (k === 'info_1') list.append(input('info_manager', '話を聞いた方の役職や氏名（分かるときだけ）'));
        if (k === 'info_2') list.append(input('info_evac_count', '話を聞いた人数（だいたい）', { num: true }));
        if (k === 'info_5') list.append(input('info_other', 'どんな方法ですか'));
      });
      return [list];
    },
    author(p, s, practice) {
      const f = s.fields;
      const card = el('div', '', 'hm-box');
      card.append(el('b', f.author_name || 'まだ入っていません'), el('div', f.author_org || ''));
      if (practice) return [card];
      const me = readAuthors().list.find(a => a.id === readAuthors().current);
      const parts = [card];
      if (me && me.name !== f.author_name) parts.push(button(`「${me.name}」を入れる`, () => { fillAuthor(true); render(); }, 'hm-main'));
      parts.push(button(me ? '記入者を変える・登録を直す' : '記入者を登録する', () => openAuthorDialog(), me ? 'hm-plain' : 'hm-main'));
      return parts;
    },
    pick(p, s) {
      const list = el('div', '', 'ez-opts');
      const now = s.groups[p.k];
      const kids = p.kids && s.fields[`${p.kids}_num`] === '0' && !now;
      const parts = [];
      if (kids) parts.push(el('p', '人数のところで「いない（0人）」と答えています。「不要」でよいか確かめてください。', 'hm-warn'));
      options(p.k).forEach(([v, t]) => {
        list.append(opt(t, now === v, () => {
          choose(p.k, v);
          if (p.num && v === 'a') { render(); const i = ctx.body.querySelector('.ez-num input'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); } } else answered();
        }, ['e', 'x'].includes(v) || t === '不明' ? 'soft' : ''));
        if (p.num && v === 'a' && now === 'a') list.append(numberBox(p.num, '人くらい'));
      });
      parts.push(list);
      return parts;
    },
    note(p, s) {
      const parts = [];
      const text = el('textarea');
      text.value = s.fields[p.k] || '';
      text.setAttribute('aria-label', p.form);
      const wanted = HINTS.filter(([q, v, t]) => s.groups[q] && v.includes(s.groups[q]) && OKAYAMA_PHRASES[p.k].includes(t)).map(h => h[2]);
      const buttons = [];
      const mark = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(text.value.includes(`${b.textContent}。`))));
      const phrases = list => {
        const box = el('div', '', 'ez-phr');
        list.forEach(t => {
          const b = button(t, () => { togglePhrase(p.k, t); text.value = state().fields[p.k] || ''; mark(); });
          buttons.push(b);
          box.append(b);
        });
        return box;
      };
      const first = [...new Set(wanted)];
      if (first.length) parts.push(el('p', '答えに合いそうな文です。合っていれば押してください。'), phrases(first));
      parts.push(el('p', first.length ? 'ほかの文' : '押すと、下の欄に文が入ります。なければ、そのまま「次へ」。'), phrases(OKAYAMA_PHRASES[p.k].filter(t => !first.includes(t))));
      text.addEventListener('input', () => { setText(p.k, text.value); mark(); });
      mark();
      parts.push(text, el('p', '文字を打つほかに、キーボードのマイクで話して入れることもできます。', 'hm-sub'),
        el('p', '避難者の氏名・生年月日・連絡先など、個人が分かる内容は書かないでください。', 'hm-warn'));
      if (p.ev) parts.push(evalBox(p, s));
      return parts;
    }
  };

  /* 区分の終わりに、自動で付いた評価を見せる。違うと思えば変えられる */
  function evalBox(p, s) {
    const box = el('div', '', 'hm-box');
    box.style.marginTop = '14px';
    const v = s.groups[p.ev];
    const manual = !!manualEvalOverrides[p.ev];
    const row = el('div', '', 'ez-mark');
    row.append(el('strong', v || '？'), el('span', v ? MARKS[p.ev][v] : autoEvalEnabled ? '前の質問に答えると、自動で出ます' : '自動の評価が切れています。下から選んでください'));
    box.append(el('b', v && !manual && autoEvalEnabled ? 'この区分の評価（答えから自動で付きました）' : 'この区分の評価'), row);
    const d = el('details');
    d.open = !v && !autoEvalEnabled;
    const list = el('div', '', 'ez-opts');
    Object.entries(MARKS[p.ev]).forEach(([m, t]) => list.append(opt(`${m}　${t}`, v === m, () => { choose(p.ev, m); render(); })));
    d.append(el('summary', '実際と違うときは、評価を変える'), list);
    if (manual || !autoEvalEnabled) d.append(button('自動の評価に戻す', () => { resetEvalToAuto(p.ev); render(); }, 'hm-plain'));
    box.append(d);
    return box;
  }

  /* 1つ選んだら次の質問へ。練習中は、見本の答えを見せてから進む */
  function answered() {
    render();
    if (ctx.isPractice(state())) return;
    clearTimeout(moving);
    moving = setTimeout(next, 350);
  }

  function help(p) {
    const box = el('div', '', 'ez-help');
    [['だれに', p.who], ['聞き方の例', p.ask], ['見る所', p.see], ['迷ったら', p.tip]].forEach(([t, v]) => {
      if (!v) return;
      const d = el('div');
      d.append(el('b', t), v);
      box.append(d);
    });
    return box.childElementCount ? box : null;
  }

  function modelText(p) {
    if (p.type !== 'pick') return p.model + (['num', 'bd'].includes(p.type) ? '人' : '');
    return options(p.k).find(([v]) => v === p.model)[1] + (p.modelNum ? `・約${p.modelNum}人` : '');
  }

  function jumpList(s) {
    const d = el('details');
    d.append(el('summary', '質問の一覧（別の質問へ移る）'));
    const list = el('div', '', 'ez-jump');
    PAGES.forEach((p, i) => {
      if (!i || PAGES[i - 1].s !== p.s) list.append(el('h2', `${p.s + 1}　${SECTIONS[p.s]}`));
      const a = answerText(p, s);
      list.append(button(`${p.type === 'note' ? '' : isAnswered(p, s) ? '✓ ' : 'まだ　'}${p.t}${a ? `　→ ${a}` : ''}`, () => go(i)));
    });
    d.append(list);
    return d;
  }

  function render(moved) {
    const s = state();
    const p = PAGES[at];
    const practice = ctx.isPractice(s);
    const mine = PAGES.filter(x => x.s === p.s);
    const top = el('div', '', 'ez-top');
    top.append(button('← 最初に戻る', () => ctx.show('menu')), el('span', practice ? '練習中（本部には送られません）' : '自動で保存しています'));
    const bar = el('progress');
    bar.max = PAGES.length;
    bar.value = at + 1;
    bar.setAttribute('aria-label', '進みぐあい');
    const title = el('h1', p.t, 'ez-q');
    title.tabIndex = -1;
    const parts = [top, el('div', `${p.s + 1}　${SECTIONS[p.s]}（${mine.indexOf(p) + 1}/${mine.length}）　全体 ${at + 1}/${PAGES.length}`, 'hm-sub'), bar, title, el('p', `用紙の項目：${p.form}`, 'ez-form')];
    if (practice && p.say) {
      const say = el('div', '', 'ez-say');
      say.append(el('b', '練習：こんな様子だったとします（架空）'), p.say);
      parts.push(say);
    }
    const h = help(p);
    if (h) parts.push(h);
    parts.push(...BODY[p.type](p, s, practice));
    if (practice && p.model && isAnswered(p, s)) parts.push(el('div', answerText(p, s).replace('約', '') === modelText(p).replace('約', '') ? `見本と同じです：${modelText(p)}` : `見本の答え：${modelText(p)}`, 'ez-ok'));
    if (p.urgent) parts.push(el('p', '息苦しい、声が出しにくい、つばを飲み込めない、口が開かず首や口の底まで腫れている、血が止まらない方がいたら、すぐ医療チーム・救急へ。', 'hm-warn'));
    const before = !onlyOpen && at > 0 && answerText(PAGES[at - 1], s);
    if (before) parts.push(el('p', `前の答え：${PAGES[at - 1].form.replace(/・\d+\. 人数$/, '')} → ${before}（違うときは「戻る」）`, 'hm-sub'));
    parts.push(jumpList(s), button('元と同じ画面（1枚の表）で書く', () => ctx.normal(p), 'hm-link'), ctx.sizeBox);
    const nav = el('div', '', 'ez-nav');
    const last = at === PAGES.length - 1;
    const forward = button('', next, 'hm-main');
    /* 数や文字を打っている間も、ボタンの文を答えの有無に合わせる */
    const label = () => {
      const ok = isAnswered(p, state());
      forward.textContent = last && !onlyOpen ? '終わり　→ 書きもれを確かめる' : ok ? (p.type === 'place' || p.type === 'when' ? 'はい　→ 次へ' : '次へ →') : 'あとで答える →';
      forward.className = ok ? 'hm-main' : 'hm-plain ez-later';
    };
    label();
    nav.append(button(onlyOpen ? '一覧へ' : '← 戻る', back, 'hm-plain'), forward);
    ctx.body.replaceChildren(...parts, nav);
    ctx.body.oninput = label;
    document.body.classList.add('ok-easy');
    if (moved === true) {
      ctx.body.parentElement.scrollTop = 0;
      title.focus({ preventScroll: true });
    }
  }

  document.head.append(el('style', CSS));

  window.okEasy = {
    attach(c) { ctx = c; },
    render,
    /* 書き始めは最初の質問から、続きは最初の「まだ」の質問から。key があれば、その質問から */
    start(key) {
      const s = state();
      onlyOpen = !!key;
      const open = PAGES.findIndex(p => !isAnswered(p, s));
      const begun = PAGES.some(p => ['num', 'bd', 'pick', 'info'].includes(p.type) && isAnswered(p, s));
      at = key ? Math.max(0, PAGES.findIndex(p => p.k === key || p.ev === key || p.num === key || `${p.k}_unit` === key || (p.type === 'place' && key === 'municipality'))) : !begun ? 0 : open === -1 ? 0 : open;
    },
    /* まだ答えていない質問。[入力欄の名前, 質問] */
    open(s) { return PAGES.filter(p => !isAnswered(p, s)).map(p => [p.k, p.t]); },
    sectionOpen(ev, s) { const n = PAGES.find(p => p.ev === ev); return !!n && PAGES.some(p => p.s === n.s && !isAnswered(p, s)); },
    leave() { document.body.classList.remove('ok-easy'); clearTimeout(moving); ctx.body.oninput = null; }
  };
})();
