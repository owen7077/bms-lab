/* Independent, opt-in presentation. The scrolling story keeps its own clock. */
(()=>{
  'use strict';
  const scenes=[
    {nav:'Cell pin',tag:'01 / Cell Li-ion 21700',title:['Bên trong','một cell.'],
      text:'Dưới vỏ thép là hai điện cực cuộn cùng màng ngăn. Khi pin xả, ion lithium đi qua màng ngăn, còn electron đi qua mạch ngoài.',
      facts:['Điện áp danh định','3,6 V','Dung lượng điển hình','4,2 Ah'],go:['Khám phá từng lớp','#cau-tao'],
      kind:'cell',rgb:[94,249,211],pins:[[0,'Cực dương',1,.18],[4,'Cuộn điện cực',0,.44],[9,'Lá đồng',1,.80]]},
    {nav:'Bộ pin',tag:'02 / Cấu hình 8S1P',title:['Tám cell,','một bộ pin.'],
      text:'Điện áp tám cell mắc nối tiếp cộng lại thành 28,8 V danh định. Hai bộ pin có cùng điện áp tổng vẫn có thể khác nhau ở từng cell.',
      facts:['Điện áp danh định','28,8 V','Dung lượng điển hình','4,2 Ah'],go:['So sánh hai cấu hình','#bo-pin'],
      kind:'pack',rgb:[104,224,246],pins:[[1,'Bo BMS',0,.17],[5,'Cụm cell',1,.43],[8,'Tấm truyền nhiệt',1,.86]]},
    {nav:'Bo BMS',tag:'03 / Đường tín hiệu minh họa',title:['BMS xử lý','tín hiệu.'],
      text:'Khối đo AFE đọc điện áp từng cell. Vi điều khiển MCU xử lý tín hiệu và ra lệnh cho MOSFET đóng hoặc ngắt đường dẫn dòng điện.',
      facts:['Khối đo','AFE','Khối xử lý','MCU'],go:['Xem cận cảnh bo mạch','#bo-bms'],
      kind:'board',rgb:[141,185,255],pins:[[2,'AFE',0,.60],[3,'MCU',0,.13],[6,'MOSFET',1,.84]]},
    {nav:'Mô phỏng',tag:'04 / Mô phỏng Thévenin 1RC',title:['Xả, nghỉ','rồi nạp.'],
      text:'Sau 30 phút xả, mức sạc giảm từ 80% xuống 55%. Trong 10 phút nghỉ, điện áp hồi phục dù mức sạc vẫn giữ nguyên.',
      facts:['Mức sạc','80,00%','Điện áp','3,975 V'],go:['Mở mô phỏng 55 phút','#mo-phong'],rgb:[87,237,205]},
    {nav:'Dữ liệu đo',tag:'05 / P42A · A11 · 3,7 V · 25 °C',title:['Năm giây','xung xả.'],
      text:'Sáu mẫu cho thấy độ sụt áp tăng dần. Nhóm giữ riêng cell A11 để so sánh số đo với dự đoán của mô hình 1RC đã khớp trên 11 cell khác.',
      facts:['Đo được','','Dự đoán 1RC',''],go:['Xem dữ liệu và sai số','#nghien-cuu'],rgb:[144,209,255]}
  ];
  const dlg=$('#show7'),host=$('#mesh7'),stage=$('#stage7'),range=$('#seek7'),play=$('#play7'),
    pins=$('#pins7'),rig=$('#rig7'),chart=$('#chart7'),more=$('#more7'),full=$('#full7');
  const pad=v=>String(v).padStart(2,'0'),stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60)),
    clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
  const chapters=scenes.map((s,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<b>0'+(i+1)+'</b>'+s.nav;
    b.onclick=()=>jump(i);$('#chapters7').append(b);return b;
  });
  let ms=0,index=-1,playing=false,raf=0,origin=0,anim=[],initializing,failed=false;
  let engine,camera,T,scene,w,h,ratio,dirty=true,last=-Infinity,focusNodes=[],readouts=[],drawGraph;
  const models={},samples=pulses[0]['3.7'].A11,seconds=cyclic.length-1;
  const paths=['section-65.webp','media/module.webp','media/board.webp'];
  function fallback(){
    failed=true;$('#loading7').hidden=true;pins.replaceChildren();
    if(index<3){let poster=new Image();poster.src=paths[index];poster.alt=scenes[index].nav;host.replaceChildren(poster)}
  }
  function prepare(){
    if(initializing||failed)return;
    initializing=Promise.race([loadHardware(),new Promise((_,fail)=>setTimeout(()=>fail(new Error('timeout')),8000))]).then(()=>{
      T=window.THREE;camera=new T.OrthographicCamera(-1,1,1,-1,.05,100);
      engine=hardwareStudio.create(T,host,()=>{dirty=true;invalidate()});
      $('#loading7').hidden=true;dirty=true;invalidate();
    }).catch(fallback);
  }
  function layout(){
    if(!dlg.open||rig.hidden||!engine)return;
    const x=host.clientWidth,y=host.clientHeight;
    if(!x||!y)return;
    const cpu=engine.interval>30,cap=cpu?(playing?335000:1250000):1900000;
    const d=Math.min(2,Math.max(1.35,devicePixelRatio),Math.sqrt(cap/(x*y)));
    if(w!==x||h!==y||ratio!==d||dirty){
      w=x;h=y;ratio=d;engine.resize(w,h,ratio);pins.setAttribute('viewBox','0 0 '+w+' '+h);dirty=false;
    }
  }
  function initPins(s){
    pins.innerHTML=s.pins.map(([id,label,side])=>'<g><path fill="none" stroke="var(--ice)" stroke-opacity=".6"/><circle r="9" fill="var(--ice)" fill-opacity=".2"/><circle r="3.4" fill="#fff"/><text text-anchor="'+(side?'end':'start')+'">'+label+'</text></g>').join('')+
      '<path id="route7" fill="none" stroke="var(--ice)" stroke-width="2.5"/><circle id="dot7" fill="#fff" r="5.5" style="filter:drop-shadow(0 0 7px var(--ice))"/>';
    focusNodes=$$('g',pins).map(g=>g.children);
  }
  function drawModel(s,t){
    if(failed)return;
    if(!engine){prepare();return}
    layout();if(!w||!h)return;
    const pack=s.kind==='pack',board=s.kind==='board';
    scene=models[s.kind]??=hardwareModels.build(T,s.kind,false);
    const amount=ease((t-.035)/.38),turn=ease(t);
    const state={width:w,height:h,solo:-1,labels:false,amount,zoom:pack?.88:board?.84:.91,
      yaw:(pack?.22:board?.28:-.32)+turn*(board?.27:.48),
      pitch:pack?.38:board?.82:.34,roll:board?-.095:pack?-.08:-.50-.15*turn};
    const k=clamp((t-.41)/.49)*2;
    for(const p of scene.parts)p.emphasis=board&&t>.41?(s.pins[Math.min(2,Math.round(k))][0]===p.id?.87:-.32):0;
    hardwareStudio.pose(T,scene,camera,state);
    engine.draw(scene,camera,s.rgb.map(n=>n/255));
    pins.style.opacity=String(ease((t-.25)/.16));
    const points=s.pins.map(([id,label,side,level],i)=>{
      const p=scene.parts[id],v=p.anchor.clone().applyMatrix4(p.group.matrixWorld).project(camera);
      const x=(1+v.x)*w/2,y=(1-v.y)*h/2,a=w*(side?.98:.02),b=h*level;
      const [line,halo,point,text]=focusNodes[i];
      const bend=a+(x-a)*.57;
      line.setAttribute('d','M'+a+','+b+'H'+bend+'L'+x+','+y);
      for(const c of [halo,point]){c.setAttribute('cx',x);c.setAttribute('cy',y)}
      text.setAttribute('x',a);text.setAttribute('y',b-10);
      return [x,y];
    });
    const path=$('#route7'),dot=$('#dot7');
    if(board&&k>0){
      const j=Math.min(1,Math.floor(k)),p=points[j].map((a,l)=>a+(points[j+1][l]-a)*(k-j));
      path.setAttribute('d','M'+points.slice(0,j+1).concat([p]).join('L'));
      dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);dot.setAttribute('opacity',1);
    }else{path.removeAttribute('d');dot.setAttribute('opacity',0)}
  }
  function graph(measured){
    const scale=measured?5:seconds,X=t=>58+604*t/scale,Y=v=>315-252*(v-(measured?30:50))/(measured?20:35);
    const data=measured?samples.map(r=>[r[0],r[1],r[4]]):cyclic.flatMap((r,i)=>i%15?[]:[[i,100*r[1]]]);
    const line=(x,y,a,b,attr='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="#bfeeff29" '+attr+'/>';
    const label=(x,y,v,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+v+'</text>';
    const path=j=>data.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(2)+','+Y(p[j]).toFixed(2)).join('');
    let a='';
    for(const v of measured?[30,35,40,45,50]:[50,60,70,80]){
      a+=line(58,Y(v),662,Y(v))+label(42,Y(v)+6,v,'end');
    }
    for(const v of measured?[0,1,2,3,4,5]:[0,600,1200,1800,2400,3300]){
      a+=label(X(v),350,measured?v+' s':v/60+'′');
    }
    if(!measured){
      for(const t of [1800,2400])a+=line(X(t),52,X(t),315,'stroke-dasharray="4 4"');
      a+=label(X(900),29,'Xả')+label(X(2100),29,'Nghỉ')+label(X(2850),29,'Nạp');
    }
    const curve=(j,color)=>'<path d="'+path(j)+'" fill="none" stroke="'+color+'" stroke-width="3.4" stroke-linejoin="round" '+(j===2?'stroke-dasharray="8 6"':'')+'/>';
    const traces=curve(1,'var(--ice)')+(measured?curve(2,'#ffa975')+data.map(p=>'<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="5" fill="var(--ice)"/>').join(''):'');
    const legend=measured?'<span>Sụt áp đo được (mV)</span><span>Mô hình 1RC</span>':'<span>Mức sạc (%)</span>';
    chart.innerHTML='<div class="key7">'+legend+'</div><svg viewBox="0 0 710 390" aria-hidden="true"><defs><clipPath id="mask7"><rect id="area7" width="0" height="322"/></clipPath></defs>'+a+
      '<g opacity=".2">'+traces+'</g><g clip-path="url(#mask7)">'+traces+'</g><g id="cursor7">'+line(0,46,0,315,'style="stroke:var(--ice)" stroke-dasharray="4 6"')+'<circle r="15" fill="var(--ice)" opacity=".25"/><circle r="6" fill="white"/></g></svg><small id="source7"></small>';
    const cursor=$('#cursor7'),area=$('#area7'),note=$('#source7');
    let prev=-1;
    return t=>{
      const progress=clamp((t-.05)/.85);
      const i=measured?Math.min(samples.length-1,Math.floor(progress*samples.length)):Math.round(progress*seconds);
      if(i===prev)return;prev=i;
      const row=measured?samples[i]:cyclic[i],x=X(measured?row[0]:i),y=Y(measured?row[1]:100*row[1]);
      cursor.setAttribute('transform','translate('+x+',0)');
      for(const circle of $$('circle',cursor))circle.setAttribute('cy',y);
      area.setAttribute('width',x+(measured?6:0));
      readouts[0].textContent=vn(row[1]*(measured?1:100))+(measured?' mV':'%');
      readouts[1].textContent=measured?vn(row[4])+' mV':vn(row[2],3)+' V';
      note.textContent=measured?'Mẫu '+(i+1)+'/6  ·  '+vn(row[0],3)+' s  ·  Khan và cộng sự (2025), Phase 1':'Chu kỳ giả định  ·  '+stamp(i)+'  ·  '+(row[0]===0?'Nghỉ':(row[0]>0?'Xả ':'Nạp ')+vn(Math.abs(row[0]))+' A');
    };
  }
  function change(i){
    const s=scenes[i];index=i;
    dlg.style.setProperty('--ice','rgb('+s.rgb+')');dlg.style.setProperty('--amb',s.rgb.join(','));
    $('#type7').textContent=s.tag;
    $('#heading7').innerHTML=s.title[0]+'<span>'+s.title[1]+'</span>';
    $('#desc7').textContent=s.text;
    $('#facts7').innerHTML=[0,2].map(n=>'<div><small>'+s.facts[n]+'</small><b>'+s.facts[n+1]+'</b></div>').join('');
    readouts=$$('#facts7 b');more.href=s.go[1];more.textContent=s.go[0];
    chapters.forEach((b,n)=>b.setAttribute('aria-current',n===i?'step':'false'));
    $('#prev7').disabled=i===0;$('#next7').disabled=i===4;
    chart.hidden=!!s.kind;rig.hidden=!s.kind;
    if(s.kind){if(failed)fallback();else initPins(s)}else drawGraph=graph(i===4);
    anim.forEach(a=>a.cancel());anim=[];
    if(moving&&!scrubbing&&stage.animate){
      const intro=(el,from,ms)=>anim.push(el.animate([from,{opacity:1,transform:'none'}],{duration:ms,easing:'cubic-bezier(.19,.78,.3,1)'}));
      intro($('#copy7'),{opacity:0,transform:'translateY(16px)'},480);
      intro($('#visual7'),{opacity:0,transform:'translateX(4%) scale(.96)'},580);
    }
  }
  let scrubbing=false;
  function render(now,force=false){
    if(!dlg.open)return;
    const i=Math.min(4,Math.floor(ms/12000)),t=clamp(ms/12000-i),switched=i!==index;
    if(switched)change(i);
    // A short fade at the edit point leaves controls and clock stable.
    const fade=moving&&playing&&i<4?1-ease((t-.976)/.024):1;
    stage.style.opacity=String(fade);
    if(i<3){
      if(force||switched||now-last>=(engine?.interval??17)-.75){
        last=now;
        try{drawModel(scenes[i],moving?t:.8)}catch(e){console.warn('3D',e);fallback()}
      }
    }else drawGraph(t);
    const quant=Math.floor(ms/100);
    if(+range.value!==quant||force||switched){
      range.value=quant;range.style.setProperty('--played',ms/600+'%');
      $('#now7').textContent=stamp(ms/1000);
      range.setAttribute('aria-valuetext',stamp(ms/1000)+' · '+scenes[i].nav);
    }
  }
  function invalidate(){
    if(!dlg.open)return;
    if(!playing)render(performance.now(),true);
  }
  function controls(){
    const title=playing?'Tạm dừng':ms>=60000?'Phát lại':'Phát';
    setIcon(play,playing?'pause':ms>=60000?'restart':'play');
    play.title=title+' (Space)';play.setAttribute('aria-label',title);
  }
  function tick(now){
    if(!dlg.open||!playing)return;
    // Preserve the opening shot on a slow first download. A failed load
    // uses the local poster and releases the clock as well.
    if(!engine&&!failed&&index<3){
      origin=now-ms;raf=requestAnimationFrame(tick);return;
    }
    ms=Math.min(60000,Math.max(0,now-origin));
    if(ms>=60000){pause();return}
    render(now);raf=requestAnimationFrame(tick);
  }
  function pause(){
    cancelAnimationFrame(raf);playing=false;controls();invalidate();
  }
  function start(){
    if(ms>=60000)ms=0;
    if(document.hidden)return;
    playing=true;controls();origin=performance.now()-ms;
    render(performance.now(),true);raf=requestAnimationFrame(tick);
  }
  function jump(n){
    if(n<0||n>=scenes.length)return;
    ms=12000*n+(playing?0:n<3?8400:11000);
    origin=performance.now()-ms;controls();render(performance.now(),true);
  }
  play.onclick=()=>playing?pause():start();
  $('#prev7').onclick=()=>jump(index-1);$('#next7').onclick=()=>jump(index+1);
  range.oninput=()=>{
    scrubbing=true;playing=false;cancelAnimationFrame(raf);ms=Number(range.value)*100;
    controls();render(performance.now(),true);
  };
  range.onchange=range.onblur=()=>scrubbing=false;
  dlg.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key===' '){e.preventDefault();if(!e.repeat)play.click();return}
    if(e.target===range)return;
    const action={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:4}[e.key];
    if(action!==undefined){e.preventDefault();jump(action)}
  });
  let ownFull=false;
  const notice=document.createElement('span');
  notice.id='notice7';notice.setAttribute('role','status');notice.hidden=true;full.before(notice);
  function compact(on){
    dlg.classList.toggle('compact7',on);
    notice.hidden=!on;
    notice.textContent=on?'Đã thu gọn thanh điều khiển. Nhấn F11 để thử toàn màn hình.':'';
    fullIcon();
  }
  function fullIcon(){
    ownFull=ownFull&&!!document.fullscreenElement;
    const active=!!document.fullscreenElement;
    if(dlg.classList.contains('compact7')){
      full.setAttribute('aria-label',full.title='Hiện thanh điều khiển đầy đủ');
      setIcon(full,'collapseView');return;
    }
    full.setAttribute('aria-label',full.title=active?'Thoát toàn màn hình':'Toàn màn hình');
    setIcon(full,active?'collapseView':'expandView');
  }
  if(!document.fullscreenEnabled)full.title='Thu gọn thanh điều khiển';
  full.onclick=async()=>{
    if(dlg.classList.contains('compact7'))return compact(false);
    if(!document.fullscreenEnabled)return compact(true);
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else{await document.documentElement.requestFullscreen();ownFull=true}
    }catch{if(dlg.open)compact(true)}
  };
  document.addEventListener('fullscreenchange',fullIcon);
  const linkMode=()=>new URLSearchParams(location.search).get('show')==='1';
  function launch(){
    if(dlg.open||document.querySelector('dialog[open]'))return;
    document.body.classList.add('modal-open');dlg.showModal();dlg.scrollTop=0;
    ms=0;index=-1;dirty=true;scrubbing=false;compact(false);
    if(moving)start();else jump(0);
  }
  $('#open7').onclick=launch;
  $('#close7').onclick=()=>dlg.close();
  more.onclick=e=>{
    e.preventDefault();const hash=more.hash;
    dlg.close();location.hash=hash;$(hash).scrollIntoView({behavior:'instant'});
  };
  dlg.addEventListener('close',()=>{
    pause();document.body.classList.remove('modal-open');
    if(ownFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    if(linkMode()){
      const url=new URL(location.href);url.searchParams.delete('show');
      history.replaceState(null,'',url);
    }
  });
  document.addEventListener('visibilitychange',()=>{if(dlg.open&&document.hidden)pause()});
  document.addEventListener('motionchange',()=>{if(dlg.open&&!moving)pause()});
  new ResizeObserver(invalidate).observe(host);
  if(linkMode())launch();
})();
