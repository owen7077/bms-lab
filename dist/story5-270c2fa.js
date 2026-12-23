/* BMS Lab 5.0. The film and the free viewer load one local Three build. */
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
  // All transforms are absolute functions of the scroll position. Reversing
  // direction or jumping between chapters never depends on an earlier frame.
  function pose(T,asset,camera,t,width,height,board){
    const E=(a,b)=>ease(a,b,t);
    const handoff=E(.619,.733), close=E(.15,.294), lift=E(.30,.445);
    const layers=E(.45,.565), exit=E(.601,.675);
    const assemble=E(.90,.988), chips=E(.75,.853)*(1-E(.90,.962));
    const angle=E(.015,.157), side=E(.335,.56), table=E(.642,.765);
    const {root,parts,base}=asset;
    let amount,roll,pitch,yaw,zoom;
    if(!board){
      amount=lift*(1-exit);
      pitch=.17+.23*angle-.18*close+.14*side+.21*exit;
      yaw=-.86+.94*angle+.57*close-.72*lift+.22*layers+1.28*exit;
      roll=-.47-.15*angle-.951*close+.48*lift+.88*layers-.57*exit;
      zoom=(.77+.12*angle+.155*close-.185*lift+.09*layers-.23*exit);
      asset.sweep=t<.15 ? -3.3+6.6*E(0,.15):null;
    }else{
      amount=chips;
      pitch=.20+.70*table-.19*chips-.42*assemble;
      yaw=-.61+1.01*table-.27*chips+.12*assemble;
      roll=.37-.49*table+.075*chips+.12*assemble;
      zoom=.74+.24*table-.065*chips;
      asset.sweep=t<.766 ? -5.4+10.8*E(.645,.766):null;
      base.carrier.visible=false;
    }
    const direct=()=>{
      for(const p of parts){
        p.emphasis=0;
        if(!board){
          if(p.id>=5 && p.id<=9){
            const k=E(.443+.006*(p.id-5),.548+.005*(p.id-5))*(1-exit);
            p.group.position.copy(p.center).addScaledVector(p.offset,k);
            p.group.rotation.set(...p.turn.map(v=>v*k));
            p.emphasis=.13*k;
          }
          if(p.id===4)p.emphasis=lift*.35*(1-layers)*(1-exit);
        }else{
          if(p.id===0)p.emphasis=table*.58*(1-chips)*(1-assemble);
          if([2,3,6].includes(p.id))p.emphasis=.8*chips;
          else p.emphasis-=.42*chips;
        }
      }
    };
    hardwareStudio.pose(T,asset,camera,{width,height,amount,roll,pitch,yaw,zoom,labels:false,solo:-1,direct});
    if(board&&t>.90){
      const {carrier,cans,rack}=base;
      carrier.visible=true;
      // Frame the final resting bounds, never the entering pieces.
      carrier.position.y=rack.position.y=0;
      for(const g of cans)g.position.y=0;
      root.updateMatrixWorld(true);
      const b=asset.bounds.clone();
      carrier.traverseVisible(o=>{
        if(o.isMesh)b.union(asset.scratchBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
      });
      const size=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
      camera.position.x+=(center.x-camera.position.x)*assemble;
      camera.position.y+=(center.y-camera.position.y)*assemble;
      camera.zoom+=(Math.min(width*.82/size.x,height*.85/size.y)-camera.zoom)*assemble;
      carrier.position.y=-7.6*(1-E(.901,.984));
      rack.position.y=-2.8*(1-E(.935,.994));
      cans.forEach((g,i)=>g.position.y=-2.5*(1-E(.90+i*.006,.958+i*.005)));
      root.updateMatrixWorld(true);
    }
    // Pan across two real subjects, with one projection per object.
    camera.position.x+=width/camera.zoom*(board?handoff-1:handoff)*1.12;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  }
  function render(T,engine,assets,camera,t,w,h){
    const showCell=t<.722;
    if(showCell){
      const m=assets('cell');
      pose(T,m,camera,t,w,h,false);
      engine.draw(m,camera,[.29,1,.88]);
      if(t>.627)m.contact=project(m,camera,0,w,h);
    }
    if(t>.627){
      const m=assets('board');
      pose(T,m,camera,t,w,h,true);
      m.append=showCell;
      engine.draw(m,camera,[.38,.85,1]);
    }
  }
  function project(model,camera,id,w,h){
    const part=model.parts[id];
    const v=part.anchor.clone();
    if(id===10&&!model.base)v.set(0,-2.81,.54);
    v.applyMatrix4(part.group.matrixWorld).project(camera);
    return [(1+v.x)*w/2,(1-v.y)*h/2];
  }
  return {scenes,ease,limit,pose,render,project};
})();

(()=>{
  const {scenes,ease,limit,project}=filmStudio;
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
  let current=-1,position=0,raf=0,prior=-1,live=false,loading=false;
  let width=0,height=0,ratio=0,res=0,engine,camera,T,last=0,settle=0,refine=false;
  const cache={};
  function asset(kind){
    if(!cache[kind]){
      const m=hardwareModels.build(T,kind);
      if(kind==='board')m.base=hardwareModels.moduleBase(T,m.root);
      cache[kind]=m;
    }
    return cache[kind];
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
    go.href=i>=4?'#bo-bms':'#cau-tao';
    go.firstChild.textContent=i===6?'Khám phá bo BMS ':'Đến mô hình ';
    steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    film.dataset.scene=i;
    prev.disabled=i===0;
    next.setAttribute('aria-label',i===6?'Xem lại từ đầu':'Cảnh tiếp');
    setIcon(next,i===6?'restart':'next');
    const poster=$('img',host);
    if(poster)poster.src='media/'+(i===6?'module':i>=4?'board':'cell')+'.webp';
    if(!first && moving && words.animate){
      words.getAnimations().forEach(a=>a.cancel());
      words.animate([{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.2,.72,.19,1)'});
    }
  }
  function jump(i){
    i=(i+7)%7;
    const r=rail.getBoundingClientRect();
    const top=scrollY+r.top;
    if(moving){
      window.scrollTo({top:top+scenes[i][1]*(r.height-film.offsetHeight),behavior:'smooth'});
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
    {detail:{kind:current>=4?'board':'cell',part:scenes[current][6]}}));
  function paint(t){
    const i=scenes.reduce((k,s,j)=>t>=s[0]?j:k,0);
    change(i,current<0);
    steps.forEach((b,j)=>{
      const k=limit((t-scenes[j][0])/((scenes[j+1]?.[0]??1)-scenes[j][0]));
      b.style.setProperty('--k',k.toFixed(3));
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
    const point=id=>project(t<.62?cache.cell:cache.board,camera,id,w,h);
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
      const [a,b]=cache.cell.contact,[c,d]=project(cache.board,camera,0,w,h);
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
  function wake(){if(live&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
  function frame(now){
    raf=0;
    if(!live || document.hidden||!width||!height)return;
    if(moving){
      const r=rail.getBoundingClientRect();
      position=limit(-r.top/Math.max(1,r.height-film.offsetHeight));
    }
    if(prior===position&&!refine)return;
    if(engine&&!refine&&now-last<engine.interval-1){wake();return}
    last=now;paint(position);
    if(!engine)return;
    if(refine&&prior!==position)refine=false;
    const slow=engine.interval>30;
    const scale=Math.min(refine?2:ratio,Math.sqrt((refine?1740000:slow?205000:990000)/(width*height)));
    if(scale!==res){res=scale;engine.resize(width,height,scale)}
    filmStudio.render(T,engine,asset,camera,position,width,height);
    annotate(position);prior=position;
    if(!refine){
      clearTimeout(settle);
      settle=setTimeout(()=>{refine=true;wake()},170);
    }
    refine=false;
  }
  function resize(){
    width=stage.clientWidth;height=stage.clientHeight;
    if(!width||!height)return;
    ratio=Math.min(devicePixelRatio||1,2);
    overlay.width=Math.round(width*ratio);overlay.height=Math.round(height*ratio);
    pen.setTransform(ratio,0,0,ratio,0,0);
    prior=-1;res=0;wake();
  }
  function init(){
    if(engine||loading)return;
    loading=true;
    loadHardware().then(()=>{
      T=window.THREE;
      camera=new T.OrthographicCamera(-1,1,1,-1,.05,100);
      engine=hardwareStudio.create(T,host,resize);
      resize();
    },()=>{loading=false});
  }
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
    prior=-1;wake();
  }
  mode();paint(position);
  document.addEventListener('motionchange',mode);
  document.addEventListener('scroll',wake,{passive:true});
  document.addEventListener('visibilitychange',wake);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e])=>{
    live=e.isIntersecting;
    if(live){init();wake()}
  },{rootMargin:'230px'}).observe(film);
  document.fonts.ready.then(()=>{prior=-1;wake()});
})();
