/* BMS Lab 6.0 · lazy loader for the independent hardware explorer. */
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
    [.90,1,'Hệ pin','Tám cell.','Một hệ pin.','Tám cell mắc nối tiếp tạo thành hệ 8S. BMS so sánh điện áp từng cell để phát hiện chênh lệch.',0,'Bo BMS và tám cell ghép thành một cụm minh họa 8S']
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
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d',{alpha:true});
  const W=960,H=800,N=448,fill=[],frames=[],measures=new Map(),dial=$('#dial6');
  const play=$('#play6'),expand=$('#expand6'),meter=$('#meter6');
  const perf=new URLSearchParams(location.search).has('perf');
  const light=(navigator.deviceMemory||8)<=4,save=!!navigator.connection?.saveData;
  let live=false,current=-1,position=0,start=0,span=1,shown=-1,wanted=0,dir=1,raf=0;
  let width=0,height=0,pointScale=1,cut=false,worker,send,active=false,full=false;
  let lastRequest=-100,lastTarget=0,deadline=0,playing=false,clock=0,lastTick=0;
  let priorTime=0,lastEvent=0,hits=0,draws=0,worstGap=0,lastPaint=-1,level=-1;
  function mapped(i){
    const p=frames[shown].xy;
    return [width/2+(p[i*2]-W/2)*pointScale,height/2+(p[i*2+1]-H/2)*pointScale];
  }
  function receive(data){
    if(data.fallback){fallback();return}
    if(data.evict){
      for(const n of data.evict){frames[n]?.img.close?.();frames[n]=null}
      return;
    }
    const {n}=data;
    frames[n]?.img.close?.();frames[n]=data;
    if(shown<0||Math.abs(wanted-n)<Math.abs(wanted-shown))wake();
  }
  function fallback(){
    worker?.terminate();worker=null;
    send=filmDecoder(receive,document.baseURI,false);request(true);
  }
  function request(force=false){
    if(!send||(!force&&Math.abs(wanted-lastRequest)<4))return;
    lastRequest=wanted;
    send({id:wanted,active,light,still:!moving,save,dir,all:full||playing});
  }
  function connect(){
    active=true;
    if(!send){
      try{
        if(!window.createImageBitmap)throw Error();
        worker=new Worker('decode6.js');
        worker.onmessage=e=>receive(e.data);
        worker.onerror=e=>{e.preventDefault();fallback()};
        send=data=>worker.postMessage(data);
      }catch{fallback()}
    }
    request(true);
  }
  function closest(n){
    if(frames[n])return n;
    for(let d=1;d<=N;d++){
      if(frames[n-dir*d])return n-dir*d;
      if(frames[n+dir*d])return n+dir*d;
    }
    return -1;
  }
  function display(){
    const best=closest(wanted);
    if(best===shown||best<0)return;
    const {img,w,x,y}=frames[best],s=pointScale*W/w;
    if(!sheet.isConnected)host.replaceChildren(sheet);
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(img,(width-W*pointScale)*.5+x*s,(height-H*pointScale)*.5+y*s,img.width*s,img.height*s);
    shown=best;annotate(best/N);
    if(cut&&moving&&stage.animate){
      stage.getAnimations().forEach(a=>a.cancel());
      stage.animate([{opacity:.74,transform:'scale(.984)'},{opacity:1,transform:'none'}],{duration:128,easing:'cubic-bezier(.16,.7,.26,1)'});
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
      words.animate([{opacity:.68,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:116,easing:'cubic-bezier(.2,.72,.19,1)'});
    }
  }
  function jump(i){
    pause();i=(i+7)%7;measure();cut=i!==current;seek(scenes[i][1]);request(true);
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
    const mix=Math.round(ease(.6,.756,t)*100);
    if(level!==mix){level=mix;film.style.setProperty('--mix',mix/100)}
  }
  // Orthographic anchors use the same geometry as the main viewer.
  function annotate(t){
    const w=width,h=height,g=pen, short=Math.min(w,h),small=w<480||h<340;
    g.clearRect(0,0,w,h);
    const E=(a,b)=>ease(a,b,t);
    const teal='#6dffe1',blue='#83d4ff',accent=t<.65?teal:blue;
    const point=mapped;
    function dot(x,y,c){
      g.save();g.fillStyle=c;g.globalAlpha*=.33;g.beginPath();g.arc(x,y,7,0,7);g.fill();g.globalAlpha/=.33;
      g.beginPath();g.arc(x,y,3.1,0,7);g.fill();g.shadowBlur=0;
      g.lineWidth=1;g.strokeStyle=c;g.beginPath();g.arc(x,y,6.2,0,7);g.stroke();g.restore();
    }
    function label(id,text,u,v,alpha=1,c=accent){
      if(alpha<=.02||h<158)return;
      const [a,b]=point(id);
      g.save();g.globalAlpha=alpha;
      g.font='bold '+(small?11:Math.max(13,Math.min(20,Math.round(w*.017))))+'px Inter, sans-serif';
      const key=g.font+text;
      if(!measures.has(key))measures.set(key,g.measureText(text).width+19);
      const len=measures.get(key);
      const X=Math.max(len/2+1,Math.min(w-len/2-1,w*u)),Y=h*v;
      g.lineWidth=2.4;g.strokeStyle='#021628ac';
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
      g.strokeStyle=color;g.lineCap='round';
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
      const polar=E(.166,.245)*(1-E(.302,.342));
      label(10,'Cực âm  −',.18,.82,polar);
      label(0,'Cực dương  +',.78,.17,polar);
      const can=E(.338,.41)*(1-E(.45,.49));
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
          g.strokeStyle='#47cfff';g.lineWidth=2;g.shadowColor='#2fcfff';
          g.stroke(path);
          const u=((t-.765)*15+1-i*.38)%1;
          const px=a+(c-a)*(u*(1.5+u*(u-1.5))),py=b+(d-b)*u*u*(3-2*u);
          dot(px,py,'#dcffff');g.setLineDash([5,14]);g.lineDashOffset=-t*920;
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
  let sampling=null,wheelStamp=0;
  function wake(){if((live||full)&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
  function draw(t){
    const begin=sampling?performance.now():0;
    position=limit(t);
    const id=Math.round(position*N);
    if(id!==wanted){
      const newDir=Math.sign(id-wanted),turn=newDir!==dir;
      dir=newDir;wanted=id;request(turn||cut||id===0||id===N);
    }
    const previous=shown;
    display();
    if(position!==lastPaint){
      paint(position);lastPaint=position;
      dial.style.transform='translate(-50%,-50%) rotate('+(position*102).toFixed(2)+'deg)';
    }
    if(sampling&&shown!==previous)sampling.push(performance.now()-begin);
    if(perf&&wheelStamp&&shown!==previous){
      meter.textContent='Cuộn → vẽ '+Math.round(performance.now()-wheelStamp)+' ms · '+shown+'/'+wanted;
      wheelStamp=0;
    }
  }
  // Absolute native coordinates. Only an isolated, coarse mouse detent gets
  // a short interpolated tail. Reversing direction discards it immediately.
  function scrub(target,now){
    const delta=target-lastTarget;
    if(delta){
      const reversed=delta*(lastTarget-position)<0||Math.sign(delta)!==dir;
      deadline=!reversed&&Math.abs(delta)>.012&&Math.abs(delta)<.052&&now-lastEvent>45?now+26:0;
      lastTarget=target;lastEvent=now;
    }
    const k=Math.max(0,(deadline-now)/26);
    draw(target-(target-position)*.43*k*k);
    if(k>0)wake();
  }
  function frame(now){
    raf=0;
    if((!full&&!live)||document.hidden||!width||!height)return;
    if(playing){
      const dt=lastTick?Math.min(64,now-lastTick):0;lastTick=now;
      clock=Math.min(1,clock+dt/26000);
      draw(clock);syncPage();
      if(clock>=1)pause();else wake();
    }else if(full||!moving)draw(position);
    else scrub(limit((scrollY-start)/span),now);
    if(perf&&shown>=0&&!sampling&&!wheelStamp&&!meter.textContent.startsWith('p95')&&!meter.textContent.startsWith('Cuộn')){
      const gap=now-priorTime;
      if(gap>0&&gap<150)worstGap=Math.max(worstGap,gap);
      priorTime=now;draws++;hits+=shown===wanted;
      if(draws%8===1||!raf)meter.textContent=(worker?'Worker':'Main')+' · '+frames.filter(Boolean).length+' ảnh · '+shown+'/'+wanted+' · '+Math.round(hits*100/draws)+'% khớp · Δ '+worstGap.toFixed(1)+' ms';
    }
  }
  function measure(){
    if(full)return;
    const rect=rail.getBoundingClientRect();
    start=scrollY+rect.top;span=Math.max(1,rect.height-film.offsetHeight);wake();
  }
  function resize(){
    measure();width=stage.clientWidth;height=stage.clientHeight;
    if(!width||!height)return;
    pointScale=Math.min(width/W,height/H);
    const ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1500000/(width*height)));
    for(const canvas of [overlay,sheet]){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    dial.style.width=Math.round(Math.min(width,height)*.93)+'px';
    shown=-1;wake();
  }
  function syncPage(){
    if(moving&&!full)window.scrollTo({top:start+span*position,behavior:'instant'});
  }
  function seek(t){
    lastTarget=position=limit(t);deadline=0;priorTime=0;
    syncPage();draw(position);wake();
  }
  function pause(){
    playing=false;lastTick=0;play.setAttribute('aria-pressed','false');
    play.title=play.ariaLabel='Phát hành trình';setIcon(play,'play');
  }
  function toggle(){
    if(playing){pause();return}
    if(!moving)return;
    if(position>.998)seek(0);
    playing=true;clock=position;lastTick=0;request(true);
    play.title=play.ariaLabel='Tạm dừng';setIcon(play,'pause');play.setAttribute('aria-pressed','true');wake();
  }
  play.onclick=toggle;
  function fullState(){
    full=document.fullscreenElement===film||film.classList.contains('theatre');
    document.documentElement.classList.toggle('show6',full);
    if(perf)$('#test6').hidden=full;
    expand.title=expand.ariaLabel=full?'Thoát toàn màn hình':'Toàn màn hình';
    setIcon(expand,full?'collapseView':'expandView');
    if(full){connect();film.focus({preventScroll:true})}
    resize();syncPage();request(true);wake();
  }
  function leave(){
    if(document.fullscreenElement===film)return document.exitFullscreen();
    film.classList.remove('theatre');fullState();
  }
  expand.onclick=async()=>{
    if(full){leave();return}
    try{await film.requestFullscreen({navigationUI:'hide'})}
    catch{film.classList.add('theatre');fullState()}
  };
  document.addEventListener('fullscreenchange',fullState);
  film.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY)return;
    if(playing)pause();
    if(perf)wheelStamp=e.timeStamp;
    if(!full)return;
    if(moving)draw(position+Math.sign(e.deltaY)*Math.min(.08,Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?height:1)/Math.max(2800,height*4.65)));
    else if(performance.now()-lastEvent>240){lastEvent=performance.now();jump(Math.max(0,Math.min(6,current+Math.sign(e.deltaY))))}
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
    if(playing&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))pause();
    if(!full)return;
    if(e.key==='Escape'&&film.classList.contains('theatre'))leave();
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(current+(e.key==='ArrowRight'?1:-1))}
    if(e.key===' '&&e.target===film){e.preventDefault();toggle()}
  });
  for(const name of ['touchstart','pointerdown'])document.addEventListener(name,e=>{if(playing&&!play.contains(e.target))pause()},{passive:true});
  go.addEventListener('click',async e=>{
    pause();
    if(full){e.preventDefault();const hash=go.hash;await leave();location.hash=hash;$(hash)?.scrollIntoView({behavior:'instant'})}
  });
  function mode(){
    pause();play.hidden=!moving;
    const rect=rail.getBoundingClientRect(),before=rail.classList.contains('tracking'),oldSpan=rect.height-film.offsetHeight;
    if(!moving)position=scenes[Math.max(0,current)][1];
    rail.classList.toggle('tracking',moving);
    $('#filmHint span').textContent=moving?'Cuộn hoặc chọn cảnh':'Chọn cảnh';
    if(before!==moving&&rect.top<=1&&!full){
      const past=before?-rect.top>oldSpan+1:rect.bottom<=0;
      const dest=past?scrollY+rail.offsetHeight-rect.height:scrollY+rect.top+(moving?position*(rail.offsetHeight-film.offsetHeight):0);
      window.scrollTo({top:dest,behavior:'instant'});
    }
    measure();request(true);wake();
  }
  // Opt-in, local only. Compare idle callbacks and the same scroll path.
  if(perf){
    const test=$('#test6');
    let trial=null;
    test.hidden=false;
    test.onclick=()=>{
      if(trial||!moving||full)return;
      pause();measure();test.disabled=true;wheelStamp=0;
      const intervals=[],idle=[],duration=7800;
      let origin=0,first=0,last=0,match=0,observed=0;
      const stop=()=>{
        trial=null;test.disabled=false;test.textContent='Đo lại';sampling=null;
        for(const type of ['wheel','pointerdown','keydown'])window.removeEventListener(type,stop);
      };
      const p95=list=>list.length?list.sort((a,b)=>a-b)[Math.floor(list.length*.95)].toFixed(1):'—';
      function sample(now){
        if(!trial)return;
        if(!origin)origin=now;
        if(!first){
          if(last)idle.push(now-last);
          if(now-origin<3100){last=now;trial=requestAnimationFrame(sample);return}
          first=now;last=0;sampling=[];test.textContent='Đang cuộn…';
        }
        const elapsed=now-first;
        if(last){
          intervals.push(now-last);match+=wanted===shown;observed++;
        }
        last=now;
        const k=limit(elapsed/duration);
        window.scrollTo({top:start+span*(1-Math.abs(2*k-1)),behavior:'instant'});
        if(k<1){trial=requestAnimationFrame(sample);return}
        const result='p95 · Đứng yên '+p95(idle)+' ms · Cuộn '+p95(intervals)+' ms · Vẽ '+p95(sampling)+' ms';
        stop();meter.textContent=result;
        test.textContent=(1000*observed/elapsed).toFixed(1)+' Hz · '+Math.round(100*match/observed)+'% khớp';
        test.title=result;
      }
      test.textContent='Đang đo nền…';
      for(const type of ['wheel','pointerdown','keydown'])window.addEventListener(type,stop,{passive:true});
      trial=requestAnimationFrame(sample);
    };
  }

  meter.hidden=!perf;
  mode();paint(position);resize();
  new ResizeObserver(measure).observe($('.hero'));
  document.addEventListener('motionchange',mode);
  // Read the latest scroll position in the native scroll event. No wheel
  // interception, scroll lock or extra frame of latency during free scrolling.
  document.addEventListener('scroll',()=>{
    if(!live||playing||full||!moving||document.hidden||!width||!height)return;
    scrub(limit((scrollY-start)/span),performance.now());
  },{passive:true});
  window.addEventListener('online',()=>{if(active)request(true)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else wake()});
  new ResizeObserver(resize).observe(stage);
  let unload;
  new IntersectionObserver(([e])=>{
    live=e.isIntersecting;clearTimeout(unload);
    if(live||full){measure();connect();wake()}
    else{pause();unload=setTimeout(()=>{if(!live&&!full){active=false;request(true)}},2200)}
  },{rootMargin:'130px'}).observe(film);
  if(!save&&scrollY<innerHeight*1.5)connect();
  document.fonts.ready.then(()=>{shown=-1;measures.clear();measure();wake()});
})();
