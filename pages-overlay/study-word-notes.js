'use strict';
window.WordNoteRefs=(()=>{
 const foot='https://churchinmontereypark.org/Docs/RecoveryBible/foot/';
 const footnote=(verse,number,file,text)=>({kind:'footnote',verse,number,href:foot+file+'.htm',text});
 const publisherNote=(verse,number,file,text,chapter,verseNumber,book=22,part=null)=>({...footnote(verse,number,file,text),href:'https://recoveryversion.com.tw/verse/'+book+'/'+chapter+'#verse-'+verseNumber+(part?'-'+part:''),publisher:true});
 return {
  lattice:[publisherNote('雅歌 2:9','2','22_2_9','註解把窗戶和窗欞看作神為著與佳偶交通所留的開口，並用有窗欞的窗比喻人的良心能向神敞開。',2,9)],
  myrrh:[publisherNote('雅歌 5:5','1','22_5_5','註解把開門時滴下的沒藥，讀作佳偶對基督之死的珍賞；重點不在香料本身。',5,5),publisherNote('雅歌 1:13','1','22_1_13','同樣的沒藥在這一節成了佳偶懷抱良人的比喻。註解說她在信與愛中，私下享受基督並經歷祂的死。',1,13)],
  raisin:[{kind:'life',label:'《雅歌生命讀經》第二篇｜肆一3 歌2:4–5（外部：臺灣福音書房）',verse:'雅歌 2:5',href:'https://line.twgbr.org/life-study/22_2.html',text:'本卡尚未核到可定位的《恢復本》本節註解，因此不把下列說明列作註解，也不斷言原書無註。可參考《雅歌生命讀經》第二篇：它把葡萄餅連於主作生命的糧，蘋果連於主作生命的果子，分別帶來扶持和復甦。'}],
  cleft:[publisherNote('雅歌 2:14','1','22_2_14','註解以磐石穴和陡巖隱處指向十字架，並把這一節讀作基督呼召佳偶與十字架聯結，藉祂復活的大能脫離只顧察看自己的光景。',2,14)],
  mandrake:[publisherNote('雅歌 7:13','1','22_7_13','註解以風茄的香氣描寫佳偶和良人同工時彼此的愛，並把佳果讀作她在愛裡為良人留下的成果。',7,13)],
  altar:[publisherNote('創世記 12:7','3','1_12_7','註解指出這是亞伯拉罕所築的第一座壇。他因神再向他顯現而築壇，表示敬拜神，並把自己和所有的獻給神。',12,7,1,2)],
  covenant:[{kind:'verse',verse:'撒母耳記上 20:14–17',href:'https://line.twgbr.org/recoveryversion/bible/09.html#C201Sam',text:'本卡依經文脈絡，不列未核的註解。「盟約」是整理用語，20:16 經文寫「結盟」，20:14–15、17交代恩慈與起誓。約拿單所求的不只是在世時蒙恩待，也包括他死後，大衛仍向他的家施慈愛。可再對讀撒母耳記下 9:1、7。'}],
  veil:[publisherNote('出埃及記 26:31','1','2_26_31','註解以幔子指向基督的肉體，並把幔子在基督釘十字架時裂開，讀作人得以親近神的路被打開。26:33 則交代幔子在帳幕內的實際位置。',26,31,2)],
  seal:[publisherNote('雅歌 8:6','1','22_8_6','註解從上一節佳偶倚靠良人讀起。她不再信靠自己，求良人以祂的愛（心）和力量（臂）保守她。',8,6)]
 };
})();
window.WordNoteUI=(()=>{
 const names={footnote:'《恢復本》註解',life:'《生命讀經》延伸',verse:'經文脈絡'};
 function sourceLabel(n){return n.kind==='footnote'?(n.publisher?n.verse+'（點開註'+n.number+'；外部：臺灣福音書房官站）':n.verse+' 註 '+n.number+'（外部：Monterey Park 召會轉載）'):n.kind==='life'?(n.verse==='約翰福音 19:39–40'&&n.href==='https://line.twgbr.org/life-study/43_43.html'?'《約翰福音生命讀經》第四十三篇｜陸首段（約19:38–42；外部：臺灣福音書房）':n.label||'《雅歌生命讀經》第二篇（外部：臺灣福音書房）'):n.verse;}
 const publisherOriginalNotes=[{"bookName":"創世記","bookId":"Gen","chapter":12,"verse":7,"note":3,"source":"https://recoveryversion.com.tw/verse/1/12#verse-7-2","text":"這是亞伯拉罕所築的第一座壇。壇是為著敬拜神，將我們一切所是並所有，為著神的定旨獻給神。亞伯拉罕築壇是受神再次顯現的激勵，這可視為對巴別塔的建造所作相反的見證。"},{"bookName":"雅歌","bookId":"Song","chapter":2,"verse":9,"note":2,"source":"https://recoveryversion.com.tw/verse/22/2#verse-9","text":"窗戶和窗櫺表徵神所設立的開口，使祂能與祂的佳偶交通、來往。人的良心是有窗櫺的窗戶，敞開讓神進來接觸墮落的人。（參約十六8。）"},{"bookName":"出埃及記","bookId":"Exod","chapter":26,"verse":31,"note":1,"source":"https://recoveryversion.com.tw/verse/2/26#verse-31","text":"幔子的材料、顏色和手工，與帳幕的頭一層蓋完全相同。（1。）幔子（表徵基督的肉體—來十20）把聖所與至聖所隔開，（33，）也蒙蓋見證的櫃。（民四5。）這表徵因著人的肉體，神與墮落的人分隔了。（創六3，參創三22～24與註。）這幔子藉著基督釘十字架裂開，表徵罪的肉體藉基督在十字架上的死被釘死了，因而打開一條又新又活的路，使罪人在至聖所裏，在基督這平息蓋上接觸神。（太二七51與註1，來十19～20，羅三25，參出二五22。）"},{"bookName":"雅歌","bookId":"Song","chapter":8,"verse":6,"note":1,"source":"https://recoveryversion.com.tw/verse/22/8#verse-6","text":"當佳偶聽見她良人在5節所說的話，她就承認，直到她被提的時候，憑她自己是不能在她良人裏面站立並活著的。當她還在肉體，在舊造裏的時候，她不信靠自己，只求她的良人，用祂的愛（心）和祂的力量（臂）保守她，因為祂的愛如不能搖動的死一樣堅強，祂的嫉妒如不可征服的陰間一樣殘忍，這陰間如同妒忌的耶和華，祂乃是烈火，（申四24，）將一切消極的事物燒盡。祂的愛，試煉不能熄滅，逼迫不能淹沒，任何財寶也不能換取。（7，羅八35～39，林前十三1～3。）"},{"chapter":1,"verse":13,"note":1,"source":"https://recoveryversion.com.tw/verse/22/1#verse-13","text":"佳偶在基督的死裏（一袋沒藥，）以愛和信（胸懷—提前一14，帖前五8）懷抱著祂，私下的（夜裏）得著基督（腓三8）並享受祂。她也在基督的復活裏（一束鳳仙花—14，）在那建造於祂救贖泉源（隱基底—見14註1）之上基督的眾召會（葡萄園）中，公開的得著基督並享受祂；救贖的泉源就是那靈。我們對基督的一切經歷，都與基督的死、復活、並祂的靈有關。基督的死、基督的復活、以及基督的靈總是並行的。（約十九34，林前十五45，羅八9，11，13。）祂的死與祂的復活並行，祂的靈乃是祂復活的實化。得著基督並享受祂的路，乃是在祂的死與復活裏經歷祂，並留在祂的靈裏，祂的靈就在我們的靈裏。（羅八16。）"},{"chapter":2,"verse":14,"note":1,"source":"https://recoveryversion.com.tw/verse/22/2#verse-14","text":"這裏基督看她是單純的佳偶（我的鴿子，）基督要在祂的佳偶與十字架（在這裏由磐石穴和陡巖的隱密處所表徵）的合一並聯結裏，得見她秀美的面貌，得聽她甘甜的聲音。這是基督呼召祂的佳偶與十字架成為一。（參路九23。）惟有基督的十字架纔能拯救她脫離內顧自己所引起的光景。基督要祂的尋求者不斷的駐留於十字架，駐留於釘十字架的光景中。（加二20上，林前十五31，林後四10～11。）然而，駐留於十字架是件難事，如同走崎嶇的路進到高山上的磐石穴中和陡巖的隱密處。為要加強並鼓勵祂的佳偶起來，脫離內顧自己的下沉光景，基督就向她顯示祂復活的大能，（8～9上，）好加強她，又藉著祂復活繁茂的豐富（11～13）鼓勵她。我們這些愛基督的人乃是藉著基督復活的大能，不是藉著自己天然的生命，纔定意否認己，背起十字架。（太十六24。）我們也是藉著基督復活的大能，纔能與祂的十字架成為一，而模成祂的死。（腓三10。）復活的實際就是那是靈的基督，（約十一25，）祂乃是終極完成的靈，住在我們重生的靈裏，與我們的靈調和為一。（林前六17與註。）我們乃是在這樣一個調和的靈裏，有分於並經歷基督的復活，這使我們與十字架成為一，得拯救脫離己，並被變化成為神新造裏的新人，以建造基督生機的身體，完成神的經綸。"},{"chapter":7,"verse":13,"note":1,"source":"https://recoveryversion.com.tw/verse/22/7#verse-13","text":"她與良人同工時，有相互的愛（由風茄所表徵—創三十14～16，）在他們這對相愛的夫婦之間散放香味出去，這表徵愛基督之人與基督之間新婚的愛，並且在他們工作的地方，有許多馨香和新陳佳美的果子，（參加五22～23，弗五9，）是她在愛裏為她良人存留的。"},{"chapter":5,"verse":5,"note":1,"source":"https://recoveryversion.com.tw/verse/22/5#verse-5","text":"佳偶給基督開門的行動，給祂看見她對良人甜美之死（沒藥）的珍賞。"}];
 const myrrhJohnOfficialLife={"book":43,"lesson":43,"section":"VI first paragraph","verse":"19:38-42; focus 19:39-40","url":"https://line.twgbr.org/life-study/43_43.html","blocks":[{"type":"section-heading","text":"陸　安息於人的尊貴中"},{"type":"paragraph","text":"主藉著死完成了祂的工作後便安息了。（約十九38～42。）在約翰十八、十九章，我們看見主遭遇到很多邪惡的事和苦難：有些人惡待祂，有些人戲弄祂，甚至祂最親近的門徒也否認了祂。在祂的處境中，一切都是黑暗的。但是，不管事情如何邪惡，苦難如何深劇，祂忍受了一切，並且得勝的經過了，這顯示祂是得勝且征服的生命。祂不是被征服的生命，乃是征服的生命。因此，在祂死後，環境立刻由黑變為白。在主成就了救贖和分賜生命的死之後，祂受苦的處境立刻變為尊貴的處境。祂死以前一切都是邪惡、死亡的，祂死之後，一切都變得愉快而適意。有一個財主亞利馬太人約瑟，（約十九38，太二七57，）和一個猶太人的官尼哥底母，（約三1，）帶來細麻布和極貴重的香料－沒藥與沉香，（約十九39～40，）為埋葬而豫備祂的身體。照料祂遺體的不是窮人，乃是尊貴的人，將祂『與財主同葬』在一座新墳墓裏。（約十九41，賽五三9。）我們由此可見，整個情況變為富足的光景、尊貴的情形、嶄新的領域。主現今是人所寶愛的，他們十分看重祂。因此，主在人的尊貴裏安息了。祂雖在羞辱中被釘死，卻在尊貴中被安葬。問題原在於死；但主死之後，問題就解決了。祂死了，難處和邪惡的事就過去了。如今按照神的主宰，主在安息日，在高標準的人性尊貴裏安息了，（約十九42，路二三55～56，）等候從死人中復活的時刻來到。在約翰五章十七節，猶太人在守安息日時，主告訴他們，父和祂在作工。既然祂的工作完成，祂就安息了，享受了真正的安息日。在這安息日之後，就在一週的第一天，祂要從祂的安息之處復活。在下一篇信息裏，我們要看主的復活。"}]};
 function render(notes,{collapsed=false}={}){
  const box=document.createElement(collapsed?'details':'section');box.className='word-note';
  const title=document.createElement(collapsed?'summary':'h3');title.textContent=names[notes[0].kind];box.append(title);
  for(const n of notes){const p=document.createElement('p'),a=document.createElement('a'),body=document.createElement('p');p.className='word-note-source';a.href=n.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=sourceLabel(n)+' ↗';p.append(a);body.textContent=n.text;box.append(p,body);
   if(n.kind==='footnote'&&n.verse==='馬太福音 2:11'&&n.number==='3'&&n.href==='https://churchinmontereypark.org/Docs/RecoveryBible/foot/40_2_11.htm'){
    const original=document.createElement('details'),toggle=document.createElement('summary'),attribution=document.createElement('div'),exact=document.createElement('div');
    original.className='word-note-original';original.dataset.noteRef='Matt.2.11.3';original.style.cssText='margin:.65rem 0;max-width:100%;min-width:0;overflow-wrap:anywhere;';
    toggle.textContent='原文｜馬太福音 2:11 註3';toggle.style.cursor='pointer';
    attribution.textContent='原文來源：中英雙語新約恢復本，馬太福音 2:11 註3（印刷頁28）。';attribution.style.cssText='font-size:.88em;margin:.5em 0;color:inherit;';
    exact.className='word-note-original-text';exact.textContent="星象家獻給基督的禮物，是黃金、乳香和沒藥。在表號上，黃金表徵神聖的性情，乳香表徵復活的馨香，沒藥表徵死的馨香。星象家獻上這些禮物，無疑是受了神的靈感動，來指明基督神聖性情的價值，以及祂復活與受死的寶貴。在四福音，耶穌的傳記裏，這些珍物所指者，總是顯於祂的生活。此外，星象家獻上這些珍寶，可能提供了主從猶太往埃及，又從埃及往拿撒勒所需要的路費。";exact.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;min-width:0;line-height:1.8;';
    original.append(toggle,attribution,exact);box.append(original);
   }
   const official=n.kind==='footnote'&&n.publisher?publisherOriginalNotes.find(x=>n.href===x.source&&n.number===String(x.note)&&n.verse===(x.bookName||'雅歌')+' '+x.chapter+':'+x.verse):null;
   if(official){
    const original=document.createElement('details'),toggle=document.createElement('summary'),attribution=document.createElement('div'),exact=document.createElement('div');
    original.className='word-note-original';original.dataset.noteRef=(official.bookId||'Song')+'.'+official.chapter+'.'+official.verse+'.'+official.note;original.style.cssText='margin:.65rem 0;max-width:100%;min-width:0;overflow-wrap:anywhere;';
    toggle.textContent='原文｜《恢復本》'+(official.bookName||'雅歌')+' '+official.chapter+':'+official.verse+' 註'+official.note;toggle.style.cursor='pointer';
    attribution.textContent='原文來源：出版方恢復本官方網頁（上方既有註'+official.note+'來源鏈結）；紙本印次未證。';attribution.style.cssText='font-size:.88em;margin:.5em 0;color:inherit;';
    exact.className='word-note-original-text';exact.textContent=official.text;exact.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;min-width:0;line-height:1.8;';
    original.append(toggle,attribution,exact);box.append(original);
   }
   if(n.kind==='life'&&n.href===myrrhJohnOfficialLife.url&&n.verse==='約翰福音 19:39–40'){
    const original=document.createElement('details'),toggle=document.createElement('summary'),attribution=document.createElement('div'),excerpt=document.createElement('div');
    original.className='word-official-life-original';original.dataset.lifeRef='John.LS43.VI';original.style.cssText='margin:.65rem 0;max-width:100%;min-width:0;overflow-wrap:anywhere;';
    toggle.textContent='原文｜《約翰福音生命讀經》第43篇｜陸首段（約19:38–42，焦點19:39–40）';toggle.style.cursor='pointer';
    attribution.textContent='出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關段落，不是全篇；紙本印次未證。';attribution.style.cssText='font-size:.88em;margin:.5em 0;color:inherit;';
    excerpt.className='word-official-life-blocks';excerpt.style.cssText='max-width:100%;min-width:0;overflow-wrap:anywhere;';
    for(const block of myrrhJohnOfficialLife.blocks){
     const node=document.createElement(block.type==='section-heading'?'h5':'div');node.dataset.originalBlockType=block.type;node.textContent=block.text;
     if(block.type==='paragraph'){node.setAttribute('role','paragraph');node.style.margin='.6em 0';}
     node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);
    }
    original.append(toggle,excerpt,attribution);box.append(original);
   }
  }
  return box;
 }
 return {render};
})();

window.WordCardDescriptions = {
  "lattice": {
    "summary": "窗上隔成格子的構件。",
    "context": "良人在屋外，從窗戶和窗欞往裡看。註解以窗的開口表徵神為交通所留的通路；「表徵」就是用看得見的事物指向另一層意思。"
  },
  "myrrh": {
    "summary": "有香氣的樹脂，可製成香料。",
    "context": "同一詞在三卷扮演不同角色：雅歌 1:13、5:5 分別是胸懷間的香袋與開門時滴落的香料；馬太 2:11 是獻禮；約翰 19:39–40 是安葬用香料。先按經文辨用途，再讀相關註解。"
  },
  "raisin": {
    "summary": "以葡萄乾製作的餅。",
    "context": "雅歌 2:5 描寫佳偶因愛而疲乏，求葡萄餅與蘋果扶持；《雅歌生命讀經》第二篇把它們連於主作生命的糧與果子。此處是書報延伸，不是經文逐字解釋。"
  },
  "cleft": {
    "summary": "岩石間可藏身的裂隙。",
    "context": "雅歌 2:14 的良人要聽聲音、看面貌，沒有寫佳偶已走出洞穴。註解把磐石穴與陡巖隱處作十字架的圖像，並說藉基督復活的大能脫離只顧自己的光景。復活的生命，指基督復活後賜人活出新生活的生命。"
  },
  "mandrake": {
    "summary": "雅歌提到會發出香氣的植物。",
    "context": "雅歌 7:13 將風茄的香氣和門口佳果分開描寫。註解把香氣讀作佳偶和良人同工時彼此的愛，把佳果讀作她為良人留下的成果。"
  },
  "altar": {
    "summary": "為獻祭或敬拜而建造祭壇。",
    "context": "創世記 12:7–8 先記神向亞伯蘭顯現，再記築壇；第二處也寫他呼求耶和華。亞伯蘭就是創世記 17:5 改名後的亞伯拉罕。"
  },
  "covenant": {
    "summary": "鄭重立下、帶有承諾的約。",
    "context": "撒上 20:16 用的是「結盟」，不是「盟約」；後者是卡名概括。20:14–17 說明約拿單求大衛不斷絕向他家的恩慈，撒下 9:1、7 接著給出大衛的行動。"
  },
  "veil": {
    "summary": "帳幕內隔開兩處的簾子。",
    "context": "聖所是祭司事奉的外間，至聖所是更裡面、象徵神同在之處。出埃及記 26:33 的幔子隔開兩處，不是 26:36 的入口門簾。註解說這幔子預表基督的肉體；預表是用先記載的事物指向後來成就的事。"
  },
  "seal": {
    "summary": "標示身分、歸屬或認證的記號。",
    "context": "雅歌 8:6 把印記放在心上、戳記帶在臂上，再談愛的堅強。註解接著上一節的倚靠來讀，著重求良人用愛與力量保守。"
  }
};
