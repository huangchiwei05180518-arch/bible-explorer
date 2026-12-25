'use strict';
(() => {
const id = (s) => document.getElementById(s);
const bookInput=id('bible-book'), chapterInput=id('bible-chapter'), status=id('bible-status');
const setActiveVerses=(verses)=>{
 const active=new Set(verses);
 id('bible-verses').querySelectorAll('.bible-verse').forEach(p=>p.classList.toggle('active',active.has(Number(p.id.slice(2)))));
};
const scrollToVerse = (v) => {if(!v)return;const p=id('v-'+v);if(p){p.scrollIntoView({block:'center'});p.focus({preventScroll:true});}};
const norm = s => s.normalize('NFKC').trim().replace(/\s+/g,'').replace(/創世紀/g,'創世記').replace(/約翰壹書/g,'約翰一書').replace(/約翰貳書/g,'約翰二書').replace(/約翰參書/g,'約翰三書').toLowerCase();
let books=[], byId=new Map(), englishBooks=new Map(), current=null, during=0, readingLang='zh';
const verseCount=(b,c,lang=readingLang)=>(lang==='en'?englishBooks.get(b.code)?.counts:b.counts)?.[c-1];
const bookName=(b,lang=readingLang)=>lang==='en'?(englishBooks.get(b.code)?.name||b.name):b.name;
const source=(path,lang='zh')=>fetch((lang==='en'?'./bible-chapters-en/':'./bible-chapters/')+path).then(r=>{if(!r.ok)throw Error(r.status);return r.json();});
const english = () => readingLang === 'en';
function updateReaderUi(lang) {
 const en=lang==='en';
 document.documentElement.lang=en?'en':'zh-Hant';
 function set(selector, zh, eng) {const el=document.querySelector(selector);if(el)el.textContent=en?eng:zh;}
 function label(selector,zh,eng){const el=document.querySelector(selector);if(el)el.setAttribute('aria-label',en?eng:zh);}
 set('.skip','跳到內容','Skip to content');
 set('.reading-home-link','回探索目錄','Back to explorer (Chinese)');
 const brand=document.querySelector('header .brand'),brandTail=brand?.querySelector('span');
 if(brandTail&&brand.firstChild?.nodeType===Node.TEXT_NODE){brand.firstChild.nodeValue=en?'Bible ':'聖經';brandTail.textContent=en?'Explorer':'探索館';if(en)brand.setAttribute('aria-label','Bible Explorer home (Chinese)');else brand.removeAttribute('aria-label');}
 set('.bible-intro h1','讀聖經','Read the Bible');
 set('.bible-intro p:not(.kicker)','舊約 39 卷、新約 27 卷。可按書卷翻讀，或直接跳到指定經節。','Browse the 39 Old Testament and 27 New Testament books, or go to a verse.');
 set('#bible-editions span','正文與陪讀','Bible and companion reading');
 set('#bible-find label','快速找經節','Find a passage');
 set('#bible-find button','前往','Go');
 id('bible-ref').placeholder=en?'For example: John 3:16':'例如：約翰福音 3:16';
 bookInput.parentElement.firstChild.nodeValue=en?'Book':'書卷';
 chapterInput.parentElement.firstChild.nodeValue=en?'Chapter':'章';
 document.querySelectorAll('[data-bible-step]').forEach(b=>b.textContent=Number(b.dataset.bibleStep)<0?(en?'Previous chapter':'上一章'):(en?'Next chapter':'下一章'));
 label('.bible-controls','章節選擇','Choose a passage');label('#bible-editions','恢復本語言','Recovery Version language');
 label('.bible-heading-row .bible-steppers','翻章','Chapter navigation');label('.bible-steppers.foot','章末翻章','Chapter navigation (end)');
 label('#bible-related','相關探索','Related resources');
}
function parse(s) {
 const range=norm(s).match(/^(.+?)(\d+)(?:章)?(?::(\d+)(?:節)?|(?<=章)(\d+)節)[-–—~〜](\d+)(?:節)?$/u);
 if(range){
  const b=books.find(x=>[x.code,x.name,x.short,englishBooks.get(x.code)?.name,englishBooks.get(x.code)?.short].some(y=>y&&norm(y)===range[1]));
  const c=Number(range[2]),start=Number(range[3]||range[4]),end=Number(range[5]);
  if(b&&start>0&&end>=start&&end<=verseCount(b,c))return {error:english()?'Enter a single verse (for example, John 3:16) or a chapter (John 3).':'請輸入單節經文（例如：約翰福音 3:16）或整章（約翰福音 3）。'};
 }
 const m=norm(s).match(/^(.+?)(\d+)(?:章)?(?::(\d+)(?:節)?|(?<=章)(\d+)節)?$/u);
 if(!m) return {error:english()?'Enter a book and chapter, for example Psalm 23 or John 3:16.':'請輸入卷名和章節，例如「詩篇 23」或「約 3:16」。'};
 const b=books.find(x=>[x.code,x.name,x.short,englishBooks.get(x.code)?.name,englishBooks.get(x.code)?.short].some(y=>y&&norm(y)===m[1]));
 if(!b)return {error:english()?'Book not found. Try John 3:16 or select a book.':'找不到書卷，請用上方範例或從選單選卷。'};
 const c=Number(m[2]),v=Number(m[3]||m[4]||0);
 if(!verseCount(b,c)||v>verseCount(b,c)||((m[3]||m[4])&&!v))return {error:english()?'That chapter or verse does not exist. Try John 3:16 or select a chapter.':'這一卷沒有這個章節，例如可輸入「約 3:16」，或從選單選章。'};
 return {b,c,v};
}
function adjacent(b,c,d) {
 if(b.counts[c+d-1])return {b,c:c+d};
 const k=books[books.indexOf(b)+d];return k?{b:k,c:d===1?1:k.counts.length}:null;
}
function chapterOptions(b,c) {
 if(bookInput.dataset.readingLang!==readingLang){
  bookInput.replaceChildren();
  for(const [testament,zh,en] of [['ot','舊約','Old Testament'],['nt','新約','New Testament']]){
   const g=document.createElement('optgroup');g.label=readingLang==='en'?en:zh;
   g.append(...books.filter(b=>b.testament===testament).map(b=>new Option(bookName(b),b.code)));bookInput.append(g);
  }
  chapterInput.replaceChildren();bookInput.dataset.readingLang=readingLang;
 }
 if(bookInput.value!==b.code||chapterInput.options.length!==b.counts.length)chapterInput.replaceChildren(...b.counts.map((_,i)=>new Option(readingLang==='en'?String(i+1):'第 '+(i+1)+' 章',i+1)));
 bookInput.value=b.code;chapterInput.value=String(c);
}
function relatedLinks(b,c) {
 const r=id('bible-related');r.replaceChildren();const links=[];
 if(b.family)links.push([b.family,english()?bookName(b)+' genealogy (Chinese)':b.name+'家譜']);
 if(b.code==='Song')links.push(['song.html#c'+c+'v1',english()?'Explore the scenes (Chinese)':'讀這章的互動場景']);
 if(b.code==='Gen'&&c>=11&&c<=25)links.push(['study.html#journey.ur',english()?'Explore Abraham’s journey (Chinese)':'探索亞伯拉罕的旅程']);
 for(const [href,name] of links){const a=document.createElement('a');a.href='./'+href;a.textContent=name;r.append(a);}
 r.hidden=!links.length;
}
// Companion materials are keyed by book and chapter, separate from canonical verse text.
const companions={
 'Matt.9': {
  id:'companion-matt-9', first:1, enTitle:'Companion Reading | Matthew 9:1–8 · The Lord forgives sins and causes the man to rise and walk', title:'陪讀｜太 9:1–8　主先赦罪，再叫人起來行走',
  zh:{
   back:'回到第 1 節',
   lead:'那人原本需要別人抬來，耶穌卻先宣告他的罪得赦免。經學家在心裡反對，耶穌便叫那人起來、帶著臥榻回家，讓眾人看見祂有赦罪的權柄。',
   quotesLabel:'看經節與註解',
   questions:[["事實問答", ["甚麼是癱子？", "主對癱子說「你的罪赦了」，經學家為甚麼認為祂說了僭妄的話？", "主耶穌向經學家提出了甚麼問題？哪一句話比較容易說？為甚麼？", "主耶穌為甚麼先說癱子的罪得赦免，然後纔叫他起來行走？"]], ["經歷問答", ["生活中有沒有甚麼事，使你感到像癱子一樣軟弱、無力？", "為甚麼有時明知道甚麼是好的，卻仍然無法行出來？", "神怎樣拯救我們，使我們能從軟弱中起來行走？", "我們該怎樣接受主的生命，使生命之靈的律在我們裏面運行？"]]],
   notes:[["太 9:3 註 2", "經學家自以爲認識聖經，認爲只有神有權柄赦免罪；在他們眼中，耶穌不過是個人，所以聽見祂說，你的罪赦了，就認爲祂褻瀆神。這指明他們不認識主就是神。他們說這樣的話，就棄絕了屬天國度的王。這是猶太宗教首領第一次的棄絕。"], ["太 9:5 註 3", "主沒有說那一樣更難，因爲在祂沒有一事是難的。在祂說你的罪赦了，比說你起來行走更容易。"], ["太 9:5 註 2", "主的救恩不僅赦免我們的罪，也使我們起來行走。不是先起來行走，然後罪得赦免，那是靠行爲；乃是罪先得赦免，然後起來行走，這是靠恩典。"], ["太 9:7 註 1", "癱子起來行走，證明他得了醫治；他得了醫治，證明他的罪得了赦免。"], ["羅 7:23 註 1", "在信徒靈、魂、體三個不同的部分裏，有三個不同的律。七、八章啓示，這三個律源自宇宙的三方。肢體中罪與死的律，（23，）在信徒的身體裏，源自撒但，就是住在信徒肉體中的罪。心思中善的律，（23，）在信徒的魂裏，源自人天然的生命，就是人自己。生命之靈的律，在信徒的靈裏，源自神，就是在信徒靈裏的那靈。（八2，16。）這三者連同這三個律，現今都在信徒裏面，很像這三者（神、人和撒但）在伊甸園裏的情形。（創三。）除了這三個律在信徒裏面以外，還有神的律在人的外面。（22，25。）"]],
   message:"信息加強｜生命之靈的律",
   paragraphs:["羅馬書七章說，人可以有行善的意願，卻沒有力量照著行；八章接著提出另一個律：生命之靈的律，使人在基督裡脫離罪與死的律。重點不是逼自己更用力，而是接受主，讓祂的生命在我們裡面運行。", "試想手裡一直托著一本書。書不重，手臂久了仍會疲倦、垂下來。這幅圖說明：有意願不一定有力量。換個畫面，坐在一架 747 客機裡，旅客不用靠自己的力氣升空；把他們帶上去的是引擎。這可幫我們理解，釋放不只在於人的努力，更在於另一個力量在運行。", "原稿還用生命和模仿作對照：狗自然活出狗的生活；猴子即使短暫模仿人吃西餐，也不會因此有人的生命。照樣，基督徒的生活不只是勸人向善或模仿外在行為。對照癱子的故事，他不是先證明自己能走，才得到主的幫助；是主先向他施恩，他纔起來。"],
   prayerLabel:"禱告",
   prayer:"主耶穌，謝謝你不只赦免人的罪，也能使軟弱的人起來行走。求你使我願意接受你、信入你，經歷生命之靈的律，在每天的生活中靠你得着釋放。阿們。",
   sources:[['《馬太福音生命讀經》第二十六篇〈王職事的繼續（二）〉','https://line.twgbr.org/life-study/40_26.html'],['《恢復本》馬太福音 9 章（看第 3、5、7 節註解）','https://recoveryversion.com.tw/verse/40/9'],['《恢復本》羅馬書 7:23 註 1','https://recoveryversion.com.tw/verse/45/7?verse=23']]
  },
  en:{
   back:'Return to verse 1',
   lead:'The man had to be carried to Jesus, but Jesus first told him that his sins were forgiven. When the scribes objected inwardly, Jesus told the man to get up and carry his bed home, so that those watching would know that He had authority to forgive sins.',
   quotesLabel:'See verses and notes',
   questions:[["Questions about the Account", ["What is a paralytic?", "Why did the scribes consider Jesus’ declaration that the paralytic’s sins were forgiven to be blasphemy?", "What question did Jesus ask the scribes? Which statement was easier to say, and why?", "Why did the Lord forgive the paralytic’s sins before telling him to rise and walk?"]], ["Questions on Personal Experience", ["Have you ever felt as powerless as the paralytic in some area of your life?", "Why do we sometimes fail to do what we know is good, even when we truly want to do it?", "How does God save us so that we can rise and walk instead of remaining in weakness?", "How can we receive the Lord’s life and experience the law of the Spirit of life operating within us?"]]],
   notes:[["Matt. 9:3, note 2", "The scribes, confident that they knew the Scriptures, thought that only God had authority to forgive sins and that Jesus, who in their eyes was only a man, had blasphemed God when He said, “Your sins are forgiven.” This indicates that they did not realize that the Lord was God. By uttering such a word they rejected the King of the heavenly kingdom. This was the first rejection by the leaders of the Jewish religion."], ["Matt. 9:5, note 1", "The Lord did not ask, “Which is more difficult?” because to Him nothing is difficult. For Him to say, “Your sins are forgiven,” was easier than to say, “Rise and walk.”"], ["Matt. 9:5, note 2", "In the Lord’s salvation He not only forgives our sins but also causes us to rise and walk. It is not that we first rise and walk and then are forgiven of our sins; such a salvation would be by works. Rather, we first are forgiven of our sins and then rise and walk; such a salvation is by grace."], ["Matt. 9:7, note 1", "The paralytic’s rising and going proved that he was healed, and his being healed proved that his sins were forgiven."], ["Rom. 7:23, note 1", "There are three different laws in the three different parts of the believer’s being. As revealed in chs. 7 and 8, these three laws derive from the three parties in the universe. The law of sin and death in the believer’s members (v. 23), that is, in his body, derives from Satan, who as sin dwells in the believer’s flesh. The law of good in the believer’s mind (v. 23), that is, in his soul, derives from the natural human life, that is, from man himself. The law of the Spirit of life in the believer’s spirit derives from God, who as the Spirit dwells in his spirit (8:2, 16). These three parties with the three laws are now present in the believer in much the same way that they (God, man, and Satan) were present in the garden of Eden (Gen. 3). In addition to the three laws within the believer, there is the law of God outside of him (vv. 22, 25)."]],
   message:"Further illustration | The law of the Spirit of life",
   paragraphs:["Romans 7 describes wanting to do good without the power to do it. Romans 8 brings in another law, the law of the Spirit of life, which sets us free in Christ. The point is not to press ourselves to try harder, but to receive the Lord and let His life operate in us.", "Imagine holding a book with your arm out. Even a light book becomes difficult to hold as your arm tires. Wanting and being able are not the same. Now imagine sitting in a Boeing 747. The passengers do not lift themselves into the air; the engines carry them. The contrast illustrates a power at work beyond our own effort.", "The original study also contrasts life with imitation. A dog lives according to its own life; a monkey might imitate someone eating a Western meal, but that would not give it a human life. Likewise, the Christian life is more than good advice or copying outward conduct. In Matthew 9 the man did not have to prove he could walk before the Lord helped him. The Lord acted first, and the man rose."],
   prayerLabel:"Prayer",
   prayer:"Lord Jesus, thank You that You not only forgive sins but also enable the weak to rise and walk. Open my heart to receive You and believe into You. Let me experience the law of the Spirit of life, that I may live by Your life day by day.",
   sources:[['Life-study of Matthew, Message 26','https://www.ministrybooks.org/display/index.php?ent=AMA&id=5560'],['Matthew 9, Recovery Version notes','https://bibleread.online/note/the-gospel-according-to-matthew/9/'],['Romans 7:23, note 1','https://bibleread.online/note/the-epistle-of-paul-to-the-romans/7/']]
  },
  verses:[['Rom',7,17],['Rom',7,18],['Rom',7,23],['Rom',8,1],['Rom',8,2],['John',1,12],['John',3,16]],
  factVerses:[[2],[3],[4,5],[2,5,6,7]], factNotes:[[],[0],[1],[3,2]], experienceVerses:[[],[0,1,2],[3,4],[5,6]], experienceNotes:[[],[4],[],[]]
 },
 'Matt.10': {
  "id": "companion-matt-10",
  "prayerStandalone": true,
  "first": 16,
  "title": "陪讀｜太 10:16–33　靈巧像蛇，純真像鴿子",
  "enTitle": "Companion Reading | Matthew 10:16–33 · Prudent as Serpents, Guileless as Doves",
  "zh": {
    "back": "回到第 16 節",
    "lead": "主耶穌差遣門徒出去傳福音，預先告訴他們可能遭遇的反對與逼迫，也教導他們如何面對：既要靈巧、純真，也要在被交給人時信靠父的靈在裏面說話。",
    "quotesLabel": "看經節與註解",
    "questions": [
      [
        "事實問答",
        [
          "這段經文提到，門徒出去傳福音時，可能遇見哪些為難的情況？",
          "主教導門徒遇見這些情況時，該如何應對？",
          "「靈巧像蛇，純真像鴿子」是甚麼意思？這兩種特質為甚麼要放在一起？"
        ]
      ],
      [
        "經歷問答",
        [
          "你曾向同學、朋友或家人傳福音嗎？有沒有遇過為難或反對？",
          "面對反對或逼迫時，你通常會怎樣回應？",
          "當有人想傷害我們時，怎樣學習靈巧又純真，不傷害別人，也不讓自己受傷？"
        ]
      ]
    ],
    "notes": [
      [
        "太 10:16 註 1",
        "主的使徒，如同綿羊在狼中間，雖不是蛇，卻需要靈巧像蛇，以逃避狼的傷害；但要純真像鴿子，毫不攙有任何惡意，絕不傷害別人。"
      ],
      [
        "太 10:20 註 1",
        "使徒不僅有屬天君王的權柄，（1，）也有他們父的靈。王的權柄對付污靈和疾病；父的靈對付反對者的逼迫。"
      ],
      [
        "太 10:22 註 1",
        "這裏的得救，可以指蒙拯救脫離恨惡我們的人，但至終是指蒙拯救進入諸天之國的實現裏；這是給得勝信徒的賞賜，與弗二8 所啓示永遠的救恩不同。"
      ]
    ],
    "message": "信息加強｜信靠父的靈說話",
    "lifeStudyQuote": "在十九、二十節主說，『但他們把你們交給人的時候，你們不要憂慮怎麼說，或說甚麼；因為在那時刻，自會賜給你們當說的。因為說話的不是你們，乃是你們父的靈在你們裏面說話。』使徒不僅有屬天君王的權柄，（太十1，）也有他們父的靈。王的權柄對付污靈和疾病；父的靈對付反對者的逼迫。主囑咐受差遣的人，他們遇見逼迫的時候，不要憑自己說話。祂似乎說，『不要憂慮，也不要憑自己說話。你們父的靈與你們同在。』只要我們有主的靈，我們就有主的同在。這裏主的同在，就是為著說話的靈。我們應該學習不憑自已面對逼迫，學習轉到我們的靈裏，信靠內住的靈。我們必須相信父的靈與我們同在，並且祂要應付反對者和逼迫者。這件事不容易學。我們必須不憑自己面對逼迫和攻擊，而該轉到我們的靈裏，就是神的靈居住之處。我們必須信靠祂，讓祂引導我們，為我們說話。",
    "prayerLabel": "禱告",
    "prayer": "主耶穌，謝謝你差遣門徒時，也把你的話和父的靈賜給他們。求你使我在反對和為難中不憑自己說話、行事，教我轉向你，信靠你的引導，學習靈巧又純真。阿們。",
    "sources": [
      [
        "《馬太福音生命讀經》第三十篇〈王職事的擴大（二）〉",
        "https://line.twgbr.org/life-study/40_30.html"
      ]
    ]
  },
  "en": {
    "back": "Return to verse 16",
    "lead": "The Lord Jesus sends His disciples to preach the gospel and tells them beforehand that they may face opposition and persecution. He also teaches them how to respond: to be both prudent and guileless and to trust the Spirit of their Father to speak in them when they are delivered up.",
    "quotesLabel": "See verses and notes",
    "questions": [
      [
        "Questions about the Account",
        [
          "What difficulties might the disciples face when they go out to preach the gospel?",
          "How does the Lord teach His disciples to respond to these situations?",
          "What does it mean to be “prudent as serpents and guileless as doves”? Why are these two qualities needed together?"
        ]
      ],
      [
        "Questions on Personal Experience",
        [
          "Have you ever shared the gospel with classmates, friends, or family? Have you faced difficulties or opposition?",
          "How do you usually respond when others oppose or reject you because of your faith?",
          "If someone tries to hurt you, how can you learn to be both prudent and guileless, avoiding harm to others while acting wisely?"
        ]
      ]
    ],
    "notes": [
      [
        "Matt. 10:16, note 1",
        "As sheep in the midst of wolves, the Lord’s apostles, although not serpents, need to be prudent as serpents to escape being hurt by the wolves, and guileless as doves, not mixed with any evil intention and not hurting others."
      ],
      [
        "Matt. 10:20, note 1",
        "The apostles have not only the authority of the heavenly King (v. 1) but also the Spirit of their Father. The King’s authority deals with unclean spirits and diseases; the Father’s Spirit deals with the opposers’ persecution."
      ],
      [
        "Matt. 10:22, note 1",
        "Here, to be saved may mean to be saved from those who hate us; eventually, it will mean to be saved into the manifestation of the kingdom of the heavens, a reward to the overcoming believers. This differs from eternal salvation as revealed in Eph. 2:8."
      ]
    ],
    "message": "Ministry Emphasis | Trust the Spirit of your Father to speak",
    "lifeStudyQuote": "In verses 19 and 20 the Lord says, “But when they deliver you up, do not be anxious about how or what you should speak, for it will be given to you in that hour what you should speak; For you are not the ones speaking, but the Spirit of your Father is the One speaking in you.” The apostles have not only the authority of the heavenly King (Matt. 10:1) but also the Spirit of their Father. The King’s authority deals with unclean spirits and diseases; the Father’s Spirit deals with the persecution of opposers. The Lord charged those whom He sent not to speak from themselves when they encountered persecution. It was as if He said, “Do not be anxious, and do not speak from yourself. The Spirit of your Father is with you.” As long as we have the Lord’s Spirit, we have the Lord’s presence. Here, the Lord’s presence is the Spirit for speaking. We should learn not to face persecution by ourselves but to turn to our spirit and trust in the indwelling Spirit. We must believe that the Spirit of the Father is with us and will deal with those who oppose and persecute us. This is not easy to learn. We must not face persecution and attacks by ourselves; rather, we should turn to our spirit, where the Spirit of God dwells. We must trust Him, allowing Him to guide us and speak for us.",
    "prayerLabel": "Prayer",
    "prayer": "Lord Jesus, thank You for sending Your disciples with Your word and the Spirit of the Father. Teach me not to rely on myself in the face of opposition. Turn me to You to trust Your inward leading, that I may be prudent and guileless. Amen.",
    "sources": [
      [
        "Life-study of Matthew, Message 30, The Enlargement of the King’s Ministry (2) · English wording from the companion reading",
        "https://bibleread.online/life-study-of-the-bible/life-study-of-matthew/30/"
      ]
    ]
  },
  "verses": [
    [
      "Matt",
      10,
      22
    ],
    [
      "Matt",
      10,
      16
    ],
    [
      "Matt",
      10,
      19
    ],
    [
      "Matt",
      10,
      20
    ]
  ],
  "factVerses": [
    [
      16,
      17,
      18,
      21,
      22
    ],
    [
      16,
      19,
      20,
      22,
      23
    ],
    [
      16
    ]
  ],
  "factNotes": [
   [],
   [1, 2],
   [0]
  ],
  "experienceVerses": [
    [],
    [
      0
    ],
    [
      1,
      2,
      3
    ]
  ],
  "experienceNotes": [
   [],
   [],
   []
  ],
  "messageVerses": [
    1,
    19,
    20
  ]
}
};
Object.assign(companions, {
 "Matt.2": {
  "id": "companion-matt-2",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 2:1–12　我要「找」祂——尋求並敬拜基督",
  "enTitle": "Companion Reading | Matthew 2:1–12 · I Want to “Find” Him—Seeking and Worshipping Christ",
  "questionRefs": [
   [
    [
     "Matt",
     2,
     1
    ],
    [
     "Matt",
     2,
     2
    ]
   ],
   [
    [
     "Matt",
     2,
     2
    ],
    [
     "Matt",
     2,
     4
    ],
    [
     "Matt",
     2,
     5
    ],
    [
     "Matt",
     2,
     6
    ],
    [
     "Matt",
     2,
     9
    ],
    [
     "Matt",
     2,
     10
    ]
   ],
   [
    [
     "Matt",
     2,
     12
    ]
   ],
   [
    [
     "Matt",
     2,
     1
    ],
    [
     "Matt",
     2,
     2
    ],
    [
     "Matt",
     2,
     10
    ],
    [
     "Matt",
     2,
     11
    ]
   ],
   [
    [
     "Matt",
     2,
     4
    ],
    [
     "Matt",
     2,
     5
    ],
    [
     "Matt",
     2,
     6
    ],
    [
     "Matt",
     2,
     9
    ]
   ],
   [
    [
     "Matt",
     2,
     12
    ]
   ]
  ],
  "questionNotes": [
   [],
   [],
   [],
   [],
   [],
   [0]
  ],
  "messageVerses": [
   2,
   4,
   5,
   6,
   9,
   12
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "第一章給我們看見耶穌來作救主；到了第二章，馬太讓我們看見人知道基督來了以後，會有很不同的反應。希律想除滅祂；祭司長和經學家熟悉聖經，知道基督要生在伯利恆，卻沒有去尋找；東方來的星象家知道得不多，卻願意付代價尋求，直到看見主、敬拜主。所以這一章最重要的問題不是「我知道多少關於耶穌的事？」而是「我是不是一個真正尋找祂的人？」",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "星象家從東方來到耶路撒冷，他們來作甚麼？",
      "星象家是怎樣一步一步找到基督的？",
      "星象家遇見主之後，回去的路有沒有改變？"
     ]
    ],
    [
     "經歷問答",
     [
      "我是不是只知道一些關於耶穌的事，還是我裡面真的有一個心想要尋求祂？",
      "當自己的想法和神的話不一樣時，我願不願意讓神的話改正我？",
      "如果主光照我原來的路需要改變，我願不願意跟著祂走另一條路？"
     ]
    ]
   ],
   "notes": [
    [
     "太 2:12 註 2（節錄）",
     "我們一旦看見了基督，就絕不走原路，而走別的路。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，我願意尋求你，不只是知道關於你的事，我要真正認識你。求你藉著你的話改正並引導我，也帶領我人生的路，使我更多看見你、跟隨你。",
   "message": "信息加強｜讓神的話改正並引導我們",
   "ministryParts": [
    {
     "text": "許多時候你有異象，但你在心思裡考慮事情時，受到你天然的觀念打岔並誤引。你屬人的觀念使你岔離正路。每當你這樣受打岔時，你需要聖經。你到了錯誤的地方後，需要正確的書。星象家到了錯誤的地方，耶路撒冷後，藉著聖經得了改正。他們從聖經得知正確的地方是伯利恆，不是耶路撒冷。（太二4～6。）他們若沒有受自己天然的觀念誤引，那星必定會把他們直接引到伯利恆耶穌所在的地方。但他們受到打岔，並且迷了路。因此，他們需要受聖經的知識改正。星象家得了聖經的改正，離開耶路撒冷，回到正路上，那星就再度顯現。（太二9。）活的異象總是隨著聖經。",
     "heading": false
    },
    {
     "text": "今天的情形如何呢？許多人非常合乎聖經，但他們只關切聖經，不關切活的基督。如果猶太的宗教徒關切基督，他們就會去伯利恆，伯利恆離耶路撒冷不遠，就是以古時的交通方式來說也不遠。雖然如此，卻沒有一個經學家、長老或祭司肯去。這證明你有聖經知識，卻沒有心為著活的基督。有異象是一件事，有聖經知識是另一件事，有心為著活的基督又是另一件事。我們都需要禱告說，『主，給我一顆為著你的心。我要看見異象，我也要認識聖經，但我更要有尋求你的心。』",
     "heading": false
    }
   ],
   "sources": [
    [
     "《馬太福音生命讀經》第七篇",
     "https://line.twgbr.org/life-study/40_7.html"
    ]
   ]
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "Chapter 1 shows us that Jesus came as the Savior. In chapter 2, Matthew shows us that people respond very differently when they learn that Christ has come. Herod wanted to destroy Him; the chief priests and scribes were familiar with the Scriptures and knew that Christ was to be born in Bethlehem, yet they did not go to seek Him; the magi from the east knew less, but they were willing to pay the price to seek until they saw the Lord and worshipped Him. So the most important question in this chapter is not, “How much do I know about Jesus?” but, “Am I a person who genuinely seeks Him?”",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What did the magi come from the east to Jerusalem to do?",
      "How did the magi find Christ step by step?",
      "After the magi met the Lord, did the way they returned change?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "Do I merely know some things about Jesus, or do I truly have a heart within me that wants to seek Him?",
      "When my own thoughts differ from God’s word, am I willing to let God’s word correct me?",
      "If the Lord shines on me that my former way needs to change, am I willing to follow Him and take another way?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 2:12, note 2 (excerpt)",
     "Once we have seen Christ, we never take the same way but always take another way."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, I am willing to seek You. I do not want merely to know things about You; I want to truly know You. Please correct and guide me through Your word, and lead the way in my life so that I may see You more and follow You.",
   "message": "Ministry Emphasis | Corrected by the Scriptures",
   "ministryParts": [
    {
     "text": "Many times you have the vision, but when you consider the matter in your mind, you are distracted and misled by your natural concept. Your human concept distracts you from the right track. Whenever you are distracted like this, you need the Bible. After you have arrived at the wrong place, you need the right book. After the magi had gone to Jerusalem, the wrong place, they were corrected through the Scriptures. From the Scriptures they learned that the right place was Bethlehem, not Jerusalem (vv. 4-6). If they had not been misled by their natural concept, the star certainly would have led them directly to the place where Jesus was in Bethlehem. But they were distracted and went astray. Thus, they needed to be corrected by the knowledge of the Bible. When the magi had been corrected by the Scriptures, had departed from Jerusalem, and had been restored to the right track, the star appeared again (v. 9). Living vision always goes along with the Scriptures.How about today's situation? Many are very scriptural, but they care only for the Scriptures, not for the living Christ. If the Jewish religionists had cared for Christ, they would have gone to Bethlehem, which was not far from Jerusalem even by the ancient method of travel. Although Bethlehem was not far, none of the scribes, elders, or priests bothered to go. This proves that you can have the knowledge of the Bible without having a heart for the living Christ. To have the vision is one thing, to have the knowledge of the Bible is another thing, and to have a heart for the living Christ is still another thing. We all need to pray, “Lord, give me a heart for You. I want to see the vision and I want to know the Bible. But even more, I want to have a heart that seeks You.”",
     "heading": false
    }
   ],
   "sources": [
    [
     "Life-study of Matthew, Message 7 · English companion reading",
     "https://bibleread.online/life-study-of-the-bible/life-study-of-matthew/7/"
    ]
   ]
  }
 },
 "Matt.3": {
  "id": "companion-matt-3",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 3:1–17　我要「接受」祂——悔改、受浸，豫備主的道路",
  "enTitle": "Companion Reading | Matthew 3:1–17 · I “Receive” Him—Repent, Be Baptized, and Prepare the Way of the Lord",
  "questionRefs": [
   [
    [
     "Matt",
     3,
     1
    ],
    [
     "Matt",
     3,
     2
    ]
   ],
   [
    [
     "Matt",
     3,
     2
    ]
   ],
   [
    [
     "Matt",
     3,
     3
    ]
   ],
   [
    [
     "Matt",
     3,
     13
    ],
    [
     "Matt",
     3,
     14
    ],
    [
     "Matt",
     3,
     15
    ]
   ],
   [
    [
     "Matt",
     3,
     13
    ],
    [
     "Matt",
     3,
     14
    ],
    [
     "Matt",
     3,
     15
    ],
    [
     "Matt",
     3,
     16
    ],
    [
     "Matt",
     3,
     17
    ],
    [
     "Rom",
     6,
     3
    ]
   ],
   [
    [
     "Matt",
     3,
     2
    ]
   ],
   [
    [
     "Matt",
     3,
     3
    ]
   ],
   [
    [
     "Matt",
     3,
     6
    ],
    [
     "Matt",
     3,
     13
    ],
    [
     "Matt",
     3,
     15
    ],
    [
     "Rom",
     6,
     3
    ]
   ]
  ],
  "questionNotes": [
   [1],
   [0],
   [2],
   [],
   [3],
   [],
   [],
   [4]
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "這一章有兩個清楚的段落：施浸者約翰呼召人悔改並豫備主的道路；接著主耶穌來受浸。悔改不是外面的改好，乃是心思和人生方向的轉變，從別的追求轉向神和神的國；受浸則顯出人願意走神所命定的路。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "施浸者約翰在曠野所傳的是什麼？",
      "聖經說「悔改」時，所說的到底是哪一種改變？",
      "「豫備主的道路，修直祂的途徑」是什麼意思？",
      "當主耶穌來到約翰那裏要受浸時，約翰有什麼反應？",
      "主耶穌既是無罪的，為什麼仍需要受浸？"
     ]
    ],
    [
     "經歷問答",
     [
      "我現在最在意、最追求的是什麼？這樣的追求正在把我帶向神，還是離神更遠？",
      "今天我最需要向主敞開的是哪一部分——我的心思、情感，還是意志和選擇？",
      "如果我已經知道神所命定的路，我願意作哪一個實際的回應？"
     ]
    ]
   ],
   "notes": [
    [
     "太 3:2 註 1",
     "悔改就是心思改變，生出懊悔而轉移目標。"
    ],
    [
     "太 3:2 註 2",
     "施浸者約翰所傳的悔改，開啟神新約的經綸，是為著諸天的國有一個轉變。這指明神新約的經綸，是以祂的國為中心。為此，我們應當悔改，改變我們的心思，轉移我們人生的追求。我們追求的目標，向來是別的事物，現今我們必須轉向神和神的國。"
    ],
    [
     "太 3:3 註 2",
     "道路如大街，途徑如小巷，描繪人心及人心的各部分。全人全心悔改歸主，讓主進入，就是豫備主的道路；進而讓主佔有人心的各部分，如心思、心情及心志等等，就是修直主的途徑。這是藉著為諸天之國的悔改，改變人的心思，叫人的心思轉向主，使人的心正確，讓主修直人心裏的每一部分、每一通道。"
    ],
    [
     "太 3:15 註 1",
     "義就是照著神所命定的作法生活、行事、為人，成為對的。在舊約裏，遵守神所賜的律法就是義。現在神差遣施浸者約翰來設立浸，人受浸就是盡了在神面前的義，意即履行了神的要求。主耶穌不是以神的身分，乃是以一個典型的人，一個真以色列人的身分，來到約翰這裏。因此，祂必須受浸，遵守神這時代的安排，否則祂就和神不對了。"
    ],
    [
     "羅 6:3 註 1",
     "受浸不是一種形式或儀文，乃是我們與基督聯合的表明。藉著受浸，我們浸入基督，以祂為我們的範圍，使我們在祂的死與復活裏，與祂聯合為一。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，我把心轉向你。求你修直我裏面的道路，得著我的心思、情感和意志，也帶我走你所命定的路。我不只要知道關於你的事，更願意接受你、跟從你。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "This chapter moves in two clear steps: John the Baptist calls people to repent and prepare the way of the Lord, and then the Lord Jesus comes to be baptized. Repentance means a change of mind and direction—turning from other pursuits toward God and His kingdom. Baptism shows a willingness to take the way God has ordained.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What did John the Baptist preach in the wilderness?",
      "When the Bible says “repent,” what kind of change is it talking about?",
      "What does it mean to “prepare the way of the Lord” and “make straight His paths” ?",
      "When Jesus came to John to be baptized, how did John respond?",
      "If Jesus was without sin, why did He still need to be baptized?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What am I pursuing most right now, and is that pursuit turning me toward God or away from Him?",
      "What part of my heart do I most need to open to the Lord today—my thoughts, feelings, or decisions?",
      "If I know the way God has ordained, what would it look like for me to take one concrete step of response?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 3:2 note 1",
     "To repent is to have a change of mind issuing in regret, to have a turn in purpose."
    ],
    [
     "Matt. 3:2 note 2",
     "In John the Baptist’s preaching, repentance, as the opening of God’s New Testament economy, involved making a turn for the kingdom of the heavens. This indicates that God’s New Testament economy is focused on His kingdom. For this we should repent, change our mind, make a turn in our life-pursuit. The goal of our pursuing has been other things; now our pursuing must turn toward God and His kingdom, which in Matthew (cf. Mark 1:15) is specifically and purposefully called “the kingdom of the heavens.”"
    ],
    [
     "Matt. 3:3 note 2",
     "The way, similar to a street, and the paths, similar to lanes, are a portrait of man’s heart with all its parts. To repent unto the Lord with our whole being and with our whole heart and to let the Lord come in is to prepare the way of the Lord. To allow the Lord to further occupy every part of our heart, including the mind, the emotion, and the will, is to make straight the paths of the Lord. Hence, to prepare the way of the Lord and make His paths straight is to change our mind, to turn our mind toward the Lord and make our heart right, that through repentance every part and avenue of our heart may be straightened by the Lord for the kingdom of the heavens (Luke 1:16-17)."
    ],
    [
     "Matt. 3:15 note 1",
     "Righteousness is to be right by living, walking, and doing things in the way God has ordained. In the Old Testament, to be righteous was to keep the law that God had given. Now God sent John the Baptist to institute baptism. To be baptized also is to fulfill righteousness before God, that is, to fulfill the requirement of God. The Lord Jesus came to John not as God but as a typical man, a real Israelite. Hence, He had to be baptized in order to keep this dispensational practice of God; otherwise, He would not have been right with God."
    ],
    [
     "Rom. 6:3 note 1",
     "Baptism is not a form or a ritual; it signifies our identification with Christ. Through baptism we are immersed into Christ, taking Him as our realm, that we may be united with Him as one in His death and resurrection."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, I turn my heart to You. Make straight the way in me. Gain my thoughts, feelings, and decisions, and lead me to walk in the way You have ordained. I want not only to know about You, but to receive You and follow You. Amen."
  }
 },
 "Matt.4": {
  "id": "companion-matt-4",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 4:1–11　我要「跟從」祂——靠神的話勝過試誘",
  "enTitle": "Companion Reading | Matthew 4:1–11 · I Want to Follow Him—Overcoming Temptation through God’s Word",
  "questionRefs": [
   [
    [
     "Matt",
     4,
     2
    ],
    [
     "Matt",
     4,
     3
    ],
    [
     "Matt",
     4,
     4
    ]
   ],
   [
    [
     "Matt",
     4,
     3
    ],
    [
     "Matt",
     4,
     4
    ]
   ],
   [
    [
     "Matt",
     4,
     5
    ],
    [
     "Matt",
     4,
     6
    ],
    [
     "Matt",
     4,
     7
    ]
   ],
   [
    [
     "Matt",
     4,
     8
    ],
    [
     "Matt",
     4,
     9
    ],
    [
     "Matt",
     4,
     10
    ],
    [
     "Matt",
     4,
     11
    ]
   ],
   [
    [
     "Matt",
     4,
     3
    ],
    [
     "Matt",
     4,
     5
    ],
    [
     "Matt",
     4,
     8
    ]
   ],
   [
    [
     "Matt",
     4,
     4
    ],
    [
     "Matt",
     4,
     7
    ],
    [
     "Matt",
     4,
     10
    ],
    [
     "Eph",
     6,
     17
    ]
   ]
  ],
  "questionNotes": [
   [0, 1],
   [2, 3],
   [4, 5],
   [6],
   [],
   [7]
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "主耶穌受浸後，那靈引祂到曠野，面對魔鬼三方面的試誘：生活的需要、宗教的能力，以及世界的榮耀。主每一次都以神的話回應，勝過了仇敵的試誘。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "魔鬼的第一個試誘是什麼？主耶穌如何勝過？",
      "試誘者稱耶穌為「神的兒子」，主卻回答「人活著……」，這有什麼講究？",
      "魔鬼的第二個試誘是什麼？主耶穌如何勝過？",
      "魔鬼的第三個試誘是什麼？主耶穌如何勝過？"
     ]
    ],
    [
     "經歷問答",
     [
      "生活的需要、宗教的能力、世界的榮耀，哪一方面對我最容易成為試誘？",
      "當試誘臨到時，我如何讓平日所讀、所記的聖經，成為當下供應我的「即時的話」？"
     ]
    ]
   ],
   "notes": [
    [
     "太 4:3 註 3",
     "把石頭變成餅，必定是個神蹟。這是魔鬼所題議的試誘。許多時候，想在某種情況中行神蹟，乃是從魔鬼來的試誘。魔鬼對頭一個人亞當的試誘，與喫的事有關，（創三1～6，）現在對第二個人基督的試誘，也與喫的事有關。喫總是魔鬼用以陷害人的圈套，叫人受到切身的試誘。"
    ],
    [
     "太 4:4 註 1",
     "新受膏的王不是用自己的話，乃是用經上的話，抵擋仇敵的試誘。"
    ],
    [
     "太 4:3 註 2",
     "新受膏的王是在祂的人性裏，站在人的立場上禁食。另一面祂也是神的兒子，就如父神在祂受浸時所宣告的。（三17。）祂要為著諸天的國完成祂的職事，就必須以人的身分擊敗神的仇敵，就是魔鬼，撒但。因此，祂站在人的地位上，面對神的仇敵。魔鬼知道這事，就來試誘祂，要祂離開人的地位，自居神兒子的地位。四十天前，父神從天上宣告祂是父的愛子。那狡猾的試誘者，就以父神的宣告作根據試誘祂。如果祂在仇敵面前，自居神兒子的地位，就會失去擊敗仇敵的立場。（見4註2。）"
    ],
    [
     "太 4:4 註 2",
     "那試誘者試誘新王，要祂站在神兒子的地位上。但祂用經上的話回答說，“人…，”指明祂是站在人的地位上對付仇敵。鬼稱耶穌為神的兒子，（八29，）但邪靈不承認耶穌是在肉體裏來的，（約壹四3，）因為牠們一承認耶穌是人，就是承認自己失敗了。鬼雖然承認耶穌是神的兒子，魔鬼卻不讓人信祂是神的兒子，因為人一旦這樣信，就必得救。（約二十31。）"
    ],
    [
     "太 4:5 註 1",
     "魔鬼對新王的第一個試誘，是在人的生活上。這試誘失敗了，魔鬼就把他第二個試誘轉向宗教，要新王從殿翼上跳下去，以證實祂是神的兒子。"
    ],
    [
     "太 4:7 註 1",
     "我們從一方面引用經上的話，也要留意另一方面，好蒙保守，不至受那試誘者的欺騙。這是新王應付那試誘者第二個試誘的對策。許多時候，我們需要對那試誘者說，“經上又記著。”"
    ],
    [
     "太 4:8 註 1",
     "魔鬼在宗教範圍裏所作的試誘失敗之後，又向新王題出他第三個試誘，這次是在今世榮耀的範圍裏。魔鬼將世上的萬國，和萬國的榮耀，都指給祂看。那狡猾者試誘的次序─先是人的生活，其次是宗教，第三是屬世的榮耀─關於人生實際的事，是特別誘惑人的。"
    ],
    [
     "弗 6:17 註 6",
     "指那靈在一切情況下，所說即時的話。劍、那靈和話，三者乃是一。聖經中常時的話，成了即時的話，就是那靈，也就是劍，可以擊殺仇敵。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你在人的地位上勝過仇敵。求你使我愛慕你的話，將你的話藏在心裏；當試誘臨到時，賜我即時的話，使我不憑自己，乃靠著你站住，單單敬拜並事奉你。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "After the Lord Jesus was baptized, the Spirit led Him into the wilderness, where the devil tempted Him in three areas: the needs of life, religious power, and worldly glory. The Lord answered each temptation with the word of God and overcame the enemy.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What was the devil’s first temptation, and how did the Lord Jesus overcome it?",
      "The tempter called Jesus “the Son of God,” but the Lord answered, “Man shall not live…” Why is this significant?",
      "What was the devil’s second temptation, and how did the Lord Jesus overcome it?",
      "What was the devil’s third temptation, and how did the Lord Jesus overcome it?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "Which is most likely to become a temptation for me: the needs of life, religious power, or worldly glory?",
      "When temptation comes, how can the Scriptures I read and remember become a timely word that supplies me in that moment?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 4:3, note 3 (translation of supplied Chinese note)",
     "Turning stones into bread would have been a miracle, but this was the devil’s suggestion. The desire to perform a miracle in some circumstances may itself be a temptation. The first Adam was tempted over eating (Gen. 3:1–6), and the second man, Christ, faced a temptation concerning eating as well. The devil uses eating as a snare. It is a temptation that touches people’s immediate needs."
    ],
    [
     "Matt. 4:4, note 1 (translation of supplied Chinese note)",
     "The newly anointed King resisted the enemy’s temptation, not with His own words, but with the words of Scripture."
    ],
    [
     "Matt. 4:3, note 2 (translation of supplied Chinese note)",
     "The newly anointed King fasted in His humanity, standing in the position of a man. He was also the Son of God, as God the Father declared at His baptism (3:17). Yet to carry out His ministry for the kingdom of the heavens, He had to defeat Satan as a man. Therefore, He confronted God’s enemy in the position of a man. The devil knew this and tempted Him to leave the position of a man and take the position of the Son of God. Forty days earlier, the Father had declared Him from heaven to be His beloved Son. The crafty tempter used that declaration to tempt Him. Had He taken the position of the Son of God before the enemy, He would have lost the ground on which to defeat the enemy (see v. 4, note 2)."
    ],
    [
     "Matt. 4:4, note 2 (translation of supplied Chinese note)",
     "The tempter tried to get the new King to stand in the position of the Son of God. The King answered from Scripture, saying “Man…,” showing that He dealt with the enemy in the position of a man. Demons called Jesus the Son of God (8:29), but evil spirits do not confess that Jesus came in the flesh (1 John 4:3), since recognizing that He is a man means admitting their defeat. Although demons acknowledge that Jesus is the Son of God, the devil does not let people believe this, because whoever believes it will be saved (John 20:31)."
    ],
    [
     "Matt. 4:5, note 1 (translation of supplied Chinese note)",
     "The devil’s first temptation concerned human living. When it failed, he turned to religion and asked the King to jump from the wing of the temple to prove that He was the Son of God."
    ],
    [
     "Matt. 4:7, note 1 (translation of supplied Chinese note)",
     "When quoting Scripture from one side, we must attend to the other side as well, lest the tempter deceive us. This was how the new King met the second temptation. Often we need to tell the tempter, “Again, it is written.”"
    ],
    [
     "Matt. 4:8, note 1 (translation of supplied Chinese note)",
     "After failing in the religious sphere, the devil tempted the new King with worldly glory, showing Him all the kingdoms of the world and their glory. The order—human living, religion, then worldly glory—concerns practical matters of life. This sequence makes these practical matters especially tempting."
    ],
    [
     "Eph. 6:17, note 6 (translation of supplied Chinese note)",
     "This refers to the timely word the Spirit speaks in every situation. The sword, the Spirit, and the word are one. When the constant word of Scripture becomes a timely word, it is the Spirit and the sword that can defeat the enemy."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, thank You for overcoming the enemy in the position of a man. Teach me to love Your word and treasure it in my heart. When temptation comes, give me a timely word so I may stand by relying on You, not on myself, and worship and serve You alone. Amen."
  }
 },
 "Matt.5": {
  "id": "companion-matt-5",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 5:1–16　跟從主「有福了」——國度子民的性質與影響",
  "enTitle": "Companion Reading | Matthew 5:1–16 · Following the Lord, “Blessed” — The Nature and Influence of the Kingdom People",
  "questionRefs": [
   [
    [
     "Matt",
     5,
     3
    ],
    [
     "Matt",
     5,
     4
    ],
    [
     "Matt",
     5,
     5
    ],
    [
     "Matt",
     5,
     6
    ],
    [
     "Matt",
     5,
     7
    ],
    [
     "Matt",
     5,
     8
    ],
    [
     "Matt",
     5,
     9
    ],
    [
     "Matt",
     5,
     10
    ],
    [
     "Matt",
     5,
     11
    ],
    [
     "Matt",
     5,
     12
    ]
   ],
   [
    [
     "Matt",
     5,
     13
    ],
    [
     "Matt",
     5,
     14
    ],
    [
     "Matt",
     5,
     15
    ],
    [
     "Matt",
     5,
     16
    ]
   ],
   [
    [
     "Matt",
     5,
     3
    ],
    [
     "Matt",
     5,
     8
    ]
   ],
   [
    [
     "Matt",
     5,
     3
    ],
    [
     "Matt",
     5,
     4
    ],
    [
     "Matt",
     5,
     5
    ],
    [
     "Matt",
     5,
     6
    ],
    [
     "Matt",
     5,
     7
    ],
    [
     "Matt",
     5,
     8
    ],
    [
     "Matt",
     5,
     9
    ],
    [
     "Matt",
     5,
     10
    ],
    [
     "Matt",
     5,
     11
    ],
    [
     "Matt",
     5,
     12
    ]
   ],
   [
    [
     "Matt",
     5,
     3
    ],
    [
     "Matt",
     5,
     8
    ]
   ],
   [
    [
     "Matt",
     5,
     13
    ],
    [
     "Matt",
     5,
     14
    ],
    [
     "Matt",
     5,
     15
    ],
    [
     "Matt",
     5,
     16
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [3, 4],
   [2],
   [],
   [1],
   []
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "主耶穌在山上頒佈國度的憲法，開頭不是列出地上的權利與規條，而是宣告九方面的「有福了」。前段說出國度子民該有的性質，後段接著說出他們對周圍的人應有的影響：作地上的鹽、世上的光。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主所說的九福，分別有哪些內容？",
      "主說我們是「地上的鹽」、「世上的光」，這是什麼意思？"
     ]
    ],
    [
     "經歷問答",
     [
      "主耶穌一再說「有福了」。你認為什麼是真正的福？",
      "讀完九福，你最羨慕哪一項？",
      "今天我能在哪一件事上向主敞開，不再只倚靠自己的想法？",
      "在家人、同學或朋友中，我可以怎樣實際地作鹽、作光？"
     ]
    ]
   ],
   "notes": [
    [
     "太 5:3 註 3",
     "有福，原文含快樂意。有福了，也可譯為福樂了。後文同。新王所說作諸天之國憲法的話，啟示諸天之國的屬靈生活和屬天原則，共七段。第一段（3～12）描述九福之下諸天之國子民的性質。他們靈裏貧窮，為當前的情況哀慟，以溫柔對反對，飢渴慕義，憐憫別人，心裏純潔，製造和平，為義受逼迫，因主遭辱罵，被毀謗。"
    ],
    [
     "太 5:8 註 1",
     "清心是目的專一，只有一個目標，要完成神的旨意榮耀神。（林前十31。）這是為著諸天的國。我們的靈是接受基督的器官，（約一12，三6，）我們的心是基督這生命種子生長的土地。（十三19。）為著諸天的國，我們需要靈裏貧窮，靈裏倒空，使我們能接受基督；我們也需要心裏純潔專一，使基督能在我們裏面毫無攔阻的長大。"
    ],
    [
     "太 5:8 註 2",
     "我們若清心尋求神，就必看見神。看見神是清心之人的賞賜。這福分是為著今天的，也是為著來世的。"
    ],
    [
     "太 5:13 註 2",
     "鹽在性質上是一種殺菌防腐的元素。對敗壞的地，諸天之國的子民就是這樣的元素，防止地完全敗壞。"
    ],
    [
     "太 5:14 註 1",
     "光乃是燈的照耀，光照在黑暗裏的人。對於這黑暗的世界，諸天之國的子民就是這樣的光，除去世界的黑暗。他們在性質上是醫治的鹽，在行為上是照亮的光。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你使我靈裏貧窮，心裏純潔專一，願意讓你進到我裏面、在我裏面長大。願我更多享受你，也在每天的生活中作鹽、作光，使人因著我能更多認識你。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "The Lord Jesus began the constitution of the kingdom not with earthly rights and regulations, but with nine blessings. The first portion describes the nature of the kingdom people; the next shows their influence on others as the salt of the earth and the light of the world.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What are the nine blessings the Lord describes?",
      "What does the Lord mean when He says we are “the salt of the earth” and “the light of the world”?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "Jesus repeatedly says “Blessed.” What do you think it means to be truly blessed?",
      "After reading the nine blessings, which one do you long for the most?",
      "In what part of my life can I open myself to the Lord rather than relying only on my own ideas?",
      "How can I be salt and light among my family, classmates, or friends?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 5:3 Note 1",
     "The Greek word implies happy. It may also be rendered blessed and happy. So in succeeding verses. The word spoken by the new King, being the constitution of the kingdom of the heavens, is a revelation of the spiritual living and heavenly principles of the kingdom of the heavens. It is composed of seven sections. The first section, vv. 3-12, depicts the nature of the people of the kingdom of the heavens, who are under nine blessings. They are people who are poor in spirit, who mourn for the present situation, who are meek in suffering opposition, who are hungry and thirsty for righteousness, who are merciful toward others, who are pure in heart, who make peace, who suffer persecution for righteousness, and who are reproached and evilly spoken of because of the Lord."
    ],
    [
     "Matt. 5:8 Note 1",
     "To be pure in heart is to be single in purpose, to have the single goal of accomplishing God's will for God's glory (1 Cor. 10:31). This is for the kingdom of the heavens. Our spirit is the organ by which we receive Christ (John 1:12; 3:6), whereas our heart is the ground where Christ as the seed of life grows (Matt. 13:19). For the kingdom of the heavens we need to be poor in spirit, empty in our spirit, that we may receive Christ. Also, we need to be pure, single, in our heart that Christ may grow in us without frustration."
    ],
    [
     "Matt. 5:8 Note 2",
     "If we are pure in heart in seeking God, we will see God. Seeing God is a reward to the pure in heart. This blessing is both for today and for the coming age."
    ],
    [
     "Matt. 5:13 Note 2",
     "Salt, by nature, is an element that kills and eliminates the germs of corruption. To the corrupted earth the people of the kingdom of the heavens are such an element, keeping the earth from being fully corrupted."
    ],
    [
     "Matt. 5:14 Note 1",
     "Light is the shining of a lamp to enlighten those in darkness. To the darkened world the people of the kingdom of the heavens are such a light, effacing the world's darkness. In nature they are the healing salt, and in behavior they are the shining light."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, make me poor in spirit and pure in heart. I want to be open to receive You and allow You to grow in me. May I enjoy You more and be salt and light in my daily life, so that others may know You through me. Amen."
  }
 },
 "Matt.6": {
  "id": "companion-matt-6",
  "prayerStandalone": true,
  "first": 19,
  "title": "陪讀｜太 6:19–34　先尋求祂的國——國度子民正確的財物觀",
  "enTitle": "Companion Reading | Matthew 6:19–34 · Seek First His Kingdom—The Kingdom People’s View of Possessions",
  "questionRefs": [
   [
    [
     "Matt",
     6,
     19
    ],
    [
     "Matt",
     6,
     20
    ]
   ],
   [
    [
     "Matt",
     6,
     20
    ],
    [
     "Matt",
     6,
     21
    ],
    [
     "Matt",
     6,
     22
    ],
    [
     "Matt",
     6,
     23
    ]
   ],
   [
    [
     "Matt",
     6,
     24
    ]
   ],
   [
    [
     "Matt",
     6,
     25
    ],
    [
     "Matt",
     6,
     26
    ],
    [
     "Matt",
     6,
     31
    ],
    [
     "Matt",
     6,
     32
    ],
    [
     "Matt",
     6,
     33
    ],
    [
     "Matt",
     6,
     34
    ]
   ],
   [
    [
     "Matt",
     6,
     19
    ],
    [
     "Matt",
     6,
     20
    ],
    [
     "Matt",
     6,
     21
    ],
    [
     "Matt",
     6,
     24
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [1],
   [2],
   [3, 4],
   []
  ],
  "zh": {
   "back": "回到第 19 節",
   "lead": "在國度憲法中，主耶穌說到國度子民如何看待財物與生活的需要。這段話不只是談怎樣使用金錢，更說到我們的財寶、眼光、心和事奉的對象；主也提醒我們信靠天父的供應，先尋求祂的國和祂的義。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌說，我們應當把財寶積蓄在哪裏？",
      "為甚麼要把財寶積蓄在天上？這對我們的心和眼光有甚麼影響？",
      "主為甚麼提醒我們，不能事奉神，又事奉瑪門？",
      "面對生活的需要和對明天的憂慮，主告訴我們應當先尋求甚麼？"
     ]
    ],
    [
     "經歷問答",
     [
      "今天周圍的人通常怎樣使用金錢？你自己又是怎樣使用的？"
     ]
    ]
   ],
   "notes": [
    [
     "太 6:20 註 1",
     "“積蓄財寶在天上，”乃是將財物分給貧窮的人，（十九21，）並顧到缺乏的聖徒，（徒二45，四34～35，十一29，羅十五26，）以及主的僕人。（腓四16～17。）"
    ],
    [
     "太 6:22 註 1",
     "我們的兩眼一次只能注視一樣東西，倘若想要同時看兩樣東西，眼光就會糢糊。我們的眼睛若只注視一樣東西，眼光就會單一，並且我們的全身就明亮。我們若將財寶積蓄在天上，又積蓄在地上，我們的眼光就會糢糊。我們若要有單一的眼光，就必須將財寶積蓄在一處。"
    ],
    [
     "太 6:24 註 3",
     "亞蘭文，指錢財、財富。這裏的瑪門與神對立，指明錢財或財富是神的對頭，奪取神子民對神的事奉。"
    ],
    [
     "太 6:32 註 1",
     "國度子民有天父神聖的生命，作他們遵行國度新律法的力量。他們也有天父顧念他們物質的需要，使他們不需要為此憂慮。天父是他們力量和供應的源頭。因此，他們無需軟弱，也無需缺乏。"
    ],
    [
     "太 6:34 註 1",
     "國度子民絕不該活在明天，只該活在今天。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你使我的心單一，不受錢財的霸佔。教導我善用你所託付的財物，學習先尋求你的國和你的義。主，我相信天父知道我的需要，求你帶領我活在今天，信靠你每一天的供應。阿們。"
  },
  "en": {
   "back": "Return to verse 19",
   "lead": "In the constitution of the kingdom, the Lord Jesus shows the kingdom people how to regard possessions and the necessities of life. He speaks not only about how we use money but also about our treasure, our vision, our heart, and whom we serve. He tells us to trust our heavenly Father’s provision and to seek first His kingdom and His righteousness.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "Where does the Lord Jesus tell us to store up treasure?",
      "Why should we store up treasure in heaven, and what effect does it have on our heart and vision?",
      "Why does the Lord remind us that we cannot serve both God and mammon?",
      "When we face daily needs and worries about tomorrow, what does the Lord tell us to seek first?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "How do the people around you usually use their money, and how do you use yours?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 6:20, note 1 (translation of supplied Chinese note)",
     "Storing up treasure in heaven means sharing possessions with the poor (19:21) and caring for needy saints (Acts 2:45; 4:34–35; 11:29; Rom. 15:26) and the Lord’s servants (Phil. 4:16–17)."
    ],
    [
     "Matt. 6:22, note 1 (translation of supplied Chinese note)",
     "Our eyes can focus on only one object at a time. Trying to look at two things at once blurs our vision; having a single focus makes our whole body full of light. Storing up treasure both in heaven and on earth blurs our vision. To have a single eye we need to store up treasure in heaven."
    ],
    [
     "Matt. 6:24, note 3 (translation of supplied Chinese note)",
     "This Aramaic word means money or wealth. Mammon stands in opposition to God, indicating that wealth is God’s rival and can take away the service His people owe Him."
    ],
    [
     "Matt. 6:32, note 1 (translation of supplied Chinese note)",
     "The kingdom people have the heavenly Father’s divine life as the strength to keep the new law of the kingdom. The Father also cares for their material needs, so they need not be anxious. He is the source of their strength and supply. They therefore need not be weak or lack supply."
    ],
    [
     "Matt. 6:34, note 1 (translation of supplied Chinese note)",
     "The kingdom people should not live in tomorrow but in today."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, make my heart single and keep it from being possessed by money. Teach me to use what You have entrusted to me and to seek first Your kingdom and Your righteousness. I believe the heavenly Father knows my needs. Lead me to live in today and to trust Your provision day by day. Amen."
  }
 },
 "Matt.7": {
  "id": "companion-matt-7",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 7:1–12　正確的人際關係——刺與梁木",
  "enTitle": "Companion Reading | Matthew 7:1–12 · Treating Others Properly — The Splinter and the Beam",
  "questionRefs": [
   [
    [
     "Matt",
     7,
     1
    ],
    [
     "Matt",
     7,
     2
    ]
   ],
   [
    [
     "Matt",
     7,
     3
    ],
    [
     "Matt",
     7,
     4
    ],
    [
     "Matt",
     7,
     5
    ]
   ],
   [
    [
     "Matt",
     7,
     7
    ],
    [
     "Matt",
     7,
     8
    ],
    [
     "Matt",
     7,
     9
    ],
    [
     "Matt",
     7,
     10
    ],
    [
     "Matt",
     7,
     11
    ],
    [
     "Matt",
     7,
     12
    ],
    [
     "Luke",
     11,
     13,
     "b"
    ]
   ],
   [
    [
     "Matt",
     7,
     1
    ],
    [
     "Matt",
     7,
     2
    ],
    [
     "Matt",
     7,
     12
    ]
   ],
   [
    [
     "Matt",
     7,
     1
    ],
    [
     "Matt",
     7,
     2
    ],
    [
     "Matt",
     7,
     3
    ],
    [
     "Matt",
     7,
     4
    ],
    [
     "Matt",
     7,
     5
    ]
   ],
   [
    [
     "Matt",
     7,
     3
    ],
    [
     "Matt",
     7,
     4
    ],
    [
     "Matt",
     7,
     5
    ]
   ],
   [
    [
     "Matt",
     7,
     3
    ],
    [
     "Matt",
     7,
     4
    ],
    [
     "Matt",
     7,
     5
    ],
    [
     "Matt",
     7,
     12
    ]
   ]
  ],
  "questionNotes": [
   [0, 1],
   [3],
   [],
   [],
   [],
   [2],
   []
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "第五、六章說到國度子民內裏的性質、生活和追求；到了第七章，主耶穌把教導帶進人與人實際的相處中。祂不是要我們對是非沒有分辨，而是提醒我們：不要只盯著別人的錯，卻忽略自己的光景。真正顧到人，是先在主面前受光照，再以憐憫和體諒對待別人。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌說「不要審判」，這裏的「審判」是什麼意思？",
      "主所說的「刺」與「梁木」，分別代表什麼？",
      "主在教導我們如何待人時，為甚麼接著說「求、尋找、叩門」？"
     ]
    ],
    [
     "經歷問答",
     [
      "你認為與人相處，最重要的原則是什麼？",
      "你有沒有批評別人，或被別人批評的經歷？",
      "當我們看見別人的缺點時，應當有什麼反應？",
      "我們可以怎樣在日常相處中，實際經歷「刺與梁木」的原則？"
     ]
    ]
   ],
   "notes": [
    [
     "太 7:1 註 2",
     "或，論斷。國度子民在國度屬天的管治之下，活在謙卑的靈裏，總是審判（論斷）自己，不審判別人。"
    ],
    [
     "太 7:2 註 1",
     "在國度屬天的管治之下，國度子民用甚麼審判人，也必受甚麼審判。他們若用公義審判別人，也要受主公義的審判；他們若用憐憫審判別人，也要受主憐憫的審判。憐憫原是向審判誇勝的。（雅二13。）"
    ],
    [
     "太 7:3 註 1",
     "我們是國度的子民，在國度屬天的管治之下，活在謙卑的靈裏，每當我們看見弟兄眼中的刺，就必須想到自己眼中的梁木。我們弟兄眼中的刺，必須使我們想到自己眼中的梁木。"
    ],
    [
     "太 7:5 註 2",
     "只要梁木還留在我們眼中，我們的眼光就模糊，不能看得清楚。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你光照我，使我先看見自己的情形，不輕易論斷別人。當我看見人的缺點時，教我存著謙卑的靈，能體諒、憐憫並真實幫助人。主阿，也使我學習用自己盼望被對待的方式來對待身邊的人。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "In chapters 5 and 6, the Lord speaks about the inward nature, living, and pursuit of the kingdom people. In chapter 7, He brings these teachings into our relationships with others. His words do not mean that we can never discern right from wrong. Rather, He warns us not to focus on the faults of others while ignoring our own condition. To truly care for people, we need to be enlightened before the Lord first, and then treat others with mercy and consideration.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "When the Lord Jesus says, “Do not judge,” what does “judge” mean here?",
      "What do the “splinter” and the “beam” in the Lord’s words represent?",
      "Q7 (Truth Extension): Why does the Lord follow His teaching on how to treat others with “ask, seek, and knock”?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What do you think is the most important principle in getting along with others?",
      "Have you ever criticized someone, or been criticized by someone else?",
      "How should we respond when we notice someone else’s shortcomings?",
      "How can we put the principle of the splinter and the beam into practice in everyday relationships?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 7:1 Note 2",
     "The kingdom people, living in a humble spirit under the heavenly ruling of the kingdom, always judge themselves, not others."
    ],
    [
     "Matt. 7:2 Note 1",
     "Under the heavenly ruling of the kingdom, the kingdom people will be judged with what they judge others. If they judge others with righteousness, they will be judged with righteousness by the Lord; if they judge others with mercy, they will be judged with mercy by the Lord. Mercy triumphs over judgment (James 2:13)."
    ],
    [
     "Matt. 7:3 Note 1",
     "As the kingdom people, living in a humble spirit under the heavenly ruling of the kingdom, we must consider the beam in our own eye whenever we look at the splinter in our brother's eye. The splinter in our brother's eye must remind us of the beam in our own eye."
    ],
    [
     "Matt. 7:5 Note 2",
     "As long as the beam remains in our eye, our vision is blurred and we cannot see clearly."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, shine on me so that I may see my own condition first instead of judging others too quickly. When I notice someone’s shortcomings, teach me to be humble, considerate, and merciful, and to offer genuine help. Lord, also teach me to treat those around me in the way I would want to be treated. Amen."
  },
  "verseExcerpts": {
   "Luke.11.13.b": {
    "zh": "何況天上的父，豈不更將聖靈給求祂的人麼？",
    "en": "How much more will the Father in heaven give the Holy Spirit to those who ask Him?"
   }
  }
 },
 "Matt.8": {
  "id": "companion-matt-8",
  "prayerStandalone": true,
  "first": 23,
  "title": "陪讀｜太 8:23–34　平靜風和海——認識國度之王的權柄",
  "enTitle": "Companion Reading | Matthew 8:23–34 · Calming the Winds and the Sea — The Authority of the King",
  "questionRefs": [
   [
    [
     "Matt",
     8,
     26
    ]
   ],
   [
    [
     "Matt",
     8,
     31
    ],
    [
     "Matt",
     8,
     32
    ],
    [
     "Matt",
     12,
     43
    ],
    [
     "Matt",
     12,
     44
    ]
   ],
   [
    [
     "Matt",
     8,
     29
    ],
    [
     "Eph",
     6,
     12
    ]
   ],
   [
    [
     "Matt",
     8,
     24
    ],
    [
     "Matt",
     8,
     25
    ],
    [
     "Matt",
     8,
     26
    ],
    [
     "Rom",
     10,
     17
    ]
   ],
   [
    [
     "Acts",
     26,
     18
    ],
    [
     "Mark",
     16,
     16
    ]
   ]
  ],
  "questionNotes": [
   [
    1
   ],
   [
    2,
    3,
    4
   ],
   [],
   [
    0
   ],
   []
  ],
  "messageVerses": [
   26,
   29,
   31,
   32
  ],
  "zh": {
   "back": "回到第 23 節",
   "lead": "主耶穌在五至七章頒佈國度憲法；到了八章，祂不僅有教訓人的權柄，也顯出管理風海、勝過鬼的權柄。這段故事既使我們認識主的身位，也讓我們看見：即使環境像風浪一樣劇烈，主的話仍是信心的根據。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌為甚麼會「斥責」沒有生命的風和海？",
      "主耶穌趕鬼時，鬼為甚麼央求祂讓牠們進入豬羣？",
      "聖經中所說的「撒但、邪靈、鬼」，彼此有甚麼分別與關係？"
     ]
    ],
    [
     "經歷問答",
     [
      "當我們面對生活中的「大風暴」，應當怎樣面對？",
      "我們該怎樣認識並脫離黑暗的權勢？"
     ]
    ]
   ],
   "notes": [
    [
     "太 8:26 註 1",
     "『信』來自主的話，並在於主的話。（羅十17。）主在18節吩咐他們離開到對岸去。他們若信這話，就不需要像25節那樣禱告了。他們對主的話領會得不彀，因此他們的信心小。"
    ],
    [
     "太 8:26 註 2",
     "斥責不是對無生命之物，乃是對有位格之物而發的。王斥責風和海，因爲風裏有撒但的墮落天使，（弗六12，）海裏有鬼。（32。）空中墮落的天使和水中的鬼，合力阻止王渡到對岸，因爲他們曉得祂要去趕出那邊的鬼。（28～32。）"
    ],
    [
     "太 8:31 註 1",
     "這指明鬼是在王的能力和權柄之下。"
    ],
    [
     "太 8:32 註 1",
     "這是王帶着權柄的命令，鬼就聽從了。王答應鬼的央求，讓牠們進入豬羣，因爲在神眼中，豬是不潔淨的。（利十一7。）"
    ],
    [
     "太 8:32 註 2",
     "豬羣受不了鬼附，就投入海裏。鬼同意，因爲水是牠們的住處。（十二43～44，見創世記生命讀經第二篇。）"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你是有權柄的主。當我遇見風浪、感到害怕時，求你用你的話堅固我的信心。使我不只看見環境，更認識你、倚靠你，並且跟從你。阿們。",
   "message": "書報補充｜撒但、邪靈與鬼",
   "ministryParts": [
    {
     "text": "原稿附的說明（參《創世記生命讀經》第二篇；屬書報的解釋，並非太八直接記載的歷史）：",
     "heading": true
    },
    {
     "text": "撒但：路西弗，原是天使長，因背叛神要與神同等而受審判。",
     "heading": false
    },
    {
     "text": "邪靈：當撒但背叛神的時候，他大部分的天使都跟隨他背叛，成了墮落的天使，就是邪靈，住在空中。就是以弗所六12所說執政的、掌權的。",
     "heading": false
    },
    {
     "text": "鬼：那時在地上的活類，後來成了地上的鬼，當時也參與撒但的背叛。",
     "heading": false
    },
    {
     "text": "研讀提示：Q3所涉及的「鬼源於亞當以前的活類」是《創世記生命讀經》第二篇根據多處經文提出的解釋，並非太八23～34直接記載的內容。",
     "heading": false
    }
   ],
   "originalReflection": true,
   "sources": [
    [
     "來源：第八章陪讀原稿；原稿參《創世記生命讀經》第二篇",
     ""
    ]
   ]
  },
  "en": {
   "back": "Return to verse 23",
   "lead": "Matthew 8:23–34 presents the authority of the Lord Jesus as the King: He commands the winds and the sea, and He also exercises authority over demons. The passage invites us to know who He is and to trust His word.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "Why did the Lord Jesus rebuke the winds and the sea, which are lifeless?",
      "When the Lord Jesus cast out demons, why did they beg Him to send them into a herd of hogs?",
      "As we read the Bible, we encounter three terms: Satan, evil spirits, and demons. What is the difference between them, and how are they related?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What should we do when we face the “great storms” of daily life?",
      "Why do we need to recognize the authority of darkness, and how can a person be delivered from it?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 8:26, note 1",
     "Faith comes from and depends on the word of the Lord (Rom. 10:17). In v. 18 the Lord gave them a word, telling them to depart to the other side. If they had believed that word, they would not have needed to pray as they did in v. 25. They did not have a full realization concerning the Lord’s word; thus, their faith was little."
    ],
    [
     "Matt. 8:26, note 2",
     "A rebuke is not given to lifeless things but to things with personality. The King rebuked the winds and the sea because in the winds were the fallen angels of Satan (Eph. 6:12) and in the sea were the demons (v. 32). The fallen angels in the air and the demons in the water collaborated to frustrate the King from going to the other side of the sea because they knew He would cast out the demons there (vv. 28-32)."
    ],
    [
     "Matt. 8:31, note 1",
     "This indicates that the demons were under the power and authority of the King."
    ],
    [
     "Matt. 8:32, note 1",
     "This was the King’s authoritative order, and the demons obeyed it. The King complied with the demons’ entreaty and allowed them to enter into the hogs because hogs are unclean in the eyes of God (Lev. 11:7)."
    ],
    [
     "Matt. 8:32, note 2",
     "The hogs would not tolerate being possessed by the demons, and they rushed into the sea. The demons consented because the water is their lodging place (12:43-44; see Life-study of Genesis, Message Two)."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, thank You that You have authority over every storm and over the powers of darkness. Open our eyes to know You, strengthen our faith through Your word, and lead us to trust and follow You. Amen.",
   "message": "Ministry Background | Satan, Evil Spirits, and Demons",
   "ministryParts": [
    {
     "text": "Background provided in the original study outline (ministry interpretation, not an explicit historical account in Matthew 8):",
     "heading": true
    },
    {
     "text": "Satan: The original outline identifies him as Lucifer, originally an archangel, who rebelled against God and sought equality with God.",
     "heading": false
    },
    {
     "text": "Evil spirits: According to that outline, most of the angels who followed Satan in his rebellion became fallen angels, associated with the spiritual forces in the heavenlies (Eph. 6:12).",
     "heading": false
    },
    {
     "text": "Demons: The outline connects them with living creatures on the earth at the time of the rebellion, following the interpretation in Life-study of Genesis, Message Two. This proposed origin is not directly narrated in Matthew 8.",
     "heading": false
    }
   ],
   "originalReflection": true,
   "sources": [
    [
     "Source: Matthew 8 companion draft, referring to Life-study of Genesis, Message 2",
     ""
    ]
   ]
  }
 },
 "Matt.11": {
  "id": "companion-matt-11",
  "prayerStandalone": true,
  "first": 16,
  "title": "陪讀｜太 11:16–30　到主這裏來得安息",
  "enTitle": "Companion Reading | Matthew 11:16–30 · Come to the Lord and Find Rest",
  "questionRefs": [
   [
    [
     "Matt",
     11,
     16
    ],
    [
     "Matt",
     11,
     17
    ],
    [
     "Matt",
     11,
     18
    ],
    [
     "Matt",
     11,
     19
    ]
   ],
   [
    [
     "Matt",
     11,
     17
    ],
    [
     "Matt",
     11,
     18
    ],
    [
     "Matt",
     11,
     19
    ]
   ],
   [
    [
     "Matt",
     11,
     18
    ],
    [
     "Matt",
     11,
     19
    ],
    [
     "1Cor",
     1,
     30
    ]
   ],
   [
    [
     "Matt",
     11,
     20
    ],
    [
     "Matt",
     11,
     24
    ],
    [
     "Matt",
     11,
     25
    ]
   ],
   [
    [
     "Matt",
     11,
     25
    ],
    [
     "Matt",
     11,
     26
    ],
    [
     "Matt",
     11,
     27
    ],
    [
     "Matt",
     11,
     28
    ],
    [
     "Matt",
     11,
     29
    ],
    [
     "Matt",
     11,
     30
    ]
   ],
   [
    [
     "Matt",
     11,
     28
    ],
    [
     "Matt",
     11,
     29
    ],
    [
     "Matt",
     11,
     30
    ],
    [
     "John",
     4,
     34
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [1],
   [2],
   [5],
   [3, 4],
   [6]
  ],
  "messageVerses": [
   28,
   29,
   30
  ],
  "zh": {
   "back": "回到第 16 節",
   "lead": "這段經文中，約翰與主耶穌以不同方式傳福音，這世代的人卻都不接受。即使面對毀謗與棄絕，主仍頌揚父、以父的旨意為滿足，並呼召勞苦擔重擔的人到祂這裏來得安息。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌向這世代傳揚福音時，這世代的人有甚麼反應？",
      "為甚麼施浸者約翰不喫不喝，主耶穌卻又喫又喝？",
      "面對人對約翰與主耶穌互相矛盾的評論，我們應當根據甚麼原則生活？"
     ]
    ],
    [
     "經歷問答",
     [
      "當別人批評或誤解你時，你通常會怎樣回應？",
      "主面對人的棄絕與毀謗時有甚麼反應？當我們遇見挫折時，如何能有真正的安息？",
      "我們可以怎樣實際地「到主這裏來」得安息？"
     ]
    ]
   ],
   "notes": [
    [
     "太 11:17 註 1",
     "基督和施浸者約翰『吹笛』傳國度的福音，但猶太教徒不因救恩的喜樂而『跳舞。』約翰和基督『哀歌』傳悔改，但他們不因罪的憂傷而『捶胸。』神的義要求他們悔改，但他們不肯順從；神的恩典賜給他們救恩，但他們不願接受。"
    ],
    [
     "太 11:18 註 1",
     "約翰來是要領人悔改，（可一4，）叫他們爲罪憂傷，他沒有胃口喫喝；（路一15～17；）但基督來，是要把救恩帶給罪人，叫他們在其中喜樂，祂樂於和他們同喫同喝。（九10～11。）國度的子民不在規條之下，他們跟從神的智慧，專注於內住的基督，（祂是國度子民的智慧—林前一30，）並不注意外面的生活方式。"
    ],
    [
     "太 11:19 註 3",
     "智慧就是基督。（林前一24，30。）凡基督所行的，都是憑着神的智慧，就是祂自己。這智慧乃是從祂智慧的行爲、智慧的行事，得稱義、得表白。"
    ],
    [
     "太 11:25 註 3",
     "直譯，以頌揚承認。主以頌揚承認父完成祂經綸的路。雖然眾人對祂的職事毫無反應，反倒毀謗祂，（16～19，）幾個大城也都棄絕祂，（20～24，）但祂頌揚父，承認父的旨意。祂不求工作的亨通，只求父的旨意；祂的滿足和安息不在於人對祂的瞭解和歡迎，只在於父對祂的認識。（26～27。）"
    ],
    [
     "太 11:28 註 2",
     "安息不僅是指從律法與宗教，或工作與責任的勞苦並重擔中得着釋放，也是指完全的平安和完滿的滿足。"
    ],
    [
     "太 11:29 註 1",
     "柔和，或，溫柔。意卽不抵抗任何反對。謙卑，意卽不重看自己。在一切的敵對中，主是柔和的；在一切的棄絕裏，祂心裏是謙卑的。祂將自己完全降服於父的旨意，不爲自己作甚麼，也不盼望爲自己得甚麼。因此，無論環境如何，祂心裏都有安息；祂完全以父的旨意爲滿足。"
    ],
    [
     "太 11:29 註 3",
     "負主的軛就是接受父的旨意。這不是受律法或宗教義務的規律或支配，也不是受任何工作的奴役，乃是受父旨意的約束。主過這樣的生活，並不在意別的，只在意祂父的旨意。（約四34，五30，六38。）祂將自己完全降服於父的旨意。（二六39，42。）因此，祂要我們跟祂學。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你呼召勞苦擔重擔的人到你這裏來。當我面對誤解、挫折與壓力時，教我不憑自己爭辯，乃轉向你，接受父的旨意，跟你學習柔和謙卑，使我的魂在你裏面得着安息。阿們。",
   "message": "信息加強｜到主這裏來得安息",
   "ministryParts": [
    {
     "text": "我們盡職事遭受反對時，我們若抵抗，就沒有平安。但我們若不抵抗，而降服於父的旨意，見證反對是出於父，我們魂裏就會得著安息。施浸者約翰不認為他的下監是出於父，所以他沒有安息。他若領悟他的下監是由於父的旨意，即使在監裏，他也必得著安息。基督這位屬天的君王，總是降服於父的旨意，接受神的旨意作祂的分，不抵抗任何事，所以祂一直有安息。我們必須跟祂學，也必須接受這樣的觀點。若是這樣，我們魂裏就會得著安息。",
     "heading": false
    }
   ],
   "sources": [
    [
     "《馬太福音生命讀經》：到主這裏來得安息",
     "https://ministrydigest.twgbr.org/8026-0101/webpg/5-2-1.html"
    ]
   ]
  },
  "en": {
   "back": "Return to verse 16",
   "lead": "John and the Lord Jesus ministered in different ways, yet people of their generation rejected both. Even when He faced slander and rejection, the Lord extolled the Father and found satisfaction in His will. Then He called those who toil and are burdened to come to Him for rest.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "How did the people of that generation respond when the Lord Jesus proclaimed the gospel?",
      "Why did John the Baptist neither eat nor drink, while the Lord Jesus ate and drank with others?",
      "In the face of the conflicting criticism directed at John and the Lord Jesus, what principle should guide our living?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "When others criticize or misunderstand you, how do you usually respond?",
      "How did the Lord respond when people rejected and slandered Him? How can we find genuine rest when we face setbacks?",
      "In what practical ways can we “come to” the Lord and receive rest?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 11:17, note 1",
     "Christ and John the Baptist “played the flute” to preach the gospel of the kingdom, but the Jewish religionists did not “dance” for the joy of salvation; John and Christ “sang a dirge” to preach repentance, but the Jewish religionists did not mourn for the grief of sin. The righteousness of God demanded that they repent, but they would not obey; the grace of God afforded them salvation, but they would not receive it."
    ],
    [
     "Matt. 11:18, note 1",
     "John, coming to bring men to repentance (Mark 1:4) and to cause them to grieve for sin, had no taste for eating and drinking (Luke 1:15-17), whereas Christ, coming to bring salvation to sinners and to cause them to rejoice in it, had the joy of eating and drinking with them (9:10-11). The kingdom people, who are under no regulation, follow the divine wisdom, concentrating on the indwelling Christ, who is their wisdom (1 Cor. 1:30), not on the outward manner of life."
    ],
    [
     "Matt. 11:19, note 3",
     "Wisdom is Christ (1 Cor. 1:24, 30). Whatever Christ did was done by the wisdom of God, which is Christ Himself. This wisdom was justified, vindicated, by His wise works, His wise deeds."
    ],
    [
     "Matt. 11:25, note 2",
     "Lit., acknowledge with extolment. The Lord acknowledged with extolment the Father’s way in carrying out His economy. Although people, instead of responding to His ministry, slandered Him (vv. 16-19) and the leading cities rejected Him (vv. 20-24), He extolled the Father, acknowledging the Father’s will. He did not seek prosperity in His work but sought the Father’s will; His satisfaction and rest were not in being understood and welcomed by man but in being known by the Father (vv. 26-27)."
    ],
    [
     "Matt. 11:28, note 2",
     "Rest refers not only to being set free from the toil and burden under the law or religion or under any work or responsibility, but also to perfect peace and full satisfaction."
    ],
    [
     "Matt. 11:29, note 3",
     "To be meek, or gentle, means not to resist opposition, and to be lowly means not to have self-esteem. Throughout all the opposition the Lord was meek, and throughout all the rejection He was lowly in heart. He submitted Himself fully to the will of His Father, not wanting to do anything for Himself or expecting to gain something for Himself. Hence, regardless of the situation He had rest in His heart; He was fully satisfied with His Father’s will."
    ],
    [
     "Matt. 11:29, note 2",
     "To take the Lord’s yoke is to take the will of the Father. It is not to be regulated or controlled by any obligation of the law or religion or to be enslaved by any work, but to be constrained by the will of the Father. The Lord lived such a life, caring for nothing but the will of His Father (John 4:34; 5:30; 6:38). He submitted Himself fully to the Father’s will (26:39, 42). Hence, He asks us to learn from Him."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, I come to You with my burdens. When I face misunderstanding or setbacks, teach me to trust You, accept the Father’s will, and learn Your meekness and lowliness. Give my soul rest in You. Amen.",
   "message": "Ministry Emphasis | Come to the Lord and Find Rest",
   "ministryParts": [
    {
     "text": "When we meet opposition in our ministry, if we resist, we have no peace. But if we do not resist and instead submit to the Father’s will, recognizing that the opposition is under the Father’s sovereign arrangement, we will find rest in our souls. John the Baptist did not regard his imprisonment as being according to the Father’s will, and therefore he had no rest. Had he realized that his imprisonment was according to the Father’s will, he would have had rest even in prison. Christ, the heavenly King, always submitted to the Father’s will. He received God’s will as His portion and did not resist anything; therefore, He always had rest. We must learn from Him and adopt this view. In this way we will find rest in our souls.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Life-study of Matthew · English companion reading",
     "https://ministrydigest.twgbr.org/8026-0101/webpg/5-2-1.html"
    ]
   ]
  }
 },
 "Matt.12": {
  "id": "companion-matt-12",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 12:1–21　壓傷的蘆葦不折斷，將殘的火把不吹滅",
  "enTitle": "Companion Reading | Matthew 12:1–21 · A Bruised Reed He Will Not Break; Smoking Flax He Will Not Quench",
  "questionRefs": [
   [
    [
     "Matt",
     12,
     1
    ],
    [
     "Matt",
     12,
     2
    ],
    [
     "Matt",
     12,
     9
    ],
    [
     "Matt",
     12,
     10
    ],
    [
     "Matt",
     12,
     13
    ],
    [
     "Matt",
     12,
     14
    ]
   ],
   [
    [
     "Matt",
     12,
     3
    ],
    [
     "Matt",
     12,
     4
    ],
    [
     "Matt",
     12,
     5
    ],
    [
     "Matt",
     12,
     6
    ],
    [
     "Matt",
     12,
     7
    ],
    [
     "Matt",
     12,
     8
    ],
    [
     "Matt",
     12,
     11
    ],
    [
     "Matt",
     12,
     12
    ],
    [
     "Mark",
     2,
     27
    ],
    [
     "Matt",
     11,
     28
    ]
   ],
   [
    [
     "Matt",
     12,
     6
    ],
    [
     "Matt",
     12,
     7
    ],
    [
     "Matt",
     12,
     8
    ],
    [
     "Matt",
     12,
     11
    ],
    [
     "Matt",
     12,
     12
    ],
    [
     "Matt",
     12,
     13
    ]
   ],
   [
    [
     "Matt",
     12,
     18
    ],
    [
     "Matt",
     12,
     19
    ],
    [
     "Matt",
     12,
     20
    ],
    [
     "Matt",
     12,
     21
    ]
   ],
   [
    [
     "Matt",
     12,
     20
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [],
   [1, 2],
   [3],
   []
  ],
  "messageVerses": [
   18,
   19,
   20,
   21
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "門徒在安息日掐麥穗，主耶穌又在安息日醫治枯乾手的人，因此受到法利賽人的指控。主藉這兩件事啟示自己是安息日的主，也顯明祂更顧到人的需要；祂對被棄絕、受壓傷的人仍然滿了憐憫。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌和祂的門徒作了哪兩件事，使法利賽人指控他們？",
      "安息日原本是為了甚麼而設立的？主如何指出它真正的意義？",
      "主耶穌為甚麼在安息日作法利賽人認為不可作的事？這些事啟示祂是誰？"
     ]
    ],
    [
     "經歷問答",
     [
      "主說「壓傷的蘆葦，祂不折斷；將殘的火把，祂不吹滅」，這描繪主怎樣對待軟弱的人？",
      "在你的生活中，有沒有覺得自己像壓傷的蘆葦或將殘的火把，卻仍經歷主的顧惜？"
     ]
    ]
   ],
   "notes": [
    [
     "太 12:2 註 1",
     "安息日是爲着叫猶太人記念神完成創造的工作，（創二2，）守住神與他們立約的證據，（結二十12，）並記念神給他們的救贖。（申五15。）因此，在宗教的法利賽人眼中，瀆犯安息日是非常嚴重的事。對他們來說，那是不可作的事，是不合乎聖經的。但他們沒有充分的聖經知識。他們按着自己貧乏的知識，只顧遵守安息日的儀式，卻不顧人的飢餓。遵守虛空的儀式，真是愚昧！"
    ],
    [
     "太 12:8 註 1",
     "主在這裏指明第三個轉換，就是維持主權的轉換，從安息日轉到安息日的主。祂是安息日的主，有權更改安息日的規條。因此，主給定罪人的法利賽人三重的判決。祂是真大衞、更大的殿、安息日的主。所以當安息日，無論祂喜歡作甚麼，祂都能作；並且無論祂作甚麼，都是祂所稱義的。祂是在一切儀式和規條之上。旣然祂在這裏，人就不該注意任何儀式和規條。"
    ],
    [
     "太 12:10 註 1",
     "本章記載主在兩個安息日的行動。（路六1，6。）祂在頭一個安息日所作的，指明祂顧到自己是身體的頭。祂是頭，祂是一切：真大衞、更大的殿、安息日的主。祂在第二個安息日所作的，表明祂顧念祂的肢體。在這個安息日，祂治好了一個人枯乾的手，祂把這人比喻爲一隻羊。（11～12。）手是身體上的肢體，羊是羊羣的一分子。主爲着治好祂的肢體，爲着拯救落坑的羊，甚麼事都肯作。不管是不是安息日，主關心的是治好祂身體上死的肢體。對祂來說，規條是無關緊要的，惟獨拯救祂落坑的羊纔是一切。"
    ],
    [
     "太 12:20 註 1",
     "猶太人習慣用蘆葦作笛子。當蘆葦壓傷了，他們就折斷。他們也用麻燃油作火把。油用盡了，麻冒煙，他們就吹滅。主的百姓有些就像壓傷的蘆葦，不能吹出樂音；有些就像冒煙的火把，不能發出亮光。然而，主不折斷壓傷的蘆葦，也不吹滅冒煙的火把。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你顧到有需要的人，也不折斷壓傷的蘆葦，不吹滅將殘的火把。當我軟弱、失去力量時，求你使我認識你的憐憫，接受你的供應，也學習用你的心顧惜別人。阿們。",
   "message": "信息加強｜壓傷的蘆葦不折斷，將殘的火把不吹滅",
   "ministryParts": [
    {
     "text": "二十節乃是進一步的引用以賽亞書，說，『壓傷的蘆葦，祂不折斷；將殘的火把，祂不吹滅，直到祂施行公理，至於得勝。』基督是被靈所膏的一位，祂不僅在街上默默無聲，並且壓傷的蘆葦，祂不折斷；將殘的火把，祂不吹滅。這指明祂被棄絕並反對時，仍然滿了憐憫。反對祂的猶太人就像壓傷的蘆葦，將殘的火把。猶太人習慣用蘆葦作笛子。當蘆葦壓傷了，他們就折斷。他們也用麻燃油作火把。油用盡了，麻冒煙，他們就吹滅。主的百姓有些就像壓傷的蘆葦，不能吹出樂音；有些就像冒煙的火把，不能發出亮光。然而，主不折斷壓傷的蘆葦，也不吹滅冒煙的火把。雖然主被棄絕，但祂還是滿了憐憫。甚至那些成為壓傷之蘆葦的人，祂也不折斷；那些成為將殘之火把的人，祂也不吹滅。反之，祂仍願向他們眾人敞開憐憫和恩典的門。今天，在祂的跟從者和信徒中間，許多人成了壓傷的蘆葦，不能再吹出樂音。通常，這些壓傷的蘆葦該被折斷、丟棄。但基督不這樣作，此外，許多信徒不再像明光焚燒。按常例說，祂該把他們全部吹滅、扔掉。但祂也不這樣作，反而滿了憐憫。不論有多少的反對、逼迫和攻擊，這位屬天的君王總是滿了憐憫。祂是滿了憐憫、君尊的救主。今天你也許棄絕祂，可是祂還是憐憫你。明天你若說，『主耶穌，我悔改，』祂就會慈愛的對待你。祂是何等一位憐憫的救主！祂絕不折斷壓傷的蘆葦，也不吹滅將殘的火把。祂會等待你接受祂的憐憫和恩典。",
     "heading": false
    }
   ],
   "sources": [
    [
     "《馬太福音生命讀經》第三十二篇",
     "https://line.twgbr.org/life-study/40_32.html"
    ]
   ]
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "When the disciples picked grain and the Lord healed a man with a withered hand on the Sabbath, the Pharisees accused them. Through these two incidents the Lord revealed that He is the Lord of the Sabbath and that He cares for people’s needs. Even when rejected, He remained full of mercy toward the weak and bruised.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What two things did the Lord Jesus and His disciples do that led the Pharisees to accuse them?",
      "For what purpose was the Sabbath originally established, and how did the Lord reveal its true meaning?",
      "Why did the Lord Jesus do what the Pharisees considered unlawful on the Sabbath? What do these acts reveal about who He is?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What does the Lord’s saying about a bruised reed and smoking flax show us about the way He cares for weak people?",
      "Have you ever felt like a bruised reed or smoking flax, yet experienced the Lord’s tender care in your life?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 12:2, note 1",
     "The Sabbath was ordained so that the Jews would remember the completion of God’s creation (Gen. 2:2), keep the sign of God’s covenant made with them (Ezek. 20:12), and remember God’s redemption accomplished for them (Deut. 5:15). Hence, to profane the Sabbath was a serious matter in the eyes of the religious Pharisees. To them it was not lawful, not scriptural. But they did not have adequate knowledge of the Scriptures. Based on their meager knowledge, they cared for the ritual of keeping the Sabbath, not for the hunger of the people. What folly to observe a vain ritual!"
    ],
    [
     "Matt. 12:8, note 1",
     "Here the Lord indicated the third turn, a right-asserting turn from the Sabbath to the Lord of the Sabbath. As the Lord of the Sabbath, He had the right to change the regulations concerning the Sabbath. Thus, the Lord gave the condemning Pharisees a threefold verdict. He was the real David, the greater temple, and the Lord of the Sabbath. Therefore, He could do whatever He liked on the Sabbath, and whatever He did was justified by Himself. He was above all rituals and regulations. Since He was there, no attention should have been paid to any ritual or regulation."
    ],
    [
     "Matt. 12:10, note 1",
     "This chapter records the Lord’s move on two Sabbaths (Luke 6:1, 6). What He did on the first Sabbath indicates that He cared for Himself as the Head of the Body. As the Head, He is everything—the real David, the greater temple, and the Lord of the Sabbath. What He did on the second Sabbath signifies that He cared for His members. On this Sabbath He healed a man’s withered hand, likening this man to a sheep (vv. 11-12). The hand is a member of the body, and the sheep is a member of the flock. The Lord would do anything for the healing of His members, for the rescue of His fallen sheep. Sabbath or no Sabbath, the Lord is interested in healing the dead members of His Body. To Him, regulations do not matter; the rescue of His fallen sheep means everything."
    ],
    [
     "Matt. 12:20, note 1",
     "The Jews were accustomed to making flutes of reeds. When a reed was bruised, they broke it. Also, they made torches out of flax, which can burn oil. When the oil ran out, the flax smoked and they quenched it. Some of the Lord’s people are like a bruised reed, which cannot give a musical sound; others are like smoking flax, which cannot produce a shining light. Yet the Lord will not break the bruised ones or quench the smoking ones."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, thank You for caring for those in need. You do not break the bruised reed or quench smoking flax. When I feel weak and discouraged, help me receive Your mercy and supply, and teach me to care for others with Your heart. Amen.",
   "message": "Ministry Emphasis | A Bruised Reed He Will Not Break; Smoking Flax He Will Not Quench",
   "ministryParts": [
    {
     "text": "Verse 20 goes on to quote Isaiah: “A bruised reed He will not break, and smoking flax He will not quench until He brings forth justice unto victory.” Christ is the Spirit-anointed One. Not only did He refrain from making His voice heard in the streets, but He also did not break the bruised reed or quench the smoking flax. This indicates that even when He was rejected and opposed, He was still full of mercy. The Jews who opposed Him were like bruised reeds and smoking flax. The Jews were accustomed to making flutes out of reeds. When a reed was bruised, they broke it. They also made oil-burning torches out of flax. When the oil ran out and the flax began to smoke, they quenched it. Some of the Lord’s people are like bruised reeds, unable to produce a musical sound; others are like smoking torches, unable to shine. Yet the Lord does not break the bruised reeds or quench the smoking torches. Although He was rejected, He remained full of mercy. Even those who have become bruised reeds He does not break; even those who have become smoking torches He does not quench. Instead, He is still willing to open the door of mercy and grace to all of them. Today, among His followers and believers, many have become bruised reeds and can no longer make a musical sound. Ordinarily such reeds would be broken and discarded. But Christ does not do this. Furthermore, many believers no longer burn like bright lights. Ordinarily He might quench and discard them all. But He does not do this either; rather, He is full of mercy. No matter how much opposition, persecution, or attack He faces, this heavenly King is always full of mercy. He is the kingly Savior who is full of mercy. Today you may reject Him, but He still has mercy on you. If tomorrow you say, “Lord Jesus, I repent,” He will treat you with love. What a merciful Savior He is! He will never break a bruised reed or quench smoking flax. He will wait for you to receive His mercy and grace.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Life-study of Matthew, Message 32 · English companion reading",
     "https://line.twgbr.org/life-study/40_32.html"
    ]
   ]
  }
 },
 "Matt.13": {
  "id": "companion-matt-13",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 13:1–23　心是好土向著神",
  "enTitle": "Companion Reading | Matthew 13:1–23 · A Heart of Good Earth toward God",
  "questionRefs": [
   [
    [
     "Matt",
     13,
     1
    ],
    [
     "Matt",
     13,
     2
    ],
    [
     "Matt",
     13,
     3
    ]
   ],
   [
    [
     "Matt",
     13,
     3
    ],
    [
     "Matt",
     13,
     4
    ],
    [
     "Matt",
     13,
     19
    ],
    [
     "Luke",
     8,
     11
    ]
   ],
   [
    [
     "Matt",
     13,
     4
    ],
    [
     "Matt",
     13,
     5
    ],
    [
     "Matt",
     13,
     6
    ],
    [
     "Matt",
     13,
     7
    ],
    [
     "Matt",
     13,
     8
    ]
   ],
   [
    [
     "Matt",
     13,
     1
    ],
    [
     "Matt",
     13,
     2
    ],
    [
     "Matt",
     13,
     10
    ],
    [
     "Matt",
     13,
     11
    ]
   ],
   [
    [
     "Matt",
     13,
     19
    ],
    [
     "Matt",
     13,
     20
    ],
    [
     "Matt",
     13,
     21
    ],
    [
     "Matt",
     13,
     22
    ],
    [
     "Matt",
     13,
     23
    ]
   ],
   [
    [
     "Matt",
     13,
     19
    ],
    [
     "Matt",
     13,
     20
    ],
    [
     "Matt",
     13,
     21
    ],
    [
     "Matt",
     13,
     22
    ],
    [
     "Matt",
     13,
     23
    ],
    [
     "Eph",
     3,
     17,
     "a"
    ],
    [
     "1John",
     1,
     9
    ]
   ]
  ],
  "questionNotes": [
   [],
   [1, 2],
   [],
   [0],
   [3, 4, 5, 6],
   []
  ],
  "messageVerses": [
   19,
   20,
   21,
   22,
   23
  ],
  "zh": {
   "back": "回到第 1 節",
   "lead": "主耶穌在遭受猶太宗教首領的反對與棄絕後，用比喻向人講論國度的奧祕。撒種者與四種土的比喻，描繪人接受國度之道的不同情形，也說明人心的光景如何影響主生命的長大。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌是在哪裏向羣眾講說關於國度奧祕的事？",
      "撒種的比喻中，撒種者是誰？所撒的種子又是甚麼？",
      "主耶穌在比喻中說到哪四種不同情形的土？"
     ]
    ],
    [
     "經歷問答",
     [
      "主耶穌上船，向岸邊的羣眾說話，有甚麼屬靈意義？",
      "從撒種的比喻來看，四種土分別描繪人心的甚麼情形？",
      "我們可以如何操練，使自己的心向着主成為好土？"
     ]
    ]
   ],
   "notes": [
    [
     "太 13:2 註 1",
     "船在海裏，卻不屬於海，表徵召會在世界裏，卻不屬於世界。屬天國度的王放棄猶太人，而轉向外邦人後，就在船上，在召會裏，用比喻將國度的奧祕啓示出來。"
    ],
    [
     "太 13:3 註 2",
     "那撒種的乃是主自己。（37。）"
    ],
    [
     "太 13:3 註 3",
     "種子是國度的道，（19，）在這道裏有主作生命。"
    ],
    [
     "太 13:4 註 1",
     "路旁就是路邊的地，給路上的交通弄硬了，使種子難以落進去。這種路旁，象徵有的心爲屬世的交通往來所硬化，無法敞開以領悟、領畧國度的道。（19。）"
    ],
    [
     "太 13:5 註 1",
     "土淺石頭地，象徵有的心接受國度的道是膚淺的，因爲深處有石頭，就是隱藏的罪、個人的慾望、自私和自憐，阻撓種子在心的深處扎根。"
    ],
    [
     "太 13:7 註 1",
     "荊棘象徵今世的思慮和錢財的迷惑。這荊棘把道全然擠住了，使道不能在心裏長大並結實。（22。）"
    ],
    [
     "太 13:8 註 1",
     "好土象徵好的心，沒有爲屬世的交通往來所硬化，沒有隱藏的罪，也沒有今世的思慮和錢財的迷惑。這樣的心讓出每一寸的地土，接受主的話，使主的話可以長大，結出果實，甚至結了百倍。（23。）"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你柔軟我的心，釋放我脫離各樣佔據；也求你光照我裏面隱藏的石頭。教我向你悔改、認罪，將心的每一部分向你敞開，成為讓你的生命長大結實的好土。阿們。",
   "message": "信息加強｜心是好土向著神",
   "ministryParts": [
    {
     "text": "對付心，使基督在我們裡面長大",
     "heading": true
    },
    {
     "text": "三一神是生命樹，已經將祂自己分賜到我們裡面，作我們的享受。祂是生命的種子，種到我們心裡。我們的心就像土一樣。如果我們的心土是路旁，為世界踐踏，為許多事物所佔據，我們的心就變硬了。我們的心必須得釋放，脫離任何佔據的東西，使生命的種子能撒在裡面。我們的心或許沒有被什麼東西佔據，但我們的心裡可能有隱藏的石頭。石頭象徵隱藏的罪、個人的慾望、自私和自憐，阻撓種子在土的深處紮根。我們可能看起來是好弟兄或好姊妹，但對主卻是膚淺的，因為在我們心中有石頭。因此，主這生命的種子就不能在我們裡面深深地紮根。我們的心也可能滿了荊棘，就是今世的思慮、錢財的迷惑、以及其他的貪欲。有的人滿心要得一輛更好的車。甚至這樣的慾望也會攔阻並擠住主的道，使道不能結實。荊棘阻撓並擠住種子，使其不能長大。",
     "heading": false
    },
    {
     "text": "我們若要讓主這生命的種子在裡面長大，成為我們完滿的享受，就必須對付我們的心。我們必需求主向我們施憐憫。靠著祂的憐憫，我們必須對付心中這一切負面的東西。我們必須對付那些佔據我們的東西、隱藏的石頭、今世的思慮、金錢的迷惑、以及其他的貪欲。這樣，我們的心就是好的、對的、正確的、釋放的，也是預備好的，使基督這生命的種子能在我們裡面長大。",
     "heading": false
    },
    {
     "text": "藉著悔改認罪，把心向主敞開",
     "heading": true
    },
    {
     "text": "我們許多人在主進到我們裡面之後不久，就向祂關閉起來。這樣，主就被拘禁在我們靈裡，無法在我們心中安家。我們得救以後，我們的情感可能逐漸向祂關閉，我們的意志逐漸向祂關閉，我們的心思逐漸向祂關閉，我們的良心也逐漸向祂關閉。因此，主就被拘禁在我們靈裡。這就是為什麼在舊約和新約裡，主總是呼召我們要悔改。在啟示錄二、三章寫給教會的七封書信裡，主一再的告訴聖徒要悔改。每一日的早晨和晚上，我們都必須悔改。悔改就是心思轉向主，將心思敞開。然後我們要運用我們的良心，徹底的認信我們的罪。這樣，我們的情感就會接著愛主，我們的意志也會接著揀選主。結果我們的心會完全向主敞開，主就有路以祂自己充滿我們。這是我們對付心的路，使其成為好土，讓主這生命的種子在其中生長。",
     "heading": false
    },
    {
     "text": "我們若這樣與主有對付，一切佔據我們的東西就會從我們全人除去。我們心中的石頭和荊棘將會受對付。然後我們的心就是好的、純潔的。仇敵一直在尋找機會，要讓我們的心成為路旁。我們多次容讓一些事物踐踏我們的心土，使我們的心變硬。或許我們心中所充滿的，就是我們的妻子、兒女、父母。有時候我們在聚會中聽神的話，但是神的話不能穿透我們；這是因為我們的心被佔據了。我們的心被地上的事佔據，被基督自己以外的事佔據。我們可能覺得某一位弟兄或姊妹真是為著主，但我們不知道，他們心裡有一些隱藏的石頭，因此使生命的種子不能在他們裡面紮根。再者，荊棘，就是今世的思慮、錢財的迷惑、以及其他的貪欲，都可能與這種子長在一起，擠住它，使它不能長大。主已經預備好了，且是便利的，但我們的心並沒有預備好。我們的心不純潔。這就是為什麼我們必須對付我們的心。我們的心必須是純潔的。",
     "heading": false
    }
   ],
   "sources": [
    [
     "出處：陪讀原稿所附信息選段",
     ""
    ]
   ]
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "After opposition and rejection by the Jewish religious leaders, the Lord Jesus spoke in parables concerning the mysteries of the kingdom. The sower and the four kinds of ground describe how the word of the kingdom is received and how the condition of the human heart affects its growth.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "Where did the Lord Jesus speak to the crowds concerning the mysteries of the kingdom?",
      "In the parable of the sower, who is the sower, and what is the seed being sown?",
      "What four kinds of ground did the Lord describe in this parable?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What is the spiritual significance of the Lord Jesus stepping into a boat and speaking to the crowds on the shore?",
      "In the parable of the sower, what do the four kinds of ground reveal about the condition of our heart?",
      "How can we exercise to make our heart good earth toward the Lord?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 13:2, note 1",
     "The boat, which was in the sea but not of the sea, signifies the church, which is in the world but not of the world. It was in the boat, in the church, that the King of the heavenly kingdom, after forsaking the Jews and turning to the Gentiles, revealed in parables the mysteries of the kingdom."
    ],
    [
     "Matt. 13:3, note 2",
     "The sower was the Lord Himself (v. 37)."
    ],
    [
     "Matt. 13:4, note 1",
     "The seeds are the word of the kingdom (v. 19), the Lord being in this word as life."
    ],
    [
     "Matt. 13:4, note 2",
     "Beside the way refers to a place close to the way. It is hardened by the traffic of the way; thus, it is difficult for the seeds to penetrate it. The wayside signifies the heart that is hardened by worldly traffic and cannot open to understand, to comprehend, the word of the kingdom (v. 19)."
    ],
    [
     "Matt. 13:5, note 1",
     "The rocky places that do not have much earth signify the heart that is shallow in receiving the word of the kingdom. Deep within such a heart are rocks—hidden sins, personal desires, self-seeking, and self-pity—which hinder the seed from taking root in the depths of the heart."
    ],
    [
     "Matt. 13:7, note 1",
     "The thorns signify the anxiety of the age and the deceitfulness of riches, which utterly choke the word, preventing it from growing in the heart and causing it to become unfruitful (v. 22)."
    ],
    [
     "Matt. 13:8, note 1",
     "The good earth signifies the good heart that is not hardened by worldly traffic, that is without hidden sins, and that is without the anxiety of the age and the deceitfulness of riches. Such a heart gives every inch of its ground to receive the word that the word may grow, bear fruit, and produce even a hundredfold (v. 23)."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, soften my heart and free it from the things that occupy it. Shine on the hidden rocks within me, and help me turn to You, confess my sins, and open every part of my heart. Make my heart good earth so that Your life may grow and bear fruit. Amen.",
   "message": "Ministry Emphasis | A Heart of Good Earth toward God",
   "ministryParts": [
    {
     "text": "Dealing with the Heart So That Christ May Grow within Us",
     "heading": true
    },
    {
     "text": "The Triune God is the tree of life and has dispensed Himself into us for our enjoyment. He is the seed of life sown into our heart. Our heart is like the soil. If our heart is like the wayside, trampled by the world and occupied by many things, it becomes hard. Our heart must be released from anything that occupies it so that the seed of life may be sown into it. Our heart may not be occupied by anything outwardly, yet it may contain hidden rocks. These rocks signify hidden sins, personal desires, selfishness, and self-pity, which prevent the seed from taking root deep in the soil. We may appear to be a good brother or sister, yet be shallow toward the Lord because there are rocks in our heart. As a result, the Lord as the seed of life cannot take deep root within us. Our heart may also be full of thorns: the anxieties of the age, the deceitfulness of riches, and other lusts. Some people have their heart set on getting a better car. Even such a desire can hinder and choke the Lord's word so that it bears no fruit. Thorns hinder and choke the seed, preventing it from growing.",
     "heading": false
    },
    {
     "text": "If we want the Lord as the seed of life to grow within us and become our full enjoyment, we must deal with our heart. We must ask the Lord to have mercy on us. By His mercy, we need to deal with all these negative things in our heart: whatever occupies us, the hidden rocks, the anxieties of the age, the deceitfulness of money, and other lusts. Then our heart will be good, right, proper, released, and prepared, allowing Christ as the seed of life to grow within us.",
     "heading": false
    },
    {
     "text": "Opening Our Heart to the Lord through Repentance and Confession",
     "heading": true
    },
    {
     "text": "Many of us close ourselves to the Lord not long after He enters into us. In this way the Lord is confined to our spirit and cannot make His home in our heart. After we are saved, our emotion may gradually close to Him; our will may gradually close to Him; our mind may gradually close to Him; and our conscience may gradually close to Him. Thus the Lord remains confined to our spirit. This is why in both the Old and the New Testaments the Lord continually calls us to repent. In the seven epistles to the churches in Revelation 2 and 3, the Lord repeatedly tells the saints to repent. Every morning and evening we need to repent. To repent is to turn our mind toward the Lord and open it to Him. Then we should exercise our conscience to confess our sins thoroughly. In this way our emotion will go on to love the Lord, and our will will go on to choose Him. As a result, our heart will be fully open to the Lord, and He will have a way to fill us with Himself. This is the way to deal with our heart so that it becomes good earth in which the Lord as the seed of life can grow.",
     "heading": false
    },
    {
     "text": "If we deal with the Lord in this way, everything that occupies us will be removed from our whole being. The rocks and thorns in our heart will be dealt with, and our heart will become good and pure. The enemy is constantly looking for an opportunity to make our heart like the wayside. Many times we allow things to trample the soil of our heart and make it hard. Perhaps our heart is filled with our spouse, children, or parents. Sometimes we hear God's word in a meeting, yet the word cannot penetrate us because our heart is occupied. Our heart is occupied with earthly things and with things other than Christ Himself. We may think that a particular brother or sister is truly for the Lord, not realizing that there are hidden rocks in their heart that prevent the seed of life from taking root within them. Furthermore, the thorns—the anxieties of the age, the deceitfulness of riches, and other lusts—may grow together with the seed, choke it, and prevent it from growing. The Lord has been prepared and is available, but our heart has not been prepared. Our heart is not pure. This is why we must deal with our heart. Our heart must be pure.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Source: the ministry excerpt supplied in the companion draft",
     ""
    ]
   ]
  },
  "verseExcerpts": {
   "Eph.3.17.a": {
    "zh": "使基督藉着信，安家在你們心裏，",
    "en": "That Christ may make His home in your hearts through faith,"
   }
  }
 },
 "Matt.14": {
  "id": "companion-matt-14",
  "prayerStandalone": true,
  "first": 14,
  "title": "陪讀｜太 14:14–33　荒涼的野地與風暴的海",
  "enTitle": "Companion Reading | Matthew 14:14–33 · The Deserted Place and the Stormy Sea",
  "questionRefs": [
   [
    [
     "Matt",
     14,
     15
    ],
    [
     "Matt",
     14,
     16
    ],
    [
     "Matt",
     14,
     17
    ],
    [
     "Matt",
     14,
     18
    ],
    [
     "Matt",
     14,
     19
    ],
    [
     "Matt",
     14,
     20
    ],
    [
     "Matt",
     14,
     21
    ]
   ],
   [
    [
     "Matt",
     14,
     27
    ],
    [
     "Matt",
     14,
     28
    ],
    [
     "Matt",
     14,
     29
    ],
    [
     "Matt",
     14,
     30
    ],
    [
     "Matt",
     14,
     31
    ],
    [
     "Matt",
     14,
     32
    ]
   ],
   [
    [
     "Matt",
     14,
     14
    ],
    [
     "Matt",
     14,
     15
    ],
    [
     "Matt",
     14,
     19
    ],
    [
     "Matt",
     14,
     20
    ],
    [
     "Matt",
     14,
     24
    ],
    [
     "Matt",
     14,
     27
    ],
    [
     "Matt",
     14,
     30
    ],
    [
     "Matt",
     14,
     31
    ],
    [
     "Matt",
     14,
     32
    ],
    [
     "Matt",
     14,
     33
    ]
   ],
   [
    [
     "Matt",
     14,
     24
    ],
    [
     "Matt",
     14,
     27
    ],
    [
     "Matt",
     14,
     29
    ],
    [
     "Matt",
     14,
     30
    ],
    [
     "Matt",
     14,
     31
    ],
    [
     "2Cor",
     5,
     7
    ]
   ],
   [
    [
     "Matt",
     24,
     35
    ],
    [
     "1Pet",
     1,
     24
    ],
    [
     "1Pet",
     1,
     25
    ]
   ],
   [
    [
     "2Cor",
     5,
     7
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [1],
   [3],
   [2],
   [],
   []
  ],
  "messageVerses": [
   14,
   17,
   19,
   20,
   24,
   27,
   28,
   29,
   30,
   31,
   32,
   33
  ],
  "zh": {
   "back": "回到第 14 節",
   "lead": "二 背景說明：這段經文包含二個神蹟，一個是耶穌用五餅二魚餵飽五千人的神蹟，另一個是耶穌在海面上行走的神蹟。這二個神蹟事實上是描繪人生中兩方面的境遇。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌用五個餅和兩條魚餧飽五千人，餅和魚有甚麼屬靈意義？",
      "彼得聽見主說「來罷」，就下船在海面上行走，後來為甚麼又快要沉下去？",
      "這兩個神蹟描繪人生中的哪兩種境遇？在這兩種境遇中，主如何幫助我們？"
     ]
    ],
    [
     "經歷問答",
     [
      "遇見風暴的環境時，你覺得主的話比較真實，還是眼前的環境比較真實？",
      "為甚麼神的話值得我們信靠？祂的話會改變麼？",
      "一起禱讀林後五7，並彼此關心、代禱。"
     ]
    ]
   ],
   "notes": [
    [
     "太 14:17 註 1",
     "約六9告訴我們，這五個餅是大麥餅。按表號，大麥乃表徵復活的基督。（利二三10。）因此，大麥餅象徵基督在復活裏作我們的食物。餅屬於植物的生命，象徵基督生命生產的一面；魚屬於動物的生命，象徵基督生命救贖的一面。我們要滿足屬靈的飢餓，不僅需要基督救贖的生命，也需要祂生產的生命。這兩面是由餅和魚這兩種小東西象徵的。這指明屬天的王今世到跟從祂的人這裏，不是作大君王統治他們，乃是作小塊食物餧養他們。見約六9註2。"
    ],
    [
     "太 14:30 註 1",
     "彼得相信主的話，就從船上下去，在水上行走；（29；）只因見風甚大，信心就消失了。他不該看環境（憑眼見），只該憑着相信主的話而行走。跟隨主，只該憑信心，不該憑眼見。（林後五7。）"
    ],
    [
     "太 14:31 註 1",
     "主旣對彼得說，來罷，（29，）彼得就該站在主這話上，毫不疑惑。因此，主責備他。信心來自主的話，並且站在主的話上。我們只要有主的話，就該簡單的相信，毫不疑惑。"
    ],
    [
     "太 14:32 註 1",
     "這神蹟不僅證實主是天地的管理者，也證實祂顧到跟從祂的人路上的艱難。當我們有主在船上，風就止住了。本章所記載的兩個神蹟，含示基督被宗教及政治人物棄絕時，祂和跟從祂的人是在荒涼的野地並在風暴的海上。然而，祂能供應他們的需要，並帶他們渡過難關。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你在荒涼的野地供應我們，在風暴的海上顧念我們。求你使我不被眼見的環境奪去信心，學習照你的話行動，並把我的所有交在你手裏，成為別人的供應。阿們。",
   "message": "信息加強｜荒涼的野地與風暴的海",
   "ministryParts": [
    {
     "text": "祂的供應是滿溢的",
     "heading": true
    },
    {
     "text": "我們跟隨被棄絕的王時，必須經過多種的棄絕。在這些棄絕之後，我們會缺乏，並有某些需要。但不要為你的需要憂慮或罣心，因為主顧念你的需要，甚至黃昏在野地，主也有辦法滿足你的需要。只要把你的所是和所有獻在祂手中，讓祂擘開，並且讓擘開的東西給飢餓的人喫飽。你若這樣作，就會享受飽足，並且會有剩餘。 ",
     "heading": false
    },
    {
     "text": "被棄絕的王在十四章十四至二十一節所行的，不僅僅是一個給人喫飽的神蹟。這裏的神蹟指明，基督這位被棄絕的王，有充分、足彀、豐富的生命供應，給跟隨祂的人。祂不僅顧到我們身體和物質的需要，祂也賜生命的供應，滿足我們的飢餓。我們許多人能見證，經過棄絕之後，我們進入缺乏的環境。然而，主顧念我們，我們一無所缺。最終，我們不在意物質的供應，只在意生命的供應，滿足我們屬靈的飢餓。我們在達到榮耀的路上跟隨被棄絕的王時，我們能見證，我們在享受生命的供應。不僅如此，我們也在餧養別人。這樣享受之後，還有滿滿十二籃生命的供應。",
     "heading": false
    },
    {
     "text": "學習在風暴中不憑眼見，只憑信心而行",
     "heading": true
    },
    {
     "text": "二十八節說，『彼得回答說，主，若是你，請吩咐我從水上到你那裏去。』當主說，『來罷。彼得就從船上下去，在水上向耶穌走去。』（太十四29。）只有彼得敢這樣作。我不信我們中間有人會像彼得那樣大膽。彼得能走在水上是個神蹟。他憑信走在海浪上。信心乃是我們照主的話行動。有信心不是說我們能作事；也不是說我們定意要往某個方向去。信心的意思是我們也許非常軟弱，但我們敢照主的話行動。主對彼得說，『來罷。』彼得就接受這話，照這話行動，並走在海浪上。不要察驗你有沒有信心。你若察驗自己，你的信心會立刻消失。不要問自己：『我的信心強麼？我的信心彀麼？』你若這樣問自己，就會立刻沉到海浪下。   ",
     "heading": false
    },
    {
     "text": "三十節說到彼得：『只因見風甚大，就害怕，將要沉下去，便喊著說，主阿，救我！』彼得相信主的話，就從船上下去，在水上行走；（太十四29；）只因見風甚大，信心就消失了。他不該看環境，（憑眼見，）只該憑著相信主的話而行走。跟隨主，只該憑信心，不該憑眼見。（林後五7。）當彼得呼救時，『耶穌趕緊伸手拉住他，對他說，小信的人哪，為甚麼疑惑？』（太十四31。）主既對彼得說，來罷，（太十四29，）彼得就該站在主這話上，毫不疑惑。",
     "heading": false
    },
    {
     "text": "因此，主責備他。信心來自主的話，並且站在主的話上。我們只要有主的話，就該簡單的相信，毫不疑惑。 不要受任何風暴的困擾，因為我們在船上，在主的召會裏。即使我們看不見主，或不覺得祂與我們同在，我們仍可確信祂在山上為我們代求，也許祂正向船走來。不論祂在山上為我們代求，或在海浪上朝我們走來，我們都不該受攪擾。有時候我們不僅裏面有平安，並且得著從祂來的話，走在海浪上。當我們得著這樣的話，我們就該走在風暴的海上。不要因反對和逼迫感到困擾。有主的話，我們就可行走去見祂，甚至行過並超越所有的反對。這就是信心。",
     "heading": false
    }
   ],
   "sources": [
    [
     "出處：陪讀原稿所附信息選段",
     ""
    ]
   ]
  },
  "en": {
   "back": "Return to verse 14",
   "lead": "This portion records two miracles: the Lord Jesus fed five thousand people with five loaves and two fish, and He walked on the sea. These two miracles portray two kinds of circumstances in human life: a deserted place where there is lack, and a stormy sea where there is difficulty.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What is the spiritual significance of the five loaves and two fish with which the Lord fed five thousand?",
      "Peter stepped out of the boat and walked on the water when the Lord said, “Come.” Why did he then begin to sink?",
      "What two situations in human life are portrayed by these miracles, and how does the Lord help us in each one?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "When you face a stormy situation, which seems more real to you—the Lord’s word or your circumstances?",
      "Why can we trust God’s word? Can His word ever change?",
      "Pray-read 2 Corinthians 5:7 together, and take time to care for and pray for one another."
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 14:17, note 1",
     "John 6:9 tells us that these five loaves were barley loaves. Barley is a type of the resurrected Christ (Lev. 23:10). Thus, the barley loaves signify Christ in resurrection as food to us. Loaves are of the vegetable life, signifying the generating aspect of Christ’s life, whereas fish are of the animal life, signifying the redeeming aspect of Christ’s life. For our spiritual hunger to be satisfied, we need Christ’s generating life as well as His redeeming life. Both aspects are symbolized by small items—loaves and fish. This indicates that in this age the heavenly King came to His followers not as a great King to reign over them but as small pieces of food to feed them. See note 9 2 in John 6."
    ],
    [
     "Matt. 14:30, note 1",
     "Peter came down from the boat and walked on the water by faith in the Lord’s word (v. 29); however, when he saw the strong wind, his faith vanished. He should have walked by faith in the Lord’s word, not by looking at the circumstances (i.e., by sight). In following the Lord we should walk by faith, not by sight (2 Cor. 5:7)."
    ],
    [
     "Matt. 14:31, note 1",
     "Since the Lord said to Peter, “Come” (v. 29), Peter should have stood on that word and should not have doubted. Hence, the Lord rebuked him. Faith comes from the Lord’s word and stands on the Lord’s word. As long as we have the Lord’s word, we should simply believe in His word and not doubt."
    ],
    [
     "Matt. 14:32, note 1",
     "This miracle testifies not only that the Lord is the Ruler of the heavens and the earth but also that He takes care of the hardships endured by His followers as they follow Him on the way. When we have the Lord in our boat, the wind ceases. The record of the two miracles in this chapter implies that during the time that Christ was being rejected by people in the religious and political circles, He and His followers were in a deserted place and on a stormy sea. Whatever the situation, He was able to provide for their need and carry them through the hardships."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, thank You for supplying us in the deserted place and caring for us on the stormy sea. Teach me not to lose faith because of what I see, but to act according to Your word. May I place all that I have in Your hands to become a supply to others. Amen.",
   "message": "Ministry Emphasis | The Deserted Place and the Stormy Sea",
   "ministryParts": [
    {
     "text": "His Supply Is Overflowing",
     "heading": true
    },
    {
     "text": "When we follow the rejected King, we must pass through various kinds of rejection. After these experiences of rejection, we may be in lack and have certain needs. But do not be anxious or concerned about your needs, for the Lord cares for them. Even at dusk in a deserted place, the Lord has a way to satisfy your needs. Simply put all that you are and all that you have into His hands, allowing Him to break it and to give what has been broken to the hungry people so that they may be fed. If you do this, you will enjoy satisfaction, and there will even be something left over.",
     "heading": false
    },
    {
     "text": "What the rejected King did in Matthew 14:14–21 was not merely a miracle of feeding people. This miracle indicates that Christ, the rejected King, has an adequate, sufficient, and rich supply of life for those who follow Him. He not only cares for our physical and material needs but also imparts the supply of life to satisfy our hunger. Many of us can testify that after experiencing rejection, we entered into circumstances of lack. Nevertheless, the Lord cared for us, and we lacked nothing. Eventually, we were concerned not with material supply but with the supply of life that satisfies our spiritual hunger. As we follow the rejected King on the way to glory, we can testify that we enjoy the supply of life. Moreover, we are also feeding others. After such an enjoyment, there are still twelve full handbaskets of the supply of life left over.",
     "heading": false
    },
    {
     "text": "Learning to Walk by Faith, Not by Sight, in the Storm",
     "heading": true
    },
    {
     "text": "Verse 28 says, “And Peter answered Him and said, Lord, if it is You, command me to come to You on the water.” When the Lord said, “Come,” Peter got down from the boat and walked on the water toward Jesus (Matt. 14:29). Only Peter dared to do this. I do not believe that anyone among us would be as bold as Peter. Peter’s walking on the water was a miracle. He walked upon the waves by faith. Faith is our acting according to the Lord’s word. Having faith does not mean that we are capable of doing things, nor does it mean that we have determined to move in a certain direction. Faith means that although we may be very weak, we dare to act according to the Lord’s word. The Lord said to Peter, “Come.” Peter received this word, acted according to it, and walked on the waves. Do not examine whether you have faith. If you examine yourself, your faith will vanish immediately. Do not ask yourself, “Is my faith strong? Do I have enough faith?” If you ask yourself these questions, you will sink beneath the waves immediately.",
     "heading": false
    },
    {
     "text": "Concerning Peter, verse 30 says, “But seeing the strong wind, he became frightened; and as he began to sink, he cried out, saying, Lord, save me!” Peter believed the Lord’s word and stepped down from the boat to walk on the water (Matt. 14:29). However, when he saw the strong wind, his faith vanished. He should not have looked at the circumstances (walking by sight); rather, he should have continued walking by believing the Lord’s word. In following the Lord, we should walk only by faith, not by sight (2 Cor. 5:7). When Peter cried for help, “immediately Jesus stretched out His hand and took hold of him and said to him, You of little faith, why did you doubt?” (Matt. 14:31). Since the Lord had said to Peter, “Come” (Matt. 14:29), Peter should have stood on this word without any doubt.",
     "heading": false
    },
    {
     "text": "Therefore, the Lord rebuked him. Faith comes from the Lord’s word and stands on the Lord’s word. As long as we have the Lord’s word, we should simply believe and not doubt. Do not be troubled by any storm, for we are in the boat, in the Lord’s church. Even if we cannot see the Lord or do not sense His presence, we can still be certain that He is interceding for us on the mountain, and perhaps He is already coming toward the boat. Whether He is interceding on the mountain or walking toward us upon the waves, we should not be disturbed. Sometimes we not only have peace within, but we also receive a word from Him that enables us to walk upon the waves. When we receive such a word, we should go forward upon the stormy sea. Do not be troubled by opposition or persecution. With the Lord’s word, we can walk toward Him, even passing through and overcoming all opposition. This is faith.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Source: the ministry excerpt supplied in the companion draft",
     ""
    ]
   ]
  }
 },
 "Matt.15": {
  "id": "companion-matt-15",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 15:1–20　真正的潔淨在於人心",
  "enTitle": "Companion Reading | Matthew 15:1–20 · True Cleanness Begins in the Heart",
  "questionRefs": [
   [
    [
     "Matt",
     15,
     1
    ],
    [
     "Matt",
     15,
     2
    ]
   ],
   [
    [
     "Matt",
     15,
     3
    ],
    [
     "Matt",
     15,
     6
    ],
    [
     "Matt",
     15,
     7
    ],
    [
     "Matt",
     15,
     8
    ],
    [
     "Matt",
     15,
     9
    ],
    [
     "Matt",
     15,
     10
    ],
    [
     "Matt",
     15,
     11
    ]
   ],
   [
    [
     "Matt",
     15,
     10
    ],
    [
     "Matt",
     15,
     11
    ],
    [
     "Matt",
     15,
     15
    ],
    [
     "Matt",
     15,
     16
    ],
    [
     "Matt",
     15,
     17
    ],
    [
     "Matt",
     15,
     18
    ],
    [
     "Matt",
     15,
     19
    ],
    [
     "Matt",
     15,
     20
    ]
   ],
   [
    [
     "Matt",
     15,
     18
    ],
    [
     "Matt",
     15,
     19
    ],
    [
     "Matt",
     15,
     20
    ]
   ],
   [
    [
     "Matt",
     15,
     8
    ],
    [
     "Matt",
     15,
     9
    ],
    [
     "Matt",
     15,
     18
    ],
    [
     "Matt",
     15,
     19
    ],
    [
     "Rom",
     9,
     23
    ],
    [
     "Rom",
     9,
     24
    ]
   ],
   [
    [
     "1Thess",
     5,
     23
    ],
    [
     "Rom",
     9,
     23
    ],
    [
     "Rom",
     9,
     24
    ]
   ]
  ],
  "questionNotes": [
   [0, 1],
   [2, 3],
   [4],
   [5],
   [],
   [6]
  ],
  "messageVerses": [],
  "zh": {
   "back": "回到第 1 節",
   "lead": "法利賽人和經學家因門徒喫飯前不洗手，來到主耶穌跟前指責他們違犯古人的傳統。主藉此指出，人所應顧到的是神的話，以及人心裏真正的光景，而不只是外面的儀式。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "法利賽人和經學家發現了甚麼事？他們為甚麼因此控告主的門徒？",
      "主耶穌如何回答他們？祂怎樣把問題從古人的傳統轉向人的內心？",
      "主說「入口的不能污穢人，出口的乃能污穢人」，這裏的「入口」和「出口」各指甚麼？"
     ]
    ],
    [
     "經歷問答",
     [
      "人的心裏可能充滿甚麼？你有沒有被別人的話語傷害或影響的經歷？",
      "除了看見人心的污穢，你有沒有想過人生真正的意義和價值是甚麼？",
      "你曾否在獨處時感到虛空？既然人有靈，是為着盛裝神的器皿，我們這個器皿應當盛裝甚麼？"
     ]
    ]
   ],
   "notes": [
    [
     "太 15:1 註 1",
     "雖然主放棄了棄絕祂的宗教徒，他們仍不停止對祂的煩擾。他們從宗教的中心耶路撒冷來到祂跟前，爲要找祂的毛病。然而他們的煩擾卻給主另一機會，啓示真實潔淨的真理。（10～11，15～20。）"
    ],
    [
     "太 15:2 註 1",
     "這啓示門徒跟從主，並不遵守老舊的傳統；他們不顧別的，只顧屬天君王的同在。"
    ],
    [
     "太 15:3 註 1",
     "猶太的宗教徒控告主的門徒違犯傳統，主卻定罪他們因着傳統違犯神的誡命。他們顧到傳統，卻忽畧神的誡命。原則上，今天宗教的人也作同樣的事。羅馬天主教和大多數更正教的宗派，也因着他們的傳統，使神的話失去效力。"
    ],
    [
     "太 15:8 註 1",
     "國度屬天的管治，所要求的不是僅僅外面的作法，乃是裏面的實際；所對付的不是嘴脣的發表，乃是內心真實的光景。"
    ],
    [
     "太 15:11 註 1",
     "意卽使人成爲俗的，不潔的。（徒十一8。）後文同。在國度的生活裏，污穢不是外面的，乃是裏面的。"
    ],
    [
     "太 15:19 註 1",
     "在諸天的國裏，污穢不是物質方面的，乃是道德方面的。屬天的管治與物質的東西無關，卻與道德的事有關。一切從心裏發出來的惡，都證明我們不在屬天的管治之下。"
    ],
    [
     "帖前五23 註5",
     "這話有力的指明人有三部分：靈、魂與身體。靈是我們最深的部分，是裏面的器官，有神的知覺，使我們能接觸神。（約四24，羅一9。）魂是我們的自己，（比太十六26，路九25，）介於我們的靈與體之間，有自己的知覺，使我們有個格。體是我們外在的部分，是外在的器官，有世界的知覺，使我們能接觸物質的世界。體包含魂，魂是裝靈的器皿。那是靈的神住在靈裏；我們的自己住在魂裏；物質的感覺是在體裏。神聖別我們，首先藉重生得着我們的靈；（約三5～6；）其次將祂自己這賜生命的靈，從我們的靈擴展到魂裏，浸透並變化魂；（羅十二2，林後三18；）最終，經由我們的魂，賜生命給我們必死的身體，（羅八11，13，）並且憑着祂生命的大能，將我們的身體改變形狀。（腓三21。）見來四12註2，註3。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你光照我的心，不只顧到外面的表現，更願意接受你作裏面的生命。使我的靈向你敞開，讓你在我裏面有地位，成為我真正的滿足。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "The Pharisees and scribes accused the disciples of transgressing the tradition of the elders because they ate without washing their hands. The Lord used this confrontation to show that the real issue is the word of God and the condition of the human heart, not merely outward religious practices.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What did the Pharisees and scribes notice, and why did they accuse the Lord’s disciples?",
      "How did the Lord answer them and turn the issue from human tradition to the condition of the heart?",
      "When the Lord said that what enters the mouth does not defile a person, but what comes out does, what did He mean by “enters” and “comes out”?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "What kinds of things can fill the human heart? Have you ever been hurt or affected by someone’s words?",
      "Beyond recognizing what defiles the heart, have you considered the true meaning and value of human life?",
      "Have you ever felt empty when you were alone? Since we have a spirit and are vessels made to contain God, what should these vessels contain?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 15:1, note 1",
     "Although the Lord forsook the rejecting religionists, they still would not cease troubling Him. They came to Him from their religious center, Jerusalem, in order to find fault with Him. However, their troubling afforded Him another opportunity to reveal the truth concerning genuine cleanness (vv. 10-11, 15-20)."
    ],
    [
     "Matt. 15:2, note 1",
     "This reveals that in following the Lord the disciples did not keep traditions. They cared only for the heavenly King’s presence, not for anything else."
    ],
    [
     "Matt. 15:3, note 1",
     "The Jewish religionists accused the Lord’s disciples of transgressing their tradition, but the Lord condemned the religionists for transgressing the commandment of God because of their tradition. They cared for their tradition, but they ignored God’s commandment. In principle, the religious people today do the same thing. The Roman Catholic Church and most Protestant denominations make void the word of God because of their traditions."
    ],
    [
     "Matt. 15:8, note 1",
     "The heavenly ruling of the kingdom requires inward reality, not mere outward practice. Such ruling deals with the real condition of the heart, not with the expression of the lips."
    ],
    [
     "Matt. 15:11, note 1",
     "I.e., makes the man common, unclean (Acts 11:8). So in vv. 18 and 20. In the kingdom life, defilement is not an outward matter but an inward matter."
    ],
    [
     "Matt. 15:19, note 1",
     "In the kingdom of the heavens, defilement is not related to material things but to moral matters. Material things have nothing to do with the heavenly ruling, but moral matters do. That so many evils issue from our heart proves that we are not under the heavenly ruling."
    ],
    [
     "1 Thes. 5:23, note 5",
     "This word strongly indicates that man is of three parts: spirit, soul, and body. The spirit as our inmost part is the inner organ, possessing God-consciousness, that we may contact God (John 4:24; Rom. 1:9). The soul is our very self (cf. Matt. 16:26; Luke 9:25), a medium between our spirit and our body, possessing self-consciousness, that we may have our personality. The body as our external part is the outer organ, possessing world-consciousness, that we may contact the material world. The body contains the soul, and the soul is the vessel that contains the spirit. In the spirit, God as the Spirit dwells; in the soul, our self dwells; and in the body, the physical senses dwell. God sanctifies us, first, by taking possession of our spirit through regeneration (John 3:5-6); second, by spreading Himself as the life-giving Spirit from our spirit into our soul to saturate and transform our soul (Rom. 12:2; 2 Cor. 3:18); and last, by enlivening our mortal body through our soul (Rom. 8:11, 13) and transfiguring our body by His life power (Phil. 3:21). See notes 12² and 12³ in Heb. 4."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, shine on my heart. Save me from caring only for outward appearances, and cause me to receive You as my inner life. Open my spirit to You, gain more room in me, and become my true satisfaction. Amen."
  }
 },
 "Matt.16": {
  "id": "companion-matt-16",
  "prayerStandalone": true,
  "first": 13,
  "title": "陪讀｜太 16:13–27　該撒利亞腓立比的問答——基督與召會",
  "enTitle": "Companion Reading | Matthew 16:13–27 · The Conversation at Caesarea Philippi — Christ and the Church",
  "questionRefs": [
   [
    [
     "Matt",
     16,
     13
    ]
   ],
   [
    [
     "Matt",
     16,
     14
    ]
   ],
   [
    [
     "Matt",
     16,
     15
    ],
    [
     "Matt",
     16,
     16
    ],
    [
     "Matt",
     16,
     17
    ]
   ],
   [
    [
     "Matt",
     16,
     18
    ]
   ],
   [
    [
     "Matt",
     16,
     15
    ],
    [
     "Matt",
     16,
     16
    ],
    [
     "Matt",
     16,
     17
    ],
    [
     "Matt",
     16,
     24
    ]
   ],
   [
    [
     "Matt",
     16,
     24
    ],
    [
     "Phil",
     3,
     7
    ],
    [
     "Phil",
     3,
     8
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [],
   [1],
   [2],
   [],
   [3, 4]
  ],
  "messageVerses": [
   16,
   18,
   24
  ],
  "zh": {
   "back": "回到第 13 節",
   "lead": "主耶穌帶門徒到該撒利亞腓立比，藉着與他們的問答，啓示祂是基督、是活神的兒子，並首次說到祂要建造召會。接着，祂向門徒揭示祂要受死復活，以及跟從祂的人需要走的道路。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "主耶穌為甚麼特意帶門徒到該撒利亞腓立比，纔問他們「人說人子是誰」？",
      "當時一般人認為耶穌是誰？",
      "彼得說「你是基督，是活神的兒子」；「基督」與「活神的兒子」分別說出主的甚麼？",
      "「召會」這個詞的意思是甚麼？「召會」與「教會」有何不同？"
     ]
    ],
    [
     "經歷問答",
     [
      "在讀這段聖經或認識這些真理以前，你認為主耶穌是誰？你現在對祂有甚麼新的認識？",
      "保羅以認識主基督耶穌為至寶。對於認識、經歷並追求主，我們可以有甚麼樣的態度？"
     ]
    ]
   ],
   "notes": [
    [
     "太 16:13 註 1",
     "在聖地北部，靠近邊界的黑門山腳；主是在這山上變化形像。（十七1～2。）這地遠離聖城和聖殿。在聖城和聖殿那裏，每個人的思想都被老舊猶太宗教的氣氛充滿，沒有絲毫餘地留給新王基督。主特意將門徒帶到這樣一個氣氛清明的地方，使他們的思想能脫離聖城和聖殿宗教環境的影響，並使祂能給他們一些關於那是祂屬天國度命脈的基督與召會新的啓示。乃是在這裏，『你是基督，是活神的兒子』這異象，臨到彼得。（16～17。）也是在這裏，首次啓示並題到召會乃是帶進諸天之國的憑藉。（18～19。）"
    ],
    [
     "太 16:16 註 1",
     "基督，直譯，那基督。乃指神在舊約中，藉着眾申言者所豫言，並祂歷代的聖民所指望的那一位，（約一41，45，路二25～26，三15，）也就是要前來完成神旨意的那一位。（來十5～7。）"
    ],
    [
     "太 16:18 註 3",
     "希臘文，ekklesia，艾克利西亞，意卽召出來，用以指召出來的會眾，所以最好譯爲召會。『我的召會』指明召會是屬於主的，不屬於任何人事物；召會不像宗派那樣，以某人或照某事來命名。"
    ],
    [
     "太 16:24 註 4",
     "在主釘十字架之前，門徒是在外面跟從祂。但從祂復活之後，我們是在裏面跟從祂。因爲祂在復活裏已經成了賜生命的靈，（林前十五45，）住在我們的靈裏，（提後四22，）我們就能在靈裏跟從祂。（加五16～25。）"
    ],
    [
     "腓三8註3",
     "以認識基督爲至寶，是來自祂人位的寶貴。猶太人認爲神藉摩西所賜的律法，是人類歷史中的至寶；因此，他們爲律法發熱心。保羅曾經那樣發熱心。然而，當神將基督啓示給他，（加一15～16，）他就看見基督的寶貴、超絕、無上的寶貝和超凡的價值，是遠過於律法的。他對基督的認識，結果叫他以認識基督爲至寶。因此，他不僅將律法，以及根據律法所建立的宗教看作虧損，也將萬事看作虧損。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，求你開啓我，使我更認識你是基督、是活神的兒子，也看見你所愛並正在建造的召會。願我不只知道關於你的事，更渴慕認識你、跟從你，以你為至寶。阿們。",
   "message": "最後負擔｜該撒利亞腓立比的問答——基督與召會",
   "ministryParts": [
    {
     "text": "這次陪讀有兩個重點：在真理上認識基督與召會；在經歷上有一顆願意認識基督、竭力追求基督的心。也可以邀請福音朋友或初信的聖徒，一起讀主的話。",
     "heading": false
    }
   ],
   "sources": [
    [
     "來源：第十六章陪讀原稿",
     ""
    ]
   ],
   "originalReflection": true
  },
  "en": {
   "back": "Return to verse 13",
   "lead": "The Lord Jesus brought His disciples to Caesarea Philippi. Through His conversation with them, He revealed that He is the Christ, the Son of the living God, and spoke for the first time of building His church. He then unveiled His coming death and resurrection and the way His followers must take.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "Why did the Lord Jesus purposely bring the disciples to Caesarea Philippi before asking, “Who do men say that the Son of Man is?”",
      "Who did people commonly think Jesus was?",
      "Peter said, “You are the Christ, the Son of the living God.” What do “the Christ” and “the Son of the living God” each reveal about the Lord?",
      "What does the Greek word ekklesia mean? What is the difference between the Chinese renderings zhaohui and jiaohui?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "Before reading this passage or learning these truths, who did you think Jesus was? What have you come to see about Him?",
      "Paul considered the knowledge of Christ Jesus his Lord to be surpassingly precious. What attitude can we have toward knowing, experiencing, and pursuing Christ?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 16:13, note 1",
     "In the northern part of the Holy Land, close to the border, at the foot of Mount Hermon, on which the Lord was transfigured (17:1-2). It was far from the holy city and the holy temple, where the atmosphere of the old Jewish religion filled every man’s thought, leaving no room for Christ, the new King. The Lord brought His disciples purposely to such a place with its clear atmosphere that their thought might be released from the effects of the religious surroundings in the holy city and holy temple and that He might reveal to them something new concerning Himself and the church, which are the pulse of His heavenly kingdom. It was in Caesarea Philippi that the vision concerning Him as the Christ, the Son of the living God, came to Peter (vv. 16-17). It was there also that the church was revealed and mentioned for the first time as the means of bringing in the kingdom of the heavens (vv. 18-19)."
    ],
    [
     "Matt. 16:16, note 1",
     "The Christ refers to the One concerning whom God prophesied in the Old Testament through the prophets and whom His saints through the ages looked for (John 1:41, 45; Luke 2:25-26; 3:15), the One who would come to accomplish the will of God (Heb. 10:5-7)."
    ],
    [
     "Matt. 16:18, note 5",
     "Gk. ekklesia, meaning an out-calling. This word is used in reference to a called-out congregation. My church indicates that the church is of the Lord, not of any other person or thing; it is not like the denominations, which are denominated according to some person’s name or according to some matter."
    ],
    [
     "Matt. 16:24, note 4",
     "Before the Lord’s crucifixion the disciples followed Him in an outward way. But now, after His resurrection, we follow Him in an inward way. Because in resurrection He has become the life-giving Spirit (1 Cor. 15:45) dwelling in our spirit (2 Tim. 4:22), we follow Him in our spirit (Gal. 5:16-25)."
    ],
    [
     "Phil. 3:8, note 3",
     "The excellency of the knowledge of Christ is derived from the excellency of His person. The Jews consider the law of God given through Moses the most excellent thing in human history; hence, they are zealous for the law. Paul participated in that zeal. But when Christ was revealed to him by God (Gal. 1:15-16), he saw that the excellency, the supereminence, the supreme preciousness, the surpassing worth, of Christ far exceeded the excellency of the law. His knowledge of Christ issued in the excellency of the knowledge of Christ. On account of this, he counted as loss not only the law and the religion founded according to the law, but all things."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, open my eyes to know You as the Christ, the Son of the living God, and to see the church that You love and are building. I do not want merely to know facts about You; I desire to know and follow You and to count You as surpassingly precious. Amen.",
   "message": "Closing Burden | The Conversation at Caesarea Philippi — Christ and the Church",
   "ministryParts": [
    {
     "text": "This reading has two main points: to know Christ and the church in truth, and to have a heart that desires to know Christ and pursue Him diligently in experience. We can also invite gospel friends or newer believers to read the Bible with us.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Source: Matthew 16 companion draft",
     ""
    ]
   ],
   "originalReflection": true
  }
 },
 "Matt.17": {
  "id": "companion-matt-17",
  "prayerStandalone": true,
  "first": 1,
  "title": "陪讀｜太 17:1–27　變化山上的啓示與應用",
  "enTitle": "Companion Reading | Matthew 17:1–27 · The Vision on the Mount of Transfiguration — Its Application",
  "questionRefs": [
   [
    [
     "Matt",
     17,
     1
    ],
    [
     "Matt",
     17,
     2
    ],
    [
     "Matt",
     17,
     3
    ],
    [
     "Matt",
     17,
     4
    ],
    [
     "Matt",
     17,
     5
    ]
   ],
   [
    [
     "Matt",
     17,
     5
    ],
    [
     "Matt",
     17,
     6
    ],
    [
     "Matt",
     17,
     7
    ],
    [
     "Matt",
     17,
     8
    ]
   ],
   [
    [
     "Matt",
     17,
     24
    ],
    [
     "Matt",
     17,
     25
    ],
    [
     "Matt",
     17,
     26
    ],
    [
     "Matt",
     17,
     27
    ],
    [
     "Matt",
     16,
     16
    ]
   ],
   [
    [
     "Matt",
     17,
     24
    ],
    [
     "Matt",
     17,
     25
    ],
    [
     "Matt",
     17,
     26
    ],
    [
     "Matt",
     17,
     27
    ]
   ],
   [
    [
     "Matt",
     17,
     25
    ],
    [
     "Matt",
     17,
     26
    ],
    [
     "Matt",
     17,
     27
    ]
   ],
   [
    [
     "Matt",
     17,
     5
    ],
    [
     "Matt",
     17,
     8
    ]
   ]
  ],
  "questionNotes": [
   [0],
   [1, 2],
   [4],
   [3],
   [5, 6],
   []
  ],
  "messageVerses": [],
  "zh": {
   "back": "回到第 1 節",
   "lead": "主耶穌帶彼得、雅各、約翰上了高山，在門徒面前改變形像；父從雲彩中說「你們要聽祂」。後來在迦百農，有人問彼得主是否納殿稅；彼得匆促回答，主就藉此教導他，並顧念他的需要。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "彼得提議為主耶穌、摩西和以利亞搭三座帳棚，這個提議有甚麼問題？",
      "父說「你們要聽祂」，門徒最後「只見耶穌」，這兩句話有甚麼意義？",
      "彼得先前承認耶穌是「基督，是活神的兒子」，這兩個稱呼各指甚麼？照這身分，主究竟需不需要納殿稅？"
     ]
    ],
    [
     "經歷問答",
     [
      "如果你是彼得，有人問你主是否納殿稅時，你會怎樣回答或尋求？",
      "如果你是主耶穌，面對彼得擅自作出的回答，你會怎樣對待他？從主實際的作法中，你看見祂如何教導並顧念彼得？",
      "最近你實行讀經的情形如何？"
     ]
    ]
   ],
   "notes": [
    [
     "太 17:4 註 1",
     "彼得荒謬的題議，將摩西和以利亞擺在與基督同等的地位上，意思就是使律法和申言者與基督平等。這完全違反神的經綸。在神的經綸裏，律法和申言者只是基督的見證，不該擺在與基督同等的地位上。"
    ],
    [
     "太 17:5 註 2",
     "在神的經綸裏，基督來了以後，我們就當聽祂，不該再聽律法和申言者，因爲律法和申言者都在基督裏，並藉着基督得了成全。"
    ],
    [
     "太 17:8 註 1",
     "彼得題議把摩西和以利亞，就是律法和申言者，與基督一同留下，但神取走了摩西和以利亞，只留下耶穌一人。律法和申言者是影兒和豫言，並不是實際；實際乃是基督。現今基督這實際在這裏，就不再需要影兒和豫言。在新約裏，只該留下耶穌一人。耶穌是今日的摩西，將生命之律分賜到信祂的人裏面；耶穌也是今日的以利亞，在信徒裏面爲神說話，並說出神。這就是神新約的經綸。"
    ],
    [
     "太 17:25 註 1",
     "彼得在變化山上，聽見從天上來的聲音，吩咐他要聽基督。（5。）他若還記得那句話，就會將收丁稅之人的問題轉問基督，聽祂怎麼說。但他沒有聽基督說甚麼，就回答了。"
    ],
    [
     "太 17:26 註 1",
     "君王的兒子總是免納關稅或丁稅的。半舍客勒是神百姓納給神殿用的。基督旣是神的兒子，就可以免納。因此，這與彼得對這事的回答相反。"
    ],
    [
     "太 17:27 註 1",
     "主封住彼得的口以後，這位新約的申言者，今日的以利亞，就告訴彼得去釣魚，好找到一塊錢。這豫言果然應驗了。不過彼得必須去釣魚，並且等候一條口含一塊錢的魚出現；毫無疑問，這使他受到難爲。"
    ],
    [
     "太 17:27 註 4",
     "當主改正並教導彼得時，仍然顧念他的需要。主對付我們的方式總是這樣。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，願我在許多聲音中學習聽你，只見你。也求你在我說話和作決定時提醒我先轉向你；當我失敗時，仍經歷你耐心的教導和顧念。阿們。"
  },
  "en": {
   "back": "Return to verse 1",
   "lead": "The Lord Jesus took Peter, James, and John up a high mountain and was transfigured before them. The Father spoke from the cloud: “Hear Him!” Later in Capernaum, someone asked Peter whether the Lord paid the temple tax. Peter answered hastily, and the Lord used the occasion to teach him while still caring for his need.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "What was wrong with Peter’s proposal to make three tents, one each for Jesus, Moses, and Elijah?",
      "What is the significance of the Father’s word “Hear Him!” and the disciples seeing “no one except Jesus Himself alone”?",
      "Peter had confessed that Jesus is “the Christ, the Son of the living God.” What does each title mean? In view of who He is, did the Lord actually need to pay the temple tax?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "If you were Peter and someone asked whether the Lord paid the temple tax, how would you respond or seek the Lord?",
      "If you were the Lord Jesus, how would you deal with Peter’s presumptuous answer? What does the Lord’s actual response show about His teaching and care for Peter?",
      "How has your practice of reading the Bible been recently?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 17:4, note 1",
     "In his absurd proposal, Peter put Moses and Elijah on the same level as Christ; i.e., he made the law and the prophets equal with Christ. This was absolutely against God’s economy. In God’s economy the law and the prophets are only a testimony of Christ; they should not be put on the same level with Him."
    ],
    [
     "Matt. 17:5, note 2",
     "In God’s economy, after Christ came, we should hear Him; we should no longer hear the law or the prophets, since the law and the prophets were fulfilled in and by Christ."
    ],
    [
     "Matt. 17:8, note 1",
     "Peter proposed to keep Moses and Elijah, i.e., the law and the prophets, with Christ, but God took Moses and Elijah away, leaving no one except Jesus Himself. The law and the prophets were shadows and prophecies, not the reality; the reality is Christ. Now that Christ, the reality, is here, the shadows and prophecies are no longer needed. No one except Jesus Himself should remain in the New Testament. Jesus is today’s Moses; as such, He imparts the law of life into His believers. Jesus is also today’s Elijah; as such, He speaks for God and speaks forth God within His believers. This is God’s New Testament economy."
    ],
    [
     "Matt. 17:25, note 1",
     "On the Mount of Transfiguration Peter heard the voice from heaven, which charged him to hear Christ (17:5). If he had still remembered that word, he would have referred the poll tax gatherers’ question to Christ to hear what He would say. But he answered instead of listening to what Christ would say."
    ],
    [
     "Matt. 17:26, note 1",
     "The sons of kings are always free from paying custom or poll tax. The half-shekel was paid by God’s people for His temple. Since Christ was the Son of God, He was free from paying it. This was contrary to Peter’s answer concerning this matter."
    ],
    [
     "Matt. 17:27, note 1",
     "After shutting Peter’s mouth, the Lord, as the New Testament Prophet, today’s Elijah, told him to go fishing and that in so doing he would find a stater. This prophecy was fulfilled. Peter was no doubt troubled that he had to go fishing and wait for a fish to appear with a stater."
    ],
    [
     "Matt. 17:27, note 4",
     "While the Lord was correcting and teaching Peter, He took care of his need. This is always the Lord’s way in dealing with us."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, teach me to hear You above every other voice and to see You alone. Remind me to turn to You before speaking or making decisions. Even when I fail, let me experience Your patient teaching and tender care. Amen."
  }
 },
 "Matt.18": {
  "id": "companion-matt-18",
  "prayerStandalone": true,
  "first": 15,
  "title": "陪讀｜太 18:15–35　無限的赦免",
  "enTitle": "Companion Reading | Matthew 18:15–35 · Unlimited Forgiveness",
  "questionRefs": [
   [
    [
     "Matt",
     18,
     15
    ],
    [
     "Matt",
     18,
     16
    ],
    [
     "Matt",
     18,
     17
    ]
   ],
   [
    [
     "Matt",
     18,
     21
    ],
    [
     "Matt",
     18,
     22
    ]
   ],
   [
    [
     "Matt",
     18,
     23
    ],
    [
     "Matt",
     18,
     24
    ],
    [
     "Matt",
     18,
     25
    ],
    [
     "Matt",
     18,
     26
    ],
    [
     "Matt",
     18,
     27
    ],
    [
     "Matt",
     18,
     28
    ],
    [
     "Matt",
     18,
     29
    ],
    [
     "Matt",
     18,
     30
    ],
    [
     "Matt",
     18,
     31
    ],
    [
     "Matt",
     18,
     32
    ],
    [
     "Matt",
     18,
     33
    ],
    [
     "Matt",
     18,
     34
    ],
    [
     "Matt",
     18,
     35
    ]
   ],
   [
    [
     "Matt",
     18,
     15
    ],
    [
     "Matt",
     18,
     21
    ],
    [
     "Matt",
     18,
     22
    ],
    [
     "Matt",
     18,
     33
    ],
    [
     "Matt",
     18,
     35
    ],
    [
     "Jas",
     2,
     13
    ]
   ],
   [
    [
     "Matt",
     18,
     34
    ],
    [
     "Matt",
     18,
     35
    ],
    [
     "Jas",
     2,
     13
    ]
   ]
  ],
  "questionNotes": [
   [0, 1],
   [],
   [2, 3, 4],
   [],
   [5]
  ],
  "messageVerses": [
   21,
   22,
   33,
   34,
   35
  ],
  "zh": {
   "back": "回到第 15 節",
   "lead": "這段經文說到弟兄之間若有得罪的事，應當如何在愛裏挽回犯罪的弟兄；又藉着君王與奴僕的比喻，讓我們看見，蒙主赦免的人也需要從心裏赦免得罪自己的人。",
   "quotesLabel": "看經節與註解",
   "questions": [
    [
     "事實問答",
     [
      "若有弟兄犯罪得罪你，照太十八15～17節，應當怎樣一步一步處理？",
      "如果弟兄一再得罪我們，主說應當赦免他多少次？「七十個七次」說明甚麼？",
      "主耶穌所說君王與奴僕的比喻，是要告訴我們甚麼？"
     ]
    ],
    [
     "經歷問答",
     [
      "當你一再被人得罪時，通常怎樣面對？如果是你得罪了別人，你又會怎樣處理？",
      "主在太十八34～35節的話，對我們今天如何從心裏赦免弟兄有甚麼提醒？"
     ]
    ]
   ],
   "notes": [
    [
     "太 18:15 註 1",
     "免給第三者知道犯罪弟兄的過錯。這乃是愛心的遮護。"
    ],
    [
     "太 18:17 註 1",
     "若是一個弟兄犯罪得罪我們，我們對付他，需要首先在愛裏，（15，）然後憑兩三個見證人，（16，）最後藉着召會使用權柄。（17。）"
    ],
    [
     "太 18:23 註 1",
     "指基督審判臺前的審判。（林後五10。）"
    ],
    [
     "太 18:24 註 1",
     "數目如此之大，指明欠債的人不可能把債務償清。這是指我們得救後，得罪主所累積的重債。"
    ],
    [
     "太 18:28 註 1",
     "比一萬他連得銀子多少萬分之一還少，這是指我們得救作了主的奴僕之後，弟兄得罪我們的罪。"
    ],
    [
     "太 18:34 註 1",
     "指主在回來時，對付祂的信徒。我們若不赦免得罪我們的弟兄，就要受主管教，直到我們從心裏赦免他；這乃是說，直到我們還清一切所欠的債，主纔會赦免我們。這是國度裏的赦免。這含示我們今天若不從心裏赦免弟兄，來世就不得進國度。見十二32註2。"
    ]
   ],
   "prayerLabel": "禱告",
   "prayer": "主耶穌，謝謝你憐憫並赦免我。求你光照我，使我得罪人時願意悔改並求赦免；當別人得罪我時，也能因着你的憐憫，學習從心裏赦免。阿們。",
   "message": "信息加強｜無限的赦免",
   "ministryParts": [
    {
     "text": "今天大多數的基督徒相信只要他們得救了，將來就不會有問題。但在這比喻中，那不赦免和他同作奴僕的人，不是假基督徒，乃是真基督徒。你需要領悟，有一天真基督徒可能被交給掌刑的。也許你會說，『主耶穌不會這樣待我。我從未搶過銀行。我一向公義，沒有苦待人。』但主可能說，『不，你沒有搶銀行或損害人，但你沒有從心裏赦免你的弟兄。』你以為這樣一個不赦免人的弟兄，真是實際的在國度裏麼？照著神的數學，赦免就是忘記。然而，你也許不願赦免那些得罪你的人。這是嚴重的事。你若宣稱你實際的在國度生活裏，那麼你為甚麼不願從心裏赦免人？你不願赦免，就使你失去國度的生活。",
     "heading": false
    },
    {
     "text": "十五至二十節強調得罪人的弟兄需要悔改。但這比喻強調被得罪的人需要赦免。我們不願悔改和不願赦免，都會使我們在國度之外。我們若得罪人，卻不願悔改並求赦免，我們就會在國度之外。同樣的原則，我們若被得罪，卻不願赦免，我們也會在國度之外。我們常以為我們在國度裏，但照著神的數學卻不然。這乃在於我們是否願意一面悔改並求赦免，另一面從心裏赦免人。",
     "heading": false
    },
    {
     "text": "歷年來，我在召會生活中一直觀察這兩個問題。某些弟兄得罪人，不願悔改並求赦免。結果，他們就在召會生活之外。因著在召會生活之外，他們就在國度之外。我也看見那些被得罪，卻不願赦免那得罪他們的人。他們也在召會生活之外。表面看來，不悔改和不赦免人的人在國度裏。事實上，照著神的算法，他們不在國度裏。",
     "heading": false
    },
    {
     "text": "每當召會新建立時，召會就經歷蜜月。在蜜月期間，一切都很美妙。弟兄和姊妹說，『在召會裏真好！我們從前在公會裏慣於離散並分裂，但如今被擄的都回家了。讚美主帶我們回來。』然而，當時間過去，就會有得罪的事。在召會生活中，我們無法避免彼此得罪的事，因為我們每天彼此密切的接觸。我們可能在無意間得罪人。從我開始盡職事的那一天直到如今，我無意要得罪人。我甚至求主給我智慧，知道如何在主的子民中間出入。但不論我為這事禱告主多少次，我仍不知不覺、無意之間得罪了人。婚姻生活也是這樣。我不信夫婦之間會沒有得罪的事。得罪的事是難免的。",
     "heading": false
    }
   ],
   "sources": [
    [
     "出處：陪讀原稿所附信息選段",
     ""
    ]
   ]
  },
  "en": {
   "back": "Return to verse 15",
   "lead": "This passage shows how to seek to recover a brother who has sinned against us, dealing with him in love. Through the parable of the king and his slaves, the Lord also shows that those who have received His forgiveness should forgive others from the heart.",
   "quotesLabel": "See verses and notes",
   "questions": [
    [
     "Questions about the Account",
     [
      "According to Matthew 18:15–17, what steps should we take if a brother sins against us?",
      "If a brother offends us repeatedly, how many times does the Lord say we should forgive him? What does “seventy times seven” indicate?",
      "What is the Lord teaching us through the parable of the king and his slaves?"
     ]
    ],
    [
     "Questions on Personal Experience",
     [
      "How do you usually respond when someone offends you repeatedly? How do you respond when you are the one who has offended someone?",
      "What does the Lord’s word in Matthew 18:34–35 teach us about forgiving our brothers from the heart today?"
     ]
    ]
   ],
   "notes": [
    [
     "Matt. 18:15, note 2",
     "That no third party may know the wrongdoing of the sinning brother. This is a covering of love."
    ],
    [
     "Matt. 18:17, note 1",
     "If a brother sins against us, we need to deal with him first in love (v. 15), then by two or three witnesses (v. 16), and finally through the church with authority (v. 17)."
    ],
    [
     "Matt. 18:23, note 2",
     "This refers to the judgment at the judgment seat of Christ (2 Cor. 5:10)."
    ],
    [
     "Matt. 18:24, note 1",
     "Such a large amount indicates that it was impossible for the debtor to pay off the debt. This refers to the heavy debt of our sins against the Lord accumulated after we are saved."
    ],
    [
     "Matt. 18:28, note 1",
     "Less than one ten thousandth of ten thousand talents. It refers to a sin committed against us by a brother after we are saved and become slaves of the Lord."
    ],
    [
     "Matt. 18:34, note 1",
     "This refers to the Lord’s dealing with His believers at His coming back. If we do not forgive the brother who sins against us, we will be disciplined by the Lord until we forgive him from the heart, i.e., until we repay all that is owed. Then the Lord will forgive us. This is forgiveness in the kingdom. This implies that if we do not forgive a brother from our heart today we will not be allowed to enter into the kingdom in the coming age. See note 322 in ch. 12."
    ]
   ],
   "prayerLabel": "Prayer",
   "prayer": "Lord Jesus, thank You for showing mercy to me and forgiving me. Shine on me so that when I offend someone, I will repent and seek forgiveness; and when others offend me, I may learn, by Your mercy, to forgive from my heart. Amen.",
   "message": "Ministry Emphasis | Unlimited Forgiveness",
   "ministryParts": [
    {
     "text": "Today most Christians believe that as long as they are saved, they will have no problems in the future. But in this parable, the one who would not forgive his fellow slave is not a false Christian but a genuine Christian. You need to realize that one day a genuine Christian may be delivered to the torturers. Perhaps you would say, “The Lord Jesus would never treat me in this way. I have never robbed a bank. I have always been righteous and have never mistreated anyone.” But the Lord may say, “No, you have not robbed a bank or harmed anyone, but you have not forgiven your brother from your heart.” Do you think that a brother who refuses to forgive others is actually in the kingdom? According to God’s arithmetic, to forgive is to forget. Nevertheless, you may not be willing to forgive those who have offended you. This is a serious matter. If you claim to be living in the reality of the kingdom life, why are you unwilling to forgive others from your heart? Your unwillingness to forgive causes you to lose the kingdom life.",
     "heading": false
    },
    {
     "text": "Verses 15 through 20 emphasize that the brother who has offended someone needs to repent. But the parable emphasizes that the person who has been offended needs to forgive. Both an unwillingness to repent and an unwillingness to forgive will put us outside the kingdom. If we offend others but refuse to repent and ask forgiveness, we will be outside the kingdom. By the same principle, if we are offended but refuse to forgive, we will also be outside the kingdom. We often suppose that we are in the kingdom, but according to God’s arithmetic this is not so. It depends on whether we are willing, on the one hand, to repent and seek forgiveness and, on the other, to forgive others from our heart.",
     "heading": false
    },
    {
     "text": "Throughout the years I have observed these two problems in the church life. Some brothers offend others but are unwilling to repent and ask forgiveness. As a result, they are outside the church life; and being outside the church life, they are outside the kingdom. I have also seen those who have been offended yet refuse to forgive the ones who offended them. They too are outside the church life. Outwardly, those who do not repent or forgive seem to be in the kingdom. Actually, according to God’s reckoning, they are not in the kingdom.",
     "heading": false
    },
    {
     "text": "Whenever a church is newly established, it experiences a honeymoon period. During this time, everything is wonderful. Brothers and sisters say, “It is so good to be in the church! Formerly, in the denominations, we were accustomed to scattering and division, but now the captives have returned home. Praise the Lord for bringing us back.” Yet as time passes, offenses arise. In the church life, it is impossible to avoid offending one another, because we have close contact with one another every day. We may offend someone without intending to. From the day I began my ministry until now, I have never intended to offend anyone. I have even asked the Lord to give me wisdom to know how to go in and out among His people. Yet however many times I have prayed concerning this, I still, unknowingly and unintentionally, offend others. Married life is the same. I do not believe that there is a husband and wife who never offend each other. Offenses are unavoidable.",
     "heading": false
    }
   ],
   "sources": [
    [
     "Source: the ministry excerpt supplied in the companion draft",
     ""
    ]
   ]
  }
 }
});
const make=(tag,copy)=>{const e=document.createElement(tag);if(copy!==undefined)e.textContent=copy;return e;};
function renderCompanion(b,c,openQuestion=null,lang=readingLang){
 const slot=id('bible-companion'),item=companions[b.code+'.'+c];slot.replaceChildren();slot.hidden=!item;
 if(!item)return;
 const fold=make('details');fold.id=item.id;fold.className='bible-companion';
 fold.lang=lang==='en'?'en':'zh-Hant';
 fold.append(make('summary',lang==='en'?item.enTitle:item.title));
 const body=make('div'),content=make('div'),back=make('a');
 content.className='bible-companion-copy';
 body.append(back,content);fold.append(body);
 const chapters=new Map();
 const getChapter=(code,ch)=>{const key=code+'/'+ch+'.json';if(!chapters.has(key))chapters.set(key,source(key,lang));return chapters.get(key);};
 function showCopy(){
  const copy=item[lang];back.textContent=copy.back;back.lang=content.lang=lang==='en'?'en':'zh-Hant';
  content.replaceChildren(make('p',copy.lead));
  const readingLang=lang;
  const bookNames=readingLang==='en'?{Matt:'Matthew',Rom:'Romans',John:'John'}:{Matt:'馬太福音',Rom:'羅馬書',John:'約翰福音'};
  function quote(label,which){
   const box=make('div'),body=make('blockquote');
   box.className='bible-companion-quote';box.dataset.quoteType=which;
   box.append(make('div',label),body);return {box,body};
  }
  function appendNote(target,index){
   const [label,meaning]=copy.notes[index],{box,body}=quote(label,'note');
   body.textContent=meaning;target.append(box);
  }
  function appendVerse(target,[code,ch,v,part]){
   const name=bookNames[code]||bookName(byId.get(code),lang);
   const suffix=part?(lang==='en'?part:part==='a'?' 上':' 下'):'';
   const {box,body}=quote(name+' '+ch+':'+v+suffix,'verse');target.append(box);
   if(part){
    body.textContent=item.verseExcerpts?.[[code,ch,v,part].join('.')]?.[lang]||'';
    return;
   }
   body.textContent=lang==='en'?'Loading verse…':'經文載入中…';
   getChapter(code,ch).then(rows=>{
    if(typeof rows?.[v-1]!=='string')throw Error('verse');
    body.textContent=rows[v-1];
   }).catch(()=>{body.textContent=lang==='en'?'Unable to load this verse. Please reload.':'暫時無法載入經文，請重整頁面。';});
  }
  function verseHighlight(values,questionKey){
   const verses=[...new Set(values)].sort((a,b)=>a-b);
   const label=(b.code==='Matt'&&lang==='zh'?'太':bookNames[b.code])+' '+c+':'+verseRanges(verses,lang);
   const jump=make('button',lang==='en'?'Highlight '+label:'標出'+label);
   jump.type='button';jump.className='bible-companion-highlight';
   jump.setAttribute('aria-label',lang==='en'?'Highlight '+label+' and jump to the chapter text':'標出'+label+'，跳到本章正文');
   jump.addEventListener('click',()=>{
    history.replaceState({companionQuestion:questionKey},'',address(b,c)+'#'+item.id);
    history.pushState(null,'',address(b,c,verses[0],verses));
    setActiveVerses(verses);scrollToVerse(verses[0]);
   });
   return jump;
  }
  let questionIndex=0;
  for(const [group,[heading,questions]] of copy.questions.entries()){
   const list=make('ol');
   for(const [j,q] of questions.entries()){
    const li=make('li',q),refs=item.questionRefs?.[questionIndex]||(group===0?item.factVerses[j].map(v=>[b.code,c,v]):item.experienceVerses[j].map(k=>item.verses[k]));
    const notes=item.questionNotes?.[questionIndex]||(group===0?item.factNotes[j]:item.experienceNotes[j]);
    questionIndex++;
    const isInReading=(ref)=>ref[0]===b.code&&ref[1]===c;
    const inReading=refs.filter(isInReading), quotations=refs.filter(ref=>!isInReading(ref));
    if(refs.length||notes.length){
     const fold=make('details');fold.className='bible-companion-answer'+(group===1?' bible-companion-passage':'');
     const questionKey=group+'-'+j;
     fold.append(make('summary',copy.quotesLabel));
     if(openQuestion===questionKey)fold.open=true;
     if(inReading.length)fold.append(verseHighlight(inReading.map(ref=>ref[2]),questionKey));
     for(const ref of quotations)appendVerse(fold,ref);
     for(const k of notes)appendNote(fold,k);
     li.append(fold);
    }
    list.append(li);
   }
   content.append(make('h3',heading),list);
  }
  const prayerHeading=make('h3',copy.prayerLabel),prayerText=make('p',copy.prayer);
  if(copy.message){
   const message=make('details');message.className='bible-companion-more';
   message.append(make('summary',copy.message));
   if(openQuestion==='message')message.open=true;
   if(item.messageVerses?.length)message.append(verseHighlight(item.messageVerses,'message'));
   if(copy.lifeStudyQuote||copy.ministryParts){
    const passage=make(copy.originalReflection?'div':'blockquote');
    if(copy.sources?.[0]?.[1]&&!copy.originalReflection)passage.cite=copy.sources[0][1];
    if(copy.lifeStudyQuote)passage.append(make('p',copy.lifeStudyQuote));
    else for(const piece of copy.ministryParts)passage.append(make(piece.heading?'h4':'p',piece.text));
    message.append(passage);
   }else message.append(...copy.paragraphs.map(p=>make('p',p)));
   if(!item.prayerStandalone)message.append(prayerHeading,prayerText);
   if(copy.sources?.[0]?.[0]){
    const studySource=make('p');studySource.className='bible-answer-reference';
    if((copy.lifeStudyQuote||copy.ministryParts)&&copy.sources[0][1]){
     const sourceLink=make('a',copy.sources[0][0]);sourceLink.href=copy.sources[0][1];studySource.append(sourceLink);
    }else studySource.textContent=copy.sources[0][0];
    message.append(studySource);
   }
   content.append(message);
  }
  if(item.prayerStandalone||!copy.message){
   const prayer=make('section');
   prayer.id=item.id+'-prayer';prayerHeading.id=prayer.id+'-title';
   prayer.setAttribute('aria-labelledby',prayerHeading.id);
   prayer.append(prayerHeading,prayerText);content.append(prayer);
  }
 }
 function wireVerseLink(a,v){
  a.href=address(b,c,v);
  a.addEventListener('click',e=>{
   if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();history.pushState(null,'',a.href);
   setActiveVerses([v]);scrollToVerse(v);
  });
 }
 wireVerseLink(back,item.first);
 showCopy();slot.append(fold);
 return fold;
}
function verseRanges(verses,lang='zh'){
 const ranges=[];
 for(const n of verses){
  const r=ranges.at(-1);
  if(r&&r[1]+1===n)r[1]=n;
  else ranges.push([n,n]);
 }
 return ranges.map(([a,b])=>a===b?String(a):a+'–'+b).join(lang==='en'?', ':'、');
}
function address(b,c,v=0,highlights=[],lang=readingLang){
 return '?book='+b.code+'&chapter='+c+(lang==='en'?'&lang=en':'')+(highlights.length>1?'&highlight='+highlights.join(','):'')+(v?'#v-'+v:'');
}
// Each entry returns to an existing word card at an explicitly cited verse.
const wordCardByVerse=Object.freeze({
 'Song.1.13':['myrrh.Song','沒藥','Myrrh'],'Song.5.5':['myrrh.Song','沒藥','Myrrh'],
 'Song.2.5':['raisin','葡萄餅','Raisin cakes'],'Song.2.9':['lattice','窗欞','Lattice'],
 'Song.2.14':['cleft','磐石穴','Cleft of the rock'],'Song.7.13':['mandrake','風茄','Mandrakes'],
 'Song.8.6':['seal','印記與戳記','Seal'],'Gen.12.7':['altar','築壇','Building an altar'],
 'Gen.12.8':['altar','築壇','Building an altar'],'Gen.17.5':['altar','築壇','Building an altar'],'1Sam.20.14':['covenant','盟約','Covenant'],
 '1Sam.20.15':['covenant','盟約','Covenant'],'1Sam.20.16':['covenant','盟約','Covenant'],
 '1Sam.20.17':['covenant','盟約','Covenant'],'2Sam.9.1':['covenant','盟約','Covenant'],
 '2Sam.9.7':['covenant','盟約','Covenant'],'Exod.26.31':['veil','幔子','Veil'],
 'Exod.26.33':['veil','幔子','Veil'],'Exod.26.36':['veil','幔子','Veil'],
 'Matt.2.11':['myrrh.Matt','沒藥','Myrrh'],'John.19.39':['myrrh.John','沒藥','Myrrh'],
 'John.19.40':['myrrh.John','沒藥','Myrrh']
});
async function show(b,c,v=0,{historyMode='push',focus=false,openCompanion=false,openQuestion=null,highlights=[],lang=readingLang,keepCompanion=false}={}) {
 const invocation=++during;status.textContent=lang==='en'?'Loading the passage…':'正在載入經文…';status.lang=lang==='en'?'en':'zh-Hant';id('bible-reading').setAttribute('aria-busy','true');
 try {
  const lines=current?.b===b&&current?.c===c&&current?.lang===lang?current.lines:await source(b.code+'/'+c+'.json',lang);
  if(invocation!==during)return;
  if(!Array.isArray(lines)||lines.length!==verseCount(b,c,lang))throw Error('chapter count');
  readingLang=lang;updateReaderUi(lang);
  chapterOptions(b,c);
  id('bible-heading').textContent=(lang==='en'?bookName(b)+' '+c:b.name+' 第 '+c+' 章');
  id('bible-heading').lang=id('bible-verses').lang=lang==='en'?'en':'zh-Hant';
  id('bible-edition-tag').textContent=lang==='en'?'English · Recovery Version':'繁體中文 · 恢復本';
  id('bible-edition-tag').lang=lang==='en'?'en':'zh-Hant';
  id('bible-edition-zh').setAttribute('aria-pressed',String(lang==='zh'));
  id('bible-edition-en').setAttribute('aria-pressed',String(lang==='en'));
  id('bible-credit-zh').hidden=lang==='en';id('bible-credit-en').hidden=lang!=='en';
  document.title=bookName(b)+' '+c+(lang==='en'?' | Read the Bible · Bible Explorer':'｜讀聖經・聖經探索館');
  const out=document.createDocumentFragment(), active=new Set(v?[v,...highlights]:[]);
  lines.forEach((txt,i)=>{const n=i+1,p=document.createElement('p'),a=document.createElement('a'),span=document.createElement('span');
   p.className='bible-verse'+(active.has(n)?' active':'');p.id='v-'+n;p.tabIndex=-1;
   a.href=address(b,c,n);a.textContent=n;a.setAttribute('aria-label',lang==='en'?'Go to verse '+n:'定位到第 '+n+' 節');
   a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();history.pushState(null,'',address(b,c,n));setActiveVerses([n]);p.focus({preventScroll:true});});
   span.textContent=txt;p.append(a,span);out.append(p);
   const word=wordCardByVerse[b.code+'.'+c+'.'+n];
   if(word){
    const related=document.createElement('div'),detail=document.createElement('a');
    related.className='bible-verse-topic';detail.href='./study.html#words.'+word[0];
    detail.textContent=lang==='en'?'Word card (Chinese) | '+word[2]:'詞卡｜'+word[1];
    related.append(detail);out.append(related);
   }
   if(b.code==='Song'&&c===7&&n===4){
    const related=document.createElement('div'),topic=document.createElement('a');
    related.className='bible-verse-topic';topic.href='./study.html?from=song7-4-text#theme.spiritual-discernment';
    topic.textContent=lang==='en'?'Topic (Chinese) | Spiritual sense of smell':'主題｜屬靈的嗅覺';related.append(topic);out.append(related);
   }
  });
  id('bible-verses').replaceChildren(out);const companion=renderCompanion(b,c,openQuestion,lang);relatedLinks(b,c);
  document.querySelectorAll('[data-bible-step]').forEach(button=>{button.disabled=!adjacent(b,c,Number(button.dataset.bibleStep));});
  id('bible-reading').hidden=false;status.textContent='';
  if(historyMode==='push')history.pushState(openQuestion?{companionQuestion:openQuestion}:null,'',address(b,c,v,highlights)+(openCompanion&&companion?'#'+companion.id:''));
  if(historyMode==='replace')history.replaceState(openQuestion?{companionQuestion:openQuestion}:null,'',address(b,c,v,highlights)+(openCompanion&&companion?'#'+companion.id:''));
  current={b,c,lines,lang};
  if(keepCompanion&&companion)companion.open=true;
  if(openCompanion&&companion){companion.open=true;companion.scrollIntoView({block:'start'});}
  else if(v)scrollToVerse(v);
  else if(focus){id('bible-heading').focus({preventScroll:true});id('bible-heading').scrollIntoView({block:'start'});}
 }catch{
  if(invocation!==during)return;
  status.textContent=lang==='en'?'This chapter could not load. Select it again or reload the page.':'這一章暫時載不出來，請重新選章或重整頁面。';
  if(current)chapterOptions(current.b,current.c);
 }finally{if(invocation===during)id('bible-reading').removeAttribute('aria-busy');}
}
function fromURL(first=false){
 const p=new URLSearchParams(location.search), rawBook=p.get('book'), b=byId.get(rawBook)||books[0], rawC=p.get('chapter'), c=Number(rawC||1), rawV=location.hash.match(/^#v-(\d+)$/), v=Number(rawV?.[1]||0);
 const lang=p.get('lang')==='en'&&englishBooks.size?'en':'zh';
 if(!current){updateReaderUi(lang);document.title=lang==='en'?'Read the Bible · Bible Explorer':'讀聖經・聖經探索館';}
 if((rawBook&&!byId.has(rawBook))||!Number.isInteger(c)||!verseCount(b,c,lang)||v>verseCount(b,c,lang)){
  show(books[0],1,0,{historyMode:'replace',lang}).then(()=>{status.textContent=english()?'This link does not point to an existing passage. Opened Genesis 1.':'這個連結的書卷或章節不存在，已回到創世記第 1 章。';});return;
 }
 const openCompanion=location.hash==='#'+companions[b.code+'.'+c]?.id;
 const rawHighlights=p.get('highlight')||'';
 const highlights=v&&/^[0-9]{1,3}(?:,[0-9]{1,3}){1,19}$/.test(rawHighlights)
  ? [...new Set(rawHighlights.split(',').map(Number).filter(n=>n>=v&&n<=verseCount(b,c,lang)))].sort((a,b)=>a-b):[];
 show(b,c,v,{historyMode:first?'replace':'none',openCompanion,highlights,lang,openQuestion:openCompanion?history.state?.companionQuestion:null});
}
id('bible-find').addEventListener('submit',ev=>{ev.preventDefault();if(!books.length)return;const x=parse(id('bible-ref').value);if(x.error){status.textContent=x.error;return;}show(x.b,x.c,x.v,{focus:true});});
bookInput.addEventListener('change',()=>show(byId.get(bookInput.value),1));
chapterInput.addEventListener('change',()=>show(byId.get(bookInput.value),Number(chapterInput.value)));
document.querySelectorAll('[data-bible-step]').forEach(button=>button.addEventListener('click',()=>{if(!current)return;const next=adjacent(current.b,current.c,Number(button.dataset.bibleStep));if(next)show(next.b,next.c,0,{focus:true});}));
function switchEdition(lang){
 if(!current||lang===readingLang||(lang==='en'&&!englishBooks.size))return;
 const {b,c}=current, limit=verseCount(b,c,lang), companion=id(companions[b.code+'.'+c]?.id);
 const highlights=[...id('bible-verses').querySelectorAll('.active')].map(el=>Number(el.id.slice(2))).filter(n=>n<=limit);
 const rawV=Number(location.hash.match(/^#v-(\d+)$/)?.[1]||0);
 const v=rawV<=limit?rawV:0;
 const openCompanion=!!companion&&location.hash==='#'+companion.id;
 show(b,c,v,{lang,highlights,openCompanion,keepCompanion:!!companion?.open,openQuestion:openCompanion?history.state?.companionQuestion:null});
}
id('bible-edition-zh').addEventListener('click',()=>switchEdition('zh'));
id('bible-edition-en').addEventListener('click',()=>switchEdition('en'));
const requestedEnglish=new URLSearchParams(location.search).get('lang')==='en';
if(requestedEnglish){updateReaderUi('en');document.title='Read the Bible · Bible Explorer';}
Promise.all([source('index.json'),source('index.json','en').catch(()=>null)]).then(([data,en])=>{
 books=data;byId=new Map(books.map(b=>[b.code,b]));
 if(Array.isArray(en)&&en.length===books.length&&new Set(en.map(b=>b.code)).size===books.length&&en.every(e=>typeof e.name==='string'&&byId.get(e.code)?.counts.length===e.counts?.length&&e.counts.every(n=>Number.isInteger(n)&&n>0))){
  englishBooks=new Map(en.map(b=>[b.code,b]));id('bible-editions').hidden=false;
 }
 bookInput.disabled=false;chapterInput.disabled=false;fromURL(true);window.addEventListener('popstate',()=>fromURL());
}).catch(()=>{status.textContent=requestedEnglish?'Could not load the book list. Reload the page to try again.':'無法載入書卷目錄，請重整頁面再試。';});
})();
