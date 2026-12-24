/* BMS Lab 5.5 · lazy loader for the independent hardware explorer. */
let hardwareDownload;
function loadHardware(){
  if(window.THREE)return Promise.resolve();
  return hardwareDownload ||= new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='vendor/three.min.js';
    script.onload=resolve;
    script.onerror=()=>{hardwareDownload=null;script.remove();reject(new Error('Three'))};
    document.head.appendChild(script);
  });
}

const filmStudio=(()=>{
  const limit=x=>Math.max(0,Math.min(x,1));
  const ease=(a,b,x)=>{const k=limit((x-a)/(b-a));return k*k*(3-2*k)};
  const scenes=[
    [0,.095,'Cell pin','Một cell','Li-ion.','Từ một cell hình trụ đến hệ pin gồm tám cell, BMS theo dõi những gì?',10,'Cell pin hình trụ 21700 dưới dải sáng chuyển động'],
    [.15,.275,'Cận cảnh','Hai cực','của pin.','Nắp trên là cực dương. Đáy vỏ thép là cực âm. BMS đo điện áp giữa hai đầu này.',0,'Cell nằm ngang với hai đầu cực được đánh dấu'],
    [.30,.434,'Tách vỏ','Dưới lớp','vỏ thép.','Bên trong vỏ là một cuộn điện cực. Tai nối dẫn điện từ cuộn lên cụm nắp.',4,'Áo bọc, vỏ và cụm nắp tách ra để lộ cuộn điện cực'],
    [.45,.565,'Điện cực','Từng lớp','bên trong.','Màng ngăn giữ hai điện cực cách nhau. Ion Li⁺ đi qua chất điện phân trong những lỗ nhỏ của màng.',7,'Các lớp điện cực, màng ngăn và hai lá góp dòng trải ra'],
    [.60,.735,'Bo BMS','Từ cell','đến bo đo.','Dây đo nối các điểm giữa những cell với bo BMS. Nhờ đó, bo có thể đọc riêng điện áp của từng cell.',0,'Bo BMS với giắc đo điện áp từng cell'],
    [.75,.875,'Tín hiệu','Đo lường','và xử lý.','IC đo (AFE) gửi dữ liệu đến vi điều khiển (MCU). MCU phối hợp với mạch bảo vệ để điều khiển MOSFET.',3,'Đường tín hiệu minh họa từ AFE đến MCU và khối MOSFET'],
    [.90,1,'Hệ pin','Tám cell.','Một hệ pin.','Tám cell mắc nối tiếp tạo thành hệ 8S. BMS giám sát từng cell để phát hiện chênh lệch điện áp.',0,'Bo BMS và tám cell ghép thành một cụm minh họa 8S']
  ];
  return {scenes,ease,limit};
})();

(()=>{
  const {scenes,ease,limit}=filmStudio;
  const rail=$('#hanh-trinh'),film=$('.film',rail), stage=$('#cinema'),host=$('#filmObject');
  const overlay=$('#filmInk'), pen=overlay.getContext('2d'), picker=$('.film-chapters');
  const prev=$('#filmPrev'),next=$('#filmNext'),go=$('#shotSkip'),words=$('#sceneWords');
  const nums=n=>String(n+1).padStart(2,'0');
  const steps=scenes.map((s,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<i></i><span>'+nums(i)+'</span><b>'+s[2]+'</b>';
    b.ariaLabel='Cảnh '+(i+1)+' · '+s[2];
    b.onclick=()=>jump(i);
    picker.appendChild(b);
    return b;
  });
  // V5.5 desktop. A coarse index spans the entire journey. Four progressively
  // fetched strips add intermediate projections, including their label anchors.
  const W=720,H=600,N=448, sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  const frames=[],decoded=new Map(),busy=new Set(),requests=new Set(),fill=[];
  const stops=new Set(scenes.map(s=>8*Math.round(s[1]*N/8)));
  const budget=40,attempts=[];
  // Keep one ready-to-draw pose for each chapter, even after a long jump.
  let current=-1,position=0,last=0,raf=0,live=false,width=0,height=0,shown=-1,wanted=0,sign=1,plan=[],initialized=false,span=1,start=0;
  let cut=false,painted=-1,pointScale=1;
  function mapped(id){
    const p=frames[shown].xy;
    return [width*.5+(p[id*2]*.1-W*.5)*pointScale,height*.5+(p[id*2+1]*.1-H*.5)*pointScale];
  }
  async function strip(k){
    if(requests.has(k))return;
    requests.add(k);
    try{
      const r=await fetch('reel55-'+k+'.bin',{priority:k?'auto':'high'});
      if(!r.ok)throw Error(r.status);
      const buf=await r.arrayBuffer(), view=new DataView(buf);
      for(let i=0;i<buf.byteLength;){
        const id=view.getUint16(i,true),n=view.getUint32(i+2,true);
        if(id>N||i+n+58>buf.byteLength)throw Error('bad frame');
        const xy=new Int16Array(26);
        for(let j=0;j<26;j++)xy[j]=view.getInt16(i+6+2*j,true);
        i+=58;
        frames[id]={xy,blob:new Blob([new Uint8Array(buf,i,n)],{type:'image/webp'})};i+=n;
      }
      queue();wake();
    }catch(e){
      attempts[k]=(attempts[k]||0)+1;
      if(attempts[k]<=2)setTimeout(()=>{requests.delete(k);if(live)strip(k)},1200*attempts[k]);
      else requests.delete(k);
    }
  }
  async function decode(blob){
    if(window.createImageBitmap)try{return await createImageBitmap(blob)}catch{}
    const url=URL.createObjectURL(blob),img=new Image();
    try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
  }
  function pump(){
    while(plan.length&&busy.size<3){
      const i=plan.shift();
      if(!frames[i]||busy.has(i)||decoded.has(i))continue;
      busy.add(i);
      decode(frames[i].blob).then(bitmap=>{
        decoded.set(i,bitmap);
        if(decoded.size>budget){
          let far=-1,score=-1;
          for(const j of decoded.keys()){
            if(stops.has(j))continue;
            const d=Math.abs(wanted-j)*((j-wanted)*sign<0?1.38:1);
            if(d>score){far=j;score=d}
          }
          decoded.get(far)?.close?.();decoded.delete(far);
        }
        if(shown<0||Math.abs(i-wanted)<Math.abs(shown-wanted))wake();
      }).catch(()=>{frames[i]=null}).finally(()=>{busy.delete(i);pump()});
    }
  }
  function queue(){
    // Rebuild the prediction window instead of accumulating stale jobs.
    plan=[wanted,8*Math.round(wanted/8)];
    for(let j=1;j<=24;j++){
      plan.push(wanted+sign*j);
      if(j<=13)plan.push(wanted-sign*j);
    }
    if(!navigator.connection?.saveData)plan.push(...stops);
    pump();
  }
  function display(){
    let best=-1,d=Infinity;
    if(decoded.has(wanted))best=wanted;
    else for(const id of decoded.keys()){
      if(Math.abs(id-wanted)<d){d=Math.abs(id-wanted);best=id}
    }
    if(best<0||best===shown||Math.abs(best-wanted)>8)return;
    if(!initialized){host.replaceChildren(sheet);initialized=true}
    const w=W*pointScale,h=H*pointScale;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(decoded.get(best),(width-w)*.5,(height-h)*.5,w,h);
    shown=best;annotate(best/N);
    if(cut&&moving&&stage.animate){
      stage.getAnimations().forEach(a=>a.cancel());
      stage.animate([{opacity:.62,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:156,easing:'ease-out'});
    }
    cut=false;
  }
  function change(i,first=false){
    if(i===current)return;
    current=i;
    const [,,,title,accent,caption]=scenes[i];
    const em=document.createElement('em');em.textContent=accent;
    $('#sceneName').replaceChildren(title+' ',em);
    $('#sceneCaption').textContent=caption;
    $('#shotNo').textContent=nums(i)+' / 07';
    stage.setAttribute('aria-label',scenes[i][7]);
    go.href=i===6?'#bo-pin':i>=4?'#bo-bms':'#cau-tao';
    go.firstChild.textContent=i===6?'Khám phá bộ pin ':'Đến mô hình ';
    steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    film.dataset.scene=i;
    prev.disabled=i===0;
    next.setAttribute('aria-label',i===6?'Xem lại từ đầu':'Cảnh tiếp');
    setIcon(next,i===6?'restart':'next');
    const poster=$('img',host);
    if(poster)poster.src='media/'+(i===6?'module':i>=4?'board':'cell')+'.webp';
    if(!first && moving && words.animate){
      words.getAnimations().forEach(a=>a.cancel());
      words.animate([{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:150,easing:'cubic-bezier(.2,.72,.19,1)'});
    }
  }
  function jump(i){
    i=(i+7)%7;
    measure();cut=i!==current;last=0;
    if(moving){
      window.scrollTo({top:start+scenes[i][1]*span,behavior:'instant'});wake();
    }else{
      position=scenes[i][1];paint(position);wake();
    }
  }
  prev.onclick=()=>jump(current-1);next.onclick=()=>jump(current+1);
  picker.onkeydown=e=>{
    const k=e.key;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(k))return;
    e.preventDefault();
    const j=steps.indexOf(e.target);
    const i=k==='Home'?0:k==='End'?6:(j+(k==='ArrowRight'?1:6))%7;
    steps[i].focus({preventScroll:true});jump(i);
  };
  $('#shotSource').onclick=()=>document.dispatchEvent(new CustomEvent('filmreference',
    {detail:{kind:current===6?'pack':current>=4?'board':'cell',part:current===6?5:scenes[current][6]}}));
  function paint(t){
    const i=scenes.reduce((k,s,j)=>t>=s[0]?j:k,0);
    change(i,current<0);
    steps.forEach((b,j)=>{
      const k=limit((t-scenes[j][0])/((scenes[j+1]?.[0]??1)-scenes[j][0]));
      if(fill[j]!==k){b.style.setProperty('--k',k.toFixed(3));fill[j]=k}
    });
    film.style.setProperty('--mix',ease(.6,.756,t).toFixed(3));
    host.style.opacity=(.69+.31*ease(0,.078,t)).toFixed(3);
  }
  // Orthographic anchors use the same geometry as the main viewer.
  function annotate(t){
    const w=width,h=height,g=pen, short=Math.min(w,h),small=w<480||h<340;
    g.clearRect(0,0,w,h);
    const E=(a,b)=>ease(a,b,t);
    const teal='#6dffe1',blue='#83d4ff',accent=t<.65?teal:blue;
    const x=w/2,y=h/2, r=short*.452;
    g.save();g.translate(x,y);g.rotate(t*1.82);
    g.strokeStyle=accent;
    for(let i=0;i<120;i++){
      const major=i%10===0;
      g.globalAlpha=major?.54:.20;
      g.lineWidth=major?1.4:.95;
      g.beginPath();g.moveTo(0,r+2);g.lineTo(0,r-(major?8:1.5));g.stroke();
      g.rotate(Math.PI/60);
    }
    g.globalAlpha=.19;g.lineWidth=.85;
    g.beginPath();g.arc(0,0,r+7,.14,2.72);g.stroke();
    g.beginPath();g.arc(0,0,r+7,3.28,5.87);g.stroke();
    g.restore();
    const point=mapped;
    function dot(x,y,c){
      g.save();g.fillStyle=c;g.shadowBlur=12;g.shadowColor=c;
      g.beginPath();g.arc(x,y,3.1,0,7);g.fill();g.shadowBlur=0;
      g.lineWidth=1;g.strokeStyle=c;g.beginPath();g.arc(x,y,6.2,0,7);g.stroke();g.restore();
    }
    function label(id,text,u,v,alpha=1,c=accent){
      if(alpha<=.02||h<158)return;
      const [a,b]=point(id);
      g.save();g.globalAlpha=alpha;
      g.font='bold '+(small?11:13)+'px Inter, sans-serif';
      const len=g.measureText(text).width+19;
      const X=Math.max(len/2+1,Math.min(w-len/2-1,w*u)),Y=h*v;
      g.lineWidth=2.7;g.strokeStyle='#021628ac';
      g.beginPath();g.moveTo(a,b);g.lineTo(X,Y+(b>Y?22:-22));g.lineTo(X,Y);g.stroke();
      g.strokeStyle=c;g.lineWidth=1;g.stroke();dot(a,b,c);
      g.fillStyle='#061322f5';g.strokeStyle=c+'85';
      g.beginPath();g.roundRect(X-len/2,Y-13,len,26,7);g.fill();g.stroke();
      g.textBaseline='middle';g.textAlign='center';g.fillStyle='#edfaff';g.fillText(text,X,Y+.5);
      g.restore();
    }
    // The visual handover links the outgoing terminal to the incoming sense
    // connector. The waveform is a metaphor, not a trace from the data set.
    if(t>.632 && t<.717){
      const [a,b]=point(12),[c,d]=point(0);
      const alpha=E(.632,.663)*(1-E(.685,.717));
      g.save();
      const color=g.createLinearGradient(a,b,c,d);
      color.addColorStop(0,teal); color.addColorStop(1,blue);
      g.strokeStyle=color;g.lineCap='round';g.shadowBlur=10;g.shadowColor=teal;
      for(let k=-3;k<=3;k++){
        g.beginPath();g.moveTo(a,b);
        const amp=short*.045*k*alpha;
        g.bezierCurveTo(a+(c-a)*.45,b+amp,c-(c-a)*.45,d-amp,c,d);
        g.lineWidth=k===0?1.8:1;g.globalAlpha=alpha*(k===0?1:.55);
        g.stroke();
        if(k===0){
          g.save();g.strokeStyle='white';g.lineWidth=3;
          g.setLineDash([w*.085,w*.26]);g.lineDashOffset=-(t-.632)*w*18;
          g.stroke();g.restore();
        }
      }
      g.globalAlpha=alpha;dot(a,b,teal);dot(c,d,blue);g.restore();
    }
    if(t<.618){
      label(11,'21700',.19,.65,E(.018,.085)*(1-E(.149,.19)));
      const polar=E(.18,.247)*(1-E(.302,.342));
      label(10,'Cực âm  −',.18,.82,polar);
      label(0,'Cực dương  +',.78,.17,polar);
      const can=E(.345,.41)*(1-E(.45,.49));
      label(0,'Nắp dương',.81,.12,can);
      label(4,'Cuộn điện cực',.52,.84,can);
      label(11,'Áo bọc',.135,.32,can);
      const spread=E(.476,.55)*(1-E(.595,.617));
      label(6,'Cực dương',.17,.19,spread);
      label(7,'Màng ngăn',.56,.89,spread);
      label(8,'Cực âm',.82,.20,spread);
      if(!small){
        label(5,'Lá nhôm',.154,.73,spread);
        label(9,'Lá đồng',.871,.72,spread);
      }
    }else if(t>.68){
      label(0,'Giắc đo cell',.244,.095,E(.692,.734)*(1-E(.748,.795)));
      const glow=E(.766,.825)*(1-E(.906,.935));
      if(glow>0){
        const nodes=[2,3,6].map(point);
        g.save();g.globalAlpha=glow;
        for(let i=0;i<2;i++){
          const [a,b]=nodes[i],[c,d]=nodes[i+1];
          const path=new Path2D();
          path.moveTo(a,b);path.bezierCurveTo((a+c)*.5,b,(a+c)*.5,d,c,d);
          g.strokeStyle='#47cfff';g.lineWidth=2;g.shadowColor='#2fcfff';g.shadowBlur=9;
          g.stroke(path);g.setLineDash([5,14]);g.lineDashOffset=-t*920;
          g.strokeStyle='#d5ffff';g.stroke(path);g.setLineDash([]);
        }
        g.restore();
      }
      label(2,'AFE',.135,.35,glow);
      label(3,'MCU',.69,.093,glow);
      label(6,'MOSFET',.844,.70,glow);
      label(3,'BMS · 8S',.76,.11,E(.957,.99));
    }
  }
  // No wheel listener. Track native scroll directly on the display clock.
  function wake(){if(live&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
  function frame(now){
    raf=0;
    if(!live||document.hidden||!width||!height)return;
    const target=moving?limit((scrollY-start)/span):position;
    const dt=last?Math.min(24,Math.max(1,now-last)):24;
    const distance=target-position;
    // Only blend coarse mouse detents. A chapter jump skips intervening poses.
    const jump=!last||!moving||Math.abs(distance)>.055||Math.abs(distance)<.0018;
    position=jump?target:position+distance*(1-Math.exp(-dt/22));
    last=now;
    const id=Math.round(position*N);
    if(id!==wanted||painted<0){
      sign=id>=wanted?1:-1;wanted=id;
      const k=Math.min(4,1+(id/112|0));
      strip(k);if(!requests.has(0))strip(0);
      if(moving&&!navigator.connection?.saveData){
        if(k<4&&id>k*112-83)strip(k+1);
        if(k>1&&id<(k-1)*112+48)strip(k-1);
      }
      queue();
    }
    if(position!==painted){paint(position);painted=position}
    display();
    if(position!==target)wake();
  }
  function measure(){
    const r=rail.getBoundingClientRect();
    start=scrollY+r.top;span=Math.max(1,r.height-film.offsetHeight);wake();
  }
  function resize(){
    measure();width=stage.clientWidth;height=stage.clientHeight;
    if(!width||!height)return;
    pointScale=Math.min(width/W,height/H);
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1220000/(width*height)));
    for(const canvas of [overlay,sheet]){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    shown=-1;last=0;wake();
  }
  function init(){measure();strip(0);strip(Math.min(4,1+Math.floor(limit((scrollY-start)/span)*4)))}
  // A still preference turns the long sequence into one manually paged view.
  // Preserve the reader's place, including if the toggle is below the film.
  function mode(){
    const rect=rail.getBoundingClientRect(), wasLong=rail.classList.contains('tracking');
    const start=scrollY+rect.top, span=rect.height-film.offsetHeight;
    if(!moving)position=scenes[Math.max(0,current)][1];
    rail.classList.toggle('tracking',moving);
    $('#filmHint span').textContent=moving?'Cuộn hoặc chọn cảnh':'Chọn cảnh';
    const delta=rail.offsetHeight-rect.height;
    // A paged scene normally sits at exactly zero. Allow sub-pixel rounding
    // so enabling scroll mode returns to the chosen scene on any pixel ratio.
    if(wasLong!==moving && rect.top<=1){
      const past=wasLong ? -rect.top>span+1 : rect.bottom<=0;
      const dest=past ? scrollY+delta : start+(moving?position*(rail.offsetHeight-film.offsetHeight):0);
      window.scrollTo({top:dest,behavior:'instant'});
    }
    last=0;measure();
  }
  window.addEventListener('online',()=>{if(live){init();painted=-1;wake()}});
  mode();paint(position);resize();
  new ResizeObserver(measure).observe($('.hero'));
  document.addEventListener('motionchange',mode);
  document.addEventListener('scroll',wake,{passive:true});
  document.addEventListener('visibilitychange',wake);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e])=>{
    live=e.isIntersecting;
    if(live){init();last=0;wake()}
  },{rootMargin:'410px'}).observe(film);
  document.fonts.ready.then(()=>{shown=-1;measure()});
})();
