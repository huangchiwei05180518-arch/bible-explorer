'use strict';
(()=>{
const $=x=>document.getElementById(x),view=$('studyView'),data=window.BIBLE_STUDY,T=window.StudyTools,C=window.SONG_SCENES;
const bnames={'1Pet':'彼得前書',Eph:'以弗所書',Zech:'撒迦利亞書','1Cor':'哥林多前書','1Thess':'帖撒羅尼迦前書',Gen:'創世記',Lev:'利未記',Rom:'羅馬書',Phil:'腓立比書',Heb:'希伯來書',Hos:'何西阿書',Exod:'出埃及記','1Sam':'撒母耳記上','2Sam':'撒母耳記下',Matt:'馬太福音',Mark:'馬可福音',Luke:'路加福音',John:'約翰福音',Song:'雅歌'};
const cardSet=[
['lattice','窗欞','窗戶上格子狀的構件。雅歌 2:9 同時提到牆後、窗戶和窗欞：良人已經到了屋外，仍從窗的開口向裡看。',2,9,'窗櫺 窗格 窗户 窗戶 怎麼探視'],
['myrrh','沒藥','帶香氣的樹脂，可用作香料。看看它在不同書卷裡，是香袋與香氣、敬拜的禮物，還是安葬用的香料。',5,5,'沒藥 香料 門閂 没药'],
['raisin','葡萄餅','用葡萄乾製成的餅。2:5 把吃的葡萄餅與蘋果並列，是佳偶因愛成病時所求的兩樣東西。',2,5,'葡萄乾 葡萄饼 蘋果'],
['cleft','磐石穴','岩石的裂隙或洞穴。2:14 描寫隱密的所在；良人求得見面貌、得聽聲音，原文在這節沒有寫她已出來。',2,14,'岩洞 磐石洞 隱密'],
['mandrake','風茄','有氣味的植物。7:13 提到風茄放香，也提到門口存留的佳果；兩樣意象放在不同的句子，不用把果子全當成風茄。',7,13,'風茄 芳香 果子'],
['altar','築壇','把壇築起來。創世記 12:7 的次序是：神先向亞伯蘭顯現並應許，他就在那裡為耶和華築壇。12:8 再次築壇時，經文另外寫到呼求耶和華的名。','Gen.12.7',null,'示劍 築壇 祭壇 筑坛 為什麼築壇'],
['covenant','盟約','鄭重立下的約定。撒上 20:14–17 中，約拿單請大衛不要斷絕對他家的恩慈；讀撒下 9:1，就能看懂大衛為甚麼提到約拿單。','1Sam.20.15',null,'立約 慈愛 大衛 約拿單'],
['veil','幔子','帳幕裡面的分隔簾。在出埃及記 26:33，它隔開聖所和至聖所；不是 26:36 所說帳幕入口的門簾。','Exod.26.33',null,'幔 帳幕 會幕 至聖所 聖所 門簾'],
['seal','印記與戳記','印記可用來標示身分、歸屬或確認。在雅歌 8:6，經文把印記放在心上、戳記帶在臂上，再轉到愛的堅強。',8,6,'印章 臂上 心上 戳記']
];
const motifs=[
{
 "slug": "mephibosheth",
 "title": "大衛與米非波設",
 "aliases": "大衛 約拿單 掃羅 米非波設 米非波设 王的桌上 恩典 恩待 神的恩慈 悔改 王先施恩 人纔回應",
 "intro": "依倪柝聲原篇的六個標題，從受傷、蒙恩，讀到回應王及蒙保守。",
 "source": {
  "name": "〈大衛與米非波設〉",
  "credit": "倪柝聲｜《倪柝聲文集》第一輯第十八冊｜講經記錄第三十二期",
  "href": "https://ministrydigest.twgbr.org/8026-0205/webpg/4-2-1.html",
  "scope": "原篇六個標題；列原開頭五組讀經、悔改與保守兩處新約引經。其餘引經、例證請讀原篇。"
 },
 "readings": [
  {
   "group": "米非波設瘸腿",
   "refs": [
    "2Sam.4.4"
   ],
   "context": "倪柝聲從孩子因逃難而受傷的故事談人對神的誤解：因祖父與王有仇，他可能預期王也會敵對他。這是作者由故事引出的屬靈讀法。"
  },
  {
   "group": "大衛恩待米非波設",
   "refs": [
    "2Sam.9.1",
    "2Sam.9.2",
    "2Sam.9.3",
    "2Sam.9.4",
    "2Sam.9.5",
    "2Sam.9.6",
    "2Sam.9.7"
   ],
   "context": "王因約拿單的緣故召來米非波設，並不要求他先證明自己。作者藉此說明神的恩惠在人的功勞之前。"
  },
  {
   "group": "大衛恩待米非波設",
   "refs": [
    "2Sam.9.8",
    "2Sam.9.9",
    "2Sam.9.10",
    "2Sam.9.11",
    "2Sam.9.12",
    "2Sam.9.13"
   ],
   "context": "王給他田地，也讓他與自己同席。作者以這些應許說明恩典是王所賜的，不是米非波設以行為交換來的。"
  },
  {
   "group": "人的悔改",
   "refs": [
    "Rom.2.4"
   ],
   "relatedRefs": [
    "2Sam.9.8"
   ],
   "context": "作者把蒙恩後米非波設的反應與羅馬書相連，指出認識神的愛與恩慈，才帶來人的悔改。"
  },
  {
   "group": "桌下的雙足",
   "refs": [],
   "relatedRefs": [
    "2Sam.9.13"
   ],
   "context": "在作者的讀法中，米非波設的腿仍舊有缺損，卻仍被准許坐在王席。他用這個圖像說明得救後仍然倚靠恩典，而不是把注意力全放在自身的光景。"
  },
  {
   "group": "米非波設對於大衛",
   "refs": [
    "2Sam.16.1",
    "2Sam.16.2",
    "2Sam.16.3",
    "2Sam.16.4"
   ],
   "context": "大衛離開耶路撒冷時，洗巴前來並指控主人，大衛把產業判給他。原篇接著讀王回城的記載，不在這一場就下結論。"
  },
  {
   "group": "米非波設對於大衛",
   "refs": [
    "2Sam.19.24",
    "2Sam.19.25",
    "2Sam.19.26",
    "2Sam.19.27",
    "2Sam.19.28",
    "2Sam.19.29",
    "2Sam.19.30"
   ],
   "context": "王回來後，米非波設說明受欺的情形，且願讓洗巴取得田地。倪柝聲指出大衛的處置並不公允；他藉這反應看見米非波設所重的是王本身，不是王給的財物。"
  },
  {
   "group": "大衛保守米非波設",
   "refs": [
    "2Sam.21.7"
   ],
   "context": "因先前的盟約，大衛沒有把米非波設交出去；作者從這件事引到神保守蒙恩者到底的觀點。"
  },
  {
   "group": "大衛保守米非波設",
   "refs": [
    "John.10.28",
    "John.10.29"
   ],
   "context": "原篇在最後引用約翰福音，以主與父的手保守羊群來說明救恩的可靠。"
  }
 ],
 "background": {
  "title": "編者補充背景（非原篇讀經清單）",
  "refs": [
   "1Sam.20.14",
   "1Sam.20.15",
   "1Sam.20.16",
   "1Sam.20.17"
  ],
  "context": "這幾節補充大衛與約拿單的約，幫助理解撒下九章及二十一章。原篇開頭沒有把這四節列入讀經，故獨立在六個原標題之外。"
 },
 "notes": [
  {
   "label": "人物關係",
   "picture": "./relation.svg",
   "alt": "掃羅是約拿單的父親；約拿單是米非波設的父親；大衛為約拿單恩待米非波設。"
  }
 ]
},
{
 "slug": "invitation",
 "title": "第三篇｜蒙呼召藉著與十字架的合一脫離己",
 "aliases": "雅歌 邀請 起來與我同去 春天 春景 良人 兩次 呼喚 復活 十字架 磐石穴 基督呼召佳偶脫離自己 「起來，與我同去」｜基督呼召佳偶脫離自己",
 "intro": "依原篇六個主綱，從良人來到，經過呼召、拒絕和尋回，直到良人的囑咐。",
 "source": {
  "name": "《雅歌生命讀經》第三篇〈蒙呼召藉著與十字架的合一脫離己〉",
  "credit": "李常受｜《雅歌生命讀經》第三篇",
  "href": "https://line.twgbr.org/life-study/22_3.html",
  "scope": "讀經：雅歌 2:8–3:5（15節全列），依原六大綱。"
 },
 "readings": [
  {
   "group": "壹　藉著基督的交通，憑復活的大能",
   "refs": [
    "Song.2.8",
    "Song.2.9"
   ],
   "context": "李常受以躥越山嶺的良人說明基督復活的能力；牆及窗欞使讀者看見佳偶與祂之間仍有阻隔。"
  },
  {
   "group": "貳　蒙懇求回應，因復活的春天得鼓勵",
   "refs": [
    "Song.2.10",
    "Song.2.11",
    "Song.2.12",
    "Song.2.13"
   ],
   "context": "原篇將冬天結束、花果出現的春景連到復活的經歷；良人鼓勵佳偶離開停滯的情形，不再只看自己，而與祂同去。"
  },
  {
   "group": "參　蒙呼召與十字架合一",
   "refs": [
    "Song.2.14",
    "Song.2.15"
   ],
   "context": "作者把磐石穴與十字架的聯結相聯；小狐狸則用來說明習慣、偏好及過度內省對復活經歷的損害。"
  },
  {
   "group": "肆　佳偶的拒絕和失敗",
   "refs": [
    "Song.2.16",
    "Song.2.17",
    "Song.3.1"
   ],
   "context": "佳偶仍強調彼此相屬，卻請良人等候，並在夜間尋不著祂。原篇將這段讀作她尚未放下自己的光景。"
  },
  {
   "group": "伍　佳偶的醒悟和恢復",
   "refs": [
    "Song.3.2",
    "Song.3.3",
    "Song.3.4"
   ],
   "context": "作者把她起身在城中尋找、遇見守望者與重新找著良人，讀作離開原來的內省，轉向尋求祂的恢復。"
  },
  {
   "group": "陸　良人囑咐不要叫醒佳偶",
   "refs": [
    "Song.3.5"
   ],
   "context": "原篇以良人的囑咐收束此階段：不要由外人催促或驚動佳偶的經歷。"
  }
 ]
},
{
 "slug": "spiritual-discernment",
 "title": "第八篇｜分擔主的工作",
 "aliases": "屬靈的嗅覺 怎麼分辨更美的事 雅歌 7:4 鼻子 利巴嫩樓 塌鼻子 金鼻環 屬靈辨別 屬靈感覺 辨識 分辨 更美的事 屬靈的嗅覺｜怎麼分辨更美的事？",
 "intro": "從原篇的同工資格，讀到佳偶與良人同工；屬靈辨別只是裝備中的一項。",
 "source": {
  "name": "《雅歌生命讀經》第八篇〈分擔主的工作〉",
  "credit": "李常受｜《雅歌生命讀經》第八篇",
  "href": "https://line.twgbr.org/life-study/22_8.html",
  "scope": "讀經：雅歌 7:1–13（13節全列），依原兩大綱；第9節只列一次，下半在次節連回。編者跨讀另列。"
 },
 "readings": [
  {
   "group": "壹　得裝備作主工作中的工人",
   "refs": [
    "Song.7.1",
    "Song.7.2",
    "Song.7.3"
   ],
   "context": "原篇把那靈對佳偶從身體各部分的描述，讀作成熟生命中的美德；包括傳福音、站立的能力、內在生命及餧養別人。",
   "subtopic": "壹／一　那靈追述佳偶的美德（1–3節）"
  },
  {
   "group": "壹　得裝備作主工作中的工人",
   "refs": [
    "Song.7.4"
   ],
   "context": "作者在此節的頸項、眼睛和鼻子讀出意志的順從、心境以及敏銳的屬靈辨別。這裡原篇談到的辨別力，是工人整體裝備的一部分。",
   "subtopic": "壹／一／1／ｄ　順從的意志、心境與敏銳辨別（4節）"
  },
  {
   "group": "壹　得裝備作主工作中的工人",
   "refs": [
    "Song.7.5"
   ],
   "context": "原篇把頭及髮的圖像與為神而有的心思、奉獻及順從相聯，並以整幅佳偶美德的描繪說明同工的資格。",
   "subtopic": "壹／一　美德的整體描繪（5節）"
  },
  {
   "group": "壹　得裝備作主工作中的工人",
   "refs": [
    "Song.7.6",
    "Song.7.7",
    "Song.7.8",
    "Song.7.9"
   ],
   "context": "良人加入稱讚。作者由佳偶的美麗、身量與香氣說到成熟生命帶給別人的供應。第9節上半屬本段，下半由佳偶接話。",
   "subtopic": "壹／二　良人加入的話（6–9上）"
  },
  {
   "group": "貳　與她的良人同工",
   "refs": [],
   "context": "原篇在第9節下半談同工的人也要成為彼此的享受，不只是共同辦事。",
   "subtopic": "貳／一　盼望別人享受她所是（9下）",
   "relatedRefs": [
    "Song.7.9"
   ]
  },
  {
   "group": "貳　與她的良人同工",
   "refs": [
    "Song.7.10"
   ],
   "context": "佳偶確認自己屬於良人；作者據此說到同工是為滿足良人的願望。",
   "subtopic": "貳／二　屬於良人（10節）"
  },
  {
   "group": "貳　與她的良人同工",
   "refs": [
    "Song.7.11"
   ],
   "context": "走往田間、在村莊住宿，在原篇讀作工作向各處開放而不局限個人範圍。",
   "subtopic": "貳／三　與良人同工（11節）"
  },
  {
   "group": "貳　與她的良人同工",
   "refs": [
    "Song.7.12"
   ],
   "context": "作者將清早到葡萄園讀作為眾召會勤勞作工，使別人得幫助，並在工作中向良人獻愛。",
   "subtopic": "貳／四　殷勤照顧眾召會（12節）"
  },
  {
   "group": "貳　與她的良人同工",
   "refs": [
    "Song.7.13"
   ],
   "context": "原篇由香氣與果子說明同工時彼此的愛，以及愛中為良人留下的成果。",
   "subtopic": "貳／五　同工中的相互之愛（13節）"
  }
 ],
 "background": {
  "title": "編者補充跨讀（非第八篇原讀經）",
  "refs": [
   "Lev.21.18",
   "Gen.24.22",
   "Gen.24.47",
   "Phil.1.9",
   "Phil.1.10",
   "Heb.5.14"
  ],
  "context": "舊卡的跨讀保留：利21:18原敘祭司規例，不以身體狀況評斷屬靈；創24兩節為金鼻環經文；腓1:9–10及來5:14分別談愛裡的辨別和操練。這六節是編者並讀，不是第八篇主綱；其他原來源見下列補充來源。"
 },
 "notesLabel": "編者補充來源（另讀）",
 "notes": [
  {
   "label": "雅歌 7:4（另讀同段）",
   "sources": [
    [
     "《雅歌生命讀經》第八篇〈分擔主的工作〉",
     "https://www.lsmchinese.org/lifestudy/ot/song08.html"
    ],
    [
     "《雅歌中所描繪的生命與建造》第十三章〈得裝備與主同工〉",
     "https://ministrydigest.twgbr.org/14zxmsysri/8026-0104/webpg/3-5-3.html"
    ]
   ]
  },
  {
   "label": "利未記 21:18（編者跨讀）",
   "sources": [
    [
     "《利未記生命讀經》第五十篇：塌鼻子",
     "https://ministrydigest.twgbr.org/8026-0802/webpg/4-1-4.html"
    ]
   ]
  },
  {
   "label": "創世記 24:22、47（編者跨讀）",
   "sources": [
    [
     "《聖經恢復本》創世記 24 章（看 22 節註 1）",
     "https://www.recoveryversion.com.tw/verse/1/24"
    ],
    [
     "《創世記結晶讀經》綱要：金鼻環",
     "https://churchinplano.org/mp3/PSRP/2013WT/2013-12-WT-Outlines-with-Verses-T.pdf#page=97"
    ]
   ]
  },
  {
   "label": "腓立比書 1:9–10（編者跨讀）",
   "sources": [
    [
     "《腓立比書生命讀經》第二篇〈在腓立比的召會〉",
     "https://line.twgbr.org/life-study/50_2.html"
    ]
   ]
  }
 ]
},
{
 "slug": "seal",
 "title": "第九篇｜盼望被提",
 "aliases": "耶和華的烈焰 佳偶求良人用愛保守 印記 戳記 烈焰 眾水 洪水 愛如何 被比作 保守 耶和華的烈焰｜佳偶求良人用愛保守",
 "intro": "從原篇所說的佳偶仍有肉體的難處，讀到她盼望蒙拯救，以及被提以前的各項經歷。",
 "source": {
  "name": "《雅歌生命讀經》第九篇〈盼望被提〉",
  "credit": "李常受｜《雅歌生命讀經》第九篇",
  "href": "https://line.twgbr.org/life-study/22_9.html",
  "scope": "讀經：雅歌 8:1–14（14節全列），依原三大綱及相關小節。"
 },
 "readings": [
  {
   "group": "壹　為她的肉體歎息",
   "refs": [
    "Song.8.1"
   ],
   "context": "原篇讀出成熟的佳偶仍為肉體的限制歎息，盼望這問題得終結。"
  },
  {
   "group": "貳　盼望蒙拯救，脫離為肉體的歎息",
   "refs": [
    "Song.8.2",
    "Song.8.3"
   ],
   "context": "作者把母家與良人的懷抱連到她盼望在天上與良人相遇，以及蒙恩成全。",
   "subtopic": "貳／一　盼望在天上相遇（2–3節）"
  },
  {
   "group": "貳　盼望蒙拯救，脫離為肉體的歎息",
   "refs": [
    "Song.8.4"
   ],
   "context": "良人囑咐不要催促；作者將之讀為不要打擾佳偶正當的被提盼望。",
   "subtopic": "貳／二　不要叫醒（4節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.5"
   ],
   "context": "原篇由靠良人上來讀出佳偶的倚靠，又由蘋果樹下的喚醒讀到她是蒙恩重生的人。第5節上下分兩小節，這裡全文只列一次。",
   "subtopic": "參／一、二　靠良人與憑恩典得救（5節上下）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.6",
    "Song.8.7"
   ],
   "context": "作者指出佳偶承認不能單靠自己站立，便求良人的愛與力量保守。烈焰和眾水等圖像在此用以說明這愛的堅強，試煉或財物不能代替。",
   "subtopic": "參／三　求良人保守（6–7節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.8"
   ],
   "context": "她關心年幼的小妹；原篇將此連到成全年幼信徒，使其愛基督並生命成熟。",
   "subtopic": "參／四　關心年幼者（8節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.9"
   ],
   "context": "作者將牆和門的比喻用來說明對人的成全：分別之人得建立，作入口之人得護衛。",
   "subtopic": "參／五　成全牆與門（9節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.10"
   ],
   "context": "原篇由她自述為牆及塔，讀作分別、信和愛，以及在良人眼中得平安。",
   "subtopic": "參／六　牆與塔（10節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.11",
    "Song.8.12"
   ],
   "context": "葡萄園與成果的安排，在作者讀法中指出主是工作的主人，佳偶只是有分於其中。",
   "subtopic": "參／七　有分於主的工作（11–12節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.13"
   ],
   "context": "她求良人讓她聽見祂的聲音；原篇把這祈求放在佳偶與他人一起工作之時。",
   "subtopic": "參／八　求聽良人的聲音（13節）"
  },
  {
   "group": "參　被提之前",
   "refs": [
    "Song.8.14"
   ],
   "context": "原篇末了以佳偶求良人快來，帶到她盼望祂再來並設立國的願望。",
   "subtopic": "參／九　求良人快來（14節）"
  }
 ]
}
];
const gospels=[
{b:'Matt',ch:14,a:13,z:21,key:'matt',detail:'特別記下耶穌動了慈心，並醫治病人；人數另說不計婦女和孩子。'},
{b:'Mark',ch:6,a:30,z:44,key:'mark',detail:'把眾人比作沒有牧人的羊，且寫到他們分組坐在青草地上，有一百一排、五十一排。'},
{b:'Luke',ch:9,a:10,z:17,key:'luke',detail:'記下伯賽大，耶穌向眾人講說神的國，並吩咐門徒大約五十人一組。'},
{b:'John',ch:6,a:1,z:13,key:'john',detail:'指出是孩童帶來五個大麥餅和兩條魚，也記下對腓力的試驗。'}
];
const h=(tag,txt,cl)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!==null&&txt!==undefined)e.textContent=txt;return e;};
const link=(text,href)=>Object.assign(h('a',text),{href});
const card=()=>h('section',null,'study-card');
const endtrim=s=>s.trim();
const hrefRef=k=>{const [b,c,v]=k.split('.');return b==='Song'?'./song.html#c'+c+'v'+v:'./study.html#ref.'+k;};
const refTitle=k=>{const [b,c,v]=k.split('.');return (bnames[b]||b)+' '+c+':'+v;};
const txt=k=>{const [b,c,v]=k.split('.');return b==='Song'?C[+c-1]?.[+v-1]?.verse:data.text[k];};
const hrefCard=slug=>'./study.html#words.'+slug;
const numKey=(r,v)=>r.book+'.'+r.chapter+'.'+v;
const actions=(key,title,href)=>{const e=h('div',null,'study-actions');e.append(T.fav({key,title,href}),T.share(href));return e;};
function verses(keys,{links=true}={}){const e=h('blockquote',null,'verse-block');for(const k of keys){const p=h('p');const ref=h('small');if(links)ref.append(link(k.split('.').at(-2)+':'+k.split('.').at(-1),hrefRef(k)));else ref.textContent=k.split('.').slice(1).join(':');p.append(ref,document.createTextNode(txt(k)||''));e.append(p);}return e;}
function section(title,lead){const n=h('div',null,'study-head');n.append(h('h1',title));if(lead)n.append(h('p',lead));view.append(n);}
function details(title,body){const e=h('details');e.append(h('summary',title),body);return e;}
function pill(rows,id){const n=h('div',null,'pill-row');rows.forEach(r=>{const e=link(r[0],r[1]);if(r[2]===id)e.setAttribute('aria-current','true');n.append(e);});return n;}
// Cross-book cards share one entry and one favorite key. Each passage owns its own interpretation.
const wordOccurrences={
 myrrh:[
  {book:'Song',items:[
   {refs:['Song.1.13'],context:'佳偶把良人比作佩在胸懷間的一袋沒藥，重點是她珍愛、親近良人。',noteRef:'雅歌 1:13'},
   {refs:['Song.5.5'],context:'佳偶起來開門時，手上的沒藥滴到門閂上。這是另一幕，不是把第一章的香袋移到門口。',noteRef:'雅歌 5:5'}
  ]},
  {book:'Matt',items:[
   {refs:['Matt.2.11'],context:'博士在屋裡俯伏敬拜孩子耶穌，把沒藥與黃金、乳香一起獻上。經文在這裡寫的是禮物。',notes:[
    {kind:'footnote',verse:'馬太福音 2:11',number:'3',href:'https://churchinmontereypark.org/Docs/RecoveryBible/foot/40_2_11.htm',text:'註解把三樣禮物分開看：金指向神聖性情，乳香指向復活的馨香，沒藥指向基督之死的馨香。這是對禮物的屬靈解讀，不是說博士當時在豫備安葬。'}
   ]}
  ]},
  {book:'John',items:[
   {refs:['John.19.39','John.19.40'],context:'尼哥底母帶來沒藥與沉香調成的香料；下一節交代，安葬耶穌時，人把香料和細麻布一同用來包裹祂的身體。',notes:[
    {kind:'life',label:'《約翰福音生命讀經》第四十三篇',verse:'約翰福音 19:39–40',href:'https://line.twgbr.org/life-study/43_43.html',text:'書報把貴重香料、新墳墓等細節放在同一段看：主被釘時受羞辱，死後卻受到尊重，安葬在人的尊貴裡。'}
   ]}
  ]}
 ]
};
const wordRoute=(slug,book)=>'#words.'+slug+(book?'.'+book:'');
function crossBookWord(e,key,groups,book){
 const active=groups.find(x=>x.book===book)||groups[0];
 const nav=pill(groups.map(g=>[bnames[g.book],wordRoute(key,g.book),g.book]),active.book);
 nav.setAttribute('role','navigation');nav.setAttribute('aria-label','選擇書卷');nav.classList.add('word-book-nav');
 e.append(h('p','已整理 '+groups.length+' 卷，並非全本出處。','word-index-source'),nav);
 const block=h('section',null,'word-book-usage');block.dataset.wordBook=active.book;
 block.append(h('h3',bnames[active.book]));
 for(const item of active.items){
  const row=h('article',null,'word-occurrence');
  const label=item.refs.length===1?refTitle(item.refs[0]):refTitle(item.refs[0])+'–'+item.refs.at(-1).split('.').at(-1);
  row.append(h('h4',label),wordContextText(key,item.context),verses(item.refs));
  const notes=item.notes||(window.WordNoteRefs[key]||[]).filter(n=>n.verse===item.noteRef);
  if(notes.length)row.append(linkedWordNotes(key,notes,{collapsed:true}));
  block.append(row);
 }
 e.append(block);
}
const wordGroups=[
 ['雅歌裡的景物與用品',['lattice','myrrh','raisin','cleft','mandrake']],
 ['記號與約定',['seal','covenant']],
 ['敬拜與會幕',['altar','veil']]
];
const wordContextRefs={
 lattice:{'雅歌 2:9':'Song.2.9'},myrrh:{'雅歌 1:13':'Song.1.13','雅歌 5:5':'Song.5.5','5:5':'Song.5.5','馬太 2:11':'Matt.2.11','馬太福音 2:11':'Matt.2.11','約翰 19:39–40':'John.19.39','約翰福音 19:39–40':'John.19.39'},
 raisin:{'雅歌 2:5':'Song.2.5','2:5':'Song.2.5','5:8':'Song.5.8'},
 cleft:{'雅歌 2:14':'Song.2.14','2:14':'Song.2.14'},
 mandrake:{'雅歌 7:13':'Song.7.13','7:13':'Song.7.13'},
 altar:{'創世記 12:7–8':'Gen.12.7','創世記 12:7':'Gen.12.7','創世記 12:8':'Gen.12.8','12:8':'Gen.12.8','創世記 17:5':'Gen.17.5'},
 covenant:{'撒上 20:16':'1Sam.20.16','20:16':'1Sam.20.16','20:14–15、17':'1Sam.20.14','20:14–17':'1Sam.20.14','撒上 20:14–17':'1Sam.20.14','撒下 9:1、7':'2Sam.9.1','撒母耳記下 9:1、7':'2Sam.9.1','撒母耳記上 20:14–17':'1Sam.20.14','撒下 9:1':'2Sam.9.1','撒母耳記下 9:1':'2Sam.9.1','撒下 9:7':'2Sam.9.7','撒母耳記下 9:7':'2Sam.9.7'},
 veil:{'出埃及記 26:33':'Exod.26.33','26:31':'Exod.26.31','26:33':'Exod.26.33','26:36':'Exod.26.36'},
 seal:{'雅歌 8:6':'Song.8.6','雅歌 8:7':'Song.8.7'}
};
const wordExtraTopics={
 lattice:{cross:['call'],other:['cleft']},
 myrrh:{cross:['find','scent'],other:['mandrake']},
 raisin:{cross:['find'],other:[]},
 cleft:{cross:['call'],other:['lattice']},
 mandrake:{cross:['scent'],other:['myrrh']},
 seal:{other:['covenant'],topic:['主題｜第九篇｜盼望被提','#theme.seal']},
 covenant:{other:['seal'],topic:['主題｜米非波設','#theme.mephibosheth']},
 altar:{topic:['旅程｜示劍築壇','#journey.shechem']},
 veil:{topic:['從圖看幔子的位置','#tabernacle.veil']}
};
function wordKeys(row){
 const [key,,,c,v]=row,main=typeof c==='number'?'Song.'+c+'.'+v:c;
 return [...new Set([main,...Object.values(wordContextRefs[key]||{}),...(wordOccurrences[key]||[]).flatMap(g=>g.items.flatMap(item=>item.refs))])];
}
function wordVerseHref(token,key){
 const ranges=new Map([
  ['撒上 20:14–17',[14,15,16,17]],['撒母耳記上 20:14–17',[14,15,16,17]],['20:14–17',[14,15,16,17]],['20:14–15、17',[14,15,17]],
  ['撒下 9:1、7',[1,7]],['撒母耳記下 9:1、7',[1,7]],['創世記 12:7–8',[7,8]],['約翰 19:39–40',[39,40]],['約翰福音 19:39–40',[39,40]]
 ]);
 const list=ranges.get(token);
 if(list&&key){
  const [book,chapter,verse]=key.split('.');
  return './bible.html?book='+book+'&chapter='+chapter+'&highlight='+list.join(',')+'#v-'+verse;
 }
 return key.startsWith('Song.')?hrefRef(key):bibleVerseHref(key);
}
function wordContextText(key,description,cls){
 const p=h('p',null,cls);
 const refs=wordContextRefs[key]||{},tokens=Object.keys(refs).sort((a,b)=>b.length-a.length);
 let pos=0;
 while(pos<description.length){
  const candidates=tokens.map(t=>[description.indexOf(t,pos),t]).filter(([i])=>i>=0).sort((a,b)=>a[0]-b[0]||b[1].length-a[1].length);
  if(!candidates.length){p.append(document.createTextNode(description.slice(pos)));break;}
  const [at,t]=candidates[0];p.append(document.createTextNode(description.slice(pos,at)),link(t,wordVerseHref(t,refs[t])));pos=at+t.length;
 }
 return p;
}
const wordOfficialLifeStudy={"mandrake":{"lesson":8,"section":"II.5 first paragraph","verse":"7:13","url":"https://line.twgbr.org/life-study/22_8.html","blocks":[{"type":"section-heading","text":"五　在她與良人同工時，有相互的愛在他們之間散放香味出去"},{"type":"paragraph","text":"『風茄散放香味，在我們的門口有各樣新陳佳美的果子。我的良人，這都是我為你存留的。』（13。）在她與良人同工時，有相互的愛（由風茄所表徵－創三十14）在他們這對相愛的夫婦之間散放香味出去，這表徵愛基督的人與基督之間新婚的愛，並且在他們工作的地方，有許多馨香和新陳佳美的果子，是她在愛裡為她良人存留的。"}]},"raisin":{"lesson":2,"section":"IV.1.3","verse":"2:4-5","url":"https://line.twgbr.org/life-study/22_2.html","blocks":[{"type":"section-heading","text":"３　在可享受之召會生活中，凱旋之愛展開在她以上"},{"type":"paragraph","text":"『他帶我入筵宴所，以愛為旗在我以上。求你給我葡萄餅增補我力，給我蘋果使我甦醒；因我思愛成病。』（二４～５。）這裡佳偶滿足於在可享受之召會生活（筵宴所）中，凱旋之愛（愛之旗）展開在她以上，在那裡她因著主作生命之糧（約六３５－葡萄餅）而得維持，並因著主作生命果（啟二７，二二２－蘋果）而得復甦，好醫治她思愛的病。基督以祂自己作餅維持我們，並以祂自己作果子使我們復甦。"}]}};
function wordOfficialLifePanel(key){
 const life=wordOfficialLifeStudy[key];
 const labels={mandrake:'貳五首段',raisin:'肆一3'};
 const details=h('details',null,'word-official-life-original');
 details.dataset.lifeRef='Song.LS'+life.lesson+'.'+(key==='mandrake'?'II.5':'IV.1.3');
 details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+labels[key]+'（歌 '+life.verse+'）'));
 const excerpt=h('div',null,'word-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
 for(const block of life.blocks){
  const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';const node=h(tag,block.text);
  node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);
 }
 details.append(excerpt,h('p','出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關段落，不是全篇；紙本印次未證。','muted'));
 return details;
}
const wordAddedLifeStudy={"altar":{"book":"Gen","lesson":41,"section":"first altar paragraph","url":"https://line.twgbr.org/life-study/1_41.html","blocks":[{"type":"paragraph","text":"亞伯拉罕到了摩利，神再次向他顯現之後，他築了一座壇。（創十二7。）這是亞伯拉罕所築的第一座壇。要憑信而活，我們首先必須築壇。在聖經裡，壇的意思是我們的一切都為著神，並事奉神。築壇的意思是將我們所是和所有的一切，都獻給神。我們需要將我們所是的一切和所有的一切，都放在壇上。在我們為神作事之先，神會對我們說，『孩子，不要為我作甚麼，我要的是你。我要你為著我將你所是的一切和所有的一切，都放在壇上。』這纔是真實的交通，真實的敬拜。蒙召者真實的敬拜，乃是將我們所是和所有的一切，都放在壇上。"}]},"covenant":{"book":"1Sam","lesson":13,"section":"V.2; VII.5","url":"https://line.twgbr.org/life-study/9_13.html","blocks":[{"type":"section-heading","text":"二　他與大衛結盟"},{"type":"paragraph","text":"約拿單與大衛結盟。（3上。）盟約是要持守、履行到極點的承諾。"},{"type":"section-heading","text":"五　約拿單幫助大衛"},{"type":"paragraph","text":"二十章描述約拿單幫助大衛。大衛求約拿單救他，（1～10，）約拿單幫助大衛逃離掃羅。（11～41上。）最後，大衛和約拿單在結盟的愛裡彼此分離，（41下～42上，）於是大衛逃離掃羅。（42下。）這就是大衛所能作的。"}]},"seal":{"book":"Song","lesson":9,"section":"III.3","verse":"8:6","url":"https://line.twgbr.org/life-study/22_9.html","blocks":[{"type":"section-heading","text":"三　佳偶承認，直到她被提的時候，憑她自己是不能在她良人裡面站立並活著的"},{"type":"paragraph","text":"『求你將我放在心上如印記，帶在你臂上如戳記；因為愛如死之堅強，嫉妒如陰間之殘忍；牠的火光，是火焰的火光，是耶和華的烈焰。這愛，眾水不能熄滅，大水也不能淹沒。若有人拿家中所有的財寶要換這愛，就全被藐視。』（八6～7。）這裡我們看見，佳偶聽見她良人在第五節所說的話，她就承認，直到她被提的時候，憑她自己是不能在她良人裡面站立並活著的。她求她的良人，用祂的愛和祂的力量保守她，因為祂的愛如不能搖動的死一樣堅強，祂的嫉妒如不可征服的陰間一樣殘忍，這陰間如同妒忌的耶和華，（出二十5，林後十一2，）祂乃是烈火，（來十二29，）將一切能焚燒的消極事物都燒盡。祂的愛，試煉不能熄滅，逼迫不能淹沒，任何財寶也不能換取。若有人要換取，他就全被藐視。"}]},"veil":{"book":"Exod","lesson":99,"section":"II passage","verse":"26:31","url":"https://line.twgbr.org/life-study/2_99.html","blocks":[{"type":"paragraph","text":"出埃及記二十六章三十一節說：『你要用藍色、紫色、朱紅色，和撚的細麻，織幔子；以巧匠的手工繡上基路伯。』（直譯。）我們已經指出，幔子與帳幕的頭一層蓋相同。這意思是說，隔開的幔子與天花板在材料上、顏色上、手工上、刺繡上，都是一樣。藍色代表屬天，（林前十五47～48，）紫色表徵君尊，（約十九19～22，）朱紅色豫表為著救贖而流血，（來九22，彼前一18～19，）撚的細麻表徵基督柔細的生活，藉著受苦和試煉彰顯出來，而繡上的基路伯豫表那靈在基督身上的工作，使神的榮耀在受造之物裡面彰顯出來。基督在地上的時候，活出非常柔細的為人生活。這種生活藉著受苦和試煉而得以彰顯出來。"}]}};

function wordAddedLifePanel(key){
 const life=wordAddedLifeStudy[key];if(!life)return null;
 const source=h('section',null,'word-added-life-source'),details=h('details',null,'word-added-life-original');
 const isSeal=key==='seal',caption=isSeal?'《雅歌生命讀經》第九篇｜參三（歌 8:6）':key==='veil'?'《出埃及記生命讀經》第九十九篇〈帳幕裡面的幔子（一）〉｜豎板和柱子（出 26:31 相關段落）':key==='altar'?'《創世記生命讀經》第四十一篇｜第一座壇首段（創 12:7）':'《撒母耳記生命讀經》第十三篇｜伍二（撒上 18:3 旁證）、柒五（撒上 20:41–42 相關敘事）';
 details.dataset.lifeRef=isSeal?'Song.LS9.III.3':key==='veil'?'Exod.LS99.II.passage26.31':key==='altar'?'Gen.LS41.firstAltar':'1Sam.LS13.V.2-VII.5';
 details.append(h('summary','原文｜'+caption));
 const excerpt=h('div',null,'word-added-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
 for(const [index,block] of life.blocks.entries()){if(key==='covenant'&&index===2)excerpt.append(h('p','〔略去兩小節之間的其他內容，接柒五；此段相關經文為撒上 20:41–42，不是20:14–17的原註。〕','muted covenant-excerpt-omission'));const node=h(block.type==='section-heading'?'h5':'p',block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);}
 details.append(excerpt,h('p','來源：臺灣福音書房線上《生命讀經》指定相關小節／段落；紙本印次未核。','muted'));
 source.append(h('h3','相關書報原文'),link('新增來源｜'+caption+'（外部：臺灣福音書房）',life.url),details);return source;
}
function linkedWordNotes(key,notes,options){
 const block=window.WordNoteUI.render(notes,options);
 // These records contain summaries or verse context, not the source's original paragraphs.
 const heading=block.firstElementChild,kind=notes[0]?.kind;
 if(heading)heading.textContent=kind==='footnote'?'《恢復本》註解摘要':kind==='life'?'《生命讀經》延伸摘要':'經文脈絡（摘要整理）';
 for(const a of block.querySelectorAll('.word-note-source a')){const host=new URL(a.href,location.href).hostname;if(!a.textContent.includes('外部：')){const publisher=host==='churchinmontereypark.org'?'Monterey Park 召會轉載':host==='line.twgbr.org'?'臺灣福音書房':'';if(publisher)a.textContent=a.textContent.replace(/\s*↗\s*$/u,'')+'（外部：'+publisher+'） ↗';}}
 for(const p of block.querySelectorAll('p:not(.word-note-source)'))p.replaceWith(wordContextText(key,p.textContent));
 if(key==='raisin'&&notes.some(n=>n.kind==='life'&&n.href===wordOfficialLifeStudy.raisin.url))block.append(wordOfficialLifePanel(key));
 return block;
}
function crossWords(r){
 const refs=new Set(r.notes.map(([ref])=>'Song.'+ref.replace(':','.')));
 return cardSet.filter(row=>wordKeys(row).some(k=>refs.has(k))||wordExtraTopics[row[0]]?.cross?.includes(r.id));
}
function wordRelated(e,row){
 const [key]=row,info=wordExtraTopics[key]||{},links=[];
 for(const r of window.SongCross)if(crossWords(r).includes(row))links.push(['跨章對讀｜'+r.title,'#cross.'+r.id]);
 for(const slug of info.other||[]){const other=cardSet.find(r=>r[0]===slug);if(other)links.push(['詞卡｜'+other[1],wordRoute(slug)]);}
 if(info.topic)links.push(info.topic);
 if(links.length)e.append(h('h3','相關研讀'),pill(links));
}
function words(path){
 const [slug,selectedBook]=path.split('.');
 section('白話詞卡','先看詞義與經文情境，再讀可追查來源的註解摘要。兩者分開，不把摘要當成經文本身。');
 function wordCard(row,detailed){
  const [key,title,oldDesc,c,v]=row,k=typeof c==='number'?'Song.'+c+'.'+v:c,n=window.WordNoteRefs[key]||[];
  const override=window.WordCardDescriptions?.[key]||{};
  const desc=detailed?(override.context||oldDesc):(override.summary||oldDesc);
  const e=card(),groups=wordOccurrences[key];e.dataset.wordKey=key;
  e.append(h(detailed?'h2':'h3',title));
  if(!detailed){
   e.append(h('p',desc,'muted'));
   if(groups)e.append(h('p','已整理 '+groups.length+' 卷','word-index-source'));
   e.append(link('打開詞卡｜'+title,wordRoute(key)));return e;
  }
  if(!groups)e.append(h('h3','詞義與經文情境','word-meaning-title'));
  e.append(wordContextText(key,desc,'word-meaning'));
  e.append(h('p',key==='mandrake'?'摘要與原文分開。本卡指定的恢復本原註與書報段落原文已收錄，可逐項展開。':key==='raisin'?'本卡指定書報段落原文已收錄。雅歌 2:5 恢復本官版無數字註號（僅串珠 a；紙本印次未證），不另列原註。':key==='cleft'?'本卡恢復本原註已收錄；相關生命讀經原文轉讀至呼召卡唯一收錄處，不重貼。':key==='lattice'?'本卡恢復本原註已收錄；相關生命讀經原文轉讀至呼召卡唯一收錄處，不重貼。':['veil','seal','altar'].includes(key)?'本卡恢復本原註與相關生命讀經指定段落皆已收錄，可分開展讀。':key==='covenant'?'本卡既有原經文脈絡（撒上 20:14–17）及相關書報原文皆已收錄。官版動態經節頁四節均無數字註號（14、17僅串珠a）；不將旁證書報作為原註。原經文採本平台既有授權底本，與官版靜態文本核對。':'本卡的註解與書報為摘要整理，並非逐字原文；相關原文尚未補齊。','muted'));
  if(groups)crossBookWord(e,key,groups,selectedBook);
  else{
   if(key==='covenant'){const section=h('section',null,'covenant-original-verses');section.append(h('h3','原經文｜撒母耳記上 20:14–17（恢復本）'));const quote=h('blockquote',null,'verse-block');for(const [i,text] of ["我活著的時候，你要以耶和華的慈愛待我，免我死亡；","就是我死後，耶和華從地上剪除你每一個仇敵的時候，你也永不可向我家絕了慈愛。","於是約拿單與大衞家結盟，說，願耶和華藉大衞仇敵的手追討背約的罪。","約拿單因著對大衞的愛，就使大衞再起誓，因他愛大衞如同愛自己的性命。"].entries()){const p=h('p');p.dataset.verseRef='1Sam.20.'+(14+i);const ref=h('small');ref.append(link('20:'+(14+i),hrefRef('1Sam.20.'+(14+i))));p.append(ref,document.createTextNode(text));quote.append(p);}section.append(quote,h('p','原經文：既有授權繁中底本，與臺灣福音書房官版靜態經文逐節核對；動態官版僅核註號，不混入不同字形版本。','muted'));e.append(section);}else e.append(verses([k]));
   if(n.length)e.append(linkedWordNotes(key,n));
   if(key==='lattice'){const source=h('section',null,'word-lattice-original-transfer');source.append(h('h3','相關書報原文轉讀'),link('《雅歌生命讀經》第三篇｜壹四（歌 2:9）','#cross.call~ls3-i-4'),h('p','連到呼召卡已收錄的唯一相關原段，不再次刊載。','muted'));e.append(source);}
   if(wordAddedLifeStudy[key])e.append(wordAddedLifePanel(key));

   if(key==='cleft'){const source=h('section',null,'word-related-original-transfer');source.append(h('h3','相關書報原文轉讀'),link('《雅歌生命讀經》第三篇｜參一（歌 2:14）','#cross.call~ls3-iii-1'),h('p','連到呼召卡已收錄的唯一原段，不再次刊載。','muted'));e.append(source);}

   if(key==='mandrake'){
    const source=h('section',null,'word-note');source.append(h('h3','《生命讀經》來源定位'),link('《雅歌生命讀經》第八篇〈分擔主的工作〉｜貳／五首段（雅歌 7:13；外部：臺灣福音書房）','https://line.twgbr.org/life-study/22_8.html'),h('p','下方收錄指定小節首段原文，非全篇。','muted'),wordOfficialLifePanel(key));e.append(source);
   }
  }
  wordRelated(e,row);
  e.append(actions('word.'+key,title,hrefCard(key)+(groups&&selectedBook&&groups.some(g=>g.book===selectedBook)?'.'+selectedBook:'')),link('看全部詞卡','#words'));
  return e;
 }
 if(slug){
  const row=cardSet.find(x=>x[0]===slug);
  if(row){view.append(wordCard(row,true));return;}
  view.append(h('p','沒有這張詞卡，請在下方搜尋現有詞卡。','muted'));
 }
 const box=h('form',null,'study-search'),input=h('input'),label=h('label','搜尋詞卡'),bt=h('button','搜尋'),clear=h('button','清除');
 input.id='word-search';label.htmlFor=input.id;input.type='search';input.placeholder='例如：窗格、盟約、雅歌 5:5';
 box.setAttribute('role','search');box.setAttribute('aria-label','搜尋詞卡');
 const status=h('p',null,'muted'),result=h('div');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');clear.type='button';
 const update=()=>{
  const q=input.value.trim(),terms=q.split(/\s+/u).map(norm).filter(Boolean);
  const rows=cardSet.filter(row=>{
   const [id,title,desc,,,aliases]=row,meta=window.WordCardDescriptions?.[id];
   const refs=wordKeys(row).flatMap(k=>[refTitle(k),k.split('.').slice(1).join(':')]).join(' ');
   const text=norm([id,title,desc,aliases,meta?.summary,meta?.context,refs].join(' '));
   return terms.every(t=>text.includes(t));
  });
  status.textContent=q?'找到 '+rows.length+' 張詞卡':'共 '+rows.length+' 張詞卡';clear.disabled=!q;
  result.replaceChildren();
  if(!rows.length){result.append(h('p','沒有符合的詞卡。可試同義詞（例如窗格、香料）或經節（例如雅歌 5:5）。'));return;}
  for(const [heading,keys] of wordGroups){
   const matches=keys.map(key=>rows.find(r=>r[0]===key)).filter(Boolean);
   if(matches.length){const panel=h('section'),grid=h('div',null,'study-grid');panel.append(h('h2',heading),grid);grid.append(...matches.map(r=>wordCard(r,false)));result.append(panel);}
  }
 };
 // Keep the label above the controls without changing the shared search layout.
 view.append(label,box,status,result);box.append(input,bt,clear);
 input.addEventListener('input',update);box.addEventListener('submit',e=>{e.preventDefault();update();});
 clear.addEventListener('click',()=>{input.value='';update();input.focus();});
 update();
}
const chapterRequests=new Map();
const bibleVerseHref=key=>{const [book,ch,v]=key.split('.');return './bible.html?book='+book+'&chapter='+ch+'#v-'+v;};
async function loadCanonicalVerse(key){
 const [book,ch,v]=key.split('.'),path=book+'/'+ch+'.json';
 if(!chapterRequests.has(path)){
  chapterRequests.set(path,fetch('./bible-chapters/'+path).then(r=>{if(!r.ok)throw Error('chapter');return r.json();}).catch(err=>{chapterRequests.delete(path);throw err;}));
 }
 const rows=await chapterRequests.get(path),entry=Array.isArray(rows)?rows[+v-1]:null;
 if(typeof entry!=='string'||!entry)throw Error('verse');
 return entry;
}
function themePassages(refs){
 const block=h('blockquote',null,'verse-block theme-passages');
 for(const key of refs){
  const row=h('p');row.dataset.themeVerse=key;
  const tag=h('small'),a=link(refTitle(key),bibleVerseHref(key));tag.append(a);
  const body=h('span','經文載入中…');row.append(tag,body);block.append(row);
  loadCanonicalVerse(key).then(t=>{body.textContent=t;}).catch(()=>{body.textContent='暫時無法載入，請點上方節號讀本章。';});
 }
 return block;
}
function textFirstTheme(m){
 const e=card();e.classList.add('text-first-theme');
 e.append(h('h2',m.title));
 if(m.source){
  const source=h('div',null,'theme-note-row theme-source-front');
  source.append(h('p',m.source.credit),link('出版方原篇：'+m.source.name,m.source.href),h('p',m.source.scope+' 導讀依原篇整理，非逐字原文。','word-index-source'));
  e.append(source);
 }
 let last=null,section=null;
 for(const r of m.readings){
  if(r.group!==last){section=h('section',null,'theme-reading-section');section.append(h('h3',r.group));e.append(section);last=r.group;}
  const row=h('div',null,'theme-reading-row');
  if(m.source){
   if(r.subtopic)row.append(h('h4',r.subtopic));
   if(r.refs.length)row.append(themePassages(r.refs));
   if(r.relatedRefs?.length){const line=h('p','對照前文：','word-index-source');for(const key of r.relatedRefs)line.append(link(refTitle(key),bibleVerseHref(key)));row.append(line);}
   row.append(h('p',r.context));
  }else row.append(themePassages(r.refs),h('p',r.context));
  section.append(row);
 }
 if(m.background){
  const body=h('div',null,'theme-reading-notes');
  body.append(h('p',m.background.context),themePassages(m.background.refs));
  const extra=details(m.background.title,body);extra.className='theme-study-notes';e.append(extra);
 }
 if(m.notes?.length){
  const body=h('div',null,'theme-reading-notes');
  for(const n of m.notes){
   const row=h('div',null,'theme-note-row');row.append(h('h4',n.label));if(n.note)row.append(h('p',n.note));
   if(n.picture){const img=h('img',null,'relation-figure');img.src=n.picture;img.alt=n.alt;img.loading='lazy';row.append(img);}
   if(n.sources?.length){const links=h('ul',null,'theme-source-links');for(const [name,href] of n.sources){const li=h('li');li.append(link(name,href));links.append(li);}row.append(links);}
   body.append(row);
  }
  const more=details(m.notesLabel||(m.notes.some(n=>n.sources?.length)?'書報與註解':'補充圖解'),body);more.className='theme-study-notes';e.append(more);
 }
 const here='./study.html#theme.'+m.slug;
 if(songLegacySlugs.includes(m.slug))e.append(link('‹ 看佳偶生命變化的六個階段','#theme.'+songSixSlug));
 e.append(actions('theme.'+m.slug,m.title,here),link('看全部主題','#theme'));view.append(e);
}

const songSixSlug='song-transformation',songSixTitle='佳偶生命變化的六個階段';
const songSixStages=[{"n":1,"short":"受吸引","title":"被吸引，追求主而得滿足","range":"1:2–2:7","from":"受良人吸引而開始追求","to":"在良人的愛與供應中安息","change":"由良人的愛吸引而追求，到在他面前享受交通與安息。書報藉花、樹蔭及其他意象說到生命得變化，並享受良人的供應。","symbols":[["駿馬","1:9"],["百合花","2:2"],["樹蔭下的安息","2:3"]],"refs":["1:4","1:9","2:2","2:3"],"sources":[["第一至二篇：受吸引追求基督","https://www.lsmchinese.org/lifestudy/ot/song01.html"],["第二篇（續）","https://www.lsmchinese.org/lifestudy/ot/song02.html"]]},{"n":2,"short":"脫離己","title":"與十字架合一，脫離己","range":"2:8–3:5","from":"留在已有的安息","to":"回應呼召，不被自己佔據","change":"佳偶聽見良人邀她一同出去，卻經歷尋找與恢復。生命讀經把磐石穴看作十字架的意象，指向藉復活的大能放下以自己為中心的生活。","symbols":[["磐石穴中的鴿子","2:14"],["夜間尋找","3:1"],["尋見所愛","3:4"]],"refs":["2:10","2:14","3:4"],"sources":[["第三篇：與十字架合一","https://www.lsmchinese.org/lifestudy/ot/song03.html"]]},{"n":3,"short":"新造生活","title":"在升天與復活裏活出新造","range":"3:6–5:1","from":"被自己限制","to":"與良人聯結，成為他享受的園","change":"書報把華轎讀為與基督聯結的圖像，又藉從山頂同看與關鎖的園，說明在復活與升天的生命中，不只享受主，也讓主得着享受。","symbols":[["華轎","3:9"],["一同從山頂觀看","4:8"],["關鎖的園","4:12"]],"refs":["3:9","4:8","4:12","4:16"],"sources":[["第四篇：升天與新造","https://www.lsmchinese.org/lifestudy/ot/song04.html"],["第五篇：分辨靈與魂","https://www.lsmchinese.org/lifestudy/ot/song05.html"]]},{"n":4,"short":"幔內生活","title":"更深經歷十字架，在幔內生活","range":"5:2–6:13","from":"個人享受的園","to":"神的居所，與良人相配","change":"佳偶再遇良人的呼喚。書報指出此階段不只是脫離己，還要對付肉體；城與書拉密女的意象表明生命成熟、成為神的建造，並與基督相配（不是有分於神格）。","symbols":[["得撒與耶路撒冷","6:4"],["書拉密女","6:13"]],"refs":["5:2","6:4","6:13"],"sources":[["第六篇：幔內生活（一）","https://www.lsmchinese.org/lifestudy/ot/song06.html"],["第七篇：幔內生活（二）","https://www.lsmchinese.org/lifestudy/ot/song07.html"]]},{"n":5,"short":"與主同工","title":"分擔良人的工作","range":"7:1–13","from":"在生命上與良人相配","to":"與良人一同照料他的園","change":"佳偶不再只注意自己如何享受良人，她邀良人同往田間、察看葡萄園。書報把這讀為生命成熟後有分於主的工作，所作仍是出於愛。","symbols":[["一起往田間","7:11"],["查看葡萄園","7:12"],["為良人留果","7:13"]],"refs":["7:10","7:11","7:12","7:13"],"sources":[["第八篇：分擔主的工作","https://www.lsmchinese.org/lifestudy/ot/song08.html"]]},{"n":6,"short":"盼望主來","title":"倚靠良人的愛，盼望他回來","range":"8:1–14","from":"成熟並分擔工作","to":"仍倚靠主、等候主的回來","change":"從曠野上來的佳偶靠着良人，求他用愛保守自己，最後求他快來。書報把這讀為盼望身體蒙救贖與被提；成熟並不等於不再倚靠主。","symbols":[["靠著良人","8:5"],["心上印記、臂上戳記","8:6"],["香草山","8:14"]],"refs":["8:5","8:6","8:14"],"sources":[["第九篇：盼望被提","https://www.lsmchinese.org/lifestudy/ot/song09.html"]]}];
const songSixIcons=["<path d=\"M16 40c12-11 19-18 29-20l11 10-7 6-8-3-8 17H21m24-30 2-10 7 14M8 51h52\"/><path d=\"M72 51V24m0 15c-12 0-18-6-18-14 9 0 15 4 18 10 3-6 9-10 18-10 0 8-6 14-18 14\"/><path d=\"M72 24c-6-4-10-10-7-15 5 2 7 7 7 10 0-3 2-8 7-10 3 5-1 11-7 15\"/>","<path d=\"M5 52 36 14l13 13 11-9 27 34M28 52l11-15 12 15\"/><path d=\"M45 31c5-7 12-4 18-1l11-7c2 13-10 22-24 18l-8 4 3-14Z\"/><circle cx=\"66\" cy=\"29\" r=\"1\"/>","<path d=\"M7 48h42M14 48V25l12-13 14 13v23M16 28h22M20 48V31m14 17V31M7 53h42m-26-5h12\"/><path d=\"M58 53V29l9-8 9 8v24m-22 0h30M68 32v21M87 53V25m-3 1c-10-3-10-12-3-13 3-5 11-4 13 2 7 6 1 14-7 11\"/>","<path d=\"M7 54V28l9-6 8 6v26m0-12h13V24l10-9 10 9v18h13V28l9-6 8 6v26M7 54h80M39 54V39h16v15\"/><path d=\"M11 18V8h4m72 10V8h-4M47 14V5m-4 0h8\"/>","<path d=\"M10 54h76M21 54V14m51 40V14M13 21h67M22 27c10 9 20-9 31 0s15 1 20-5\"/><circle cx=\"41\" cy=\"35\" r=\"5\"/><circle cx=\"51\" cy=\"35\" r=\"5\"/><circle cx=\"46\" cy=\"44\" r=\"5\"/><path d=\"M46 29c-1-6 8-7 12-4m-12 5c-2-6-11-6-14-2\"/>","<path d=\"M4 53 28 28l13 12 11-16 35 29M6 54h83\"/><path d=\"M69 15c0-9 15-9 15 0 0 9-15 17-15 17s-15-8-15-17c0-9 15-9 15 0Z\"/>"];
const songLegacySlugs=['invitation','spiritual-discernment','seal'];
function songSixTheme(){
 const e=card();e.classList.add('song-six-theme');const make=()=>h('div');
 e.append(h('p','雅歌 · 整卷主題','six-tag'),h('h2',songSixTitle),h('p','從被良人吸引，到生命成熟、與他同工，最後仍倚靠他的愛、盼望他回來。點選階段，沿全卷經文看她如何變化。','six-lead'));
 const source=h('p','依李常受《雅歌生命讀經》全卷六段整理 · ','six-source-head');
 source.append(link('生命讀經目錄','https://www.lsmchinese.org/lifestudy/ot/song-idx.html'),h('span',' · '),link('2026 感恩節六週目錄','https://www.twgbr.org.tw/products/e4353p'));e.append(source);
 const scope=h('p',null,'six-scope');scope.append(h('strong','第1–4階段是四個主要屬靈經歷'),h('span','；第5–6階段延伸至同工與盼望被提。'));e.append(scope);
 const overview=h('nav',null,'six-overview');overview.setAttribute('aria-label','佳偶生命變化六階段');const pane=h('article',null,'six-pane');const icon=i=>{const s=h('span',null,'six-icon');s.innerHTML='<svg viewBox="0 0 96 60" aria-hidden="true">'+songSixIcons[i]+'</svg>';return s;};
 const tiles=songSixStages.map((s,i)=>{const b=h('button',null,'six-tile');b.type='button';b.dataset.stage=s.n;const row=h('span',null,'six-tile-top');row.append(h('span','0'+s.n,'six-num'),icon(i));b.append(row,h('strong',s.short),h('span','雅歌 '+s.range,'six-range'),h('small',i<4?'主要經歷':'成熟後的延伸','six-label'));b.addEventListener('click',()=>renderStage(i,true));overview.append(b);return b;});
 function verseKey(key){return 'Song.'+key.replace(':','.');}
 function renderStage(i,focus=false){
  const s=songSixStages[i];tiles.forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});pane.replaceChildren();
  const top=h('div',null,'six-detail-top'),heading=h('div');heading.append(h('span','第 '+s.n+' 階段 · 雅歌 '+s.range,'six-meta'));const title=h('h3',s.title);title.tabIndex=-1;heading.append(title);top.append(heading,icon(i));pane.append(top);
  const shift=h('div',null,'six-shift');function box(label,text){const b=h('div',null,'six-shift-box');b.append(h('small',label),h('span',text));return b;}shift.append(box('起點',s.from),h('span','→','six-arrow'),box('變化',s.to));pane.append(shift,h('p',s.change,'six-explain'),h('h4','抓住這些經文意象','six-label'));
  const symbols=h('div',null,'six-symbols');for(const [name,key] of s.symbols){const a=link(name,bibleVerseHref(verseKey(key)));a.append(h('small',key));symbols.append(a);}pane.append(symbols,h('h4','關鍵經節','six-label'));
  const grid=h('div',null,'six-verses');for(const key of s.refs)grid.append(themePassages([verseKey(key)]));pane.append(grid);
  const evidence=h('section',null,'six-evidence');evidence.append(h('h4','書報依據 · 深入閱讀','six-label'));for(const [label,href] of s.sources)evidence.append(link(label,href));pane.append(evidence);
  const pager=h('div',null,'six-pager'),prev=h('button','← 上一階段'),next=h('button',i===5?'回到第一階段':'下一階段 →');prev.type=next.type='button';prev.disabled=i===0;prev.onclick=()=>renderStage(i-1,true);next.onclick=()=>renderStage((i+1)%6,true);pager.append(prev,h('span',s.n+' / 6'),next);pane.append(pager);if(focus){title.focus({preventScroll:true});pane.scrollIntoView({block:'start',behavior:'instant'});}
 }
 e.append(overview,pane);renderStage(0);
 const notes=h('div',null,'six-notes');notes.append(h('p','採《雅歌生命讀經》第九篇結語所列的全卷六段；第十篇另從屬靈經歷重點總結前四階段。倪柝聲《歌中的歌》也是該生命讀經所援引的研讀基礎。本圖的六段名稱及範圍依李常受的分法，不冒稱倪弟兄原綱。'));
 const links=h('p');links.append(link('第九篇結語','https://www.lsmchinese.org/lifestudy/ot/song09.html'),h('span',' · '),link('第十篇四階段總結','https://www.lsmchinese.org/lifestudy/ot/song10.html'),h('span',' · '),link('倪柝聲《歌中的歌》第一段（書房刊載）','https://ministrydigest.twgbr.org/13ixgxtzyz/8026-0103/webpg/5-2-3.html'));notes.append(links,h('p','圖示只是經文意象的導覽，不是歷史場景復原；屬靈意義依書報簡述，非經文字面或原著逐字內容，也不是信徒成長的評分標準。全卷選讀關鍵經節，節號可回讀本章。'));const disclose=details('整理依據與讀經範圍',notes);disclose.className='six-disclosure';e.append(disclose);
 e.append(actions('theme.'+songSixSlug,songSixTitle,'./study.html#theme.'+songSixSlug),link('看全部主題','#theme'));view.append(e);
}


const callLordSlug='call-on-the-lord',callLordTitle='調和的靈與呼求主名';
const callLordWeek="https://www.twgbr.org.tw/products/4204-1-%E6%99%A8%E8%88%88%E8%81%96%E8%A8%80-%E5%88%9D%E4%BF%A1%E9%A4%A7%E9%A4%8A%E4%B8%80",callLordRelated='https://www.lsmchinese.org/books/07-047-003-04.html',callLordSpirit='https://www.lsmchinese.org/lifestudy/1cor39.html';
const callLordScenes=[
 ['早晨醒來','還沒開始忙碌時，簡單把心轉向主。','主耶穌，我願向你敞開，與你開始今天。'],
 ['通勤出門前','出門前在安全、合適的地方停一下，將接下來的一天交託主。','主耶穌，求你引導我今天所走的路。'],
 ['遇到困難時','先向主敞開自己的難處，再把需要化成簡單的禱告。','主耶穌，我需要你，求你供應我。']
];
function callLordTheme(){
 const e=card();e.classList.add('call-lord-theme');
 e.append(h('p','初信生活 · 第一週主題','cl-tag'),h('h2',callLordTitle),h('p','認識主如何與我們的靈聯結，再把這件事帶進每天的生活。呼求不是背一套公式，而是向活的主敞開、與祂交通。','cl-lead'));
 const cite=h('p','主題取自《晨興聖言－初信餧養（一）》第一週。下列為編者按經文及相關書報整理的探索內容，不是原書每日綱要。','cl-citation');cite.append(link('出版方目錄',callLordWeek));e.append(cite);
 const toc=h('nav',null,'cl-toc');toc.setAttribute('aria-label','四個主題探索區');
 const parts=[],partTitles=['為甚麼能接觸主','呼求誰、有何應許','在生活中操練','繼續讀書報'];
 const headings=['為甚麼我們能接觸主？','呼求的對象是誰？有甚麼應許？','把呼求帶進今天的生活','繼續讀原書與相關信息'];
 for(let i=0;i<4;i++){const p=h('section',null,'cl-part');p.dataset.part=i+1;const head=h('div',null,'cl-part-head'),title=h('h3',headings[i]);title.tabIndex=-1;head.append(h('span','0'+(i+1),'cl-part-no'),title);p.append(head);parts.push(p);const b=h('button',null,'cl-section-link');b.type='button';b.append(h('span','0'+(i+1)),h('strong',partTitles[i]));b.addEventListener('click',()=>{title.focus({preventScroll:true});p.scrollIntoView({block:'start',behavior:'instant'});});toc.append(b);}
 e.append(toc);
 function verses(rows){const grid=h('div',null,'cl-verse-grid');for(const [key,label] of rows){const item=h('article',null,'cl-verse');item.append(h('span',label,'cl-verse-label'),themePassages([key]));grid.append(item);}return grid;}
 function sourceLine(text,label,href,tail=''){const row=h('p',text,'cl-mini-source');row.append(link(label,href));if(tail)row.append(h('span',tail));return row;}
 const first=parts[0];first.append(h('p','先分清人的靈與賜生命的靈，再看聖經所說「與主成為一靈」。','cl-hint'));
 const diagram=h('div',null,'cl-spirit-diagram');diagram.setAttribute('role','img');diagram.setAttribute('aria-label','神所造人的靈，與復活的主作賜生命的靈，在信徒與主聯合時成為一靈的概念示意');
 const left=h('div',null,'cl-spirit'),right=h('div',null,'cl-spirit'),join=h('div',null,'cl-spirit-link');left.append(h('strong','人的靈'),h('small','神所創造 · 亞12:1'));right.append(h('strong','賜生命的靈'),h('small','復活的基督 · 林前15:45'));join.append(h('b','↔'),h('span','聯合'));diagram.append(left,join,right);first.append(diagram,h('div','與主成為一靈 · 林前6:17','cl-union'),verses([['Zech.12.1','人的靈由神創造'],['1Cor.15.45','復活的主作賜生命的靈'],['1Cor.6.17','信徒與主聯合']]),h('p','依《哥林多前書生命讀經》第三十九篇〈對付濫用自由（二）〉「一靈」段的解說：復活的主作賜生命的靈，信徒的靈可與祂聯結，這就是這裏所說調和的靈。不是人的靈變成神格，也不是靠外面的感覺來確認主是否同在。','cl-explain'),sourceLine('相關研讀：','林前生命讀經第三十九篇〈對付濫用自由（二）〉（一靈段）',callLordSpirit,' · 亞12:1、林前6:17為本頁編者串讀。'));
 const second=parts[1];second.append(h('p','口認主耶穌，心裏相信祂的復活。','cl-keyline'),verses([['Rom.10.9','信而承認主'],['Rom.10.12','主對呼求的人是豐富的'],['Rom.10.13','救恩的應許'],['1Cor.12.3','在聖靈裏承認主']]),h('p','羅馬書十章把口裏承認、心裏相信、主的豐富與呼求連在一起；林前十二章指出稱耶穌為主與聖靈有關。李常受在《基督在信徒裏面長大使神的定旨得完成》第四章，以此說明呼求主名是享受基督的一條路。','cl-explain'),sourceLine('書報依據：','第四章：藉著呼求主的名享受基督',callLordRelated));
 const third=parts[2];third.append(h('p','在合適的時間和環境裏，先把心轉向主，再自然、簡單地呼求祂的名。','cl-hint'));
 const practice=h('div',null,'cl-practice'),tabs=h('div',null,'cl-scenarios'),body=h('div',null,'cl-practice-body');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','日常操練情境');body.setAttribute('aria-live','polite');
 const btns=callLordScenes.map((scene,i)=>{const b=h('button',scene[0],'cl-scenario');b.type='button';b.addEventListener('click',()=>selectScene(i));tabs.append(b);return b;});
 function selectScene(i){btns.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'));const [title,lead,prayer]=callLordScenes[i];body.replaceChildren(h('h4',title),h('p',lead),h('p','哦，主耶穌。','cl-call'),h('p',prayer));const steps=h('ol',null,'cl-steps');['轉向主','自然呼求祂的名','按當下需要繼續禱告或讀經'].forEach((step,j)=>{const li=h('li');li.append(h('b',String(j+1)),h('span',step));steps.append(li);});body.append(steps,h('p','可用合適音量或自己可聽見的方式；不必追求某種感覺。','cl-practice-note'));}
 practice.append(tabs,body);selectScene(0);third.append(practice,h('p','延伸禱告提醒（編者）：','cl-mini-source'),verses([['1Thess.5.17','延伸：禱告的生活']]),h('p','生活操練依相關書報第四章整理；上面三個情境是本頁示例，不是原書規定的次數、聲量、時長或必然感受。通勤中以安全、不影響他人為先。','cl-mini-source'));
 const fourth=parts[3],sourceList=h('div',null,'cl-source-list');for(const [title,description,url] of [['晨興聖言－初信餧養（一）｜第一週','出版方書目與六週目錄（不是第一週逐日原文）',callLordWeek],['基督在信徒裏面長大使神的定旨得完成｜第四章','李常受：藉著呼求主的名享受基督',callLordRelated],['哥林多前書生命讀經｜第三十九篇〈對付濫用自由（二）〉','補充：一靈段的解說',callLordSpirit]]){const a=link('',url);a.className='cl-source-card';a.append(h('strong',title),h('small',description));sourceList.append(a);}fourth.append(sourceList);
 e.append(...parts,actions('theme.'+callLordSlug,callLordTitle,'./study.html#theme.'+callLordSlug),link('看全部主題','#theme'));view.append(e);
}

const salvationSlug='salvation-two-aspects',salvationTitle='法理的救贖與生機的拯救';
const salvationWeek=callLordWeek,salvationSource1='https://ministrydigest.twgbr.org/8026-0106/webpg/1-4-1.html',salvationSource2='https://ministrydigest.twgbr.org/14zxmsysri/8026-0104/webpg/2-4-2.html',salvationCrystal='https://www.lsmchinese.org/crystal/sal_cr01.html';
const salvationLegal=[["赦罪","Luke.24.47","神赦免人在祂面前的諸罪；靠著主的名傳悔改與赦罪。"],["洗淨","Heb.1.3","基督已成就洗罪的事，除去罪帶來的玷污。"],["稱義","Rom.3.24","因基督的救贖，信徒蒙神白白稱義，不是用自己的好行為換取。"],["和好","Rom.5.10","從作神的仇敵，藉神兒子的死得與神和好。"],["地位上的聖別","1Cor.1.2","在基督裏被分別歸神，成為蒙召的聖徒。"]],salvationOrganic=[["重生","John.3.6","從那靈生，得著神的生命，是生命拯救的起頭。"],["牧養","1Pet.2.2","像新生嬰孩需要奶，信徒藉主話的供應在生命裏長大。"],["聖化","Rom.6.22","不是只在地位上歸神，生命也逐漸結出聖別的果子。"],["更新","Rom.12.2","讓神的生命更新心思，不再只依舊習慣看事情。"],["變化","Rom.12.2","同一節也說到藉心思更新而變化；重點是內裏生命的改變。"],["建造","Eph.4.12","生命的長大不只為自己，也使聖徒被成全，建造基督的身體。"],["模成","Rom.8.29","神使信徒在生命成熟中符合祂兒子的形像。"],["得榮","Rom.8.30","救恩的最終完成是蒙神得榮；不是自己達成的成績。"]];
function salvationTheme(){
 const e=card();e.classList.add('salvation-theme');
 e.append(h('p','初信生活 · 第二週主題','cl-tag'),h('h2',salvationTitle),h('p','基督的死使我們與神和好；基督的生命使我們在已得救的根基上繼續蒙拯救。這是同一個完整救恩的兩面，不是兩次分開的得救。','cl-lead'));
 const cite=h('p','主題取自《晨興聖言－初信餧養（一）》第二週；本頁由經文及相關書報整理，非原週逐日原文。','cl-citation');cite.append(link('出版方目錄',salvationWeek));e.append(cite);
 const anchor=h('section',null,'sv-anchor');anchor.id='sv-anchor';anchor.tabIndex=-1;anchor.append(h('h3','讀一節，就看見救恩的兩面'));
 const row=h('div',null,'sv-anchor-row');row.dataset.themeVerse='Rom.5.10';const label=link('羅馬書 5:10',bibleVerseHref('Rom.5.10')),body=h('p','經文載入中…','sv-anchor-text');row.append(label,body);anchor.append(row);e.append(anchor);
 loadCanonicalVerse('Rom.5.10').then(t=>{const split=t.indexOf('既已和好');if(split<=0){body.textContent=t;return;}body.replaceChildren(h('span',t.slice(0,split),'sv-legal-text'),h('span',t.slice(split),'sv-organic-text'));}).catch(()=>{body.textContent='暫時無法載入，請點上方節號讀本章。';});
 const compare=h('div',null,'sv-compare'),left=h('div',null,'sv-compare-legal'),right=h('div',null,'sv-compare-organic');left.append(h('strong','法理的救贖'),h('small','基督的死 · 滿足神公義的要求 · 和好'));right.append(h('strong','生機的拯救'),h('small','基督的生命 · 在人裏面作工 · 長大成熟'));const arrow=h('span','→','sv-arrow');arrow.setAttribute('aria-hidden','true');compare.append(left,arrow,right);e.append(compare);
 const first=h('section',null,'sv-section');first.append(h('h3','從救恩的根基，讀到生命的長大'),h('p','依李常受《神救恩生機的一面》第一篇所述的五項及八項，用經節逐項對照。點選下列項目，查看經文與簡短意義。','cl-hint'));
 const grids=h('div',null,'sv-map-grid');
 function map(kind,heading,rows,initial){
  const art=h('article',null,'sv-map sv-'+kind),list=h('div',null,'sv-map-list'),panel=h('div',null,'sv-focus');list.id='sv-'+kind+'-list';panel.id='sv-'+kind+'-panel';list.setAttribute('role','group');list.setAttribute('aria-label',heading);panel.setAttribute('aria-live','polite');art.append(h('h4',heading),list,panel);
  const buttons=rows.map((r,i)=>{const b=h('button',null,'sv-option');b.type='button';b.dataset.item=String(i);b.append(h('b',String(i+1)),h('span',r[0]));b.addEventListener('click',()=>show(i));list.append(b);return b;});
  function show(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'));const [title,key,meaning]=rows[i];panel.replaceChildren(h('h4',title),h('p',meaning));if(key==='Rom.5.10'){const b=h('button','對照上方羅馬書 5:10','sv-return-anchor');b.type='button';b.addEventListener('click',()=>{anchor.focus({preventScroll:true});anchor.scrollIntoView({block:'start'});});panel.append(b);}else panel.append(themePassages([key]));}
  show(initial);return art;
 }
 grids.append(map('legal','法理 · 五項',salvationLegal,3),map('organic','生機 · 八項',salvationOrganic,0));first.append(grids,h('p','地位上的聖別與生命中的聖化要分清；更新與變化可從同一節羅12:2看見兩個相關面向。這些項目不是給信徒打分或宣稱每項可按固定日期完成。','sv-crossnote'));e.append(first);
 const practice=h('section',null,'sv-section');practice.append(h('h3','把真理帶進每天的生活'));const box=h('article',null,'sv-practice');box.append(h('h4','例如：再次遇到舊習慣、發覺自己很軟弱時'),h('p','先記得與神和好的根基是基督的死，不是此刻的情緒或成績；在此根基上，再轉向主、向祂禱告並接受祂生命的供應。'),themePassages(['Rom.8.2']));const steps=h('ol',null,'cl-steps');['記得基督已成就的救贖。','把現在的光景向主敞開，禱告並讀祂的話。','在日常行事中學習讓生命的靈引導，不以一時的感受作判斷。'].forEach((step,j)=>{const li=h('li');li.append(h('b',String(j+1)),h('span',step));steps.append(li);});box.append(steps,h('p','以上是編者生活操練示例，不是原書每日規定，也不是對任何情境結果的保證。','sv-crossnote'));practice.append(box);e.append(practice);
 const sources=h('section',null,'sv-section');sources.append(h('h3','繼續讀相關書報'));const sl=h('div',null,'cl-source-list');for(const [title,desc,url] of [['神救恩生機的一面｜第一篇','〈神完整的救恩有法理與生機的兩面〉：五項及八項',salvationSource1],['神救恩生機的一面｜第二篇','〈重生與牧養〉：生命的開始及供應',salvationSource2],['神完整的救恩結晶讀經｜第一篇 概要','羅馬書中完整救恩的重點與兩面；其精簡分法與上方五項、八項不混用。',salvationCrystal],['晨興聖言－初信餧養（一）｜第二週','出版方目錄，可查原週題名。',salvationWeek]]){const a=link('',url);a.className='cl-source-card';a.append(h('strong',title),h('small',desc));sl.append(a);}sources.append(sl);e.append(sources,actions('theme.'+salvationSlug,salvationTitle,'./study.html#theme.'+salvationSlug),link('看全部主題','#theme'));view.append(e);
}

function theme(slug){
 section('主題導讀','按聖經真理與生命經歷探索主題，從關鍵經文讀到相關書報。');
 if(!slug){const c=card();c.append(h('h2',callLordTitle),h('p','認識人的靈，從呼求主名開始實際操練。'),link('開始研讀','#theme.'+callLordSlug));view.append(c);const v=card();v.append(h('h2',salvationTitle),h('p','從羅馬書5:10認識神完整救恩的兩面，讀懂五項與八項。'),link('開始研讀','#theme.'+salvationSlug));view.append(v);const s=card();s.append(h('h2',songSixTitle),h('p','整卷雅歌的變化路線：六階段、經文意象與書報依據。'),link('開始研讀','#theme.'+songSixSlug));view.append(s);for(const m of motifs.filter(m=>!songLegacySlugs.includes(m.slug))){const e=card();e.append(h('h2',m.title),h('p',m.intro),link('開始研讀','#theme.'+m.slug));view.append(e);}return;}
 if(slug===callLordSlug){callLordTheme();return;}
 if(slug===salvationSlug){salvationTheme();return;}
 if(slug===songSixSlug){songSixTheme();return;}
 const m=motifs.find(x=>x.slug===slug);if(!m){view.replaceChildren();theme('');return;}
 textFirstTheme(m);
}
const paulStart='#journey.paul';
const paulHash=id=>paulStart+(id?'.'+id:'');
const paulPhases=data.paulJourney||[];
const paulStations=paulPhases.flatMap(p=>p[2]);
const paulBookNames={Acts:'使徒行傳','1Cor':'哥林多前書','2Cor':'哥林多後書',Gal:'加拉太書','1Thess':'帖撒羅尼迦前書','2Tim':'提摩太後書',Titus:'提多書',Rom:'羅馬書'};
const paulRef=ref=>{
 const [book,chapter,span]=ref.split('.'),[a,z=a]=span.split('-').map(Number);
 return {book,chapter,a,z,span,label:(paulBookNames[book]||book)+' '+chapter+':'+span.replace('-','–'),href:'./bible.html?book='+book+'&chapter='+chapter};
};
// All six phases share this extent. Coastlines and sequence lines are schematic.
const paulExtent=[11,30.7,37.4,43];
const paulPhaseInk=['#654833','#93462e','#29635e','#514683','#255f7f','#654833'];
const paulLand=[
 [[-2,44],[8,43.9],[10.4,43.5],[11,42.4],[12,41.8],[13.6,41.2],[14,40.7],[15.6,40],[16,38.9],[15.7,37.9],[16.7,38.9],[17.1,40.3],[18.5,40.1],[18.45,40.9],[16.1,41.9],[14.7,42],[13.5,43.8],[13.7,45.6],[15,45.7],[17,43.5],[19,42],[19.5,40.1],[21.2,38.9],[21.2,38.25],[22.1,38.25],[22.9,37.95],[22.6,37.25],[23.2,36.45],[22.3,36.4],[21.45,36.8],[21.5,37.75],[22.3,38.35],[23.75,37.95],[24.05,38.35],[23.2,39],[22.56,40.44],[24,40.3],[23.84,41],[26.2,40.55],[27.2,40.53],[28.9,41.05],[31.2,41.25],[36.2,41.65],[38,41],[43,42],[45,46],[-2,46]],
 [[45,43],[43,41],[38,41],[36.1,41.6],[31.1,41.2],[29,41.05],[27.8,40.2],[26.1,40.03],[27.1,38.6],[26.8,38.25],[27.32,37.94],[27.19,37.23],[27.59,36.72],[28.9,36.77],[30.5,36.15],[30.9,36.88],[32,36.1],[33.9,36.03],[35,36.6],[36.05,36.9],[35.82,35.6],[35.97,34.75],[35.65,34.2],[35.2,33.27],[34.85,32.65],[34.61,31.8],[34.2,31.32],[32.3,31.13],[30,31.37],[28,31],[25,31.5],[23.2,32.27],[20,32.1],[19.9,30.4],[17,31.05],[14,32.2],[12.2,32.84],[11.2,33.3],[10.7,34.5],[10.9,35.4],[11.1,36.8],[10.35,36.8],[9.7,37.2],[7,37],[-2,35],[-2,26],[45,26]],
 [[12.4,37.59],[13.4,38.18],[15.57,38.2],[15.18,37.4],[15.16,36.66],[13.5,37.1]],
 [[23.52,35.49],[24.13,35.6],[25.4,35.33],[26.3,35.27],[26.18,35],[24.7,34.93],[24.05,35.06]],
 [[32.28,35],[33.08,35.37],[34.64,35.7],[33.92,35.15],[34.07,34.59],[32.5,34.72]],
 [[14.17,35.98],[14.5,35.98],[14.57,35.83],[14.35,35.84]],
 [[23.1,39.01],[23.9,38.87],[24.57,38.1],[24.39,38],[23.7,38.45]]
];
function journeyPeople(active){
 const people=h('nav',null,'journey-people');people.setAttribute('aria-label','選擇人物旅程');
 for(const [title,target,id] of [['亞伯拉罕',abrahamStart,'abraham'],['雅各',jacobStart,'jacob'],['保羅',paulStart,'paul']]){
  const a=link(title,target);if(active===id)a.setAttribute('aria-current','page');people.append(a);
 }
 view.append(people);
}
const paulDetail=data.paulMapDetail;
const paulRegionLabels=[
 ['義大利',15.1,42.3],['亞得利亞海',18.6,41.1,'sea'],['馬其頓',22.9,42.0],['亞該亞',21.1,37.7],['愛琴海',24.6,38.7,'sea'],
 ['黑海',34.0,42.35,'sea'],['庇推尼',30.3,40.9],['加拉太',33.2,39.9],['弗呂家',30.9,38.8],
 ['亞西亞',28.5,39.15],['彼西底',31.55,37.72],['旁非利亞',31.45,36.4],['基利家',35.2,37.44],
 ['居比路',33.44,34.58],['革哩底',24.3,35.67],['西西里',13.4,37.7],['地中海',20.95,33.5,'sea'],['埃及',31.15,31.25],
 ['敘利亞',36.17,35.12],['猶太',35.7,31.22]
];
const paulLandExtra=[
 [[26.27,38.58],[26.16,38.46],[26.03,38.24],[26.14,38.18],[26.22,38.45]],
 [[26.11,39.34],[26.60,39.38],[26.62,39.13],[26.39,39.02],[26.10,39.14]],
 [[26.59,37.72],[26.88,37.81],[27.04,37.72],[26.87,37.63]],
 [[26.89,36.80],[27.20,36.95],[27.33,36.89],[27.09,36.76]],
 [[27.75,35.90],[28.25,36.46],[28.25,36.16],[27.89,35.88]],
 [[24.04,34.91],[24.14,34.88],[24.09,34.80],[24.0,34.82]],
 [[25.42,40.51],[25.67,40.5],[25.66,40.43],[25.49,40.41]],
 [[23.68,40.79],[24.78,40.82],[24.72,40.61],[24.38,40.59]]
];
const journeyZoom=new Set();
let journeyMapObserver;
function placeJourneyLabels(map,labels,zoomed){
 const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
 const origin=map.getBoundingClientRect(),margin=5;
 const occupied=[...map.querySelectorAll('.journey-pin,.paul-waypoint')].map(e=>{
  const r=e.getBoundingClientRect();
  return [r.left-origin.left-2,r.top-origin.top-2,r.right-origin.left+2,r.bottom-origin.top+2];
 });
 const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 let visible=0;
 const budget=zoomed?(w<1000?17:28):(w<520?8:14);
 for(const {e,x,y,kind,order} of labels.slice().sort((a,b)=>a.order-b.order)){
  e.style.visibility='hidden';delete e.dataset.placed;
  if(visible>=budget||(['waypoint','station'].includes(kind)&&!zoomed))continue;
  const tw=e.offsetWidth,th=e.offsetHeight,ax=x*w/100,ay=y*h/100;
  const gap=kind==='selected'||kind==='station'?26:kind==='waypoint'?18:2;
  const around=[[gap,-th/2],[-tw-gap,-th/2],[-tw/2,-th-gap],[-tw/2,gap],[gap,-th-gap],[-tw-gap,-th-gap],[gap,gap],[-tw-gap,gap]];
  if(kind==='region')around.unshift([-tw/2,-th/2]);
  if(kind==='selected'||kind==='station')around.push([36,-th/2],[-tw-36,-th/2],[-tw/2,36],[-tw/2,-th-36]);
  for(const [dx,dy] of around){
   const lx=ax+dx,ly=ay+dy,box=[lx-margin,ly-margin,lx+tw+margin,ly+th+margin];
   if(box[0]<0||box[1]<0||box[2]>w||box[3]>h||occupied.some(r=>intersects(r,box)))continue;
   occupied.push(box);e.style.left=lx+'px';e.style.top=ly+'px';e.style.visibility='visible';e.dataset.placed='true';visible++;break;
  }
 }
 map.dataset.visibleLabels=String(visible);
}
// Layout, keyboard controls, and label placement are the same for every journey.
function journeyLabel(map,labels,label,x,y,kind,order,type){
 const e=h('span',label,'journey-label journey-label-'+kind+(type==='sea'?' journey-label-sea':''));
 e.setAttribute('aria-hidden','true');labels.push({e,x,y,kind,order});map.append(e);
}
function journeyMapViewport(person,caption,map,labels,[x,y]){
 map.id=person+'-map';map.classList.add('journey-map-canvas');
 const wrap=h('div',null,'journey-map-region'),frame=h('div',null,'journey-map-scroll');
 const toolbar=h('div',null,'journey-map-tools'),zoom=h('button','放大地圖');
 zoom.type='button';zoom.setAttribute('aria-controls',map.id);
 frame.append(map);toolbar.append(h('span',caption),zoom);wrap.append(toolbar,frame);
 const update=()=>placeJourneyLabels(map,labels,journeyZoom.has(person));
 const setZoom=()=>{
  const enabled=journeyZoom.has(person);map.classList.toggle('is-enlarged',enabled);
  zoom.textContent=enabled?'回到全圖':'放大地圖';zoom.setAttribute('aria-pressed',String(enabled));
  frame.scrollLeft=enabled?Math.max(0,map.clientWidth*x/100-frame.clientWidth/2):0;
  frame.scrollTop=enabled?Math.max(0,map.clientHeight*y/100-frame.clientHeight/2):0;
  update();
 };
 zoom.onclick=()=>{if(journeyZoom.has(person))journeyZoom.delete(person);else journeyZoom.add(person);setZoom();};
 setZoom();
 requestAnimationFrame(()=>{
  if(!map.isConnected)return;
  setZoom();
  if(typeof ResizeObserver==='function'){journeyMapObserver=new ResizeObserver(update);journeyMapObserver.observe(map);}
 });
 return wrap;
}
function journeyStationLinks(rows,active,toStop,numberOf=(_row,index)=>index+1){
 const nav=h('nav',null,'journey-stations-track');nav.setAttribute('aria-label','依序選擇站點');
 for(const [index,row] of rows.entries()){
  const [href,title,subtitle]=toStop(row);
  const a=link('',href);a.append(h('span',String(numberOf(row,index)),'journey-stop-no'),h('span',title),h('small',subtitle));
  if(index===active)a.setAttribute('aria-current','step');
  nav.append(a);
 }
 requestAnimationFrame(()=>{
  const current=nav.querySelector('[aria-current]');
  if(current&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=current.offsetLeft-nav.firstChild.offsetLeft;
 });
 return nav;
}
function journeyPage(person,map,legend,stationHeading,stations,reading,source){
 const shell=h('div',null,'journey-page');shell.dataset.person=person;
 const mapTop=h('section',null,'journey-map-full');mapTop.setAttribute('aria-label','旅程地圖與沿途地點');mapTop.append(map,h('p',legend,'map-legend'));
 const layout=h('div',null,'journey-layout'),navigation=h('section',null,'journey-stations');
 navigation.append(h('h2',stationHeading),stations);if(source)navigation.append(source);
 layout.append(navigation,reading);shell.append(mapTop,layout);view.append(shell);
}
function journeyStep(rows,index,toHref){
 const step=h('nav',null,'journey-step');step.setAttribute('aria-label','前後站');
 if(index>0)step.append(link('‹ 上一站',toHref(rows[index-1])));
 if(index+1<rows.length)step.append(link('下一站 ›',toHref(rows[index+1])));
 if(index===rows.length-1)step.classList.add('is-last-step');
 return step;
}
function paulTrackMarker(g,station) {
 const index=g.stops.findIndex(([r])=>r===station),[r]=g.stops[(index+1)%g.stops.length];
 const names=g.stops.map(([s])=>s[1]).filter((s,i,all)=>all.indexOf(s)===i);
 const a=link(g.stops.map(([,n])=>n+1).join('·'),paulHash(r[0]));a.className='journey-pin';
 a.style.left=g.x+'%';a.style.top=g.y+'%';
 a.setAttribute('aria-label',g.stops.map(([s,n])=>(n+1)+' '+s[1]).join('、'));
 a.title=names.join('、');
 if(index>=0)a.setAttribute('aria-current','location');
 return a;
}
function paulMap(phase,station){
 const rows=phase[2],[left,bottom,right,top]=paulExtent,phaseIndex=paulPhases.indexOf(phase);
 const xy=([lon,lat])=>[6+88*(lon-left)/(right-left),10+80*(top-lat)/(top-bottom)];
 const map=h('div');map.setAttribute('role','group');map.setAttribute('aria-label','保羅的一生：同一張地中海地圖');
 map.style.setProperty('--journey-route-ink',paulPhaseInk[phaseIndex]);
 const ns='http://www.w3.org/2000/svg',make=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 const svg=make('svg',{viewBox:'0 0 1000 340',preserveAspectRatio:'none','aria-hidden':'true'});
 const labels=[];
 const svgPoint=point=>{const [x,y]=xy(point);return [x*10,y*3.4]};
 for(const outline of [...paulLand,...paulLandExtra])
  svg.append(make('polygon',{points:outline.map(svgPoint).join(' '),fill:'#e9d9bb',stroke:'#a6ad9d','stroke-width':.9}));
 const named=new Map(paulStations.filter(row=>row[3]).map(row=>[row[0],row[3]]));
 const known=new Map([...named.values(),...Object.values(paulDetail.points).map(p=>p.slice(1,3))].map(p=>[p.join(','),p]));
 for(const point of known.values()){const [cx,cy]=svgPoint(point);svg.append(make('circle',{cx,cy,r:2.7,class:'paul-base-place'}));}
 const route=paulDetail.routes[rows[0][0]]||[];
 const extras=new Set(), strokes=new Set();
 for(const [mode,...stops] of route){
  for(const key of stops) if(typeof key==='string'&&paulDetail.points[key]) extras.add(key);
  const pts=stops.map(key=>svgPoint(Array.isArray(key)?key:named.get(key)||paulDetail.points[key].slice(1,3)));
  const d=pts.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ');
  svg.append(make('path',{class:'paul-route paul-route-'+mode,d}));
  for(let i=1;i<pts.length;i++){
   const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy);
   if(l<46)continue;
   const key=[pts[i-1].join(','),pts[i].join(',')].sort().join('/');
   if(strokes.has(key))continue;strokes.add(key);
   const t=.59,cx=ax+t*dx,cy=ay+t*dy;
   const ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
   svg.append(make('path',{class:'paul-arrow paul-arrow-'+mode,d:'M'+(cx-6*ux+3*nx)+','+(cy-6*uy+3*ny)+' L'+cx+','+cy+' L'+(cx-6*ux-3*nx)+','+(cy-6*uy-3*ny)}));
  }
 }
 map.append(svg);
 const majorRegions=new Set(['地中海','馬其頓','義大利','亞西亞','敘利亞','居比路','革哩底','愛琴海']);
 for(const [label,lon,lat,type] of paulRegionLabels){const [x,y]=xy([lon,lat]);journeyLabel(map,labels,label,x,y,'region',majorRegions.has(label)?25:40,type);}

 const regionFoot=h('section',null,'paul-waypoint-card');regionFoot.hidden=true;regionFoot.setAttribute('aria-live','polite');
 const selectPoint=(key,visible=true)=>{
  const [label,,,range,note]=paulDetail.points[key],ref=paulRef(range);
  regionFoot.hidden=false;const title=h('strong',label),p=h('p',note),a=link(ref.label,ref.href+'#v-'+ref.a);
  regionFoot.replaceChildren(title,p,a);
  if(visible)regionFoot.scrollIntoView({block:'nearest'});
 };
 for(const id of extras){
  const [label,lon,lat,range,note]=paulDetail.points[id];
  const [x,y]=xy([lon,lat]),b=h('button',null,'paul-waypoint');
  b.type='button';b.setAttribute('aria-label','沿途地點：'+label);b.title=label;b.style.left=x+'%';b.style.top=y+'%';
  b.onclick=()=>selectPoint(id);map.append(b);journeyLabel(map,labels,label,x,y,'waypoint',10);
 }
 const placed=[];
 for(let i=0;i<rows.length;i++){
  const r=rows[i];if(!r[3])continue;const [x,y]=xy(r[3]);
  const near=placed.find(g=>Math.hypot((g.x-x)*1.6,g.y-y)<8.5);
  if(near)near.stops.push([r,i]);else placed.push({x,y,stops:[[r,i]]});
 }
 for(const g of placed){
  map.append(paulTrackMarker(g,station));
  if(g.stops.some(([row])=>row===station))journeyLabel(map,labels,station[1],g.x,g.y,'selected',0);
 }
 const wrap=journeyMapViewport('paul','保羅行程圖',map,labels,xy(station[3]||rows.find(r=>r[3])?.[3]||[25.8,37]));
 if(route.length){
  const legend=h('p',null,'paul-map-key');
  for(const [title,mode] of [['陸路順序','land'],['航海順序','sea'],['走向／漂流不確定','approx']]){const item=h('span',title);item.dataset.route=mode;legend.append(item);}
  wrap.append(legend);
 }
 wrap.append(regionFoot);
 if(extras.size){
  const links=h('div',null,'paul-waypoint-list');
  for(const id of extras){const label=paulDetail.points[id][0],b=h('button',label);b.type='button';b.onclick=()=>selectPoint(id,false);links.append(b);}
  // Append the description after the list so a selection can be read without leaving the map.
  wrap.append(details('沿途地點（'+extras.size+'）',links),regionFoot);
 }
 return wrap;
}
function paulJourney(slug,keepPosition){
 const [id,event]=slug.split('.');
 const station=paulStations.find(r=>r[0]===id)||paulStations[0],phase=paulPhases.find(p=>p[2].includes(station));
 section('保羅的一生','從大數出生，到往羅馬作見證，再讀晚年書信。選一段旅程，沿著事件讀經。');
 journeyPeople('paul');
 const phases=h('nav',null,'journey-phases paul-phases');phases.setAttribute('aria-label','保羅旅程分段');
 for(const p of paulPhases){
  const a=link(p[0],paulHash(p[2][0][0]));if(p===phase){a.setAttribute('aria-current','step');a.style.setProperty('--phase-ink',paulPhaseInk[paulPhases.indexOf(p)]);}phases.append(a);
 }
 view.append(phases);
 const rows=phase[2],i=rows.indexOf(station);
 const note=rows.every(r=>!r[3])
  ? '晚年只由書信接續，不補畫經文未記載的路線。'
  : rows.some(r=>!r[3])
   ? '編號是主要站；小圓點可看沿途地點。地點不明的事件只列在下方。'
   : '編號是主要站；小圓點可看港口或經過地點。線條只示意先後，不是精確行路或航跡。';
 const track=journeyStationLinks(rows,i,r=>[paulHash(r[0]),r[1],r[2]]);
 const source=h('p',null,'paul-map-source');source.append(link('地圖參考：《恢復本》保羅的行程','https://www.recoveryversion.com.tw/figure/4'));
 const panel=card();panel.id=station[0]==='ephesus'?'ephesus-readings':'paul-readings';
 panel.append(h('h2',station[1]),h('p',station[2]));
 for(const [n,[heading,note,...ranges]] of station[4].entries()){
  const expanded=h('div',null,'paul-event-copy');expanded.append(h('p',note));
  for(const range of ranges){
   const ref=paulRef(range),refs=h('blockquote',null,'verse-block'),intro=link(ref.label,ref.href+'#v-'+ref.a);intro.className='paul-passage-link';expanded.append(intro);
   for(let v=ref.a;v<=ref.z;v++){
    const p=h('p'),small=h('small');small.append(link(String(v),ref.href+'#v-'+v));p.append(small,document.createTextNode(data.text[ref.book+'.'+ref.chapter+'.'+v]||''));refs.append(p);
   }
   expanded.append(refs);
  }
  const d=details(heading,expanded);d.className='paul-event';d.open=event?event===String(n+1):false;panel.append(d);
 }
 panel.append(journeyStep(paulStations,paulStations.indexOf(station),r=>paulHash(r[0])),actions('journey.paul.'+station[0],'保羅｜'+station[1],'./study.html'+paulHash(station[0])));
 journeyPage('paul',paulMap(phase,station),note,phase[0]+'｜主要站點',track,panel,source);
 if(event&&!keepPosition)requestAnimationFrame(()=>panel.querySelector('details[open]')?.scrollIntoView({block:'start'}));
}
const jacobStart='#journey.jacob.beersheba-out',abrahamStart='#journey.ur';
const journeyHash=(id,jacob)=>'#journey.'+(jacob?'jacob.':'')+id;
const studyRoads=[{jacob:false,rows:data.journey},{jacob:true,rows:data.jacobJourney||[]}];
const abrahamPhases=[
 {label:'蒙召，走進迦南',ref:'創 11–14',first:'ur',last:'dan',color:'#934c35',
  legs:[['ur','haran','shechem','bethel','egypt','bethel-return','hebron'],['hebron','dan']]},
 {label:'等候應許，直到以撒出生',ref:'創 15–21',first:'covenant',last:'beersheba',color:'#315e54',
  legs:[['mamre','gerar','beersheba']]},
 {label:'獻上以撒，交棒給下一代',ref:'創 22–25',first:'moriah',last:'burial',color:'#744968',
  legs:[['beersheba','moriah','beersheba-return']]}
].map(p=>({...p,first:data.journey.findIndex(s=>s.id===p.first),last:data.journey.findIndex(s=>s.id===p.last)}));
const jacobPhases=[
 {label:'離家到哈蘭',first:0,last:2,from:0,color:'#934c35'},
 {label:'返回迦南',first:3,last:10,from:2,color:'#315e54'},
 {label:'下埃及',first:11,last:12,from:10,color:'#744968'},
 {label:'死後安葬',first:13,last:13,from:13,color:'#686569'}
];
function goshenEvents(panel,dest,initial,onPick){
   const reading=h('div');
   reading.append(
    h('h4','約瑟領雅各去見法老（創 47:7–10）'),
    verses(['Gen.47.7','Gen.47.8','Gen.47.9','Gen.47.10']),
    h('p','先看經文：法老問雅各的年日。雅各怎樣形容自己的一生？進去和出來時，他各做了甚麼？'),
    h('h4','職事導讀｜從抓奪到祝福'),
    h('p','讀者可以把這一幕和雅各早年取得父親祝福的記載（創 27:18–29）對照。李常受把晚年的雅各為法老祝福，看作生命成熟的表顯。前面在毘努伊勒被摸是轉捩點；到了這裏，經文讓我們看到他不只回顧自己又少又苦的年日，也兩次祝福面前的人。'),
    pill([['書報原文｜《創世記生命讀經》第九十四篇〈成熟的表顯（一）〉','https://line.twgbr.org/life-study/1_94.html'],['回看毘努伊勒的文字對讀',dest('peniel')]])
   );

   const grandsons=h('div');
   grandsons.append(
    h('p','以色列就是雅各。瑪拿西是約瑟的長子，以法蓮是次子；兩人都是雅各的孫子。'),
    h('h4','約瑟怎麼安排？雅各怎麼按手？（創 48:8–14）'),
    verses(Array.from({length:7},(_,k)=>'Gen.48.'+(8+k))),
    h('h4','雅各怎樣祝福？為甚麼沒有換手？（創 48:15–20）'),
    verses(Array.from({length:6},(_,k)=>'Gen.48.'+(15+k))),
    h('p','注意這兩件事：雅各把右手按在次子以法蓮頭上，但仍祝福長子瑪拿西。祝福時，他也回顧神如何牧養他一生。'),
    h('h4','職事導讀｜眼睛昏花，祝福卻清楚'),
    h('p','《創世記生命讀經》第六十二篇把這一幕和創世記 27 章放在一起看：以撒年老時，沒有認出來領受祝福的是雅各；到了雅各自己年老時，他雖然也看不清，卻知道自己在祝福誰。書報把這個差別看作雅各生命成熟的表顯；經文則讓我們直接看到，約瑟要調換他的手，雅各知道兩個孩子的長幼，仍不肯換。'),
    pill([['書報原文｜《創世記生命讀經》第六十二篇〈生命沒有成熟〉','https://line.twgbr.org/life-study/1_62.html']])
   );


 const chapters=(c,a,b)=>verses(Array.from({length:b-a+1},(_,i)=>'Gen.'+c+'.'+(a+i)));
 const events=[
  ['reunion','與約瑟重逢','創 46:28–30',46,28,()=>[chapters(46,28,30),h('p','雅各到了歌珊，約瑟親自來迎接，抱著父親哭了許久。')]],
  ['pharaoh','為法老祝福','創 47:7–10',47,7,()=>[h('p','約瑟領雅各去見法老。這一幕屬於下埃及後的經歷，不是說他們在歌珊會面。'),reading]],
  ['oath','囑咐歸葬迦南','創 47:27–31',47,27,()=>[chapters(47,27,31),h('p','雅各一家住在歌珊。雅各將近去世時，請約瑟起誓，不把他葬在埃及。')]],
  ['grandsons','祝福兩個孫子','創 48:8–20',48,8,()=>[grandsons]],
  ['sons','對十二個兒子的話','創 49:1–28',49,1,()=>[
   h('p','上一段是對約瑟的兩個兒子，這一段是雅各召聚自己的十二個兒子。他按各人所說的話並不相同。'),
   chapters(49,1,2),
   h('h4','流便、西緬、利未（3–7 節）'),chapters(49,3,7),
   h('h4','猶大、西布倫、以薩迦（8–15 節）'),chapters(49,8,15),
   h('h4','但、迦得、亞設、拿弗他利（16–21 節）'),chapters(49,16,21),
   h('h4','約瑟、便雅憫（22–28 節）'),chapters(49,22,28),
   h('h4','職事導讀｜從自己的經歷，看到後代'),
   h('p','《創世記生命讀經》第九十八篇把這段稱為雅各藉祝福說豫言。讀的時候，可以比較第 3–4 節和第 22–26 節：流便原居長子首位，卻不能繼續居首；約瑟遇見逼迫，卻蒙神幫助。書報藉這個對比指出，人生來的身分不決定最後的結果。這是書報的領會；經文的說法和分段都保留在上方。'),
   pill([['書報原文｜《創世記生命讀經》第九十八篇〈成熟的表顯（三）〉','https://line.twgbr.org/life-study/1_98.html']])
  ]],
  ['last-words','最後囑咐與離世','創 49:29–33',49,29,()=>[
   chapters(49,29,33),
   h('p','雅各在埃及離世；他囑咐眾子把他葬在迦南的麥比拉洞。這裏是囑咐與離世，實際安葬在下一站。'),
   pill([['下一站：麥比拉洞安葬',dest('burial')]])
  ]]
 ];
 eventPicker(panel,events,initial,{id:'goshen',title:'雅各在埃及的經歷',intro:'依經文順序排列。歌珊是雅各一家定居之處，不代表每件事都發生在同一地點。',
  timelineTitle:'雅各在埃及的時間線',timeline:{reunion:'一家來到埃及時',pharaoh:'約瑟引見父親時',oath:'雅各住在埃及十七年（創 47:28）',grandsons:'病中見約瑟與兩個孫子',sons:'召聚自己的兒子時','last-words':'雅各臨終時'},onPick});
}

function stationEvents(panel,station,dest,initial,onPick){
 const set=data.jacobEvents?.[station];if(!set)return false;
 const events=set.events.map(([key,title,ref,ranges,note,target,label])=>{
  const [book,chapter,verse]=ranges[0];
  return [key,title,ref,chapter,verse,()=>[
   h('p',note),
   ...ranges.map(([b,c,a,z])=>verses(Array.from({length:z-a+1},(_,i)=>b+'.'+c+'.'+(a+i)))),
   ...(target?[pill([[label,dest(target)]])]:[])
  ],book];
 });
 eventPicker(panel,events,initial,{id:station,title:'這一站的事件',intro:set.intro,defaultKey:set.start,timeline:set.timeline,timelineTitle:set.timelineTitle,timelineNote:set.timelineNote,onPick});
 return true;
}

function eventPicker(panel,events,initial,{id,title,intro,defaultKey,timeline,timelineTitle,timelineNote,onPick}){
 const box=h('section',null,'journey-event-box'),pick=h(timeline?'ol':'div',null,timeline?'journey-timeline':'journey-event-picker'),out=h('div',null,'journey-event-reading');
 if(!timeline)pick.setAttribute('role','group');
 pick.setAttribute('aria-label',timeline?(timelineTitle||'這一站的事件順序'):'選擇旅程事件');
 let current=events.some(e=>e[0]===initial)?initial:(defaultKey||events[0][0]);
 const buttons=events.map(([key,title,ref])=>{
  const b=h('button',null,'journey-event-button');b.type='button';
  b.append(h('span',title),h('small',ref));b.setAttribute('aria-controls',id+'-reading');
  b.addEventListener('click',()=>{current=key;show(true);});
  if(timeline){const item=h('li');b.append(h('small',timeline[key],'journey-when'));item.append(b);pick.append(item);}
  else pick.append(b);
  return b;
 });
 out.id=id+'-reading';
 function show(changed=false){
  const i=events.findIndex(e=>e[0]===current),[,title,ref,chapter,verse,body,book='Gen']=events[i];
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  if(timeline)onPick?.(current,title,changed);
  out.replaceChildren(h('h3',title),h('p',ref,'muted'),...body(),pill([['讀'+bnames[book]+'第 '+chapter+' 章全文','./bible.html?book='+book+'&chapter='+chapter+'#v-'+verse]]));
 }
 if(timeline){
  const body=h('div');
  if(intro)body.append(h('p',intro,'muted'));
  body.append(pick);
  if(timelineNote)body.append(h('p',timelineNote,'muted journey-time-note'));
  const timelineView=details((timelineTitle||'這一站的時間線')+'（'+events.length+' 件事）',body);
  timelineView.open=true;
  box.append(timelineView,out);
 }else{
  box.append(h('h3',title));if(intro)box.append(h('p',intro,'muted'));box.append(pick,out);
 }
 panel.append(box);show();
}

function journey(slug,keepPosition){
 if(slug==='paul'||slug.startsWith('paul.')){paulJourney(slug.slice(5),keepPosition);return;}
 const jacob=slug==='jacob'||slug.startsWith('jacob.');
 section(jacob?'雅各的旅程':'亞伯拉罕的旅程',jacob?'從別是巴出發，到哈蘭、回迦南，再下埃及。點地圖或選站，直接讀《恢復本》經文。':'從離開吾珥到安葬。切換三段旅程，沿地點和事件讀經。');
 journeyPeople(jacob?'jacob':'abraham');
 const [station,event]=jacob?slug.slice(6).split('.'):[slug];
 const j=studyRoads[Number(jacob)].rows,i=Math.max(0,j.findIndex(s=>s.id===station)),r=j[i];if(!r)return;
 const person=jacob?'jacob':'abraham',dest=id=>journeyHash(id,jacob),e=h('div',null,'journey-genesis-map'),labels=[],SV='http://www.w3.org/2000/svg';
 const phases=jacob?jacobPhases:abrahamPhases,phase=phases.find(p=>i>=p.first&&i<=p.last);
 const jump=h('nav',null,'journey-phases'+(jacob?'':' abraham-phases'));jump.setAttribute('aria-label','旅程分段');
 for(const p of phases){
  const a=link(p.label,dest(j[p.first].id));if(p.ref)a.append(h('small',p.ref));
  if(p===phase){a.setAttribute('aria-current','step');a.style.setProperty('--phase-ink',p.color);}jump.append(a);
 }
 view.append(jump);
 e.style.setProperty('--journey-route-ink',phase?.color||'#884c43');
 e.setAttribute('role','group');e.setAttribute('aria-label',phase?'旅程示意地圖：'+phase.label:'旅程示意地圖');
 const svg=document.createElementNS(SV,'svg');svg.setAttribute('viewBox','0 0 1000 490');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<path d="M0 0h570q-110 90-251 100q-107 29-91 176q14 94-87 137L0 465z" fill="#8aa6a1"/><path d="M647 0q-89 135 50 185q76 29 151 33q115 19 152 77" fill="none" stroke="#96a8a0" stroke-width="14"/><path d="M196 490q5-84 70-145" fill="none" stroke="#96a8a0" stroke-width="10"/>';
 function drawRoute(rows,color,dash,width){const route=document.createElementNS(SV,'polyline');route.setAttribute('points',rows.map(n=>n.x*10+','+n.y*4.9).join(' '));route.setAttribute('fill','none');route.setAttribute('stroke',color);route.setAttribute('stroke-dasharray',dash);route.setAttribute('stroke-width',width);route.setAttribute('stroke-linecap','round');svg.append(route);}
 if(!jacob){for(const leg of phase.legs)drawRoute(leg.map(id=>j.find(n=>n.id===id)),phase.color,'5 6','3.1');}
 else if(phase.first!==13)drawRoute(j.slice(phase.from,phase.last+1),phase.color,'1 7','3.1');
 e.append(svg);
 const names=s=>s.title.split('｜')[0],places=new Map(),allPlaces=new Map();
 const first=jacob?0:phase.first,last=jacob?j.length-1:phase.last;
 const track=journeyStationLinks(j.slice(first,last+1),i-first,s=>[dest(s.id),names(s),s.title.split('｜')[1]||s.ref],(_,index)=>first+index+1);
 for(const [k,s] of j.entries()){
  if(!Number.isFinite(s.x)||!Number.isFinite(s.y))continue;
  const key=s.place||s.id,all=allPlaces.get(key)||[];all.push(k);allPlaces.set(key,all);
  if(k<first||k>last)continue;
  const group=places.get(key)||[];group.push(k);places.set(key,group);
 }
 for(const [name,x,y,type] of [['地中海',11,24,'sea'],['兩河流域',81,62],['埃及',13,94]])
  journeyLabel(e,labels,name,x,y,'region',20,type);
 for(const group of places.values()){
  const selected=group.includes(i),k=selected?i:group[0],s=j[k];
  const next=selected?group[(group.indexOf(i)+1)%group.length]:k;
  const pin=link(group.map(k=>k+1).join('·'),dest(j[next].id));pin.className='journey-pin';
  pin.setAttribute('aria-label',group.map(k=>(k+1)+' '+names(j[k])).join('、'));pin.title=names(s);
  pin.style.left=s.x+'%';pin.style.top=s.y+'%';
  if(selected)pin.setAttribute('aria-current','location');
  e.append(pin);journeyLabel(e,labels,names(s),s.x,s.y,selected?'selected':'station',selected?0:12);
 }
 const center=Number.isFinite(r.x)?r:j.slice(first,last+1).find(s=>Number.isFinite(s.x))||{x:50,y:50};
 const map=journeyMapViewport(person,jacob?'雅各行程圖':'亞伯拉罕行程圖',e,labels,[center.x,center.y]);
 const status=jacob?'點位約略。點線只連選定分段的敘事站點，不是古代實際走法；同處事件共用圖釘。':'只標本段有地點的事件；位置未明的事件仍列在下方。虛線只示意敘事順序。';
 const steps=journeyStep(j,i,s=>dest(s.id));
 const panel=card();panel.classList.add('swipe-station');let touch;
 panel.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touch=[t.clientX,t.clientY];},{passive:true});panel.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(touch&&Math.abs(t.clientX-touch[0])>55&&Math.abs(t.clientY-touch[1])<36){const k=i+(t.clientX<touch[0]?1:-1);if(j[k])navigateJourney(dest(j[k].id));}touch=null;},{passive:true});
 if(jacob){
  const count=h('p','第 '+(i+1)+'／'+j.length+' 站'+(r.id==='burial'?' · 死後安葬':''),'muted journey-count');
  panel.append(count,h('h2',r.id==='goshen'?'埃及歌珊｜雅各在埃及的晚年':r.title));
  const matches=places.get(r.place)||[];
  if(matches.length>1){const siblings=matches.filter(k=>k!==i).map(k=>[j[k].title.split('｜')[0]+' · 第 '+(k+1)+' 站',dest(j[k].id)]);siblings.forEach(row=>row[0]='同地點：'+row[0]);panel.append(pill(siblings));}
  const rememberEvent=(key,title,changed)=>{
   if(changed){
    const target=dest(r.id)+'.'+key;
    if(location.hash!==target)history.replaceState(history.state,'',target);
   }
   e.querySelector('.journey-pin[aria-current]')?.setAttribute('title',r.title.split('｜')[0]+'｜'+title);
  };
  const multi=r.id==='goshen'||stationEvents(panel,r.id,dest,event,rememberEvent);
  if(r.id==='goshen')goshenEvents(panel,dest,event,rememberEvent);
  if(!multi)panel.append(h('p',r.ref+' · 代表經節','muted'),verses(r.verses.map(v=>numKey(r,v))),h('h3','這一站發生了甚麼？'),h('p',r.detail));
  if(r.certainty)panel.append(h('p','點位說明：'+r.certainty,'muted'));
  if(r.id==='peniel'){
   const reading=h('div');
   reading.append(
    h('h4','毘努伊勒｜雅各瘸著腿過去（創 32:25、31）'),
    verses(['Gen.32.25','Gen.32.31']),
    h('h4','隔天見以掃｜雅各俯伏，以掃跑來迎接（創 33:3–4）'),
    verses(['Gen.33.3','Gen.33.4']),
    h('h4','職事導讀｜被摸與成熟'),
    h('p','李常受把創世記第三十二、三十三與四十七章放在一起讀：在渡口，神摸著雅各天然的力量；隔天見以掃，他外面的行事還沒有完全改變。直至第四十七章，雅各生命的成熟才充分顯出。這是書報的解讀；創世記第三十三章並未交代他俯伏時的內在動機。'),
    pill([['書報原文｜《創世記生命讀經》第七十五篇〈被破碎〉','https://line.twgbr.org/life-study/1_75.html']]),
    link('接著到歌珊站：雅各為法老祝福（創 47:7–10）',dest('goshen')+'.pharaoh')
   );
   panel.append(details('文字對讀｜從渡口到重逢',reading));
   const hosea=h('div');
   hosea.append(verses(['Hos.12.3','Hos.12.4','Hos.12.5','Hos.12.6','Hos.12.12']),
    h('p','何西阿回顧雅各抓住哥哥的腳跟、較力、哭泣懇求和在亞蘭服事，接著勸百姓歸向神。伯特利是另一處，不是摔跤的地點。'),
    pill([['回看哈蘭：為妻子服事',dest('haran.marriage')],['讀何西阿書第 12 章','./bible.html?book=Hos&chapter=12#v-3']]));
   panel.append(details('跨卷對讀｜何西阿為何提到雅各？',hosea));

  }
  const source=h('p',null,'muted');source.append(document.createTextNode('經文來源：'),link('臺灣福音書房《恢復本・創世記》','https://line.twgbr.org/recoveryversion/bible/01.html'),document.createTextNode('。地圖位置為編繪示意。'));panel.append(source);
  if(!multi)panel.append(pill([['讀創世記第 '+r.chapter+' 章全文','./bible.html?book=Gen&chapter='+r.chapter+'#v-'+r.verses[0]]]));
  const stationActions=actions(dest(r.id).slice(1),r.id==='goshen'?'埃及歌珊｜雅各在埃及的晚年':r.title,'./study.html'+dest(r.id));
  if(multi)stationActions.lastChild.replaceWith(T.share(()=>location.href));
  panel.append(steps,stationActions);
 }else{
  panel.append(h('h2',r.title),h('p',r.detail),h('p',r.certainty+' · '+r.ref,'muted'),verses(r.verses.map(v=>numKey(r,v))));
  const siblings=(allPlaces.get(r.place||r.id)||[]).filter(k=>k!==i).map(k=>['同地點：'+(j[k].title.split('｜')[1]||names(j[k])),dest(j[k].id)]);
  if(siblings.length)panel.append(pill(siblings));
  panel.append(steps,actions(dest(r.id).slice(1),r.title,'./study.html'+dest(r.id)));
 }
 journeyPage(person,map,status,phase.label+'｜站點',track,panel);
}
function parallel(slug){
 section('五餅二魚｜四卷福音書','同一件事，各卷記下的細節不完全相同。點切換，每段保留完整經節。');
 const r=gospels.find(x=>x.key===slug)||gospels[0];
 const e=card();e.append(pill(gospels.map(x=>[bnames[x.b],'#compare.'+x.key,x.key]),r.key),h('p',r.detail),h('h2',bnames[r.b]+' '+r.ch+':'+r.a+'–'+r.z),verses(Array.from({length:r.z-r.a+1},(_,i)=>r.b+'.'+r.ch+'.'+(r.a+i))));
 const all=h('ul');gospels.forEach(x=>{const li=h('li');li.append(link(bnames[x.b],'#compare.'+x.key),document.createTextNode('：'+x.detail));all.append(li);});view.append(details('四卷各自特別寫了甚麼？',all),e,actions('compare.'+r.key,'五餅二魚｜'+bnames[r.b],'./study.html#compare.'+r.key));
}
function diagramBack(){const nav=h('nav',null,'study-diagram-back');nav.setAttribute('aria-label','圖解導覽');const a=link('‹ 全部圖解','#diagrams');nav.append(a);view.append(nav);}
function diagramList(rows){const list=h('ul',null,'study-diagram-list');for(const [title,copy,url] of rows){const li=h('li'),a=link('',url);a.className='study-diagram-entry';const label=h('span',null,'study-diagram-copy');label.append(h('strong',title),h('small',copy));const arrow=h('span','›','study-diagram-arrow');arrow.setAttribute('aria-hidden','true');a.append(label,arrow);li.append(a);list.append(li);}return list;}
function diagramHub(){
 section('聖經圖解','選一個主題，進入圖解與相關經文。');
 const topics=[['會幕與敬拜',[
  ['會幕','外院、帳幕內部、平面與頂蓋','#tabernacle'],
  ['以色列營地','十二支派的方位與起行順序','./camp.html'],
  ['祭司衣袍','亞倫與兒子們的衣袍部件','./priest-garments.html'],
  ['五祭','各祭分支與人物位置流程','./offerings.html']
 ]],['人物與旅程',[
  ['亞伯拉罕的旅程','地圖上的地點與經文','#journey'],
  ['雅各的旅程','從別是巴到哈蘭、再回迦南','#journey.jacob'],
  ['保羅的旅程','沿地圖讀各段行程','#journey.paul'],
  ['舊約家譜','書卷索引與人物關係','./old-testament-index.html'],
  ['新約家譜','馬太福音與路加福音的家譜','./new-testament-index.html']
 ]]];
 for(const [title,rows] of topics){const panel=h('section',null,'study-diagram-group');panel.append(h('h2',title),diagramList(rows));view.append(panel);}
 view.append(details('更多研讀工具',diagramList([['詞卡','詞義、經文與註解','#words'],['跨章對讀','比較不同章節的經文','#cross'],['主題導讀','書報與經文的閱讀線索','#theme'],['四福音對照','五餅二魚的四卷記載','#compare'],['找經節','搜尋經節與詞語','#find'],['收藏','目前瀏覽器收藏','#saved']])));
}
function simplifyModel(stage){
 const panel=stage.querySelector('.tm-panel');if(!panel)return;
 const content=h('div',null,'study-model-options-body');
 for(const selector of ['.tm-direct-controls','.tm-caption','.tm-part-legend','.tm-items']){const node=panel.querySelector(selector);if(node)content.append(node);}
 if(!content.children.length)return;
 const box=details('操作與器具｜旋轉、縮放、選取',content);box.className='study-model-options';const notice=panel.querySelector('.tm-note');if(notice)panel.insertBefore(box,notice);else panel.append(box);
}
function tabernacle(slug){
 diagramBack();
 const campNav=()=>view.append(details('其他圖解｜營地、衣袍、五祭',diagramList([['以色列營地總覽','先看四方安營與起行','./camp.html'],['祭司衣袍','認識衣袍構造與選取部件','./priest-garments.html'],['五祭流程','分支經節與人物位置','./offerings.html']])));
 if(window.TabernacleModel && data.tabernacleModel){
  section('會幕 3D','選一種視角，再點器具讀經文。');
  const aliases={holy:'table',inner:'ark'}, rows=data.tabernacleModel;
  const [raw,requestedGuide]=(slug||'').split('.'),key=rows.some(row=>row[0]===(aliases[raw]||raw))?(aliases[raw]||raw):'court';
  const topics={
   'Exod.26.35':{mode:'plan',ids:['table','lamp'],label:'桌在北、燈臺在南'},
   'Exod.40.22':{mode:'plan',ids:['table','lamp']},'Exod.40.24':{mode:'plan',ids:['table','lamp']},
   'Exod.26.33':{mode:'cut',ids:['veil','door','ark'],label:'內幔隔開哪兩室'},
   'Exod.26.36':{mode:'cut',ids:['door','veil']},'Exod.26.37':{mode:'cut',ids:['door','veil']},
   'Exod.27.16':{mode:'plan',ids:['gate'],label:'東面院門 15＋20＋15'},
   'Exod.38.18':{mode:'plan',ids:['gate']},'Exod.26.31':{mode:'cut',ids:['veil','door','ark']},
   'Exod.30.6':{mode:'cut',ids:['incense','veil','ark']},
   'Exod.40.29':{mode:'overview',ids:['altar','door']},'Exod.30.18':{mode:'overview',ids:['basin','altar']},
   'Exod.40.30':{mode:'overview',ids:['basin','altar']},
   'Exod.26.1':{mode:'layers',ids:['frame'],layer:0},'Exod.26.7':{mode:'layers',ids:['frame'],layer:1},'Exod.26.14':{mode:'layers',ids:['frame'],layer:3}
  };
  const shortcuts=h('div',null,'tm-guide');shortcuts.setAttribute('aria-label','按經節看場景');
  for(const ref of ['Exod.26.35','Exod.26.33','Exod.27.16']){
   const bt=h('button',topics[ref].label,'tm-btn');bt.type='button';bt.dataset.tmGuide=ref;
   bt.addEventListener('click',()=>focusVerse(ref,null,false));shortcuts.append(bt);
  }
  const stage=h('div'), out=h('div',null,'tm-anchor');out.id='tabernacle-evidence';view.append(stage,out);
  let api,previous;
  function focusVerse(ref,trigger,move){
   const t=topics[ref];if(!t)return;
   api.show(t.mode,t.ids,t.layer);show(t.ids[0],true,ref);
   if(trigger)out.querySelector('[data-tm-verse="'+ref+'"] button')?.focus({preventScroll:true});
   if(move)stage.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function show(id,update=false,ref=null){
   const [_,label,ranges,fact,limit]=rows.find(row=>row[0]===id);
   const path='#tabernacle.'+id+(ref?'.'+ref.split('.').slice(1).join('-'):'');
   if(update && location.hash!==path)history.replaceState(history.state,'',path);
   const content=card(), summary=h('p',fact,'tm-fact'), model=h('div');
   model.append(h('p',limit));
   if(id==='veil'||id==='frame')model.append(link('比例推算依據：《出埃及記生命讀經》第九十九篇','https://line.twgbr.org/life-study/2_99.html'));
   const refs=[...new Set(ranges.flatMap(([chapter,a,z])=>Array.from({length:z-a+1},(_,i)=>'Exod.'+chapter+'.'+(i+a))))];
   if(ref&&!refs.includes(ref))refs.unshift(ref);
   const preferred={court:'Exod.27.18',gate:'Exod.27.16',altar:'Exod.27.1',basin:'Exod.30.18',frame:'Exod.26.1',door:'Exod.26.36',table:'Exod.26.35',lamp:'Exod.26.35',incense:'Exod.30.6',veil:'Exod.26.33',ark:'Exod.25.10'};
   const lead=ref||preferred[id]||refs[0];if(!refs.includes(lead))refs.unshift(lead);
   const headline=h('blockquote',null,'verse-block tm-evidence'),more=h('blockquote',null,'verse-block tm-evidence');
   for(const k of refs){
    const p=h('p'), mark=h('small');p.dataset.tmVerse=k;
    if(k===ref){p.classList.add('tm-verse-active');p.setAttribute('aria-current','true');}
    if(topics[k]){
     const bt=h('button',k.split('.').slice(1).join(':')+' 看圖','tm-ref-button');bt.type='button';
     bt.setAttribute('aria-label',refTitle(k)+'，在模型標出位置');
     bt.addEventListener('click',()=>focusVerse(k,bt,true));mark.append(bt);
    }else mark.append(link(k.split('.').slice(1).join(':'),hrefRef(k)));
    p.append(mark,document.createTextNode(txt(k)||''));(k===lead?headline:more).append(p);
   }
   const heading=h('h2',label);heading.id='tm-evidence-heading';heading.tabIndex=-1;
   content.append(heading,summary,headline);
   if(more.children.length)content.append(details('其餘相關經節（'+more.children.length+' 節）',more));
   const extra=h('div');
   extra.append(h('p','以下為模型示意，不是經文指定的外觀。','muted'),model);
   if(['gate','door','veil'].includes(id)){
    const compare=h('div',null,'tm-guide');compare.setAttribute('aria-label','比較三道簾');
    for(const [title,note,k] of [['外院院門簾','4 柱／銅卯座','Exod.27.16'],['帳幕門簾','5 根包金柱／銅卯座','Exod.26.36'],['內幔子','4 根包金柱／銀卯座','Exod.26.33']]){
     const bt=h('button',title+' · '+note,'tm-btn');bt.type='button';bt.addEventListener('click',()=>focusVerse(k,null,false));compare.append(bt);
    }
    extra.append(compare);
   }
   extra.append(actions('tabernacle.'+id,label,'./study.html'+path));
   content.append(details('模型說明與分享',extra));out.replaceChildren(content);
   for(const bt of shortcuts.children)bt.setAttribute('aria-pressed',String(bt.dataset.tmGuide===ref));
   const now=ref||id;if(update&&now!==previous)$('study-status').textContent=ref?('已標示 '+refTitle(ref)):(label+' 的經節已顯示');previous=now;
  }
  api=window.TabernacleModel.mount(stage,rows,(id,ref)=>show(id,true,ref),key);simplifyModel(stage);show(key);
  if(requestedGuide&&topics['Exod.'+requestedGuide.replace('-','.')])focusVerse('Exod.'+requestedGuide.replace('-','.'),null,false);
  const qa=h('div');qa.append(h('p','幔子在帳幕內，把聖所和至聖所隔開；外院的院門簾和帳幕入口的門簾是另外兩道。見出埃及記 26:33、36；27:16。'));
  qa.prepend(shortcuts);view.append(details('進一步探索：三個讀經提示',qa));campNav();
  return;
 }
 section('會幕：哪一道簾才是幔子？','從東側院門到帳幕裡面，點圖走四站。');
 const rows=data.tabernacle,r=rows.find(x=>x.id===slug)||rows[0];if(!r)return;
 const pic=h('div',null,'study-map tabernacle-map');const im=h('img',null,'stage-image');im.src='./tabernacle.svg';im.alt='會幕示意，右至左是東側院門、外院、帳幕門簾、聖所、幔子、至聖所。';pic.append(im);
 const ptab={court:[73,35],holy:[44,55],veil:[30.4,29],inner:[21,55]};rows.forEach((s,i)=>{const p=link(String(i+1),'#tabernacle.'+s.id);p.className='map-pin';p.setAttribute('aria-label',s.title);p.style.left=ptab[s.id][0]+'%';p.style.top=ptab[s.id][1]+'%';if(s.id===r.id)p.setAttribute('aria-current','true');pic.append(p);});
 view.append(pic,pill(rows.map((s,i)=>[String(i+1)+' '+({court:'外院',holy:'聖所',veil:'幔子',inner:'至聖所'}[s.id]),'#tabernacle.'+s.id,s.id]),r.id));
 const e=card(),d=h('div',null,'look-diff');for(const [name,value] of [['經文明寫',r.explicit],['插圖示意',r.inferred]]){const a=h('div');a.append(h('strong',name),h('p',value,'muted'));d.append(a);}e.append(h('h2',r.title),h('p',r.detail),verses(r.verses.map(v=>numKey(r,v))),details('哪些是經文，哪些是示意？',d),actions('tabernacle.'+r.id,r.title,'./study.html#tabernacle.'+r.id));view.append(e);campNav();
}
function passage(key){
 const raw=txt(key);if(!raw){section('這個位置還沒收錄','到找問題或詞卡，試試網站已收錄的材料。');view.append(link('找問題','#find'));return;}
 section(refTitle(key),'恢復本 · 完整經節');
 const e=card();e.append(verses([key],{links:false}),actions('ref.'+key,refTitle(key),'./study.html#ref.'+key));view.append(e);
 const related=[];
 if(key==='Gen.12.6'||key==='Gen.12.7'){
  const m=data.journey.find(x=>x.id==='shechem');
  related.push(details('示劍在亞伯拉罕的哪一站？',h('p',m?.detail||'亞伯蘭在這裡聽見應許並築壇。')),details('他為甚麼築壇？',h('p',cardSet.find(x=>x[0]==='altar')[2])),link('看完整旅程｜示劍','#journey.shechem'));
 }
 for(const r of studyRoads[1].rows){if(r.verses.some(v=>numKey(r,v)===key))related.push(link('回雅各旅程｜'+r.title.split('｜')[0],journeyHash(r.id,true)));}
 if(key.startsWith('2Sam.9.')||key.startsWith('1Sam.20.'))related.push(link('主題研讀｜'+motifs.find(m=>m.slug==='mephibosheth').title,'#theme.mephibosheth'));
 for(const row of cardSet.filter(r=>wordKeys(r).includes(key))){
  const [slug,title]=row,book=key.split('.')[0];
  related.push(link('詞卡｜'+title,wordRoute(slug,wordOccurrences[slug]?.some(g=>g.book===book)?book:null)));
 }
 if(key.startsWith('Exod.26.'))related.push(link('從圖看幔子的位置','#tabernacle.veil'));
 if(related.length){const p=card();p.append(h('h2','這一節的相關內容'),...related);view.append(p);}
}
function saved(){section('我的收藏','收藏記在目前瀏覽器，不會同步到其他裝置。');const rows=T.read();if(!rows.length){view.append(h('p','還沒有收藏。讀到想重看的經節或地圖站，就點「☆ 收藏」。'));return;}const l=h('ul',null,'result-list');rows.forEach(x=>{const li=h('li'),a=T.fav(x);a.addEventListener('click',()=>render(false));li.append(link(x.title,x.href),document.createTextNode('　'),a);l.append(li);});view.append(l);}
const crossStudyPresentation={
 find:{
  introduction:'良人是她所愛的人。兩欄各自按經節順序讀，不是同一事件；3:6 到 5:1 不在本次對讀範圍。',
  terms:'「帕子」是用來遮蓋的布；「門閂」是把門扣住的裝置。',
  paths:[['看詞卡｜沒藥','./study.html#words.myrrh'],['另讀 3:5｜三次「不要驚動」','./study.html#cross.wait']],
  answerHeading:'所以，結局一樣嗎？'
 },
 vineyards:{
  introduction:'依 1:6、2:15、7:12、8:11–12 選讀；中間經節未列，分段不是同一塊園的時間線。',
  answerHeading:'所以，這是誰的葡萄園？'
 },
 wait:{
  introduction:'選讀 2:6–7、3:5、8:3–4；第二次前面的夜尋見 3:1–4，其他中間經節未列。',
  paths:[['回看第二次前情｜兩次夜裡尋找','./study.html#cross.find']],
  answerHeading:'所以，三次各接在哪裡？'
 }
};
const waitOfficialOriginalNotes=[{"chapter":2,"verse":7,"note":1,"source":"https://recoveryversion.com.tw/verse/22/2#verse-7","text":"基督看祂的佳偶是個容易受驚動的人（羚羊或田野的母鹿，）所以鄭重的囑咐愛管閒事的信徒（耶路撒冷的眾女子）不要把她從目前安息在基督裏的經歷中叫醒。在她基督徒的生活中，她達到了一個目標，就是在基督裏安息並經歷基督，且在召會生活裏得著滿足。主允許她留在安息裏，等她自己樂意對主有第二次的追求（等她自己情願。）"},{"chapter":3,"verse":5,"note":1,"source":"https://recoveryversion.com.tw/verse/22/3#verse-5","text":"基督在此囑咐愛管閒事的信徒（耶路撒冷的眾女子，）在基督的佳偶蒙拯救脫離己，脫離因內顧自己而有的孤立，且進入與基督隱密的交通之後，不要把她從這種對基督的經歷裏叫醒，等她樂意對基督有下一次的經歷（等她自己情願。）"},{"chapter":8,"verse":4,"note":1,"source":"https://recoveryversion.com.tw/verse/22/8#verse-4","text":"她的良人囑咐好管閒事的信徒（耶路撒冷的眾女子，）不要從她對被提的正當盼望中叫醒她，直等她醒在祂面前的時候，就是她在被提時面對面遇見祂的時候。"}];
const waitOfficialLifeStudy=[{"lesson":2,"section":"IV.2","verse":"2:7","url":"https://line.twgbr.org/life-study/22_2.html","blocks":[{"type":"section-heading","text":"二　祂顧到她在祂裡面的安息"},{"type":"paragraph","text":"『耶路撒冷的眾女兒阿，我指著羚羊，或田野的母鹿，囑咐你們，不要驚動，不要叫醒我的佳偶，等她自己情願。』（歌二７。）這裡我們看見，祂顧到她在祂裡面的安息。"},{"type":"subheading","text":"１　祂看她是一個容易受驚動的人"},{"type":"paragraph","text":"祂看她是一個容易受驚動的人（羚羊或田野的母鹿）。每個愛基督的人都是很容易受驚動的人。"},{"type":"subheading","text":"２　祂鄭重的囑咐愛管閒事的信徒"},{"type":"paragraph","text":"祂鄭重的吩咐（囑咐）愛管閒事的信徒（耶路撒冷的眾女兒）。在召會生活的聖徒中間，有好些愛管閒事的弟兄姊妹。他們關心別人的事，不關心自己需要愛主，並在神聖的生命裡長大。這樣愛管閒事的人，由耶路撒冷的眾女兒所表徵。"},{"type":"subheading","text":"３　不要把她從安息在基督裡的經歷中叫醒"},{"type":"paragraph","text":"祂囑咐人不要把她從安息在基督裡的經歷中叫醒。在她基督徒生活的經歷中，她達到了一個目標，就是在基督裡安息並經歷基督，且在召會生活裡得著滿足。基督暫時同意她的情形，不要任何人驚動她。這是愛基督的人基督徒生活第一階段的結束。"},{"type":"paragraph","text":"我們許多人能從經歷見證，情形的確是這樣。這時我們能說，『我安息在基督裡，我也享受基督。我被祂遮蔽，我也在祂裡面。祂的生命是我的床榻，祂的死與復活是遮蔽我的椽子。在召會生活這裡，基督的愛是在我以上展開的旗。我滿足了。』"},{"type":"subheading","text":"４　等她自己覺得樂意對主有第二次的追求"},{"type":"paragraph","text":"祂允許她留在安息裡，等她自己覺得樂意對主有第二次的追求（她自己情願）。我們來到下一段就會看見，基督不要祂的佳偶留在這第一階段。她需要進入基督的佳偶之基督徒生活的第二階段－經歷基督的十字架以破碎己的階段。基督的佳偶不該留在己裡，讓己成為中心，卻該藉著十字架經歷己的破碎。"}]},{"lesson":3,"section":"VI","verse":"3:5","url":"https://line.twgbr.org/life-study/22_3.html","blocks":[{"type":"section-heading","text":"陸　基督吩咐那些愛管閒事的信徒，不要把她叫醒"},{"type":"paragraph","text":"『耶路撒冷的眾女兒阿，我指著羚羊，或田野的母鹿，囑咐你們，不要驚動，不要叫醒我的佳偶，等她自己情願。』（歌三5。）這裡基督吩咐那些愛管閒事的信徒（耶路撒冷的眾女兒），不要把她從脫離自己，（就是因她往裡面看而被隔離的自己），而進到與祂隱密之交通這種對基督的經歷裡叫醒，等她覺得樂意對祂有下一次的經歷（她自己情願）。"}]},{"lesson":9,"section":"II.2","verse":"8:4","url":"https://line.twgbr.org/life-study/22_9.html","blocks":[{"type":"section-heading","text":"二　她的良人囑咐好管閒事的信徒，不要從她對被提的正當盼望中叫醒她"},{"type":"paragraph","text":"『耶路撒冷的眾女兒阿，我囑咐你們，不要驚動，不要叫醒我的佳偶，等她自己情願。』（八4。）她的良人囑咐好管閒事的信徒，不要從她對被提的正當盼望中叫醒她，直等她醒在祂面前的時候，就是她在被提時面對面遇見祂的時候。"}]}];
const vineyardOfficialLifeStudy=[{"lesson":3,"section":"III.2","verse":"2:15","url":"https://line.twgbr.org/life-study/22_3.html","blocks":[{"type":"section-heading","text":"二　基督吩咐祂的佳偶，要留意她的乖僻、習慣、以及往自己裡面看；這些會毀壞那為著祂佳偶的復活"},{"type":"paragraph","text":"『要為我們擒拿狐狸，就是毀壞葡萄園的小狐狸，因為我們的葡萄正在開花。』（歌二15。）基督吩咐祂的佳偶，要留意她的乖僻、習慣、以及往自己裡面看（小狐狸）；這些會毀壞那為著祂佳偶的復活（我們的葡萄正在開花）。"},{"type":"paragraph","text":"毀壞葡萄園的小狐狸，表徵我們的乖僻、我們的習慣、以及我們的往自己裡面看，而葡萄園表徵召會生活。屬靈是好的，但屬靈常導致乖僻。幾乎每個屬靈的人都是乖僻的，都有某種乖僻的傾向。然而我們一旦變成乖僻的，就不再是屬靈的了。反之，我們會成為召會的難處。得拯救脫離乖僻的路，就是十字架。"}]},{"lesson":8,"section":"II.4","verse":"7:12","url":"https://line.twgbr.org/life-study/22_8.html","blocks":[{"type":"section-heading","text":"四　她與她的良人勤奮的工作，不是為她自己，乃是在眾召會裡"},{"type":"paragraph","text":"『我們清早起來，往葡萄園去看葡萄發芽開花沒有，石榴放蕊沒有；我在那裡要將我的愛給你。』（12。）她與她的良人勤奮的工作，不是為她自己，乃是在眾召會裡為著使別人發芽、開花、放蕊，在那裡她將她的愛獻給祂的良人。我們若這樣作工，別人就會得著許多幫助。"}]},{"lesson":9,"section":"III.7","verse":"8:11-12","url":"https://line.twgbr.org/life-study/22_9.html","blocks":[{"type":"section-heading","text":"七　在基督的工作中，祂是一切工作的主，基督的佳偶有分於這工作的一部分"},{"type":"paragraph","text":"『所羅門在巴力哈們有一葡萄園：他將這葡萄園交給看守的人，每人要為其中的果子，交一千舍客勒銀子。我自己的葡萄園在我面前。所羅門哪，一千舍客勒歸你，二百舍客勒歸看守果子的人。』（歌八11～12。）在基督的工作中，祂是一切工作的主（巴力哈們和葡萄園）。祂的佳偶有分於這工作的一部分（一個葡萄園），並將主所要求的（一千舍客勒）給主，並且她這與良人聯結的人，給她自己這看守果子（不是看守葡萄園）的人，二百舍客勒作賞賜。這指明我們的良人基督，乃是萬人的主，擁有一切，（徒十36，）我們這些愛祂的人，因著基督的恩典，（羅三24，）就是神愛的流出，（林後十三14，）白白的分享祂一切所有的。（林前三21～22。）但我們這些愛祂的人，仍然應當將我們該給的給祂－我們的良人，不是盡本分，乃是愛的事。（參加五13。）那作我們的良人，與我們聯結為一的基督，仍然喜歡將公義的賞賜，（提後四8，）賜給我們這些愛祂並與祂聯結為一的人。這含示我們的良人基督，為著我們剩餘的勞苦給我們賞賜，鼓勵我們在愛裡為祂忠信的勞苦；（參太二五20～23；）因此，這乃是公義的賞賜。"},{"type":"paragraph","text":"所羅門是偉大的主，有許多葡萄園，將葡萄園出租，好得著出產。看守葡萄園的人，要付給所羅門一千舍客勒。每個看守葡萄園的人，都有助手看守果子。每個看守葡萄園的人，必須付給看守果子的人二百舍客勒。我們也領受了一部分主的工作。照著主的要求，我們該付給祂一千舍客勒，就是將祂所要求的付給祂。因為我們沒有助手，我們這些看守葡萄園的人就能自己看守果子。因此，我們不是將二百舍客勒給別人，乃是給我們自己。這與主將二百舍客勒給我們作賞賜一樣。"},{"type":"paragraph","text":"今天，我們與主同工，祂要求我們付給祂一些東西。我們若忠信，就付出主所要求的。但我們仍有剩餘，這就成為我們的賞賜。"},{"type":"paragraph","text":"要滿足主在我們與祂同工上的要求，我們必須有些剩餘。主回來時，要根據這剩餘賞賜我們。照著馬太二十五章，主要求我們不但將祂所交付我們的給祂，也將祂所給我們的附上利息給祂。（26～27。）這利息就是剩餘。在這比喻裡，主對忠信的人說，『好，良善又忠信的奴僕，你在不多的事上既是忠信的，我要把許多事派你管理；進來享受你主人的快樂。』（21，23。）這是享受千年國作為主的賞賜。然而，在這比喻裡，沒有任何剩餘或利息的懶惰奴僕，要受管教和懲罰。（28～30。）"},{"type":"paragraph","text":"雅歌八章十一至十二節給我們看見，我們與主同工，必須超過祂所要求的。然後我們就會有剩餘，這將成為祂要給我們的公義賞賜。在提後四章七至八節保羅說，『那美好的仗我已經打過了，當跑的賽程我已經跑盡了，當守的信仰我已經守住了；從此以後，有公義的冠冕為我存留，就是主，那公義的審判者，在那日要賞賜我的。』這裡我們看見，賞賜不是照著主的恩典，乃是照著祂的公義。"}]}];
const vineyardOfficialOriginalNotes=[{"chapter":2,"verse":15,"note":1,"source":"https://recoveryversion.com.tw/verse/22/2#verse-15","text":"基督囑咐祂的佳偶，要提防她的乖僻、習慣、以及內顧自己（小狐狸；）這些會毀壞基督在眾召會中繁茂的復活（我們的葡萄園正在開花。）","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":7,"verse":12,"note":1,"source":"https://recoveryversion.com.tw/verse/22/7#verse-12","text":"她與她良人勤奮的工作，不是為她自己，乃是在眾召會（葡萄園）裏，為著使別的信徒發芽、開花、放蕊。她在眾召會裏將她的愛情獻給她的良人。","correspondingLife":"https://line.twgbr.org/life-study/22_8.html"},{"chapter":8,"verse":11,"note":1,"source":"https://recoveryversion.com.tw/verse/22/8#verse-11","text":"意，一切的主。所羅門是偉大的主，有許多葡萄園租給人看守，好得著出產。看守葡萄園的人，要付給所羅門一千舍客勒。每個看守葡萄園的人，都有助手看守果子。每個看守葡萄園的人，必須付給看守果子的人二百舍客勒。（12。）在基督的工作裏，基督乃是一切工作（葡萄園）的主。我們這些愛基督的人，乃是看守葡萄園的人，有分於基督一部分的工作。照著主的要求，我們該付給祂一千舍客勒，就是將祂所要求的付給祂。我們與主一同作工，我們沒有“助手，”所以我們這些看守葡萄園的人能自己看守果子。因此我們不是將二百舍客勒給別人，乃是給我們自己。這就等於主將二百舍客勒給我們作賞賜。11～12節給我們看見，我們與主同工，必須超過祂所要求的。主要求我們不但將祂所交付我們的給祂，還要將祂所給我們的連本帶利給祂。（太二五26～27。）當主回來時，祂要根據這利息賞賜我們。這賞賜不是照著主的恩典，乃是照著祂的公義。我們的良人基督乃是萬人的主，擁有一切，（徒十36，）我們這些愛祂的人，因著基督的恩典，（羅三24，）就是神愛的流出，（林後十三14，）白白的分享祂一切所有的。（林前三21～22。）但我們這些愛祂的人仍然應當將該給的給祂—我們的良人；這不是盡本分，乃是愛的事。（參加五13。）那作我們的良人，與我們聯結為一的基督，仍然喜歡給我們公義的賞賜。（提後四8。）這含示我們的良人基督，為著我們剩餘的勞苦給我們賞賜，鼓勵我們在愛裏為祂忠信的勞苦；（參太二五20～23；）因此，這乃是公義的賞賜。","correspondingLife":"https://line.twgbr.org/life-study/22_9.html"}];
const findOfficialLifeStudy={"lesson":6,"section":"I.4-5","verse":"5:6-7","url":"https://line.twgbr.org/life-study/22_6.html","blocks":[{"type":"section-heading","text":"四　良人隱藏"},{"type":"paragraph","text":"『我給我的良人開了門，我的良人卻已轉身走了。他說話的時候，我神不守舍；我尋找他，竟尋不見；我呼叫他，他卻不回答。』（6。）她給她的良人開了門，祂卻已轉身走了。她的良人說話的時候，她的魂沮喪；如今她尋找祂，竟尋不見；呼叫祂，祂卻不回答。"},{"type":"section-heading","text":"五　女子受傷"},{"type":"paragraph","text":"『城中遊行看守的人遇見我，打了我，傷了我；看守城牆的人奪去我的帕子。』（7。）那些為神的子民儆醒的人，（來十三17，）因為不知道她的難處，就打了她，傷了她，以為她會因受擊打得著幫助。看守神子民的人奪去她的帕子，就是她的遮蔽，公開的羞辱她。有時候我們以為，我們能藉著責備別人來幫助他們。然而，這沒有幫助他們，反而傷了他們。"}]};
const findOfficialOriginalNotes=[{"chapter":3,"verse":1,"note":1,"source":"https://recoveryversion.com.tw/verse/22/3#verse-1","text":"當她仍然在內顧自己的下沉光景中，她尋找她的良人，卻尋不見。","sourceCode":"3_1"},{"chapter":3,"verse":2,"note":1,"source":"https://recoveryversion.com.tw/verse/22/3#verse-2","text":"至終，基督的佳偶別無選擇，只得答應基督的呼召；她決定從內顧自己的光景中起來，用天上耶路撒冷（這裏由地上的耶路撒冷城所豫表—來十二22）的方式（街道和寬闊處，）尋找她的良人。","sourceCode":"3_2"},{"chapter":3,"verse":3,"note":1,"source":"https://recoveryversion.com.tw/verse/22/3#verse-3","text":"看守的人，表徵那些用天上耶路撒冷的方式，在屬靈上為神的子民儆醒的人。（來十三17。）","sourceCode":"3_3"},{"chapter":3,"verse":4,"note":1,"source":"https://recoveryversion.com.tw/verse/22/3#verse-4","text":"她遇見她的良人後，就拉住祂，不讓祂走，直到領祂進入自己所藉以重生之恩典的靈（母家與內室）裏，而有隱密的交通。她出生於母家，成孕於母親的內室。母親就是恩典，（加四26，31與31註1，）母親的內室表徵那出於父並產生恩典的愛。（弗二4～5。）那靈將神的愛，並將基督的恩帶給我們；（林後十三14與註1一段、二段；）因此，那靈稱為恩典的靈。（來十29。）雖然基督的佳偶落到內顧自己的光景中，但有一天她醒悟過來，領悟自己雖是罪人，卻藉恩典得救。（弗二8。）這使她得著復甦。","sourceCode":"3_4"},{"chapter":5,"verse":2,"note":1,"source":"https://recoveryversion.com.tw/verse/22/5#verse-2","text":"這裏佳偶領悟她的舊人，就是外面的人，已經釘了十字架（我身睡臥—羅六6，）而她的新人，就是裏面的人，乃是活著的（我心卻醒—林後四16。）她聽見她的良人敲門，要她給祂開門，這時良人題醒她，良人被釘十字架前，夜裏在客西馬尼園所受的苦（祂的頭滿了露水，祂的頭髮有夜露滴落。）","sourceCode":"5_2"},{"chapter":5,"verse":3,"note":1,"source":"https://recoveryversion.com.tw/verse/22/5#verse-3","text":"她藉著十字架的對付，既已脫去了從前舊人（弗四22，西三9）的生活樣式（衣裳，）怎能再穿上呢？這需要她的良人再受釘十字架的苦。她既已蒙主救贖的血（約壹一7）洗淨（洗了，）怎能再玷污自己呢？這需要良人再受死的苦。這些是她拒絕良人呼召的原因。","sourceCode":"5_3"},{"chapter":5,"verse":4,"note":1,"source":"https://recoveryversion.com.tw/verse/22/5#verse-4","text":"她的良人從狹小的門孔裏，給她看見祂有釘痕的手，以致她動了心腸。這裏基督有釘痕的手題醒她，祂為她釘了十字架。","sourceCode":"5_4"},{"chapter":5,"verse":8,"note":1,"source":"https://recoveryversion.com.tw/verse/22/5#verse-8","text":"這指明尋求者失敗的感覺是如此的深，以致覺得連比她年幼的信徒（耶路撒冷的眾女子）都能幫助她。她囑咐她們要告訴她的良人，她因愛成病，她認為她的良人會稍微關心她對祂的愛。","sourceCode":"5_8"}];
const belongOfficialLifeStudy=[{"lesson":3,"section":"IV.1","verse":"2:16","url":"https://line.twgbr.org/life-study/22_3.html","blocks":[{"type":"section-heading","text":"一　她知道基督屬她，她也屬基督，但基督並沒有與她同在"},{"type":"paragraph","text":"『我的良人屬我，我也屬他；他在百合花中牧放群羊。』（16。）她照著自己的感覺，知道基督屬她，她也屬基督，但基督並沒有與她同在，而是在餧養祂純潔、信靠的跟從者（在百合花中放牧群羊）。這時她與基督不是一的了。"}]},{"lesson":6,"section":"I.10.2","verse":"6:3","url":"https://line.twgbr.org/life-study/22_6.html","blocks":[{"type":"section-heading","text":"２　告訴她們，她屬她的良人"},{"type":"paragraph","text":"『我屬我的良人，我的良人也屬我；他在百合花中牧放群羊。』（3。）女子照著自己的信心告訴她們，她屬她的良人，她的良人也屬她，並且告訴她們，她的良人在餧養純潔並信靠祂的人。她這裡的話指明，她如今比她在二章十六節說話時，生命更為成熟。"}]},{"lesson":8,"section":"II.2","verse":"7:10b","url":"https://line.twgbr.org/life-study/22_8.html","blocks":[{"type":"section-heading","text":"二　她承認自己是屬於良人，為著滿足祂的願望"},{"type":"paragraph","text":"『我屬我的良人，他也戀慕我。』（10下。）這裡她承認自己是屬於良人，為著滿足祂的願望。"}]}];
const belongOfficialOriginalNotes=[{"chapter":2,"verse":16,"note":"1","source":"https://recoveryversion.com.tw/verse/22/2#verse-16","text":"這裏基督的佳偶照著內裏的感覺，知道基督屬她，她也屬基督，但基督並沒有與她同在，乃是離開她去餧養祂純潔、信靠的跟從者（在百合花中牧放群羊。）這時佳偶與基督不是一，乃是分開的。她與基督之間有矛盾；佳偶只顧到自己的滿足，沒有顧到基督的旨意、目的或目標。","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":6,"verse":3,"note":"1","source":"https://recoveryversion.com.tw/verse/22/6#verse-3","text":"佳偶照著自己的信心告訴眾女子，她屬她的良人，她的良人也屬她；並且告訴她們，她的良人現今在餧養那些純潔並信靠祂的人（百合花。）她如今比她在二16說同樣的話時，生命更為成熟。（見二16註。）","correspondingLife":"https://line.twgbr.org/life-study/22_6.html"}];
// Determine disclosure availability from the same source records and match fields as the renderer.
const gardenOfficialOriginalNotes=[{"chapter":4,"verse":12,"note":"2","source":"https://recoveryversion.com.tw/verse/22/4#verse-12","text":"藉著她在基督的升天裏生活，在復活裏作新造，使她在生命裏長大，並藉著生命而被變化，基督這變化過的新婦就在基督生命的豐富裏成熟，使她成為四樣事物：滿足基督的園子；（四12～五1，六2～3；）神的居所及其保障；（六4上；）天上的光體作宇宙的光；（六10上；）以及威武的軍隊，就是團體的得勝者—書拉密女。（六4下，10下，13與註。）這裏的園子是關鎖的，其中有禁閉的井和封閉的泉，作基督私有的享受；這指明我們這些有心尋求基督的信徒，在經歷基督的事上，必須有一些私下、隱藏、禁閉、封閉、只為著基督的東西。井是生命的靈，在啟二二1顯為生命水的河。泉是井的源頭，就是神的寶座。","correspondingLife":"https://line.twgbr.org/life-study/22_4.html"},{"chapter":4,"verse":13,"note":"1","source":"https://recoveryversion.com.tw/verse/22/4#verse-13","text":"希伯來文， pardes， 帕底斯，意，封閉的園子；樂園（paradise）為其近似辭。在基督對佳偶的享受裏，她是關鎖的園，生長各種不同顏色的植物，作內裏生命不同的彰顯，也生長許多不同香味的植物，作成熟生命豐富的彰顯。（13～14。）這成了佳偶對主所顯的美麗。現今基督的佳偶在生命上是豐富的，產生果子滋養並復甦人，發出甜美的香氣，並展現美麗的色彩，作基督的享受。","correspondingLife":"https://line.twgbr.org/life-study/22_4.html"},{"chapter":4,"verse":15,"note":"1","source":"https://recoveryversion.com.tw/verse/22/4#verse-15","text":"園中的泉，以及賜生命之靈活水的井，（約七38～39，）乃是從復活與升天生命（利巴嫩）流下來的溪水。泉和井從得勝者流出來，從他們的所是和他們的所在流出來。","correspondingLife":"https://line.twgbr.org/life-study/22_4.html"},{"chapter":4,"verse":16,"note":"1","source":"https://recoveryversion.com.tw/verse/22/4#verse-16","text":"基督的佳偶要艱難的環境（北風）和美好的環境（南風，）都作工在她這園子，好使其中的香氣散發出來。她求她的良人進到她這園子裏，享受其佳美的果子。","correspondingLife":"https://line.twgbr.org/life-study/22_4.html"},{"chapter":5,"verse":1,"note":"2","source":"https://recoveryversion.com.tw/verse/22/5#verse-1","text":"這裏新郎基督（就是神聖三一裏的子）回應，並且邀請祂親愛的“朋友們，”就是父神和靈神，與祂一同享受祂的園子，就是祂的佳偶。不僅如此，祂也下到香花畦，在眾園（佳偶和其他愛基督的人）中牧放群羊，採百合花。（六2。）","correspondingLife":"https://line.twgbr.org/life-study/22_4.html"},{"chapter":6,"verse":2,"note":"1","source":"https://recoveryversion.com.tw/verse/22/6#verse-2","text":"在尋求別人幫助之後，她知道她的良人乃是在她這作主園子者裏面，也是在那作主香花畦者，就是所有別的信徒裏面，在她和別的信徒（主的眾園子）裏牧放群羊，並聚集純潔信靠的人（百合花。）基督的園子乃是在我們靈裏。我們若活在靈裏，我們的靈就成為園子，長出一切美麗、屬靈、神聖並屬天的事物；這些對祂乃是甘甜的。","correspondingLife":"https://line.twgbr.org/life-study/22_6.html"}];
const gardenOfficialLifeStudy=[{"lesson":4,"section":"II.3.3","verse":"4:12-15","url":"https://line.twgbr.org/life-study/22_4.html","blocks":[{"type":"section-heading","text":"３　祂看她是關鎖的園，禁閉的井，封閉的泉源"},{"type":"paragraph","text":"『我妹子，我新婦，乃是關鎖的園，禁閉的井，封閉的泉源。』（12。）主看她不是敞開、公開的，乃是關鎖的園，禁閉的井，封閉的泉源。"},{"type":"subheading","text":"ａ　關鎖的園，生長各種不同顏色、不同香味的植物"},{"type":"paragraph","text":"『你所種的是石榴的果園，有上好的果子，並有鳳仙花和哪噠樹；有哪噠和番紅花，菖蒲和肉桂，並各樣乳香木，沒藥和沉香，並一切主要的香品。』（13～14。）在主對她的享受裡，她是關鎖的園，生長各種不同顏色的植物，作內裡生命不同的彰顯，也生長許多不同香味的植物，作成熟生命豐富的彰顯。"},{"type":"subheading","text":"ｂ　園中封閉的泉源和禁閉的井，湧流如同活水井"},{"type":"paragraph","text":"『你是園中的泉，活水的井，從利巴嫩流下來的溪水。』（15。）祂看她是園中封閉的泉源和禁閉的井，湧流如同賜生命之靈的活水井，也如同復活生命的溪水。"}]},{"lesson":4,"section":"III.1-2","verse":"4:16-5:1","url":"https://line.twgbr.org/life-study/22_4.html","blocks":[{"type":"section-heading","text":"一　新婦的回答"},{"type":"paragraph","text":"十六節是新婦的回答：『北風阿，興起；南風阿，吹來！吹在我的園內，使其中的香氣發出來；願我的良人進入自己園裡，喫他最佳的果子。』她要艱難的環境（北風）和美好的環境（南風）都在她這園子裡作工，好使其中的香氣散佈。她求她的良人進到她這園子裡，享受其最佳的果子。我們都該看自己是基督的園子，生產果子給祂享受。"},{"type":"section-heading","text":"二　良人的答應"},{"type":"paragraph","text":"『我妹子，我新婦，我進了我的園中，採了我的沒藥和香料，喫了我的蜜房和蜂蜜，喝了我的酒和奶。朋友們，請喫，親愛的，請喝，且多多的喝。』（五1。）這裡良人答應，也邀請祂親愛的『朋友們』，就是三一神，來喫喝，且多多的喝，與祂一同享受她。"}]},{"lesson":6,"section":"I.10.1","verse":"6:2","url":"https://line.twgbr.org/life-study/22_6.html","blocks":[{"type":"section-heading","text":"１　知道她的良人乃是在她這作主園子者裡面"},{"type":"paragraph","text":"『我的良人下到自己的園中，下到香花畦，在眾園內牧養群羊，採百合花。』（2。）女子在尋求別人幫助之後，知道她的良人乃是在她這作主園子者裡面，也是在那作主香花畦者，就是所有別的信徒裡面，在她和別的信徒，就是主的眾園內牧養，並聚集純潔信靠的人。"},{"type":"paragraph","text":"基督的園子乃是在我們的靈裡。在我們的靈裡，我們生長一切美麗、屬靈、神聖、並屬天的事物，這些對祂是甘甜的。我們惟有活在我們的靈裡，纔有可能這樣發生。信徒最寶貴的事就是活在靈裡。我們若活在我們的靈裡，我們的靈就成為園子。主在餧養、牧養、並牧放我們，使我們生長各種香料和香品，以滿足祂。"}]}];
const scentOfficialLifeStudy={"lesson":2,"section":"III.5","verse":"1:13-14; focus 1:13","url":"https://line.twgbr.org/life-study/22_2.html","blocks":[{"type":"section-heading","text":"五　她私下的懷抱著愛和信，享受祂的死﹔她也公開的在那作救贖泉源之基督的眾召會中，享受祂的復活"},{"type":"paragraph","text":"『我以我的良人為一袋沒藥，夜裡藏在我胸懷間。我以我的良人為一束鳳仙花，在隱基底的葡萄園中。』（歌一13～14。）在這兩節裡我們看見，她私下的（夜裡）懷抱著愛和信（胸懷－提前一14，帖前五8），享受祂的死（一袋沒藥）。每個愛基督的人都滿了信和愛，並用信和愛懷抱祂。不但如此，她也公開的在那作救贖泉源（隱基底－『羔羊的泉源』）之基督的眾召會（葡萄園）中，享受基督的復活（一束鳳仙花）。在眾召會中，基督生長如成束的鳳仙花。在眾召會中也有救贖的泉源。召會不斷被基督救贖的泉源所滋潤。由此我們看見，我們屬靈生活的主要部分與召會生活有關。"}]};
const callOfficialOriginalNotes=[{"chapter":2,"verse":8,"note":"1","source":"https://recoveryversion.com.tw/verse/22/2#verse-8","text":"這個躥越表徵基督勝過艱難和攔阻（由山與嶺所表徵）的能力。基督好像羚羊和小牡鹿，（9，）表徵祂的能力乃是復活的大能。（見詩二二標題註。）","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":2,"verse":10,"note":"1","source":"https://recoveryversion.com.tw/verse/22/2#verse-10","text":"指明基督的佳偶在與祂的交通中沒有回應祂，使基督必須再向她說話。（參8上。）","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":2,"verse":10,"note":"2","source":"https://recoveryversion.com.tw/verse/22/2#verse-10","text":"因著佳偶的己和內顧自己，她的光景是下沉的。因此基督在對她的珍賞中，鼓勵她起來，從自己下沉的光景裏出來，與祂同在。","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":2,"verse":13,"note":"1","source":"https://recoveryversion.com.tw/verse/22/2#verse-13","text":"這重複的話（參10）指明，基督熱切的要祂的佳偶從內顧自己的光景出來，與祂同在。見10註2。","correspondingLife":"https://line.twgbr.org/life-study/22_3.html"},{"chapter":8,"verse":13,"note":"1","source":"https://recoveryversion.com.tw/verse/22/8#verse-13","text":"基督的佳偶求祂這位住在作祂園子之信徒裏面的，使她同伴聽見祂聲音時，她也得聽見。這指明我們這些愛基督的人，為我們的良人基督工作時，該與祂交通。我們與祂同工時，需要維持我們與祂的交通，一直聽祂。（參路十38～42與42註1。）","correspondingLife":"https://line.twgbr.org/life-study/22_9.html"},{"chapter":8,"verse":14,"note":"1","source":"https://recoveryversion.com.tw/verse/22/8#verse-14","text":"作為這卷詩意之書的結語，基督的佳偶禱告，求祂在復活的大能（羚羊和小牡鹿）裏快快回來，設立那要充滿全地，祂甘甜美麗的國（香草山。）（啟十一15，但二35。）這樣的禱告描繪基督這位新郎和祂的佳偶新婦之間，在新婚之愛裏的聯結與交通；這正如約翰這位愛基督者的禱告（作為聖經的結語）一樣，乃是啟示神關於祂神聖之愛裏基督與召會的永遠經綸。（啟二二20。）","correspondingLife":"https://line.twgbr.org/life-study/22_9.html"}];
const callOfficialLifeStudy=[{"lesson":3,"section":"I;II.3-6;III.1","verse":"2:8-14 selected related sections","url":"https://line.twgbr.org/life-study/22_3.html","blocks":[{"type":"section-heading","text":"壹　藉著基督的交通，憑祂復活的大能"},{"type":"paragraph","text":"基督的佳偶蒙呼召，藉著與十字架的合一，藉著基督的交通，憑祂復活的大能，得拯救脫離己。（歌二8～9。）"},{"type":"subheading","text":"一　祂躥山越嶺而來"},{"type":"paragraph","text":"『聽阿，是我良人的聲音。看哪，他躥山越嶺而來。』（8。）這個躥越表徵基督勝過艱難和攔阻的能力。祂這在復活裡的一位，的確有路勝過艱難和攔阻。阻礙我們與基督交通的一切難處，都來自我們這邊。許多『山』和『嶺』阻撓我們來到祂面前，但祂從來不受阻撓，因為祂能『躥』、『越』。"},{"type":"paragraph","text":"我們如何能到磐石穴，到陡巖的隱密處？我們沒有力量這樣作。我們能上十字架，惟一的路是藉著祂復活的大能。（腓三10。）所以，基督在復活的大能中臨到自我滿足的尋求者。"},{"type":"subheading","text":"二　祂好像羚羊，或像小牡鹿"},{"type":"paragraph","text":"『我的良人好像羚羊，或像小牡鹿。』（歌二9上。）詩篇二十二篇篇題的朝鹿這辭，與復活有關，表徵在復活裡的基督。基督好像小牡鹿，表徵祂的能力乃是復活的大能。"},{"type":"subheading","text":"三　祂站在『我們牆壁』後"},{"type":"paragraph","text":"『祂站在我們牆壁後。』（歌二9中。）祂站在『我們牆壁』後，表徵佳偶往自己裡面看，在她的己裡產生問題，使她與祂隔開。"},{"type":"subheading","text":"四　祂從窗戶往裡觀看，從窗櫺往裡注視"},{"type":"paragraph","text":"『從窗戶往裡觀看，從窗櫺往裡注視。』（9下。）窗戶和窗櫺表徵神所設立的開口，使祂能與她交通、來往。無論我們多想把自己隱密的藏起來，基督還是有一扇窗戶，能讓祂往裡觀看。因為人成了墮落的，神似乎無法摸著人，或與人有交通。但人的良心是有窗櫺的窗戶，是敞開的，給神進來接觸墮落的人。我們出去傳福音時，該記住這點。我們傳福音時，需要學習如何摸著別人的良心。"},{"type":"section-heading","text":"三　基督要她從自己下沉的光景裡出來，與基督同在"},{"type":"paragraph","text":"『我的美人，與我同去，』（10下，）這話指明基督在對她的珍賞中，要她從自己下沉的光景裡出來，與基督同在。這是鼓勵的話。"},{"type":"subheading","text":"四　沉睡和試煉的時候已經過去"},{"type":"paragraph","text":"『冬天已經過去，雨水也止住過去了。』（11。）這指明沉睡（冬天）和試煉（雨水）的時候已經過去，春天（復活）已經來到。"},{"type":"subheading","text":"五　基督復活繁茂的豐富"},{"type":"paragraph","text":"『地上百花開放；百鳥鳴叫的時候已經來到，斑鳩的聲音在我們境內也聽見了。無花果樹的果子漸漸成熟，葡萄樹開花放香。』（12～13上。）這裡『百花』、『百鳥鳴叫』、『斑鳩的聲音』、『開花』、『放香』，指明基督復活繁茂的豐富。這一切都是復活的表徵。我們歌唱，就在復活裡。每當我們閉口的時候，我們就在冬天。"},{"type":"subheading","text":"六　基督熱切要祂的佳偶不再往她裡面看，而與祂同在"},{"type":"paragraph","text":"『起來，我的佳偶，我的美人，與我同去。』（13下。）這重複的話指明，基督熱切要祂的佳偶不再往自己裡面看，而與基督同在。然而，人不容易從『往自己裡面看』出來。要幫助往自己裡面看的弟兄或姊妹，非常困難。有時候這樣的人需要一年或更久，纔能得著幫助，不再往自己裡面看。"},{"type":"section-heading","text":"一　基督要在祂的佳偶與十字架的合一裡，得見她秀麗的面貌，並得聽她甜美的聲音"},{"type":"paragraph","text":"『我的鴿子阿，在磐石穴中，在陡巖的隱密處，求你容我得見你的面貌，得聽你的聲音；因為你的聲音甜美，你的面貌秀麗。』（14。）這裡基督看她是祂純一的佳偶（我的鴿子），基督要在祂的佳偶與十字架的合一併聯結裡（磐石穴和陡巖的隱密處），得見她秀麗的面貌，並得聽她甜美的聲音。這裡我們看見基督呼召祂的佳偶與十字架成為一。關於十字架的這點，在得拯救脫離己這段，乃是中心著重點。"},{"type":"paragraph","text":"我若是佳偶，我也許會說，『我的良人，我無法到達磐石穴中。穴太高，路太崎嶇。我沒有足彀的能力往那裡去。』但這裡基督向祂的佳偶指明，藉著祂復活的大能，她就能進入十字架的經歷。"},{"type":"paragraph","text":"客觀的十字架必須成為我們主觀的經歷。我們需要進入十字架裡面，十字架也必須進入我們裡面。這樣我們與十字架就成為一。我們與十字架的合一，乃是我們的拯救。得拯救脫離己，意思是藉著與十字架成為一，得救脫離己。我們每天都該藉著基督復活的大能，模成祂的死。（腓三10。）沒有與十字架的合一，我們就無法得拯救脫離己。我寶貴一首詩歌的副歌說，『因此求主藉十字架，治死我的魂生命；使我願出重大代價，來滿受主的聖靈。』（詩歌第二二七首。）我們需要願意付代價，進入對十字架主觀的經歷。"}]},{"lesson":9,"section":"III.8-9","verse":"8:13-14","url":"https://line.twgbr.org/life-study/22_9.html","blocks":[{"type":"section-heading","text":"八　佳偶求良人使她也得聽見祂的聲音"},{"type":"paragraph","text":"雅歌八章十三節說，『你這住在園中的阿，我的同伴都聽你的聲音；求你使我也得聽見。』良人的佳偶求祂這住在作祂園子之信徒裡面的一位，使她同伴聽見祂聲音時，她也得聽見。這指明我們這些愛基督，在外面彰顯祂作我們生活的人，為那住在我們裡面，在內裡作我們生命的良人所作的工作中，該在祂的說話中與祂交通。我們與祂同工時，需要維持我們與祂的交通，一直聽祂。"},{"type":"section-heading","text":"九　佳偶祈求祂在復活的大能裡快快回來，設立祂甘甜美麗的國"},{"type":"paragraph","text":"『我的良人哪，求你快來，如羚羊或小牡鹿在香草山上。』（14。）她良人的佳偶祈求祂在復活的大能裡快快回來，設立那要充滿全地，祂甘甜美麗的國。（啟十一15，但二35。）這裡我們該留意，這位佳偶的禱告，是這卷詩意之書的結語，描繪出新郎基督和祂的佳偶新婦之間，在新婚之愛裡的聯結與交通；這正如約翰這位愛基督者的禱告，乃是整本聖經（啟示神關於祂神聖之愛裡基督與召會的永遠經綸）的結語（啟二二20）一樣。"}]}];
function crossHasInlineOriginal(r){
 const sourceKeys=new Set((r.study?.interpretations||[]).flatMap(([,copy,sources])=>sources.map(([,source])=>source)));
 const has=(records,key)=>records.some(record=>sourceKeys.has(record[key]));
 if(r.id==='wait')return has(waitOfficialOriginalNotes,'source')||has(waitOfficialLifeStudy,'url');
 if(r.id==='vineyards')return has(vineyardOfficialOriginalNotes,'correspondingLife')||has(vineyardOfficialLifeStudy,'url');
 if(r.id==='find')return has(findOfficialOriginalNotes,'sourceCode')||sourceKeys.has(findOfficialLifeStudy.url);
 if(r.id==='belong')return has(belongOfficialOriginalNotes,'correspondingLife')||has(belongOfficialLifeStudy,'url');
 if(r.id==='garden')return has(gardenOfficialOriginalNotes,'correspondingLife')||has(gardenOfficialLifeStudy,'url');
 if(r.id==='scent')return sourceKeys.has(scentOfficialLifeStudy.url);
 if(r.id==='call')return has(callOfficialOriginalNotes,'correspondingLife')||has(callOfficialLifeStudy,'url');
 return false;
}
function renderCrossStudy(e,r){
 const study=r.study,prefs=crossStudyPresentation[r.id]||{},pair=h('div',null,'look-diff');
 const minSize=study.stages.length===3?'13.5rem':'20rem';
 pair.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,'+minSize+'),1fr))';
 e.append(h('p',r.lead),h('h3',r.id==='find'?'先看兩段經文的順序':'先讀對照經節'));
 if(prefs.introduction)e.append(h('p',prefs.introduction,'muted'));
 for(const [label,start,end] of study.stages){
  const part=h('div');part.style.minWidth='0';part.append(h('h4',label));
  for(const [ref,note] of r.notes.slice(start,end)){
   const [c,v]=ref.split(':'),key='Song.'+c+'.'+v;part.append(h('p',note),verses([key]));
  }
  pair.append(part);
 }
 e.append(pair);
 if(prefs.terms)e.append(h('p',prefs.terms,'muted'));
 for(const [i,[caption,href]] of (prefs.paths||[]).entries()){
  if(i)e.append(document.createTextNode('　'));
  e.append(link(caption,href));
 }
 e.append(h('h3',crossHasInlineOriginal(r)?'註解與書報（原文可展開）':'再讀註解與書報摘要'),h('p',r.id==='wait'?'以下保留原有摘要與出處。三處恢復本原註與三處書報指定段落原文已收錄，可逐段展開。':r.id==='vineyards'?'以下保留原有摘要與出處。既定三處書報原段已收錄；本卡新增三處必要恢復本官版原註來源及原文，可逐項展開。歌 1:6 註1 與本類主題無關，歌 8:12 官版無數字註號；紙本印次未證。':r.id==='find'?'以下保留原有摘要與出處。既定八處恢復本官版原註與書報相關段落原文已收錄，可逐項展開。歌 5:5 註1 轉讀沒藥詞卡；歌 3:5 另在等待卡，不重複刊載。歌 5:6–7 官版無數字註號（紙本印次未證）。':r.id==='belong'?'以下保留原有摘要與出處。三處既定書報相關段落原文已收錄，並新增兩處必要恢復本官版原註來源及原文，可逐項展開。歌 7:10 官版無數字註號（僅串珠 a；紙本印次未證）。':r.id==='garden'?'已收錄既有兩處生命讀經來源的相關段落，以及新增六則有關的恢復本原註，可分開展讀。歌 4:12、5:1 的註 1 僅指向其他註解，未重刊；4:14 官版僅有串珠，沒有數字註號。':r.id==='scent'?'已收錄生命讀經第二篇參五的原文；其餘兩處書報與相關原註連到唯一收錄處，不重貼原文。歌 1:3 註1針對眾童女，不作香氣的註解。':r.id==='call'?'已收錄原有兩處生命讀經的指定小節，另附六則必要的恢復本原註。第三篇只取壹、貳三至六及參一的相關選節，省略處明示；雅歌 2:14 註1轉讀磐石穴唯一原註，不再次刊載。':'以下是依來源整理的摘要與出處，原註和相關書報原文尚未補齊。','muted'));
 for(const [label,copy,sources] of study.interpretations){
  const group=h('div'),citations=h('ul');
  for(const [name,source] of sources){
   const ref=h('li'),isBookReport=source.startsWith('https:'),href=isBookReport?source:'https://churchinmontereypark.org/Docs/RecoveryBible/foot/22_'+source+'.htm';
   if(r.id==='find'){
    const original=findOfficialOriginalNotes.find(n=>n.sourceCode===source);
    if(original){ref.className='find-official-note-source';ref.append(link('《恢復本》雅歌 '+original.chapter+':'+original.verse+'（點開註1；外部：出版方官版）',original.source));citations.append(ref);continue;}
   }
   if(r.id==='find'&&source==='5_5'){
    ref.className='find-myrrh-original-transfer';ref.append(link('雅歌 5:5 註1（原來來源位轉讀沒藥詞卡原註）','./study.html#words.myrrh.Song'));citations.append(ref);continue;
   }
   if(r.id==='scent'&&source==='https://line.twgbr.org/life-study/22_4.html'){ref.className='scent-original-source-transfer';ref.append(link(name+'（轉讀園子：貳三3a 原文）','#cross.garden~ls4-3a'));citations.append(ref);continue;}
   if(r.id==='scent'&&source==='https://line.twgbr.org/life-study/22_8.html'){ref.className='scent-original-source-transfer';ref.append(link(name+'（轉讀風茄：貳五首段原文）','#words.mandrake~ls8-5'));citations.append(ref);continue;}
   ref.append(link(name.replace(/（Monterey Park 召會轉載）$/,'')+(isBookReport?'（外部：臺灣福音書房）':'（外部：Monterey Park 召會轉載）'),href));citations.append(ref);
  }
  if(r.id==='vineyards'){
   const addedNotes=vineyardOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife));
   citations.prepend(...addedNotes.map(n=>{const item=h('li',null,'vineyard-added-note-source');item.append(link('新增來源｜《恢復本》雅歌 '+n.chapter+':'+n.verse+'（點開註1；外部：出版方官版）',n.source));return item;}));
  }
  if(r.id==='belong'){
   const addedNotes=belongOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife));
   citations.prepend(...addedNotes.map(n=>{const item=h('li',null,'belong-added-note-source');item.append(link('新增來源｜《恢復本》雅歌 '+n.chapter+':'+n.verse+'（點開註1；外部：出版方官版）',n.source));return item;}));
  }
  if(r.id==='garden'){
   const addedNotes=gardenOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife));
   citations.prepend(...addedNotes.map(n=>{const item=h('li',null,'garden-added-note-source');item.append(link('新增來源｜《恢復本》雅歌 '+n.chapter+':'+n.verse+'（點開註'+n.note+'；外部：恢復本官版）',n.source));return item;}));
  }
  if(r.id==='call'){
   const addedNotes=callOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife));
   citations.prepend(...addedNotes.map(n=>{const item=h('li',null,'call-added-note-source');item.append(link('新增來源｜《恢復本》雅歌 '+n.chapter+':'+n.verse+'（點開註'+n.note+'；外部：恢復本官版）',n.source));return item;}));
  }
  group.append(h('h4',label),h('p',copy),citations);
  if(r.id==='wait'){
   const original=waitOfficialOriginalNotes.find(n=>sources.some(([,url])=>url===n.source));
   if(original){
    const details=h('details',null,'wait-official-original');
    details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原文｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);
    quote.className='wait-official-original-text';
    quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','出處：出版方恢復本官方網頁（上方既有註 1 來源鏈結）；紙本印次未證。','muted'));
    group.append(details);
   }
   const life=waitOfficialLifeStudy.find(x=>sources.some(([,url])=>url===x.url));
   if(life){
    const sections={'IV.2':'肆二','VI':'陸','II.2':'貳二'};
    const details=h('details',null,'wait-official-life-original');
    details.dataset.lifeRef='Song.LS'+life.lesson+'.'+life.section;
    details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+sections[life.section]+'（歌 '+life.verse+'）'));
    const excerpt=h('div',null,'wait-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const block of life.blocks){
     const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';
     const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);
    }
    details.append(excerpt,h('p','出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關小節，不是全篇；紙本印次未證。','muted'));
    group.append(details);
   }
  }
  if(r.id==='vineyards'){
   for(const original of vineyardOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife))){
    const details=h('details',null,'vineyard-official-original');
    details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原文｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);quote.className='vineyard-official-original-text';quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','出處：上方新增之出版方恢復本官方網頁註1來源；紙本印次未證。','muted'));
    group.append(details);
   }
   const sections={'III.2':'參二','II.4':'貳四','III.7':'參七'};
   for(const life of vineyardOfficialLifeStudy.filter(x=>sources.some(([,url])=>url===x.url))){
    const details=h('details',null,'vineyard-official-life-original');
    details.dataset.lifeRef='Song.LS'+life.lesson+'.'+life.section;
    details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+sections[life.section]+'（歌 '+life.verse+'）'));
    const excerpt=h('div',null,'vineyard-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const block of life.blocks){
     const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';
     const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);
    }
    details.append(excerpt,h('p','出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關小節，不是全篇；紙本印次未證。','muted'));
    group.append(details);
   }
  }
  if(r.id==='find'){
   for(const original of findOfficialOriginalNotes.filter(n=>sources.some(([,source])=>source===n.sourceCode))){
    const details=h('details',null,'find-official-original');
    details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原文｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);quote.className='find-official-original-text';quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','出處：出版方恢復本官方網頁（上方原來來源位，點開註1）；紙本印次未證。','muted'));
    group.append(details);
   }
  }
  if(r.id==='find'&&sources.some(([,url])=>url===findOfficialLifeStudy.url)){
   const life=findOfficialLifeStudy,details=h('details',null,'find-official-life-original');
   details.dataset.lifeRef='Song.LS6.I.4-5';
   details.append(h('summary','原文｜《雅歌生命讀經》第6篇｜壹四、五（歌 5:6–7）'));
   const excerpt=h('div',null,'find-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
   for(const block of life.blocks){
    const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';
    const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);
   }
   details.append(excerpt,h('p','出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關小節，不是全篇；紙本印次未證。','muted'));
   group.append(details);
  }
  if(r.id==='belong'){
   const sections={'IV.1':'肆一','I.10.2':'壹十2','II.2':'貳二'};
   for(const original of belongOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife))){
    const details=h('details',null,'belong-official-original');details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原文｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);quote.className='belong-official-original-text';quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','出處：上方新增之出版方恢復本官方網頁註1來源；紙本印次未證。','muted'));group.append(details);
   }
   for(const life of belongOfficialLifeStudy.filter(x=>sources.some(([,url])=>url===x.url))){
    const details=h('details',null,'belong-official-life-original');details.dataset.lifeRef='Song.LS'+life.lesson+'.'+life.section;
    details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+sections[life.section]+'（歌 '+(life.verse==='7:10b'?'7:10下':life.verse)+'）'));
    const excerpt=h('div',null,'belong-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const block of life.blocks){const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);}
    details.append(excerpt,h('p','出處：臺灣福音書房官方網頁（上方既有書報來源鏈結）；只收錄指定相關小節，不是全篇；紙本印次未證。','muted'));group.append(details);
   }
  }
  if(r.id==='garden'){
   const sections={'II.3.3':'貳三3','III.1-2':'參一、二','I.10.1':'壹十1'};
   for(const original of gardenOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife))){
    const details=h('details',null,'garden-official-original');details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原註｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);quote.className='garden-official-original-text';quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','來源：恢復本官版經節註解（紙本印次未核）。','muted'));group.append(details);
   }
   for(const life of gardenOfficialLifeStudy.filter(x=>sources.some(([,url])=>url===x.url))){
    const details=h('details',null,'garden-official-life-original');details.dataset.lifeRef='Song.LS'+life.lesson+'.'+life.section;
    details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+sections[life.section]+'（歌 '+life.verse+'）'));
    const excerpt=h('div',null,'garden-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const [index,block] of life.blocks.entries()){const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';if(life.section==='II.3.3'&&(index===2||index===3))node.dataset.lifeSubsection='Song.LS4.II.3.3a';excerpt.append(node);}
    details.append(excerpt,h('p','來源：臺灣福音書房線上《生命讀經》相關小節；紙本印次未核。','muted'));group.append(details);
   }
  }
  if(r.id==='scent'){
   if(sources.some(([,url])=>url===scentOfficialLifeStudy.url)){
    const life=scentOfficialLifeStudy,details=h('details',null,'scent-official-life-original');details.dataset.lifeRef='Song.LS2.III.5';
    details.append(h('summary','原文｜《雅歌生命讀經》第2篇｜參五（歌 1:13-14）'));
    const excerpt=h('div',null,'scent-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const block of life.blocks){const node=h(block.type==='section-heading'?'h5':'p',block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';excerpt.append(node);}
    details.append(excerpt,h('p','來源：臺灣福音書房線上《生命讀經》相關小節；紙本印次未核。','muted'));group.append(details);
   }
   const transfers=h('div',null,'scent-original-transfer');
   if(sources.some(([,url])=>url===scentOfficialLifeStudy.url))transfers.append(link('原註轉讀｜雅歌 1:13 註1','#words.myrrh.Song~myrrh-1-13'));
   if(sources.some(([,url])=>url==='https://line.twgbr.org/life-study/22_4.html'))transfers.append(link('原註轉讀｜雅歌 4:13 註1','#cross.garden~garden-4-13'),document.createTextNode(' '),link('原註轉讀｜雅歌 5:5 註1','#words.myrrh.Song~myrrh-5-5'));
   if(sources.some(([,url])=>url==='https://line.twgbr.org/life-study/22_8.html'))transfers.append(link('原註轉讀｜雅歌 7:13 註1','#words.mandrake~mandrake-7-13'));
   if(transfers.childNodes.length)group.append(transfers);
  }
  if(r.id==='call'){
   for(const original of callOfficialOriginalNotes.filter(n=>sources.some(([,url])=>url===n.correspondingLife))){
    const details=h('details',null,'call-official-original');details.dataset.originalRef='Song.'+original.chapter+'.'+original.verse+'.note'+original.note;
    details.append(h('summary','原註｜《恢復本》雅歌 '+original.chapter+':'+original.verse+' 註 '+original.note));
    const quote=h('p',original.text);quote.className='call-official-original-text';quote.style.whiteSpace='pre-wrap';quote.style.overflowWrap='anywhere';quote.style.minWidth='0';
    details.append(quote,h('p','來源：恢復本官版經節註解（紙本印次未核）。','muted'));group.append(details);
   }
   for(const life of callOfficialLifeStudy.filter(x=>sources.some(([,url])=>url===x.url))){
    const details=h('details',null,'call-official-life-original');details.dataset.lifeRef='Song.LS'+life.lesson+'.'+life.section;
    const label=life.lesson===3?'壹、貳三至六、參一（歌 2:8-14 相關選節）':'參八、九（歌 8:13-14）';
    details.append(h('summary','原文｜《雅歌生命讀經》第'+life.lesson+'篇｜'+label));
    const excerpt=h('div',null,'call-official-life-blocks');excerpt.style.minWidth='0';excerpt.style.maxWidth='100%';excerpt.style.overflowWrap='anywhere';
    for(const [index,block] of life.blocks.entries()){
     if(life.lesson===3&&index===11)excerpt.append(h('p','〔此處略去貳一、二，以下接貳三。〕','muted call-excerpt-omission'));
     if(life.lesson===3&&index===19)excerpt.append(h('p','〔此處略去參的總綱及引言，以下接參一。〕','muted call-excerpt-omission'));
     const tag=block.type==='section-heading'?'h5':block.type==='subheading'?'h6':'p';const node=h(tag,block.text);node.dataset.originalBlockType=block.type;node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';if(life.lesson===3&&index>=19)node.dataset.lifeSubsection='Song.LS3.III.1';if(life.lesson===3&&(index===9||index===10))node.dataset.lifeSubsection='Song.LS3.I.4';excerpt.append(node);
    }
    details.append(excerpt,h('p','來源：臺灣福音書房線上《生命讀經》指定相關小節；紙本印次未核。','muted'));group.append(details);
   }
   if(sources.some(([,url])=>url==='https://line.twgbr.org/life-study/22_3.html'))group.append(link('原註轉讀｜雅歌 2:14 註1（磐石穴）','#words.cleft~cleft-2-14'));
  }
  e.append(group);
 }
 e.append(h('h3',prefs.answerHeading||'對照結論'),h('p',study.answer),
  actions('cross.'+r.id,r.title,'./study.html#cross.'+r.id),link('看全部對讀線索','#cross'));
}
function cross(slug){
 section('跨章對讀','目前收錄《雅歌》。對照同一句話或意象在不同章出現時，前後的情境有什麼變化。');
 const route=window.SongCross.find(r=>r.id===slug);const set=route?[route]:window.SongCross;
 for(const r of set){const e=card();e.append(h('h2',r.title));
  if(!route){e.append(h('p',r.lead||r.notes.map(x=>x[0]).join('、'),'muted'),link(crossHasInlineOriginal(r)?'查看對讀・原文可展開':'查看對讀','#cross.'+r.id));}
  else if(r.study){renderCrossStudy(e,r);}
  else{for(const [ref,note] of r.notes){const [c,v]=ref.split(':'),key='Song.'+c+'.'+v;e.append(h('p',note),verses([key]),link('回到雅歌 '+ref+' 的圖讀',hrefRef(key)));}e.append(actions('cross.'+r.id,r.title,'./study.html#cross.'+r.id),link('看全部對讀線索','#cross'));}
  if(route){const related=crossWords(r);if(related.length)e.append(h('h3','相關詞卡'),pill(related.map(row=>['詞卡｜'+row[1],wordRoute(row[0],wordOccurrences[row[0]]?'Song':null)])));}
  view.append(e);
 }
}
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[\p{P}\p{S}\s]/gu,'');
const trimQ=s=>norm(s).replace(/^(我想知道|請問|哪一節提到|哪一節|聖經哪裡說|聖經有說|為什麼|為甚麼|為何)/,'').replace(/(呢|嗎|呀|為什麼|為甚麼|怎麼辦)$/,'');
function similarity(q,k){const a=norm(k);if(!a||!q)return 0;if(q===a)return 100;if(a.includes(q))return 80+Math.min(q.length,10);if(a.length>=2&&q.includes(a))return 46+Math.min(a.length,20);if(a.length>=3&&q.length>=4){let sc=0;for(let i=0;i<q.length-1;i++)if(a.includes(q.slice(i,i+2)))sc+=1;if(sc>=2)return Math.min(40,sc*7);}return 0;}
function searchRows(q){
 let list=[];
 const add=(o,terms)=>{const rank=Math.max(...terms.map(s=>Math.max(similarity(norm(q),s),similarity(trimQ(q),s))));if(rank>0)list.push([rank,o]);};
 const refs=Object.keys(data.text);
 for(const {jacob,rows} of studyRoads)for(const r of rows){const k=numKey(r,r.verses[0]);add({title:refTitle(k)+'｜'+r.title,href:hrefRef(k),copy:r.detail,extra:[jacob?'到雅各旅程':'到亞伯拉罕旅程',journeyHash(r.id,jacob)]},[r.title,...r.aliases,r.ref]);}
 for(const w of cardSet){if(wordOccurrences[w[0]]){add({title:'詞卡｜'+w[1],href:wordRoute(w[0]),copy:w[2]},[w[1],...w[5].split(' ')]);continue;}const k=typeof w[3]==='number'?'Song.'+w[3]+'.'+w[4]:w[3];add({title:refTitle(k)+'｜'+w[1],href:hrefRef(k),copy:w[2],extra:['看詞卡','#words.'+w[0]]},[w[1],...w[5].split(' ')]);}
 for(const r of window.SongCross){const k='Song.'+r.notes[0][0].replace(':','.');add({title:refTitle(k)+'｜'+r.title,href:hrefRef(k),copy:r.notes[0][1],extra:['查看跨章對讀','#cross.'+r.id]},[r.title,...r.notes.map(n=>n[1])]);}
 add({title:callLordTitle,href:'#theme.'+callLordSlug,copy:'人的靈與主聯結，讀經認識呼求主名及每日操練。'},[callLordTitle,'初信 調和的靈 呼求主名 呼求主耶穌 操練禱告']);
 add({title:salvationTitle,href:'#theme.'+salvationSlug,copy:'羅馬書5:10的兩面，法理五項、生機八項與生活操練。'},[salvationTitle,'初信 法理 救贖 生機 拯救 完整救恩 羅馬書 和好 重生 生命長大']);
 add({title:'雅歌｜'+songSixTitle,href:'#theme.'+songSixSlug,copy:'整卷雅歌的六階段、生命變化與相關書報。'},[songSixTitle,'雅歌 六階段 佳偶 變化 書拉密女 華轎 園子 幔內 同工 被提']);
 for(const m of motifs){const k=m.readings[0].refs[0],target='#theme.'+m.slug;add({title:refTitle(k)+'｜'+m.title,href:target,copy:m.intro},[m.title,...m.aliases.split(' ')]);}
 add({title:'約翰福音 6:9｜五餅二魚',href:hrefRef('John.6.9'),copy:'誰帶來餅和魚？四卷福音書記了哪些不同細節？',extra:['看四卷對照','#compare.john']},['五餅二魚','五饼二鱼','誰帶來五餅二魚','分餅']);
 add({title:'出埃及記 26:33｜會幕的幔子',href:hrefRef('Exod.26.33'),copy:'幔子隔開聖所和至聖所，和入口的門簾不同。',extra:['看會幕四站','#tabernacle.veil']},['會幕','幔子隔開哪兩個空間','為什麼會幕裡有一道幔子','為甚麼會幕有幔子']);
 for(const k of refs)add({title:refTitle(k),href:hrefRef(k),copy:txt(k)},[refTitle(k),txt(k)]);
 for(const r of paulStations){const first=paulRef(r[4][0][2]);add({title:'保羅｜'+r[1]+'：'+r[2],href:paulHash(r[0]),copy:first.label},['保羅',r[1],r[2],...r[4].map(e=>e[0])]);}
 C.forEach((ch,c)=>ch.forEach((r,v)=>{const k='Song.'+(c+1)+'.'+(v+1);add({title:refTitle(k)+'｜'+r.title,href:hrefRef(k),copy:r.verse},[refTitle(k),r.title,r.verse,...r.points.map(p=>p[1])]);}));
 const used=new Set();return list.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).filter(x=>!used.has(x.href)&&used.add(x.href)).slice(0,12);
}
function search(raw){
 section('找經節','輸入經節、詞語或問題。搜尋範圍限本站已收錄的內容。');
 const box=h('form',null,'study-search'),input=h('input');box.setAttribute('role','search');input.type='search';input.required=true;input.placeholder='例如：雅歌 2:9、雅各或窗欞';input.setAttribute('aria-label','搜尋問題、經節或名詞');input.value=raw;
 const bt=h('button','搜尋');box.append(input,bt);box.addEventListener('submit',e=>{e.preventDefault();const q=endtrim(input.value);if(q)location.hash='#find.'+encodeURIComponent(q);});
 view.append(box);
 if(!raw)return;
 const list=h('ul',null,'result-list'),rows=searchRows(raw);
 rows.forEach(x=>{const li=h('li');li.append(link(x.title,x.href),h('p',x.copy));if(x.extra)li.append(link(...x.extra));list.append(li);});view.append(rows.length?list:h('p','目前沒有找到。可以試短一點的詞，例如「埃及」「米非波設」或經節「雅歌 2:9」。'));
}
const journeyPersonFor=arg=>['paul','jacob'].find(id=>arg===id||arg.startsWith(id+'.'))||'abraham';
function sameJourneyTarget(hash){
 return /^#journey(?:\.|$)/.test(hash)&&journeyPersonFor(hash.slice(9))===document.body.dataset.journeyPerson;
}
function navigateJourney(hash){
 if(hash===location.hash)return;
 if(!sameJourneyTarget(hash)){location.hash=hash;return;}
 // Avoid the browser's native anchor navigation before a station is replaced.
 window.history.pushState(window.history.state,'',hash);
 render(false);
}
view.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const a=event.target.closest('a[href^="#journey"]'),hash=a?.getAttribute('href');
 if(!hash||!sameJourneyTarget(hash))return;
 event.preventDefault();
 const fromKeyboard=event.detail===0&&document.activeElement===a;
 navigateJourney(hash);
 if(fromKeyboard)view.querySelector('a[aria-current="location"],a[aria-current="step"]')?.focus({preventScroll:true});
});
function render(scroll=true){
 const hash=location.hash.slice(1)||'find',dot=hash.indexOf('.');let mode=dot<0?hash:hash.slice(0,dot);
 let arg=dot<0?'':hash.slice(dot+1);try{arg=decodeURIComponent(arg);}catch{arg='';}
 const originalJumps={'cross.call~ls3-i-4':'[data-life-subsection="Song.LS3.I.4"]','cross.call~ls3-iii-1':'[data-life-subsection="Song.LS3.III.1"]','words.cleft~cleft-2-14':'[data-note-ref="Song.2.14.1"]','cross.garden~ls4-3a':'[data-life-subsection="Song.LS4.II.3.3a"]','cross.garden~garden-4-13':'[data-original-ref="Song.4.13.note1"]','words.mandrake~ls8-5':'[data-life-ref="Song.LS8.II.5"]','words.mandrake~mandrake-7-13':'[data-note-ref="Song.7.13.1"]','words.myrrh.Song~myrrh-1-13':'[data-note-ref="Song.1.13.1"]','words.myrrh.Song~myrrh-5-5':'[data-note-ref="Song.5.5.1"]'};
 const originalJump=originalJumps[mode+'.'+arg];if(originalJump)arg=arg.split('~')[0];

 if(mode==='group'){
  // Old bookmarks and saved cards still open the regular topic with the same slug.
  mode='theme';if(arg!==songSixSlug&&arg!==callLordSlug&&arg!==salvationSlug&&!motifs.some(m=>m.slug===arg))arg='';
  const target='#theme'+(arg?'.'+encodeURIComponent(arg):'');
  history.replaceState(history.state,'',location.pathname+location.search+target);
 }
 const person=mode==='journey'?journeyPersonFor(arg):'';
 const stayedOnMap=!!person&&document.body.dataset.journeyPerson===person;
 const top=window.scrollY||0;
 view.style.minHeight='';
 journeyMapObserver?.disconnect();journeyMapObserver=undefined;
 document.body.dataset.journeyPerson=person;
 view.replaceChildren();T.status('');document.body.dataset.studyMode=mode;document.querySelector('[data-study-find]').hidden=mode==='find';
 const from=new URLSearchParams(location.search).get('from')||'';if(from==='song7-4-text'&&arg==='spiritual-discernment'){const a=link('‹ 回到雅歌 7:4 經文','./bible.html?book=Song&chapter=7#v-4');a.className='back-verse';view.append(a);}const m=/^c([1-8])v([1-9]|1[0-7])$/.exec(from);if(m&&C[+m[1]-1]?.[+m[2]-1]){const a=link('‹ 回到雅歌 '+m[1]+':'+m[2],'./song.html#'+from);a.className='back-verse';view.append(a);}document.querySelectorAll('.tool-nav a').forEach(a=>a.getAttribute('href')==='#'+mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(['cross','words','compare','find','saved'].includes(mode))diagramBack();
 switch(mode){case 'diagrams':diagramHub();break;case 'cross':cross(arg);break;case 'journey':diagramBack();journey(arg,stayedOnMap);break;case 'words':words(arg);break;case 'theme':theme(arg);break;case 'compare':parallel(arg);break;case 'ref':passage(arg);break;case 'tabernacle':tabernacle(arg);break;case 'saved':saved();break;default:search(arg);}
 if(stayedOnMap&&top>0){
  // A shorter station must not clamp the viewport as the old content is rebuilt.
  const shortfall=top+window.innerHeight-document.documentElement.scrollHeight;
  if(shortfall>0)view.style.minHeight=(view.offsetHeight+shortfall)+'px';
  window.scrollTo({top,behavior:'instant'});
 }else if(scroll&&!stayedOnMap)window.scrollTo({top:0,behavior:'instant'});
 if(originalJump)requestAnimationFrame(()=>{const target=view.querySelector(originalJump);if(!target)return;for(let e=target;e&&e!==view;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target;if(focus){if(focus.tagName!=='SUMMARY')focus.tabIndex=-1;focus.focus({preventScroll:true});}target.scrollIntoView({block:'center',behavior:'instant'});});

}
window.addEventListener('hashchange',render);render(false);
})();
