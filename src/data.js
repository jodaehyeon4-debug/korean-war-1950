// 세력·유닛·건물·업그레이드·전술 자료. 수치를 바꾸면 밸런스가 바뀐다.
export const TPS=10; // 초당 계산 횟수
export const FAC=[
 {k:'sk',n:'국군',full:'대한민국 국군',team:0,c:0x2f7bff,css:'#6d9fd2',desc:'값싼 보병과 튼튼한 방어 시설. 초반을 버티고 반격을 준비한다.'},
 {k:'un',n:'유엔군',full:'유엔군',team:0,c:0x35c9d6,css:'#7fc3c0',desc:'일본의 후방 기지, 해군, 제트기, B-29. 비싸고 강하다.'},
 {k:'nk',n:'인민군',full:'조선인민군',team:1,c:0xe23b2e,css:'#d9674c',desc:'T-34 전차 부대로 시작한다. 초반 돌파력이 가장 세다.'},
 {k:'cn',n:'중공군',full:'중국인민지원군',team:1,c:0xf0a020,css:'#dba94d',desc:'만주의 후방 기지, 산을 빠르게 넘는 대규모 보병, 미그-15.'}];
export const TEAM=[{n:'자유 진영',css:'#6d9fd2',c:0x2f7bff},{n:'공산 진영',css:'#d9674c',c:0xe23b2e}];
// 공격 종류 × 장갑
export const MUL={sm:{inf:1,light:.55,heavy:.12,air:.5,ship:.12,bldg:.3},at:{inf:.45,light:1.1,heavy:1.15,air:.5,ship:.9,bldg:.7},
 he:{inf:1.75,light:.8,heavy:.5,air:0,ship:.65,bldg:.95},aa:{inf:.4,light:.3,heavy:.08,air:1.25,ship:.1,bldg:.1},fl:{inf:1.6,light:.7,heavy:.35,air:0,ship:.2,bldg:1.5},tp:{inf:0,light:0,heavy:0,air:0,ship:1.6,bldg:.4}};
// mv: inf 보병, veh 차량, air 비행기, heli 헬기, ship 배
const U={
 eng:{n:'공병소대',mv:'inf',ar:'inf',hp:70,m:50,f:0,sup:1,bt:12,sp:1.35,si:7,r:.35,mdl:'eng',g:{t:'sm',d:4,r:3,cd:10},eng:1,tip:'건물을 짓고 차량과 건물을 고친다.'},
 rifle:{n:'소총중대',mv:'inf',ar:'inf',hp:100,m:50,f:0,sup:1,bt:10,sp:1.3,si:8,r:.4,mdl:'rifle',g:{t:'sm',d:8.5,r:4.2,cd:8},a:{t:'sm',d:3,r:4,cd:8},tip:'도시를 점령하는 주력 보병 100명. 화면의 병사 1명이 10명 몫을 한다. 도시나 사령부 곁에서 쉬면 병력을 보충한다.'},
 at:{n:'대전차중대',mv:'inf',ar:'inf',hp:80,m:75,f:15,sup:1,bt:13,sp:1.25,si:8,r:.38,mdl:'at',g:{t:'at',d:46,r:5.2,cd:26},tip:'전차에 강하고 보병에 약하다.'},
 flame:{n:'화염방사중대',mv:'inf',ar:'inf',hp:120,m:75,f:25,sup:1,bt:13,sp:1.35,si:7,r:.38,mdl:'flame',g:{t:'fl',d:11,r:2.3,cd:4,s:.7},tip:'벙커와 뭉친 보병을 태운다. 사거리가 짧다.'},
 mortar:{n:'박격포중대',mv:'inf',ar:'inf',hp:70,m:80,f:20,sup:1,bt:15,sp:1.1,si:8,r:.4,mdl:'mortar',g:{t:'he',d:24,r:8.2,min:2,cd:30,s:1.2,arc:1},tip:'산 너머를 때리는 보병 화력.'},
 tank:{n:'전차',mv:'veh',ar:'heavy',hp:320,m:150,f:75,sup:3,bt:24,sp:2,si:8,r:.62,mdl:'t34',g:{t:'at',d:40,r:6,cd:22,s:.5,k:1},tip:'주력 전차. 바주카와 산악 지형을 조심한다.'},
 td:{n:'M36 잭슨',mv:'veh',ar:'light',hp:240,m:140,f:65,sup:3,bt:22,sp:2.1,si:9,r:.6,mdl:'m36',g:{t:'at',d:56,r:7,cd:26,k:1},tip:'사거리가 긴 대전차 자주포. 장갑이 얇다.'},
 su:{n:'SU-76 자주포',mv:'veh',ar:'light',hp:180,m:110,f:45,sup:2,bt:18,sp:1.9,si:8,r:.58,mdl:'su76',g:{t:'he',d:34,r:7.2,cd:26,s:.9,k:1},tip:'보병과 진지를 부수는 돌격포.'},
 heavy:{n:'M26 퍼싱',mv:'veh',ar:'heavy',hp:460,m:230,f:130,sup:4,bt:32,sp:1.75,si:8,r:.66,mdl:'m26',g:{t:'at',d:56,r:6.6,cd:25,s:.5,k:1},tip:'T-34를 압도하는 중전차.'},
 arty:{n:'105mm 곡사포',mv:'veh',ar:'light',hp:110,m:150,f:80,sup:3,bt:26,sp:1.35,si:8,r:.55,mdl:'gun',g:{t:'he',d:56,r:13,min:4,cd:55,s:1.8,arc:1},tip:'먼 거리의 진지와 보병을 부순다. 가까이 붙으면 약하다.'},
 rocket:{n:'카츄샤',mv:'veh',ar:'light',hp:120,m:190,f:110,sup:3,bt:30,sp:1.8,si:8,r:.62,mdl:'katy',g:{t:'he',d:22,r:14,min:5,cd:130,s:1.5,arc:1,n:8},tip:'로켓 여덟 발을 한꺼번에 쏟아붓는다.'},
 aa:{n:'대공포',mv:'veh',ar:'light',hp:150,m:100,f:40,sup:2,bt:18,sp:1.9,si:10,r:.55,mdl:'aa',g:{t:'sm',d:8,r:5,cd:5},a:{t:'aa',d:12,r:8.5,cd:4},tip:'비행기를 떨어뜨린다.'},
 car:{n:'장갑차',mv:'veh',ar:'light',hp:190,m:90,f:25,sup:2,bt:14,sp:2.9,si:11,r:.55,mdl:'m8',g:{t:'sm',d:13,r:5.4,cd:5},a:{t:'sm',d:6,r:5,cd:5},tip:'빠르고 멀리 본다. 보병을 몰아내고 정찰한다. 전차에는 약하다.'},
 apc:{n:'M3 반궤도 장갑차',mv:'veh',ar:'light',hp:220,m:105,f:35,sup:2,bt:16,sp:2.4,si:9,r:.6,mdl:'m3',cap:1,g:{t:'sm',d:12,r:5,cd:5},a:{t:'sm',d:6,r:5,cd:5},tip:'보병 한 중대를 태우고 달리며 기관총으로 엄호한다.'},
 spg:{n:'M7 프리스트 자주포',mv:'veh',ar:'light',hp:210,m:165,f:85,sup:3,bt:26,sp:1.8,si:8,r:.62,mdl:'m7',g:{t:'he',d:46,r:10.8,min:3,cd:44,s:1.6,arc:1},tip:'전차를 따라가며 쏘는 105mm 자주포. 곡사포보다 짧지만 튼튼하고 빠르다.'},
 flak:{n:'고사포',mv:'veh',ar:'light',hp:140,m:140,f:55,sup:2,bt:22,sp:1.3,si:12,r:.6,mdl:'bofors',a:{t:'aa',d:27,r:11.5,cd:9},tip:'멀리서 비행기를 떨어뜨린다. 지상군은 쏘지 못한다.'},
 obs:{n:'L-4 정찰기',mv:'air',ar:'air',hp:70,m:60,f:20,sup:1,bt:14,sp:4.2,si:15,r:.6,mdl:'l4',tip:'무기는 없지만 가장 멀리 본다. 포병의 눈이 된다.'},
 cas:{n:'공격기',mv:'air',ar:'air',hp:190,m:190,f:120,sup:3,bt:30,sp:5.8,si:10,r:.75,mdl:'f4u',g:{t:'he',d:22,r:5,cd:34,s:1,arc:1,n:4},a:{t:'aa',d:7,r:4,cd:5},tip:'로켓을 쏟아부어 전차와 진지를 친다. 전투기에는 약하다.'},
 prop:{n:'전투기',mv:'air',ar:'air',hp:130,m:150,f:90,sup:3,bt:26,sp:6,si:11,r:.7,mdl:'prop',g:{t:'he',d:26,r:4.5,cd:12,s:.7},a:{t:'aa',d:11,r:4.5,cd:4},tip:'지상 공격과 공중전을 함께 맡는다.'},
 jet:{n:'제트 전투기',mv:'air',ar:'air',hp:170,m:190,f:130,sup:3,bt:30,sp:8.5,si:12,r:.7,mdl:'jet',g:{t:'sm',d:9,r:4.5,cd:4},a:{t:'aa',d:19,r:5.2,cd:4},tip:'하늘을 장악한다. 지상 공격은 약하다.'},
 bomber:{n:'B-26 폭격기',mv:'air',ar:'air',hp:260,m:230,f:150,sup:4,bt:36,sp:5.2,si:10,r:.95,mdl:'bomber',g:{t:'he',d:58,r:2,cd:18,s:1.6,bomb:1},a:{t:'aa',d:5,r:4,cd:5},tip:'지나가며 폭탄을 떨어뜨린다. 전투기 호위가 필요하다.'},
 heli:{n:'H-19 헬기',mv:'heli',ar:'air',hp:150,m:120,f:60,sup:2,bt:22,sp:4,si:9,r:.7,mdl:'heli',cap:2,tip:'보병 두 중대를 산과 바다 너머로 나른다.'},
 dd:{n:'구축함',mv:'ship',ar:'ship',hp:700,m:300,f:190,sup:5,bt:42,sp:2.2,si:11,r:1.2,mdl:'dd',g:{t:'he',d:30,r:9.8,cd:32,s:1.1,arc:1,n:2},a:{t:'aa',d:9,r:7,cd:4},tip:'해안 도시를 함포로 지원한다.'},
 lst:{n:'LST 상륙함',mv:'ship',ar:'ship',hp:420,m:140,f:50,sup:2,bt:24,sp:2.4,si:8,r:1.1,mdl:'lst',cap:6,tip:'전차까지 여섯 부대를 싣고 해안에 내린다.'},
 pt:{n:'어뢰정',mv:'ship',ar:'ship',hp:190,m:110,f:60,sup:2,bt:18,sp:3.4,si:8,r:.7,mdl:'pt',g:{t:'tp',d:70,r:4.5,cd:35},a:{t:'aa',d:4,r:5,cd:5},tip:'큰 배를 잡는 빠른 배.'}
};
// 보병은 중대 하나가 한 개체다. 아래 숫자는 분대 셋을 합친 값이고, 병력이 줄면 화력도 준다. men: 정원. 화면의 병사 한 명은 열 명 몫이라 중대는 10명, 공병소대는 4명으로 그린다

const CO=3;for(const k of['rifle','at','flame','mortar']){U[k].co=1;U[k].men=100;U[k].r=k=='rifle'?.86:.78}
U.eng.men=40;
const v=(b,o)=>{const u={...U[b],base:b,...o};if(u.co){u.hp*=CO;u.m*=CO;u.f*=CO;u.sup*=CO;u.bt=Math.round(u.bt*2.5);u.g={...u.g,d:Math.round(u.g.d*CO*10)/10};if(u.a)u.a={...u.a,d:u.a.d*CO}}return u};
export const UN=[ // 세력별 유닛
 {eng:v('eng'),rifle:v('rifle',{n:'국군 소총중대',m:45,hp:106}),at:v('at',{n:'2.36인치 바주카중대',d:0}),flame:v('flame'),mortar:v('mortar',{n:'81mm 박격포중대'}),
  td:v('td'),arty:v('arty',{n:'M3 105mm 곡사포'}),aa:v('aa',{n:'M16 대공반궤도'}),prop:v('prop',{n:'F-51D 무스탕'}),car:v('car',{n:'M8 그레이하운드 장갑차'}),flak:v('flak',{n:'40mm 보포스 대공포'}),obs:v('obs')},
 {eng:v('eng',{n:'전투공병소대'}),rifle:v('rifle',{n:'미 해병중대',hp:125,m:75,bt:12,mdl:'marine',g:{t:'sm',d:12,r:4.5,cd:8}}),at:v('at',{n:'3.5인치 슈퍼바주카중대',m:90,g:{t:'at',d:58,r:5.5,cd:26}}),mortar:v('mortar',{n:'107mm 박격포중대',m:95,g:{t:'he',d:30,r:8.8,min:2,cd:30,s:1.3,arc:1}}),
  tank:v('tank',{n:'M4A3E8 셔먼',mdl:'m4',hp:310,m:155}),heavy:v('heavy'),arty:v('arty',{n:'M40 155mm 자주포',mdl:'m40',hp:170,m:210,f:120,sp:1.6,bt:32,g:{t:'he',d:80,r:14.5,min:5,cd:58,s:2,arc:1}}),aa:v('aa',{n:'M19 대공자주포',mdl:'m19',m:115,hp:180,a:{t:'aa',d:15,r:8.5,cd:4}}),apc:v('apc'),spg:v('spg'),flak:v('flak',{n:'90mm 고사포',mdl:'m1aa',m:170,f:70,a:{t:'aa',d:40,r:13,cd:13}}),cas:v('cas',{n:'F4U 콜세어 공격기'}),
  jet:v('jet',{n:'F-86 세이버',hp:180}),bomber:v('bomber'),heli:v('heli'),dd:v('dd',{n:'기어링급 구축함'}),lst:v('lst')},
 {eng:v('eng'),rifle:v('rifle',{n:'인민군 보병중대',mdl:'kpa',g:{t:'sm',d:9.2,r:3.9,cd:8}}),at:v('at',{n:'대전차총중대',mdl:'ptrs',m:65,g:{t:'at',d:36,r:5.6,cd:22}}),mortar:v('mortar',{n:'120mm 박격포중대',m:90,g:{t:'he',d:29,r:8.4,min:2,cd:32,s:1.3,arc:1}}),
  tank:v('tank',{n:'T-34/85'}),su:v('su'),arty:v('arty',{n:'M-30 122mm 곡사포',g:{t:'he',d:62,r:13,min:4,cd:58,s:1.9,arc:1}}),aa:v('aa',{n:'37mm 대공포',mdl:'aat'}),prop:v('prop',{n:'Yak-9P',m:130,f:75,hp:115,mdl:'yak'}),car:v('car',{n:'BA-64 장갑차',mdl:'ba64',hp:140,m:70,f:18,bt:11,sp:3}),flak:v('flak',{n:'85mm 고사포',mdl:'k52',m:155,f:60,a:{t:'aa',d:35,r:12.5,cd:12}}),cas:v('cas',{n:'Il-10 공격기',mdl:'il10',hp:220,m:180,f:105,sp:5.2})},
 {eng:v('eng',{n:'공병소대'}),rifle:v('rifle',{n:'지원군 보병중대',mdl:'pva',hp:88,m:35,bt:7,sp:1.4,mt:1}),at:v('at',{n:'로켓포중대',mdl:'atc',m:65,mt:1}),mortar:v('mortar',{n:'82mm 박격포중대',m:70,mt:1}),
  tank:v('tank',{n:'T-34/85',m:160,f:80}),rocket:v('rocket',{n:'BM-13 카츄샤'}),aa:v('aa',{n:'37mm 대공포',mdl:'aat'}),jet:v('jet',{n:'미그-15',mdl:'mig',m:175,hp:160,a:{t:'aa',d:21,r:4.8,cd:5}}),pt:v('pt'),spg:v('spg',{n:'ISU-122 자주포',mdl:'isu',ar:'heavy',hp:300,m:200,f:110,sp:1.65,g:{t:'he',d:70,r:7.6,cd:42,s:1.2,k:1},tip:'두꺼운 장갑에 122mm 포를 단 돌격 자주포. 진지와 전차를 정면에서 부순다.'}),flak:v('flak',{n:'85mm 고사포',mdl:'k52',m:155,f:60,a:{t:'aa',d:35,r:12.5,cd:12}}),prop:v('prop',{n:'La-11 전투기',mdl:'la11',m:140,f:80}),bomber:v('bomber',{n:'Tu-2 폭격기',mdl:'tu2',hp:220,m:210,f:135,g:{t:'he',d:50,r:2,cd:18,s:1.5,bomb:1}})}];
export const BD={
 hq:{n:'사령부',hp:1300,m:400,f:0,bt:45,r:1.7,si:10,mdl:'b_hq',tr:['eng'],tip:'자금 수입과 인구 한도를 늘린다. 다른 사령부와 떨어져 있어야 한다.'},
 bar:{n:'병영',hp:750,m:150,f:0,bt:22,r:1.4,si:7,mdl:'b_bar',tr:['rifle','at','flame','mortar'],tip:'보병을 훈련한다.'},
 fac:{n:'군수공장',hp:850,m:200,f:60,bt:32,r:1.6,si:7,mdl:'b_fac',tr:['car','apc','tank','td','su','heavy','spg','arty','rocket','aa','flak'],req:'bar',tip:'전차와 포를 만든다.'},
 air:{n:'비행장',hp:800,m:250,f:100,bt:36,r:2,si:9,mdl:'b_air',tr:['prop','jet','cas','bomber','heli','obs'],req:'fac',tip:'비행기를 만든다.'},
 port:{n:'항구',hp:900,m:220,f:50,bt:32,r:1.6,si:8,mdl:'b_port',tr:['dd','lst','pt'],req:'bar',coast:1,only:[1,3],tip:'배를 만든다. 바닷가에만 지을 수 있다.'},
 lab:{n:'공학연구소',hp:550,m:150,f:50,bt:26,r:1.3,si:6,mdl:'b_lab',req:'bar',tip:'무기와 장갑을 개량한다.'},
 radio:{n:'통신소',hp:420,m:120,f:40,bt:22,r:1.1,si:13,mdl:'b_radio',req:'bar',tip:'시야가 넓고 정찰과 공수 투하를 할 수 있다.'},
 bunker:{n:'벙커',hp:700,m:100,f:0,bt:15,r:1,si:8,mdl:'b_bunker',g:{t:'sm',d:13,r:5.6,cd:5},tip:'기관총 진지. 주변 보병이 받는 피해를 줄인다.'},
 gun:{n:'포진지',hp:420,m:170,f:60,bt:22,r:1.1,si:8,mdl:'b_gun',req:'fac',g:{t:'he',d:52,r:12.5,min:3,cd:48,s:1.6,arc:1},tip:'고정 포대. 배와 지상군을 함께 때린다.'},
 aa:{n:'고사포대',hp:400,m:110,f:30,bt:16,r:1,si:11,mdl:'b_aa',req:'bar',a:{t:'aa',d:15,r:9.5,cd:4},tip:'비행기만 공격한다.'}};
export const BORDER=['hq','bar','fac','air','port','lab','radio','bunker','gun','aa'];
export const UPG={atk:{n:'화력 개량',max:3,m:[100,175,250],f:[80,140,200],t:[45,60,75],tip:'모든 공격력 +8%'},arm:{n:'방호 개량',max:3,m:[100,175,250],f:[80,140,200],t:[45,60,75],tip:'받는 피해 -7%'},
 eco:{n:'보급로 정비',max:3,m:[120,180,240],f:[40,60,80],t:[40,50,60],tip:'자금·연료 수입 +10%'},mob:{n:'기동 훈련',max:2,m:[100,160],f:[60,120],t:[40,55],tip:'지상군 이동 속도 +8%'}};
export const PW={
 scan:{n:'정찰 비행',req:'radio',m:40,f:10,cd:35,r:9,tip:'한 지역을 12초 동안 본다.'},
 stu:{n:'학도병 소집',m:110,f:0,cd:110,r:4,city:1,tip:'우리 진영 도시에 소총중대 둘을 불러 모은다.'},
 para:{n:'공수 투하',req:'radio',m:260,f:60,cd:150,r:3,tip:'시야가 있는 땅에 보병 두 중대를 내린다.'},
 b29:{n:'B-29 융단폭격',req:'air',m:260,f:160,cd:130,r:5,tip:'긴 줄로 폭탄을 떨어뜨린다. 보이지 않는 곳에도 쓸 수 있다.'},
 guer:{n:'유격대 침투',m:140,f:0,cd:110,r:3,tip:'적이 보지 못하는 산속에 유격대 두 중대를 숨긴다.'},
 barr:{n:'집중 포격',req:'fac',m:190,f:90,cd:100,r:4,tip:'보이는 곳에 포탄 열여섯 발을 퍼붓는다.'},
 wave:{n:'인해전술',m:190,f:0,cd:110,r:4,city:1,tip:'우리 진영 도시에 보병 세 중대를 집결시킨다.'},
 bugle:{n:'나팔 야습',m:90,f:0,cd:80,r:0,self:1,tip:'20초 동안 모든 보병의 이동 +35%, 공격 +20%.'}};
export const FPW=[['scan','stu','para'],['scan','b29','para'],['scan','guer','barr'],['scan','wave','bugle']];
export const cost=(d)=>[d.m,d.f];
