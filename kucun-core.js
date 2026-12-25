/* 庫存共用邏輯：kucun.html 和三張叫貨單（v2、yiji、subing）都會載入。
   原則：算不準時一律偏向「多叫」或「請人看一眼」，不會默默當成夠。 */
(function(root){
'use strict';
const KEY='jiaohuo.stock.v1',LOCS=['中正','仁武'],CATS=['乾貨','調味','耗材'],CATN={'乾貨':'乾貨罐頭','調味':'調味料','耗材':'耗材器具'};
const END_H=17,LOOK_AFTER=5; /* 上課日 17:00 後自動扣量；自動扣 5 次沒盤點過就提醒看一眼 */
/* 預設品項：名稱 庫存單位 換算（1 個庫存單位＝幾個配菜表單位，0＝還沒填） 其他名稱
   換算來源：玉米粒 300g/罐、鹹蛋黃 20 顆/份、紅蔥頭每粒 8g ＝叫貨單規則；乾木耳 10g/朵 ＝素丙紙本 301-7、301-11（1 片當 1 朵算）。
   沒有依據的一律留 0，不猜。 */
const SEED={
'乾貨':'乾香菇 斤 朵:0|乾木耳 斤 朵:60,片:60|蝦米 斤|紅蔥頭 斤 粒:75,瓣:75|雞蛋 粒|皮蛋 粒|熟鹹蛋 粒|帶殼生鹹蛋 粒|鹹蛋黃 份 粒:20|玉米粒 罐 g:300|鳳梨片 罐 片:0|洋菜 條 g:0|扁魚 兩 片:0|家鄉肉 塊|乾魷魚 片|冬菜 包 g:0|炸花生 包 g:0|麵筋泡 包 粒:0|海苔片 包 張:0,片:0 壽司海苔|干瓢 包 條:0|白芝麻 包 g:0|梅子粉 包 g:0|麵包屑 包 g:0|杏仁角 包 g:0|杏仁片 包 g:0|紅豆沙 包 g:0|乾辣椒 包 條:0,支:0|紅棗 包 粒:0 乾紅棗|白果 包 粒:0|冬粉 包 束:0|米粉 包 束:0|洋火腿 包 片:0|紅茶葉 包 T:0|陳皮 包 片:0|竹笙 包 g:0|人蔘鬚 包 g:0|枸杞 包 g:0|八角 包 粒:0|乾金針 包 g:0|葡萄乾 包 粒:0|冬瓜條 包 條:0|糖蓮子 包 粒:0|鳳梨乾 包 片:0|乾干貝 包 粒:0|威化紙 包 張:0|西谷米 包 g:0',
'調味':'番茄醬 瓶|豆瓣醬 罐|辣豆瓣醬 罐|辣椒醬 罐|甜麵醬 罐|黃豆醬 罐|冬瓜醬 罐|紅麴醬 罐|素沙茶 罐|酒釀 罐|豆豉 包 T:0|醬油膏 瓶|烏醋 瓶|白醋 瓶|麻油 瓶|胡麻油 瓶|辣油 瓶|紹興酒 瓶 杯:0|椰漿 罐 份:0|煉乳 罐|沙拉醬 條 g:0|花椒粉 包|花椒粒 包 T:0|五香粉 包|咖哩粉 包|黑胡椒粉 包|粗黑胡椒粉 包 - 黑胡椒粗粉|蒸肉粉 包 T:0 粉蒸粉|地瓜粉 包|玉米粉 包|麵粉 包|泡打粉 包 份:0',
'耗材':'便當盒 個|鋁箔紙 捲 份:0|保鮮膜 捲|竹籤 包 支:0|燻架 個'
};
/* 小類：大類底下再分一層 */
const SUBS={'乾貨':{
'菇菜乾貨':'乾香菇 乾木耳 紅蔥頭 竹笙 乾金針 冬菜 干瓢 洋菜 海苔片',
'海味肉品':'蝦米 扁魚 乾魷魚 乾干貝 家鄉肉 洋火腿',
'蛋類':'雞蛋 皮蛋 熟鹹蛋 帶殼生鹹蛋 鹹蛋黃',
'果乾堅果':'紅棗 枸杞 人蔘鬚 葡萄乾 鳳梨乾 冬瓜條 糖蓮子 白果 杏仁角 杏仁片 炸花生 白芝麻',
'香料茶葉':'八角 陳皮 乾辣椒 紅茶葉 梅子粉',
'罐頭米麵':'玉米粒 鳳梨片 紅豆沙 冬粉 米粉 西谷米 麵筋泡 麵包屑 威化紙'},
'調味':{
'醬料':'番茄醬 豆瓣醬 辣豆瓣醬 辣椒醬 甜麵醬 黃豆醬 冬瓜醬 紅麴醬 素沙茶 酒釀 豆豉 醬油膏 沙拉醬',
'油醋酒奶':'烏醋 白醋 麻油 胡麻油 辣油 紹興酒 椰漿 煉乳',
'粉類香料':'花椒粉 花椒粒 五香粉 咖哩粉 黑胡椒粉 粗黑胡椒粉 蒸肉粉 地瓜粉 玉米粉 麵粉 泡打粉'},
'耗材':{'耗材器具':'便當盒 鋁箔紙 保鮮膜 竹籤 燻架'}};
/* 級別：由三張配菜表與素丙紙本整理。一項可以屬於多個級別，庫存是同一份；都沒有＝共用 */
const LVS=['丙','乙','素'],LVN={'丙':'丙級','乙':'乙級','素':'素食'};
const LVSEED={'丙乙素':'乾香菇 乾木耳 雞蛋 鹹蛋黃 鳳梨片 乾辣椒 椰漿 花椒粒','丙乙':'蝦米 紅蔥頭 皮蛋 熟鹹蛋 豆豉 泡打粉',
'乙':'帶殼生鹹蛋 杏仁片 白果 冬粉 米粉 洋火腿 紅茶葉 陳皮 竹笙 人蔘鬚 枸杞 八角 乾金針 葡萄乾 冬瓜條 糖蓮子 鳳梨乾 乾干貝 威化紙 西谷米 紹興酒 煉乳 鋁箔紙 竹籤 燻架',
'丙素':'玉米粒 冬菜 麵筋泡 番茄醬 豆瓣醬 辣椒醬 黃豆醬 酒釀 麻油 花椒粉 咖哩粉 粗黑胡椒粉',
'丙':'洋菜 扁魚 家鄉肉 乾魷魚 炸花生 冬瓜醬 紅麴醬 烏醋 白醋 胡麻油 五香粉 地瓜粉 麵粉','乙素':'海苔片 杏仁角 紅豆沙 紅棗 沙拉醬 蒸肉粉',
'素':'干瓢 白芝麻 梅子粉 麵包屑 辣豆瓣醬 甜麵醬 素沙茶 醬油膏 辣油 黑胡椒粉 玉米粉'};
const seedLv=id=>{for(const k in LVSEED)if(LVSEED[k].split(' ').includes(id))return k.split('');return[]};
const seedSub=(id,cat)=>{for(const s in SUBS[cat])if(SUBS[cat][s].split(' ').includes(id))return s;return''};
const inLv=(it,lv)=>!lv||!it.lv.length||it.lv.includes(lv);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const r3=v=>Math.round(v*1000)/1000,num=v=>String(Math.round(v*100)/100);
const posi=v=>{if(v===''||v==null)return null;v=+v;return isFinite(v)&&v>=0?r3(v):null};
const BADK=['__proto__','constructor','prototype'];
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const str=(v,n)=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,n):'';
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=s=>/^\d{4}-\d\d-\d\d$/.test(s)?s:'';
function seedItems(){const out=[];for(const c of CATS)SEED[c].split('|').forEach(s=>{const a=s.split(' '),cv={};
  if(a[2]&&a[2]!=='-')a[2].split(',').forEach(x=>{const y=x.split(':');cv[y[0]]=+y[1]});
  out.push({id:a[0],n:a[0],cat:c,u:a[1],al:a.slice(3),conv:cv,sub:seedSub(a[0],c),lv:seedLv(a[0])})});return out}
const newLoc=()=>({q:{},min:{},tgt:{},off:{},look:{},used:{}});
function newState(){return{app:'kucun',loc:LOCS[0],items:seedItems(),L:{[LOCS[0]]:newLoc(),[LOCS[1]]:newLoc()},sched:[],ords:[],log:[],chg:0}}
function cleanNeed(o){const r={};if(obj(o))for(const n of Object.keys(o)){if(BADK.includes(n)||!obj(o[n]))continue;const b={};for(const u of Object.keys(o[n])){const p=posi(o[n][u]);if(!BADK.includes(u)&&p)b[u.slice(0,10)]=p}if(Object.keys(b).length)r[n.slice(0,40)]=b}return r}
/* 讀取儲存資料或備份時清理：型別不對的欄位丟掉 */
function clean(v){if(!obj(v)||!Array.isArray(v.items)||!obj(v.L))return null;
  const s=newState(),ids={};s.items=[];
  v.items.forEach(x=>{if(!obj(x))return;const id=str(x.id,60),n=str(x.n,40);if(!id||!n||BADK.includes(id)||has(ids,id))return;ids[id]=1;
    const cv={};if(obj(x.conv))for(const k of Object.keys(x.conv)){const p=posi(x.conv[k]);if(k&&!BADK.includes(k)&&p!=null)cv[k.slice(0,10)]=p}
    const cat=CATS.includes(x.cat)?x.cat:CATS[0],sub=has(SUBS[cat],x.sub)?x.sub:seedSub(id,cat); /* 舊資料沒有 sub、lv，用預設補上 */
    s.items.push({id,n,cat,sub,lv:Array.isArray(x.lv)?LVS.filter(l=>x.lv.includes(l)):seedLv(id),u:str(x.u,10),al:(Array.isArray(x.al)?x.al:[]).map(a=>str(a,40)).filter(Boolean).slice(0,10),conv:cv})});
  const nums=(o)=>{const r={};if(obj(o))for(const id of Object.keys(ids)){const p=has(o,id)?posi(o[id]):null;if(p!=null)r[id]=p}return r};
  const flags=(o)=>{const r={};if(obj(o))for(const id of Object.keys(ids))if(has(o,id)&&o[id])r[id]=true;return r};
  for(const l of LOCS){const a=obj(v.L[l])?v.L[l]:{};s.L[l]={q:nums(a.q),min:nums(a.min),tgt:nums(a.tgt),off:flags(a.off),look:flags(a.look),used:nums(a.used)}}
  const arr=a=>(Array.isArray(a)?a:[]).filter(obj);
  s.sched=arr(v.sched).filter(e=>LOCS.includes(e.loc)&&day(e.date)).slice(-200).map(e=>({k:str(e.k,80),loc:e.loc,lv:str(e.lv,10),date:e.date,time:str(e.time,4),txt:str(e.txt,200),need:cleanNeed(e.need),pan:(Array.isArray(e.pan)?e.pan:[]).map(x=>str(x,40)).filter(Boolean).slice(0,40),done:!!e.done}));
  s.ords=arr(v.ords).filter(e=>LOCS.includes(e.loc)).slice(-200).map(e=>({k:str(e.k,80),loc:e.loc,del:day(e.del),c:nums(e.c),look:flags(e.look),done:!!e.done}));
  s.log=arr(v.log).filter(e=>LOCS.includes(e.loc)&&Array.isArray(e.c)).slice(0,300).map(e=>({t:+e.t||0,loc:e.loc,k:str(e.k,20),note:str(e.note,300),un:!!e.un,
    c:arr(e.c).map(c=>({id:str(c.id,60),n:str(c.n,40),u:str(c.u,10),a:posi(c.a),b:posi(c.b)}))}));
  s.loc=LOCS.includes(v.loc)?v.loc:LOCS[0];s.chg=Math.max(0,Math.floor(+v.chg)||0);return s}
const itemOf=(S,id)=>S.items.find(x=>x.id===id);
const find=(S,name)=>S.items.find(x=>x.n===name)||S.items.find(x=>x.al.includes(name));
/* 1 個庫存單位等於幾個 u；0＝不知道 */
function ratio(it,u){if(u===it.u)return 1;if(has(it.conv,u)&&it.conv[u]>0)return it.conv[u];
  if(u==='g')return{'斤':600,'兩':37.5,'公斤':1000}[it.u]||0;return 0}
/* {單位:量} 換成庫存單位；有任何單位不會換就回傳 null */
function toStock(it,by){let a=0;for(const u in by){const r=ratio(it,u);if(!(r>0))return null;a+=by[u]/r}return r3(a)}
const minOf=(S,loc,id)=>{const m=S.L[loc].min;if(has(m,id))return m[id];const it=itemOf(S,id);return it&&it.u==='粒'?10:1};
const tgtOf=(S,loc,id)=>{const t=S.L[loc].tgt;return Math.max(has(t,id)?t[id]:0,minOf(S,loc,id))};
const stepOf=it=>it.u==='斤'?.5:1;
const roundUp=(it,v)=>{const s=stepOf(it);return r3(Math.max(s,Math.ceil(v/s-1e-6)*s))};
const buyText=(q,u)=>u==='斤'&&q===.5?'半斤':num(q)+u;
function addNeed(T,need){for(const n in need){const t=T[n]||(T[n]={});for(const u in need[n])t[u]=(t[u]||0)+need[n][u]}return T}
/* 課程要用到的庫存類食材（isStock 由叫貨單的規則決定） */
function need(ses,getSet,isStock){const T={};for(const s of ses){if(!s.set||!(s.n>0))continue;const st=getSet(s.set);if(!st)continue;
  for(const x of st.i){const q=(+x.q||0)*s.n;if(x.n&&q>0&&isStock(x.n)){const t=T[x.n]||(T[x.n]={});t[x.u]=(t[x.u]||0)+q}}}return T}
/* 某品項在一份 need 裡的用量（含別名）；null＝不會換算 */
function amtIn(S,it,nd){let a=0;for(const n in nd){const f=find(S,n);if(!f||f.id!==it.id)continue;const v=toStock(it,nd[n]);if(v==null)return null;a+=v}return r3(a)}
/* 已知庫存嗎（有盤點、這裡有放、沒有等著看一眼） */
const known=(S,loc,id)=>has(S.L[loc].q,id)&&!S.L[loc].off[id]&&!S.L[loc].look[id];

/* 叫貨單用：依入貨日先後逐張判斷每個庫存類食材夠不夠。
   gs:[{key 入貨日, max 最後上課日, need}]；skip：這幾張單自己之前記過的課程與叫貨 key，不重複算。
   回傳每張單 {食材名:{st:'ok'|'order'|'', buy, u, q, left}} */
function judge(S,loc,gs,skipSched,skipOrd,stOf){
  const sc=S.sched.filter(e=>e.loc===loc&&!e.done&&!skipSched.includes(e.k)),od=S.ords.filter(e=>e.loc===loc&&!e.done&&e.del&&!skipOrd.includes(e.k));
  const plus={};
  return gs.map((g,gi)=>{const out={},seen={};
    for(const name in g.need){const it=find(S,name);if(!it){out[name]={st:'',why:'庫存裡沒有這項'};continue}
      if(S.L[loc].off[it.id]){out[name]={st:'',why:loc+'沒有放這項'};continue}
      if(seen[it.id]){out[name]=seen[it.id];continue}
      const id=it.id,o=seen[id]=out[name]={st:'',it,u:it.u};
      if(!has(S.L[loc].q,id)){o.why='庫存還沒盤點';continue}
      o.q=S.L[loc].q[id];
      if(S.L[loc].look[id]){o.why='庫存數字不確定，請看一眼';continue}
      let bad=false;const a=nd=>{const v=amtIn(S,it,nd);if(v==null){bad=true;return 0}return v};
      const mine=a(g.need),prev=r3(gs.slice(0,gi).reduce((t,h)=>t+a(h.need),0));
      const all=sc.reduce((t,e)=>t+a(e.need),0),early=sc.filter(e=>e.date<=g.max).reduce((t,e)=>t+a(e.need),0);
      const oAll=od.reduce((t,e)=>t+(e.c[id]||0),0),oEarly=od.filter(e=>e.del<=g.key).reduce((t,e)=>t+(e.c[id]||0),0);
      if(bad){o.why='剩 '+num(o.q)+it.u+'，還沒設換算';continue}
      const base=o.q+(plus[id]||0)-prev-mine;
      o.use=mine;o.left=r3(Math.min(base+oEarly-early,base+oAll-all));
      o.st=o.left>=minOf(S,loc,id)-1e-6?'ok':'order';
      if(o.st==='order')o.buy=roundUp(it,tgtOf(S,loc,id)-o.left);
      const f=stOf?stOf(gi,name):'';
      if((f||o.st)==='order')plus[id]=r3((plus[id]||0)+(o.buy||stepOf(it)))}
    return out})}

/* 從「乾香菇✖️1.5斤」讀出庫存單位的數量；讀不出來回傳 null */
function parseQty(it,text){const m=String(text).split(/✖️?/)[1];if(m==null)return null;const x=/^\s*(半|\d+(?:\.\d+)?)\s*(.*)$/.exec(m.trim());if(!x)return null;
  const v=x[1]==='半'?.5:+x[1],u=x[2].replace(/[（(].*$/,'').trim();if(!u||u===it.u)return r3(v);const r=ratio(it,u);return r>0?r3(v/r):null}

/* 叫貨單按「複製訊息」時呼叫：記下課程與叫了哪些庫存。同一天、同級別再複製一次會覆蓋。 */
function record(S,loc,classes,clearKeys,orders,clearOrd){
  const doneK=S.sched.filter(e=>e.done).map(e=>e.k),doneO=S.ords.filter(e=>e.done).map(e=>e.k);
  S.sched=S.sched.filter(e=>e.done||!clearKeys.includes(e.k));
  classes.forEach(c=>{if(!doneK.includes(c.k))S.sched.push(Object.assign({loc,done:false},c))});
  S.ords=S.ords.filter(e=>e.done||!clearOrd.includes(e.k));
  orders.forEach(o=>{if(doneO.includes(o.k))return;const c={},look={};
    o.lines.forEach(l=>{const it=find(S,l.name);if(!it||S.L[loc].off[it.id])return;const q=parseQty(it,l.text);if(q==null)look[it.id]=true;else c[it.id]=r3((c[it.id]||0)+q)});
    if(Object.keys(c).length||Object.keys(look).length)S.ords.push({k:o.k,loc,del:o.del,c,look,done:false})});
  S.sched.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);S.chg++}

function pushLog(S,loc,k,c,note,now){if(!c.length)return;const t=+now||Date.now(),e=S.log[0];
  if(k==='盤點'&&e&&e.k===k&&!e.un&&e.loc===loc&&t-e.t<600000){const p=e.c.find(x=>x.id===c[0].id);if(p)p.b=c[0].b;else e.c.push(c[0]);e.t=t}
  else S.log.unshift({t,loc,k,note:note||'',un:false,c});
  S.log=S.log.slice(0,300);S.chg++}
function put(S,loc,id,v){const q=S.L[loc].q,it=itemOf(S,id),a=has(q,id)?q[id]:null;if(v==null)delete q[id];else q[id]=r3(v);return{id,n:it.n,u:it.u,a,b:v==null?null:r3(v)}}
/* 人實際看過填的數字：最可信，清掉「看一眼」 */
function count(S,loc,id,v,now){const l=S.L[loc],c=put(S,loc,id,v);delete l.look[id];delete l.used[id];if(c.a!==c.b)pushLog(S,loc,'盤點',[c],'',now)}
function receive(S,o,now){const l=S.L[o.loc],c=[];for(const id in o.c){if(!itemOf(S,id))continue;if(has(l.q,id))c.push(put(S,o.loc,id,l.q[id]+o.c[id]));else l.look[id]=true}
  for(const id in o.look)if(itemOf(S,id))l.look[id]=true;o.done=true;pushLog(S,o.loc,'到貨',c,'',now);return c.length}
function deduct(S,e,now){const l=S.L[e.loc],c=[],T={};
  for(const n in e.need){const it=find(S,n);if(it&&!l.off[it.id])T[it.id]=1}
  for(const id in T){const it=itemOf(S,id);if(!has(l.q,id))continue;const a=amtIn(S,it,e.need);if(a==null){l.look[id]=true;continue}
    if(a>l.q[id]+1e-6)l.look[id]=true;c.push(put(S,e.loc,id,Math.max(0,l.q[id]-a)));l.used[id]=(l.used[id]||0)+1}
  e.pan.forEach(n=>{const it=find(S,n);if(it)l.used[it.id]=(l.used[it.id]||0)+1});
  e.done=true;pushLog(S,e.loc,'上課扣量',c,md(e.date)+' '+e.lv+e.time+' '+e.txt,now)}
const md=s=>+s.slice(5,7)+'/'+ +s.slice(8,10);
/* 時間到了就自動入庫、自動扣量。回傳有沒有變動 */
function sync(S,now){const d=new Date(+now||Date.now()),today=iso(d),h=d.getHours();
  const ev=S.ords.filter(o=>!o.done&&o.del&&o.del<=today).map(o=>[o.del+'0',()=>receive(S,o,now)])
    .concat(S.sched.filter(e=>!e.done&&(e.date<today||(e.date===today&&h>=END_H))).map(e=>[e.date+'1',()=>deduct(S,e,now)]));
  ev.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).forEach(x=>x[1]());
  const old=iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()-60));
  S.sched=S.sched.filter(e=>!e.done||e.date>old);S.ords=S.ords.filter(o=>!o.done||(o.del&&o.del>old));return ev.length>0}

/* 補貨：（現有＋已叫未到－排定課程）低於安全量就要補 */
function restock(S,loc){const l=S.L[loc],out=[],sc=S.sched.filter(e=>e.loc===loc&&!e.done),od=S.ords.filter(o=>o.loc===loc&&!o.done);
  for(const it of S.items){const id=it.id;if(!known(S,loc,id))continue;let use=0;for(const e of sc)use+=amtIn(S,it,e.need)||0;
    const ord=od.reduce((t,o)=>t+(o.c[id]||0),0),left=r3(l.q[id]+ord-use);
    if(left<minOf(S,loc,id)-1e-6)out.push({it,q:l.q[id],use:r3(use),ord:r3(ord),left,buy:roundUp(it,tgtOf(S,loc,id)-left)})}
  return out}
/* 接下來每堂課的食材狀況：依時間推算，short＝會不夠，look＝不能確定 */
function outlook(S,loc){const l=S.L[loc],bal={},od=S.ords.filter(o=>o.loc===loc&&!o.done&&o.del).map(o=>Object.assign({},o));
  return S.sched.filter(e=>e.loc===loc&&!e.done).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.time===b.time?0:a.time==='上午'?-1:1).map(e=>{
    od.filter(o=>!o.in&&o.del<=e.date).forEach(o=>{o.in=true;for(const id in o.c)bal[id]=(bal[id]||0)+o.c[id]});
    const short=[],look=[],done={};for(const n in e.need){const it=find(S,n);if(!it){look.push(n);continue}if(done[it.id])continue;done[it.id]=1;
      const a=known(S,loc,it.id)?amtIn(S,it,e.need):null;if(a==null){look.push(it.n);continue}
      bal[it.id]=(bal[it.id]||0)-a;if(l.q[it.id]+bal[it.id]<-1e-6)short.push(it.n)}
    e.pan.forEach(n=>{const it=find(S,n);if(it&&known(S,loc,it.id)&&l.q[it.id]<=0)short.push(it.n)});
    return{e,short,look}})}
/* 需要人看一眼的品項與原因，接下來上課要用的排前面 */
function lookList(S,loc){const l=S.L[loc],up={};S.sched.forEach(e=>{if(e.loc===loc&&!e.done){for(const n in e.need){const f=find(S,n);if(f)up[f.id]=1}e.pan.forEach(n=>{const f=find(S,n);if(f)up[f.id]=1})}});
  return S.items.filter(it=>!l.off[it.id]).map(it=>{const id=it.id,u=up[id]?1:0;
    if(l.look[id])return{it,p:3+u,why:'數字不確定'};
    if(!has(l.q,id))return u?{it,p:3,why:'快上課了，還沒盤點'}:{it,p:0,why:'還沒盤點'};
    if((l.used[id]||0)>=LOOK_AFTER)return{it,p:1+u,why:'用過 '+l.used[id]+' 次沒核對'};return null}).filter(Boolean).sort((a,b)=>b.p-a.p)}
function undo(S,i){const x=S.log[i];if(!x||x.un)return;const l=S.L[x.loc];
  x.c.forEach(c=>{if(!itemOf(S,c.id))return;if(c.a==null){delete l.q[c.id];return}if(c.b==null){l.q[c.id]=c.a;return}l.q[c.id]=Math.max(0,r3((has(l.q,c.id)?l.q[c.id]:0)+c.a-c.b))});x.un=true;S.chg++}
/* 叫貨單「常備調味料」旁的提醒 */
function panNote(S,loc,n){const it=find(S,n);if(!it||!known(S,loc,it.id))return'';const q=S.L[loc].q[it.id];return q<=0?'（⚠️沒有了）':q<minOf(S,loc,it.id)?'（⚠️剩 '+num(q)+it.u+'）':''}

function load(now){let v=null;try{v=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}const S=clean(v);if(!S)return null;if(sync(S,now))save(S);return S}
function save(S){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
const api={SUBS,LVS,LVN,inLv,KEY,LOCS,CATS,CATN,has,r3,num,posi,iso,md,newState,clean,itemOf,find,ratio,toStock,minOf,tgtOf,stepOf,buyText,need,addNeed,judge,parseQty,record,pushLog,count,receive,deduct,sync,restock,outlook,lookList,undo,panNote,known,load,save};
root.KC=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
