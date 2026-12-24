(()=>{
'use strict';
const ns='http://www.w3.org/2000/svg',E=(name,props={})=>Object.assign(document.createElement(name),props);
const S=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([key,val])=>e.setAttribute(key,val));return e};
const pos={court:[-9,0,22],gate:[50,4,0],altar:[27,3.6,0],basin:[11,2.2,0],frame:[-16,10,-5],door:[0,5,0],table:[-13,2.2,-3],lamp:[-13,3.1,3],incense:[-17.5,2.45,0],veil:[-20,5,0],ark:[-25,3,0]};
const inside=new Set(['door','table','lamp','incense','veil','ark']);
const approximate=new Set(['basin','lamp']);
const furniture=new Set(['altar','basin','table','lamp','incense','ark']);
const roof=[
 ['細麻幕幔','細麻與藍、紫、朱紅線，繡基路伯；每幅 28 × 4 肘（出 26:1–6）。'],
 ['山羊毛罩棚','每幅 30 × 4 肘；位在第一層之上。羊毛顏色未記（出 26:7–13）。'],
 ['染紅公羊皮蓋','經文明寫染紅，用於罩棚之上；長寬未記（出 26:14）。'],
 ['海狗皮頂蓋','經文指定最上層材料；圖用深灰棕區分，真實色調沒有交代（出 26:14）。']
];
const paints={linen:'#e5dcc6',sand:'#dacaab',gold:'#c99736',brass:'#9d6242',silver:'#a9b1bb',blue:'#3c589c',purple:'#77467f',red:'#ab3c44',leather:'#766351',timber:'#ad843a',shadow:'#5b4738',wool:'#d6cbb1',ram:'#9d3941',water:'#627e91'};
const stripe=['linen','blue','purple','red','linen','blue','purple','red','linen'];
const modelSizes={court:[100,50,5],gate:[20],altar:[5,5,3],frame:[30,10,10],table:[2,1,1.5],incense:[1,1,2],ark:[2.5,1.5,1.5]};
function mount(host,rows,display,initial){
 let active=initial||'court',mode=inside.has(active)?'cut':'overview',yaw=.42,pitch=.62,zoom=1,pointer=null,dragged=false,guideIds=[],stageBefore='cut',top=3;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let flight=null,frame=0;
 const panel=E('div',{className:'tm-panel'}),tools=E('div',{className:'tm-controls'}),items=E('div',{className:'tm-items'});
 tools.setAttribute('role','group');tools.setAttribute('aria-label','看會幕哪一部分');
 const svg=S('svg',{class:'tm-art',viewBox:'0 0 720 400',tabindex:'0',role:'img','aria-label':'會幕 3D 圖。院門在東側；可拖曳旋轉，或用下方選單選擇構造與器具。'});
 const notice=E('p',{className:'tm-note'}),meter=E('p',{className:'tm-meters'});
 const layers=E('div',{className:'tm-layer-control'});layers.hidden=true;
 const advanced=E('details',{className:'tm-advanced'});
 const manipulate=E('div',{className:'tm-direct-controls'}),legend=E('div',{className:'tm-part-legend'});
 legend.setAttribute('role','group');legend.setAttribute('aria-label','圖上編號對照');
 const legendHeading=E('p',{className:'tm-caption',textContent:'構造與器具｜點名稱看位置與經文'}),legendButtons={};
 manipulate.setAttribute('role','group');manipulate.setAttribute('aria-label','模型旋轉與縮放');
 advanced.append(E('summary',{textContent:'尺寸、材料與示意限制'}),meter);
 const itemSelect=E('select',{id:'tm-item'});
 const pick=E('label',{className:'tm-picker',textContent:'查看構造或器具'});pick.htmlFor='tm-item';pick.append(itemSelect);
 const read=E('a',{className:'tm-read',href:'#tabernacle-evidence',textContent:'讀下方經文'});
 // Moving focus to the passage should not replace a sharable verse/model URL.
 read.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();const h=document.getElementById('tm-evidence-heading');h?.focus({preventScroll:true});h?.scrollIntoView({block:'start'});});
 items.append(pick,read);
 const artFrame=E('div',{className:'tm-art-frame'});
 const compass=S('svg',{class:'tm-compass',viewBox:'0 0 96 96',role:'img','aria-label':'會幕方位：院門在東側，方位標跟隨模型視角'});
 compass.append(S('circle',{cx:48,cy:48,r:45,class:'tm-compass-ring'}));
 const axes={};
 for(const [key,letter] of [['n','北'],['e','東'],['s','南'],['w','西']]){
  const line=S('line',{class:'tm-compass-spoke '+(key==='e'?'tm-east':''),x1:48,y1:48});
  const head=S('circle',{r:key==='e'?2.4:1.7,class:'tm-compass-tip '+(key==='e'?'tm-east':'')});
  const label=S('text',{'text-anchor':'middle','dominant-baseline':'central',class:key==='e'?'tm-east':'','data-tm-bearing':key});
  label.textContent=letter;axes[key]={line,head,label};compass.append(line,head,label);
 }
 compass.append(S('circle',{cx:48,cy:48,r:2.1,class:'tm-compass-center'}));
 function drawCompass(a,phi){
  const sin=Math.sin(a),cos=Math.cos(a),tilt=Math.sin(phi);
  // Same world axes as the model: +x is east, -z is north.
  const bearings={n:[sin,-cos*tilt],e:[cos,sin*tilt],s:[-sin,cos*tilt],w:[-cos,-sin*tilt]};
  for(const [key,[x,y]] of Object.entries(bearings)){
   const d=Math.hypot(x,y),xn=x/d,yn=y/d,{line,head,label}=axes[key];
   for(const [node,xa,ya,dist] of [[line,'x2','y2',24],[head,'cx','cy',24],[label,'x','y',33]]){
    node.setAttribute(xa,(48+xn*dist).toFixed(2));node.setAttribute(ya,(48+yn*dist).toFixed(2));
   }
  }
 }
 const roofStack=E('div',{className:'tm-roof-stack'});roofStack.hidden=true;roofStack.setAttribute('aria-label','由外而內的四層頂蓋示意');
 artFrame.append(svg,compass,roofStack);
 panel.append(tools,artFrame,manipulate,layers,legendHeading,legend,items,notice,advanced);host.append(panel);
 const mk=(text,action,group)=>{const b=E('button',{type:'button',className:'tm-btn',textContent:text});b.addEventListener('click',action);group.append(b);return b};
 const views={};
 function camera(){
  const all=mode==='overview'||mode==='plan',pl=mode==='plan',detail=mode==='detail',tightPlan=pl&&guideIds.includes('table');
  const a=pl?0:yaw,phi=pl?Math.PI/2:pitch;
  let scale=(detail?(active==='altar'?42:77):(all&&!tightPlan)?5.5:mode==='layers'?13.3:14.4)*zoom;
  if(mode==='cut'){
   // Keep the complete tent in the frame at any azimuth, including high-tilt views.
   for(const x of [-31,1])for(const z of [-5.6,5.6])for(const y of [0,5.6]){
    const dx=x+14,px=Math.cos(a)*dx-Math.sin(a)*z;
    const py=Math.sin(phi)*(Math.sin(a)*dx+Math.cos(a)*z)-Math.cos(phi)*y;
    scale=Math.min(scale,315/Math.max(.001,Math.abs(px)),155/Math.max(.001,Math.abs(py)));
   }
  }
  return {a,phi,focus:detail?pos[active]:[tightPlan?-15:all?0:-14,0,0],scale};
 }
 function stopFlight(){if(frame)cancelAnimationFrame(frame);frame=0;flight=null;delete panel.dataset.tmTransition;}
 function view(m,animate=false){
  const prev=mode,from=flight?.view||camera(),fromGeometry=flight?.geometry||prev,fromShell=flight?.shell??(prev==='overview'?1:.08);stopFlight();
  guideIds=[];mode=m;yaw=m==='overview'?.42:.30;pitch=m==='overview'?.62:.70;zoom=1;
  const to=camera();
  if(!animate||motion.matches||prev===m||!['overview','cut'].includes(prev)||!['overview','cut'].includes(m)){draw();return;}
  const begin=performance.now(),duration=530;
  const mix=(a,b,u)=>a+(b-a)*u;
  const delta=((to.a-from.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  const step=now=>{
    const t=Math.max(0,Math.min(1,(now-begin)/duration)),u=t*t*(3-2*t);
    if(t>=1){stopFlight();draw();return;}
    const shell=m==='cut'?mix(fromShell,.08,Math.min(1,Math.max(0,(t-.24)/.34))):mix(fromShell,1,Math.min(1,Math.max(0,(t-(fromGeometry==='cut'?.44:0))/.43)));
    flight={geometry:t<(m==='cut'?.58:.44)?fromGeometry:m,shell,view:{
      a:from.a+delta*u,phi:mix(from.phi,to.phi,u),focus:from.focus.map((v,i)=>mix(v,to.focus[i],u)),
      scale:from.scale*Math.pow(to.scale/from.scale,u)}};
    draw();frame=requestAnimationFrame(step);
  };
  panel.dataset.tmTransition=m==='cut'?'in':'out';step(begin);
 }
 for(const [m,label] of [['overview','看外院'],['cut','看帳幕內部']])views[m]=mk(label,()=>{
  const focus=m==='cut'?(inside.has(active)?active:'door'):(inside.has(active)?'court':active);
  active=focus;view(m,true);display(focus);
 },tools);
 views.plan=mk('俯視平面',()=>view('plan'),tools);
 views.layers=mk('頂蓋分層',()=>{active='frame';top=3;view('layers');display('frame');},tools);
 const layerBtns=roof.map(([label],i)=>mk(label,()=>{top=i;draw();display('frame',i===0?'Exod.26.1':i===1?'Exod.26.7':'Exod.26.14');},layers));
 const peel=mk('掀掉最上層',()=>{if(top>0)layerBtns[top-1].click()},layers);
 const restoreRoof=mk('恢復四層',()=>layerBtns[3].click(),layers);
 const closeup=mk('近看選取的器具',()=>{
  if(mode==='detail'){view(stageBefore);return}
  if(!furniture.has(active))return;
  stopFlight();stageBefore=mode;guideIds=[];mode='detail';yaw=.36;pitch=.60;zoom=1;draw();
 },manipulate);
 mk('左轉',()=>spin(-.27),manipulate);mk('右轉',()=>spin(.27),manipulate);
 mk('放大',()=>{stopFlight();zoom=Math.min(1.8,zoom*1.2);draw()},manipulate);mk('縮小',()=>{stopFlight();zoom=Math.max(.65,zoom/1.2);draw()},manipulate);
 mk('回到預設',()=>{const old=guideIds.slice();view(mode);guideIds=old;draw()},manipulate);
 rows.forEach((r,i)=>{legendButtons[r[0]]=mk((i+1)+' '+r[1],()=>select(r[0]),legend);});
 const gOutside=E('optgroup',{label:'外院與帳幕外觀'}),gInside=E('optgroup',{label:'帳幕裡面'});
 rows.forEach((r,i)=>(inside.has(r[0])?gInside:gOutside).append(new Option((i+1)+' · '+r[1],r[0])));
 itemSelect.append(gOutside,gInside);
 itemSelect.addEventListener('change',()=>select(itemSelect.value));
 function select(id){guideIds=[];active=id;const m=inside.has(id)?'cut':'overview';if(m!==mode)view(m,true);else draw();display(id);}
 function spin(d){if(mode!=='plan'){stopFlight();yaw+=d;draw()}}
 function scene(mode){
  let group='';const f=[],push=(ps,c,alpha=1)=>f.push({ps,c,alpha,group}),horiz=(x,z,w,d,y,c,a)=>push([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],c,a);
  const box=(x,z,w,d,height,c,y=0,a=1)=>{
   const bl=[x-w/2,y,z-d/2],br=[x+w/2,y,z-d/2],fr=[x+w/2,y,z+d/2],fl=[x-w/2,y,z+d/2],
   t=(p)=>[p[0],p[1]+height,p[2]],q=[bl,br,fr,fl];
   q.forEach((p,i)=>{const n=q[(i+1)%4];push([p,n,t(n),t(p)],c,a)});
   push(q.map(t),c,a);
  };
  const panel=(a,b,h,c,opacity=1,y=0)=>push([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]]],c,opacity);
  const pole=(x,z,h,c='gold',base='silver',width=.14)=>{box(x,z,width*1.55,width*1.55,.19,base);box(x,z,width,width,h,c,.19)};
  const curtain=(x,a,b,h,count,base,isVeil=false,alpha=1)=>{
   for(let j=0;j<stripe.length;j++){const p=a+(b-a)*j/stripe.length,q=a+(b-a)*(j+1)/stripe.length;panel([x,p],[x,q],h,stripe[j],alpha);}
   if(mode!=='plan')for(let i=0;i<count;i++)pole(x,a+(b-a)*i/Math.max(1,count-1),h,isVeil||x===0?'gold':'timber',base,mode==='overview'?.25:.15);
  };
  const cyl=(x,y,z,r,h,c,insideRadius=0)=>{
   const ring=(k,height)=>Array.from({length:16},(_,i)=>[x+k*Math.cos(i*Math.PI/8),height,z+k*Math.sin(i*Math.PI/8)]);
   const bottom=ring(r,y),top=ring(r,y+h);
   top.forEach((p,i)=>{const j=(i+1)%top.length;push([bottom[i],bottom[j],top[j],p],c);});
   if(insideRadius){const inset=ring(insideRadius,y+h-.10);top.forEach((p,i)=>{const j=(i+1)%top.length;push([p,top[j],inset[j],inset[i]],c);});push(inset,'water');}else push(top,c);
  };
  const full=mode==='overview';
  if(mode==='layers'){
   const layerColor=['linen','wool','ram','leather'];
   horiz(-15,0,30,10,0,'sand');
   for(let k=0;k<=top;k++){
    const y=2+k*3.5,c=layerColor[k];
    if(k===0){stripe.forEach((cc,i)=>horiz(-15, -5+(i+.5)*10/stripe.length,30,10/stripe.length,y,cc));}
    else horiz(-15,0,30+k*.15,10+k*.15,y,c);
    for(const z of [-5,5])panel([-30,z],[0,z],.52,c,.9,y-.52);
   }
   return f;
  }
  horiz(0,0,100,50,-.07,'sand');
  if(full||mode==='plan'||mode==='detail'){
   // Low opacity keeps the near boundary from hiding the court; the posts show its full height.
   for(const z of [-25,25]){
    panel([-50,z],[50,z],5,'linen',z===25?.65:.90);
    if(full)for(let i=0;i<20;i++)pole(-50+100*i/19,z,4.8,'timber','brass',.31);
   }
   panel([-50,-25],[-50,25],5,'linen',.88);
   panel([50,-25],[50,-10],5,'linen',.8);panel([50,10],[50,25],5,'linen',.8);
   if(full){for(let i=0;i<10;i++)pole(-50,-25+50*i/9,4.8,'timber','brass',.31);for(const z of [-25,-17.5,-10,10,17.5,25])pole(50,z,4.8,'timber','brass',.31);}
   group='gate';curtain(50,-10,10,5,4,'brass',false,.9);
   group='altar';const [aw,ad,ah]=modelSizes.altar;
   for(const z of [-ad/2+.12,ad/2-.12])box(27,z,aw,.25,ah,'brass');
   for(const x of [27-aw/2+.12,27+aw/2-.12])box(x,0,.25,ad-.5,ah,'brass');
   for(const x of [24.75,29.25])for(const z of [-2.25,2.25])box(x,z,.4,.4,.5,'brass',ah);
   horiz(27,0,4.48,4.48,1.5,'shadow');
   group='basin';cyl(11,0,0,1,.19,'brass');cyl(11,.19,0,.40,.8,'brass');cyl(11,.99,0,1.65,.87,'brass',1.34);
  }
  group='floor';horiz(-15,0,30,10,0,'linen');horiz(-25,0,10,10,.015,'silver',.44);
  group='tent-shell';
  for(const z of [-5,5])for(let i=0;i<20;i++){
   const x=-30+i*1.5,h=full?10:mode==='plan'?.04:z===5?.5:4;
   panel([x,z],[x+1.48,z],h,'timber',full?.92:.60);
  }
  panel([-30,-5],[-30,5],full?10:3,'timber',.78);
  group='door';curtain(0,-5,5,full?9.8:mode==='plan'?.08:3.9,5,'brass',false,full?.85:.56);
  if(full){group='roof';horiz(-15,0,30.45,10.45,10.13,'leather');for(const z of [-5.21,5.21])panel([-30.2,z],[.2,z],1.3,'leather',1,8.82);return f;}
  const veilH=mode==='plan'?.08:3.75;
  group='veil';curtain(-20,-5,5,veilH,4,'silver',true,.52);
  group='table';const [tw,td,th]=modelSizes.table;
  for(const x of [-13-.84,-13+.84])for(const z of [-3-.35,-3+.35])box(x,z,.17,.17,th-.17,'gold');
  box(-13,-3,tw,td,.17,'gold',th-.17);
  for(const x of [-13.45,-12.55])box(x,-3,.36,.48,.14,'linen',th);
  // A geometric silhouette makes the documented seven lamps countable, not a reconstruction.
  const wire=(p,q,c,w=.1)=>{const a=p[0],b=q[0],y=p[1],v=q[1];push([[a,y,p[2]-w],[b,v,q[2]-w],[b,v+w,q[2]+w],[a,y+w,p[2]+w]],c)};
  group='lamp';cyl(-13,0,3,.45,.15,'gold');
  for(let k=-3;k<=3;k++){const x=-13+k*.31,low=.6+(3-Math.abs(k))*.25;wire([-13,low,3],[x,2.43,3],'gold',.08);cyl(x,2.4,3,.135,.12,'gold');}
  box(-13,3,.12,.12,2.40,'gold');
  group='incense';const [iw,id,ih]=modelSizes.incense;box(-17.5,0,iw,id,ih,'gold');
  for(const x of [-17.91,-17.09])for(const z of [-.41,.41])box(x,z,.15,.15,.18,'gold',ih);
  group='ark';const [aw2,ad2,ah2]=modelSizes.ark;box(-25,0,aw2,ad2,ah2,'gold');
  box(-25,0,aw2,ad2,.10,'gold',ah2);
  for(const s of [-1,1]){
   box(-25+s*.83,0,.26,.46,.36,'gold',ah2+.1);
   for(const sign of [-1,1])push([[-25+s*.9,ah2+.25,0],[-25+s*.72,ah2+.64,sign*.52],[-25+s*.34,ah2+.37,sign*.22]],'gold');
  }
  return f;
 }
 function draw(){
  const all=mode==='overview'||mode==='plan',pl=mode==='plan',detail=mode==='detail',layered=mode==='layers';
  const tightPlan=pl&&guideIds.includes('table'),cam=flight?.view||camera(),{a,phi,scale:sc,focus:[cx,fy,fz]}=cam;
  drawCompass(a,phi);
  const depth=([x,y,z])=>Math.sin(a)*(x-cx)+Math.cos(a)*(z-fz);
  const proj=(p)=>{
   const [x,y,z]=p,m=depth(p);
   return [360+sc*(Math.cos(a)*(x-cx)-Math.sin(a)*(z-fz)),205+sc*(Math.sin(phi)*m-Math.cos(phi)*(y-fy*.45)),Math.cos(phi)*m+Math.sin(phi)*y];
  };
  svg.replaceChildren();
  const main=S('g');svg.append(main);
  const geometry=flight?.geometry||mode;
  const readingTableLamp=new Set(['floor','tent-shell','door','veil','table','lamp']);
  const shapes=scene(geometry).filter(r=>(!detail||r.group===active)&&(!tightPlan||readingTableLamp.has(r.group)));
  // Lighting changes face colors only, never the geometry, dimensions or documented material labels.
  function surfaceColor(c,ps){
   const [p,q,r]=ps, u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]);
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;
   const [nx,ny,nz]=n.map(v=>Math.abs(v/len));
   const factor=(c==='sand'?1.02:0.77+0.30*ny+0.12*nx+0.03*nz)+(c==='gold'||c==='brass'?.035:0);
   const color=paints[c];return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*factor))).toString(16).padStart(2,'0')).join('');
  }
  const readingCut=geometry==='cut'||geometry==='plan';
  const shells=new Set(['tent-shell','door','veil']);
  function stratum(p){
   if(p.c==='sand')return 0;
   if(p.group==='floor')return p.c==='linen'?1:2;
   if(readingCut&&shells.has(p.group))return 3;
   return 4;
  }
  // A large plane cannot be sorted by its centroid with small solids.
  // In this didactic cutaway the floor and translucent shell must never paint over the instruments.
  shapes.sort((p,q)=>{
   const d=({ps})=>ps.reduce((sum,p)=>sum+proj(p)[2],0)/ps.length;
   return stratum(p)-stratum(q)||d(p)-d(q);
  }).forEach(({ps,c,alpha,group})=>{
   const pick=ps.map(p=>proj(p).slice(0,2).map(n=>n.toFixed(1)).join(',')).join(' ');
   main.append(S('polygon',{points:pick,'data-tm-part':group||c,fill:surfaceColor(c,ps),'data-tm-material':c,opacity:alpha*(group==='roof'&&flight?flight.shell:1),stroke:c==='sand'?'#99815f':'#594631','stroke-opacity':c==='sand'?'.82':'.36','stroke-width':'.68'}))
  });
  const show=flight?[]:guideIds.length?guideIds:detail||layered?[]:mode==='overview'?['court','gate','altar','basin','frame']:mode==='cut'?['door','table','lamp','incense','veil','ark']:['court','gate','altar','basin','frame','door','table','lamp','incense','veil','ark'];
  const occupied=[],leaders=S('g',{'aria-hidden':'true',class:'tm-marker-leaders'}),markers=S('g');
  svg.append(leaders,markers);
  // Keep marker circles off the projected furnishings, not just off other numbers.
  const readableParts=new Set(['gate','altar','basin','roof','tent-shell','door','table','lamp','incense','veil','ark']);
  const protectedParts=new Map();
  for(const part of shapes){
   if(!readableParts.has(part.group))continue;
   const pts=part.ps.map(proj),b=protectedParts.get(part.group)||[Infinity,Infinity,-Infinity,-Infinity];
   for(const [x,y] of pts){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);}
   protectedParts.set(part.group,b);
  }
  const obstacles=[...protectedParts.values(),[0,0,124,92],[15,341,94,380],...(tightPlan?[[155,60,365,106],[155,294,365,340]]:[])];
  const gapToBox=(x,y,[l,t,r,b])=>Math.hypot(Math.max(l-x,x-r,0),Math.max(t-y,y-b,0));
  const directions=tightPlan?[0,Math.PI,-Math.PI/4,Math.PI/4,-3*Math.PI/4,3*Math.PI/4,-Math.PI/2,Math.PI/2]:[-Math.PI/2,-Math.PI/4,-3*Math.PI/4,0,Math.PI,Math.PI/4,3*Math.PI/4,Math.PI/2];
  for(const id of [...show].sort((a,b)=>Number(b===active)-Number(a===active))){
   if(mode==='plan'&&!guideIds.length&&inside.has(id)&&active!==id)continue;
   const point=pos[id],p=proj(pl?[point[0],0,point[2]]:point);
   if(p[0]<0||p[0]>720||p[1]<0||p[1]>400)continue;
   const smallScreen=window.matchMedia('(max-width: 520px)').matches;
   const r=smallScreen?(id===active?17:15):(id===active?14:12);
   const fits=(x,y)=>x>=r+5&&x<=715-r&&y>=r+5&&y<=395-r&&
     obstacles.every(b=>gapToBox(x,y,b)>=r+4)&&
     occupied.every(o=>Math.hypot(o.x-x,o.y-y)>=o.r+r+6);
   const own=protectedParts.get(id==='frame'?'roof':id);
   let x,y;
   pick:for(const distance of [22,29,37,46,56,68,82,100,125,160,200,265]){
    for(const angle of directions){
     const dx=distance*Math.cos(angle),dy=distance*Math.sin(angle);
     if(fits(p[0]+dx,p[1]+dy)){x=p[0]+dx;y=p[1]+dy;break pick;}
    }
   }
   if(x===undefined)continue; // The name remains available in the selector at an extreme crop.
   occupied.push({x,y,r});
   const q=own?[Math.max(own[0],Math.min(x,own[2])),Math.max(own[1],Math.min(y,own[3]))]:p;
   const len=Math.hypot(x-q[0],y-q[1]),tx=x-(x-q[0])*(r+1)/Math.max(1,len),ty=y-(y-q[1])*(r+1)/Math.max(1,len);
   if(len>r+1)leaders.append(S('line',{'data-tm-leader':id,x1:q[0],y1:q[1],x2:tx,y2:ty,stroke:'#573969','stroke-width':1.4}));
   const g=S('g',{class:'tm-marker'+(id===active||guideIds.includes(id)?' current':''),'data-tm-marker':id});
   const circle=S('circle',{cx:x,cy:y,r});const t=S('text',{x,y,'text-anchor':'middle','dominant-baseline':'central'});
   t.textContent=String(rows.findIndex(r=>r[0]===id)+1);g.append(circle,t);
   g.addEventListener('click',()=>{if(!dragged)select(id)});markers.append(g);
  }
  const txt=(v,x,y,size=19)=>{const e=S('text',{x,y,'text-anchor':'middle',style:'font-size:'+size+'px'});e.textContent=v;svg.append(e);};
  if(tightPlan){for(const [label,y] of [['陳設餅桌｜北',90],['金燈臺｜南',321]]){svg.append(S('rect',{x:165,y:y-23,width:190,height:31,rx:5,fill:'#f8f4eb','aria-hidden':'true'}));txt(label,260,y,20);}}
  if(guideIds.includes('veil')&&mode==='cut'){
   const dimension=(v,x1,x2)=>{const p=proj([x1,0,-6.4]),q=proj([x2,0,-6.4]);svg.append(S('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#513a68','stroke-width':2}));txt(v,(p[0]+q[0])/2,(p[1]+q[1])/2-10,17);};
   dimension('至聖所 10 肘',-30,-20);dimension('聖所 20 肘',-20,0);
  }
  if(pl&&guideIds.includes('gate')){
   for(const [z,v] of [[-17.5,'15 肘'],[0,'20 肘'],[17.5,'15 肘']]){const q=proj([50,0,z]);txt(v,q[0]+52,q[1]+5,17);}
  }
  if(detail&&!modelSizes[active])txt('尺寸未記載，近看比例僅示意',360,55,23);
  if(detail&&modelSizes[active])txt(modelSizes[active].join(' × ')+' 肘',360,52,22);
  // The roof-only view is a separated material diagram; world geometry is untouched.
  svg.toggleAttribute('hidden',layered);compass.style.display=layered?'none':'';roofStack.hidden=!layered;
  if(layered){
   roofStack.replaceChildren();
   const heading=E('div',{className:'tm-roof-heading'});
   heading.append(E('strong',{textContent:'四層頂蓋｜由外而內'}),E('span',{textContent:'同一視角分開展示；間距與厚度僅示意。'}));roofStack.append(heading);
   const materialNames=['內層｜細麻與彩線','第二層｜山羊毛','第三層｜染紅公羊皮','最外層｜海狗皮'];
   const world=scene('layers').filter(p=>p.c!=='sand');
   // scene() only emits layers up to top; each emitted roof slab has a distinct max y.
   const slabs=Array.from({length:top+1},(_,k)=>world.filter(p=>Math.round((Math.max(...p.ps.map(a=>a[1]))-2)/3.5)===k));
   const a2=yaw,phi2=pitch;
   const projectRoof=([x,y,z],k)=>{const dx=x+15;return [Math.cos(a2)*dx-Math.sin(a2)*z,Math.sin(phi2)*(Math.sin(a2)*dx+Math.cos(a2)*z)-Math.cos(phi2)*(y-2-k*3.5),Math.cos(phi2)*(Math.sin(a2)*dx+Math.cos(a2)*z)+Math.sin(phi2)*(y-2-k*3.5)]};
   const bound=slabs.flatMap((ps,k)=>ps.flatMap(p=>p.ps.map(q=>projectRoof(q,k))));
   const maxX=Math.max(1,...bound.map(p=>Math.abs(p[0]))),maxY=Math.max(1,...bound.map(p=>Math.abs(p[1])));
   const size=Math.min(150/maxX,45/maxY)*Math.min(1,zoom)*Math.min(1.12,Math.max(1,zoom));
   for(let k=top;k>=0;k--){
    const row=E('button',{type:'button',className:'tm-roof-row'+(k===top?' tm-roof-selected':'')});
    row.setAttribute('aria-label','查看第'+(k+1)+'層 '+roof[k][0]);row.setAttribute('data-tm-roof-layer',String(k));row.addEventListener('click',()=>layerBtns[k].click());
    const drawing=S('svg',{viewBox:'0 0 340 110','aria-hidden':'true',class:'tm-roof-slab'});
    const pts=p=>projectRoof(p,k);
    [...slabs[k]].sort((p,q)=>p.ps.reduce((s,v)=>s+pts(v)[2],0)/p.ps.length-q.ps.reduce((s,v)=>s+pts(v)[2],0)/q.ps.length).forEach(({ps,c,alpha})=>{
     const points=ps.map(p=>{const [x,y]=pts(p);return (170+x*size).toFixed(1)+','+(55+y*size).toFixed(1)}).join(' ');
     drawing.append(S('polygon',{points,fill:surfaceColor(c,ps),stroke:'#665746','stroke-opacity':'.4','stroke-width':'.75',opacity:alpha,'data-tm-material':c}));
    });
    const detail=E('span',{className:'tm-roof-label'}),badge=E('span',{className:'tm-roof-number',textContent:String(k+1)});
    detail.append(badge,E('strong',{textContent:roof[k][0]}),E('small',{textContent:materialNames[k]}));
    row.append(drawing,detail);roofStack.append(row);
   }
   const hint=E('p',{className:'tm-roof-foot',textContent:top===3?'點任一層，移開其上方的頂蓋。':'上方頂蓋已移開；可恢復四層。'});roofStack.append(hint,E('p',{className:'tm-roof-foot',textContent:roof[top][1]}));
  }
  if(!flight&&!layered&&(!detail||modelSizes[active])){
   const units=detail?1:all&&!tightPlan?10:5;
   const ruler=S('line',{x1:25,x2:25+sc*units,y1:371,y2:371,stroke:'#382f26','stroke-width':4});svg.append(ruler);
   const legend=S('text',{x:25,y:360});legend.textContent=units+' 肘';svg.append(legend);
  }
  Object.entries(views).forEach(([id,b])=>b.setAttribute('aria-pressed',String(id===mode)));
  const visibleIds=layered?['frame']:detail?[active]:mode==='overview'?['court','gate','altar','basin','frame']:mode==='cut'?['door','table','lamp','incense','veil','ark']:rows.map(x=>x[0]);
  for(const [id,b] of Object.entries(legendButtons)){b.hidden=!visibleIds.includes(id);b.setAttribute('aria-pressed',String(id===active));}
  itemSelect.value=active; panel.dataset.tmMode=mode;
  closeup.hidden=!furniture.has(active)&&mode!=='detail';
  closeup.textContent=detail?'回到原位':'近看選取的器具';
  layers.hidden=!layered;peel.disabled=top===0;restoreRoof.disabled=top===3;
  layerBtns.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===top)));
  notice.textContent=detail?'只保留這件器具。已知尺寸按肘標在圖上；可旋轉，再按回到原位。':layered?'四幅依外至內排列，各層用同一視角完整展示。分解距離及厚度僅示意；可逐層掀開或還原。':pl?'固定北向平面，不必拖曳。選下方名稱可查本頁經文。':mode==='cut'?'剖視移開頂蓋並以半透明板與幔子示意，讓器具不被擋住；這不是帳幕實際高度。':'外觀先看院門、外院和罩棚。可橫拖旋轉；器具可用下方按鈕近看。';
  meter.textContent=layered?roof[top][1]:approximate.has(active)?'目前器具的大小僅示意。':'比例尺用「肘」。畫面光影與顏色只為區分材料和位置，不代表真實外觀。';
 }
 svg.addEventListener('pointerdown',e=>{if(mode==='plan'||e.button!==0&&e.pointerType==='mouse')return;if(flight){stopFlight();draw();}pointer={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY};dragged=false;});
 svg.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;
  if(!dragged&&Math.abs(e.clientX-pointer.x)>6&&Math.abs(e.clientX-pointer.x)>Math.abs(e.clientY-pointer.y)){dragged=true;svg.setPointerCapture(e.pointerId);}
  if(dragged){yaw+=(e.clientX-pointer.cx)*.012;pitch=Math.max(.26,Math.min(1.25,pitch+(e.clientY-pointer.cy)*.010));draw();}
  pointer.cx=e.clientX;pointer.cy=e.clientY;
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{pointer=null;requestAnimationFrame(()=>{dragged=false})});
 svg.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||mode==='plan')return;e.preventDefault();stopFlight();if(e.key==='ArrowLeft')yaw-=.18;if(e.key==='ArrowRight')yaw+=.18;if(e.key==='ArrowUp')pitch=Math.min(1.25,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(.26,pitch-.12);draw()});
 draw();
 return {show(m,ids,layer){if(Number.isInteger(layer))top=layer;
   if(ids.length)active=ids[0];if(m==='layers')advanced.open=true;view(m);guideIds=ids.slice();draw();
 }};
}
window.TabernacleModel={mount,modelSizes};
})();
