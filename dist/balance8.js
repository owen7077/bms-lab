// Ideal equal-capacity cells. Progress is normalized, not a physical time scale.
(()=>{
  const presets=[[88,72,80,64],[82,82,82,38],[75,72,74,73],[76,76,76,76]];
  const fmt=n=>vn(n,2).replace(/,?0+$/,'');
  function model(values,passive){
    const min=Math.min(...values),mean=values.reduce((a,b)=>a+b,0)/values.length;
    const target=passive?min:mean;
    return {min,mean,target,spread:Math.max(...values)-min,
      at:t=>values.map(v=>v+(target-v)*t)};
  }
  const dlg=$('#balance8'),art=$('#art8'),play=$('#run8'),time=$('#time8'),preset=$('#preset8');
  const modes=$$('#modes8 button'),targets=$$('.targets8 strong');
  const colors={out:'#ffb56d',in:'#59ffda',rest:'#9dd7ff',done:'#59ffda'};
  let values=presets[0].slice(),passive=false,t=0,frame=0,last=0,sim,items,shareTimer;
  const initial=new URL(location.href);
  const direct=initial.searchParams.get('balance')==='1';
  function build(){
    const defs=Object.keys(colors).map(key=>`
      <linearGradient id="glass8${key}" x1="0" x2="0" y1="0" y2="1">
       <stop stop-color="${colors[key]}" stop-opacity=".8"/><stop offset=".14" stop-color="${colors[key]}" stop-opacity=".48"/>
       <stop offset=".62" stop-color="${colors[key]}" stop-opacity=".17"/><stop offset="1" stop-color="${colors[key]}" stop-opacity=".38"/>
      </linearGradient>`).join('');
    art.innerHTML=`<defs>${defs}
      <clipPath id="mask8"><path d="M-86 300Q0 338 86 300V748Q0 790 -86 748Z"/></clipPath>
      <linearGradient id="sheen8"><stop stop-opacity=".52"/><stop offset=".22" stop-opacity="0"/><stop offset=".44" stop-color="white" stop-opacity=".12"/><stop offset=".76" stop-opacity=".05"/><stop offset="1" stop-opacity=".54"/></linearGradient>
      <radialGradient id="flare8"><stop stop-color="#94ffed" stop-opacity=".32"/><stop offset="1" stop-color="#94ffed" stop-opacity="0"/></radialGradient>
     </defs><image href="dock8.webp" width="1500" height="1020"/>
     ${values.map((v,i)=>`<g class="unit8" transform="translate(${270+i*320} 0)">
      <g clip-path="url(#mask8)">
       <rect class="fill8" x="-86" width="172"/>
       <rect x="-86" y="300" width="172" height="480" fill="url(#sheen8)"/>
       <ellipse class="water8" rx="86" ry="16" fill="currentColor" fill-opacity=".52" stroke="currentColor" stroke-width="3"/>
      </g>
      <path d="M-86 748Q0 790 86 748" stroke="currentColor" stroke-width="4" fill="none"/>
      <text y="524" font-size="23" letter-spacing="2">C0${i+1}</text>
      <text y="591" class="value8"></text>
      <text y="875" font-size="31" fill="currentColor" class="delta8"></text>
      <g class="wire8"></g>
     </g>`).join('')}
     <g id="hub8"><rect x="677" y="18" width="146" height="70" rx="22" stroke="#5de8e4" stroke-opacity=".65" stroke-width="2" fill="#0a2737"/>
     <text x="750" y="66" font-size="36" letter-spacing="4">BMS</text></g>`;
    $('#inputs8').innerHTML=values.map((v,i)=>`<label><span>Cell 0${i+1}</span><input type="range" min="0" max="100" aria-label="SoC ban đầu cell 0${i+1}"><output></output></label>`).join('');
    items=$$('.unit8',art).map((unit,i)=>{
      const row=$$('#inputs8 label')[i],input=$('input',row);
      input.oninput=()=>{values[i]=+input.value;reset()};
      return {unit,row,input,out:$('output',row),fill:$('.fill8',unit),surface:$('.water8',unit),number:$('.value8',unit),delta:$('.delta8',unit),wire:$('.wire8',unit)};
    });
    $('#chapter8').href=chapters[1][3];
    $('#adi8').href='https://www.analog.com/en/resources/technical-articles/active-battery-cell-balancing.html';
  }
  function config(){
    sim=model(values,passive);
    dlg.dataset.mode=passive?'passive':'active';
    setActive(modes,+passive);
    const index=presets.findIndex(p=>p.every((v,i)=>v===values[i]));
    preset.selectedIndex=index<0?4:index;
    targets[0].textContent=fmt(sim.mean)+'%';
    targets[1].textContent=sim.min+'%';
    const equal=!sim.spread; if(equal)t=1;
    $('#hub8').style.display=passive||equal?'none':'';
    $('#explain8').textContent=equal?'Cả bốn cell đã có cùng mức sạc. Kéo một thanh SoC để tạo chênh lệch.':passive?
      'Điện trở tiêu tán năng lượng dư dưới dạng nhiệt. Các cell cao hơn giảm về mức thấp nhất.':
      'Mạch chuyển năng lượng từ cell có SoC cao sang cell có SoC thấp. Cả bốn cùng tiến về mức trung bình.';
    $('.legend8').innerHTML=equal?'Cả bốn cell đã cân bằng':passive?
     '<span>Xả qua điện trở</span><span>Giữ nguyên</span>':'<span>Truyền năng lượng</span><span>Nhận năng lượng</span>';
    play.disabled=time.disabled=$('#end8').disabled=equal;
    items.forEach((it,i)=>{
      const v=values[i],x=270+320*i,d=sim.target-v;
      it.key=d>0?'in':d<0?'out':'rest';
      it.input.value=v;it.out.textContent=v+'%';it.input.setAttribute('aria-valuetext',v+'%');
      it.input.style.setProperty('--val',v+'%');it.row.style.setProperty('--level',colors[it.key]);
      it.wire.innerHTML='';
      if(!d)return;
      const dx=(i<2?677:823)-x,y=i===0||i===3?36:70;
      const line=passive?'M0 204V97':`M0 204V${y+68}Q0 ${y} ${Math.sign(dx)*68} ${y}H${dx}`;
      it.wire.innerHTML=`<path d="${line}" stroke-width="5" opacity=".32"/><path class="trace8" d="${line}" stroke-width="6" stroke-dasharray="12 28" stroke-linecap="round" style="animation-direction:${d>0?'reverse':'normal'}"/>
       <path d="M-13 147L0 132L13 147" stroke-width="5" transform="rotate(${d>0?180:0} 0 140)"/>
       <circle cy="204" r="11" fill="currentColor"/><circle cy="204" r="46" fill="url(#flare8)" stroke="none"/>
       ${passive?'<path d="M0 97h-46l12-24 17 24 17-24 17 24 17-24 12 24M-22 52q-12-9 0-18t0-18M0 52q-12-9 0-18t0-18M22 52q-12-9 0-18t0-18" stroke-width="5" stroke-linejoin="round"/>':''}`;
    });
    render();
  }
  function render(){
    const finished=t===1||sim.spread===0;
    dlg.classList.toggle('done8',finished);
    const pct=Math.round(t*1000);
    time.value=pct;time.style.setProperty('--val',100*t+'%');
    const percent=(finished?100:Math.floor(100*t))+'%';
    time.setAttribute('aria-valuetext',percent);$('#progress8').textContent=percent;
    const remaining=sim.spread*(1-t);
    $('#spread8').textContent=fmt(remaining);
    const height=sim.spread?52:0,pt=(4+t*152)+' '+(58-(1-t)*height);
    $('#guide8').setAttribute('d','M4 '+(58-height)+'L156 58');
    $('#slope8').setAttribute('d','M4 '+(58-height)+'L'+pt);
    $('#dot8').setAttribute('cx',4+t*152);$('#dot8').setAttribute('cy',58-(1-t)*height);
    sim.at(t).forEach((v,i)=>{
      const it=items[i],y=769-4.52*v,key=finished?'done':it.key;
      if(it.shade!==key){
        it.shade=key;it.unit.style.color=colors[key];it.fill.setAttribute('fill','url(#glass8'+key+')');
      }
      it.fill.setAttribute('y',y);it.fill.setAttribute('height',Math.max(.1,770-y));it.surface.setAttribute('cy',y);
      it.surface.style.opacity=v>0?'1':'0';
      const str=fmt(v)+'%';
      it.number.textContent=str;it.number.setAttribute('font-size',str.length>5?40:str.length===5?46:55);
      it.delta.textContent=finished?'✓':it.key==='out'?'↓':it.key==='in'?'↑':'—';
    });
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;dlg.classList.remove('running8');
    setIcon(play,'play');$('span',play).textContent=t===1?'Chạy lại':'Chạy';
  }
  function seek(p){t=Math.max(0,Math.min(1,p));stop();render()}
  function reset(){t=0;stop();config()}
  function tick(now){
    if(!dlg.open||document.hidden)return stop();
    t=Math.min(1,t+Math.max(0,now-last)/7000);last=now;render();
    if(t===1)stop();else frame=requestAnimationFrame(tick);
  }
  function toggle(){
    if(!sim.spread)return;
    if(frame)return stop();
    if(t===1)t=0;
    setIcon(play,'pause');$('span',play).textContent='Tạm dừng';
    dlg.classList.toggle('running8',moving);
    last=performance.now();frame=requestAnimationFrame(tick);
  }
  function launch(){
    if(document.querySelector('dialog[open]'))return;
    if(!items)build();
    document.body.classList.add('modal-open');dlg.showModal();dlg.scrollTop=0;config();stop();
  }
  $('#open8').onclick=$('#cycle8').onclick=launch;
  const demo=$('#seeDemo');
  document.addEventListener('slidechange',e=>demo.setAttribute('aria-controls',e.detail.selected===2?'balance8':'demo'));
  demo.addEventListener('click',e=>{if($('.hero').dataset.scene==='2'){e.stopImmediatePropagation();launch()}},true);
  $('#close8').onclick=()=>dlg.close();
  preset.onchange=()=>{const p=presets[preset.selectedIndex];if(p){values=p.slice();reset()}};
  modes.forEach((b,i)=>b.onclick=()=>{passive=!!i;config()});
  play.onclick=toggle;
  $('#back8').onclick=()=>seek(0);
  $('#end8').onclick=()=>seek(1);
  time.oninput=()=>seek(+time.value/1000);
  dlg.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.target===preset)return;
    if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)toggle()}
    if(e.target.tagName==='INPUT'||!sim.spread)return;
    const pos={Home:0,End:1,ArrowLeft:t-.05,ArrowRight:t+.05};
    if(Object.hasOwn(pos,e.key)){e.preventDefault();seek(pos[e.key])}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dlg.open)stop()});
  dlg.addEventListener('close',()=>{
    stop();document.body.classList.remove('modal-open');
    if(direct){
      const url=new URL(location.href);
      for(const k of ['balance','soc','method','step'])url.searchParams.delete(k);
      history.replaceState(null,'',url);
    }
  });
  $('#share8').onclick=async()=>{
    const url=new URL('v8.html',location.href);
    url.search=new URLSearchParams({balance:1,soc:values.join('-'),method:passive?'passive':'active',step:time.value});
    const label=$('#share8 span');
    try{await navigator.clipboard.writeText(url.href);label.textContent='Đã sao chép';clearTimeout(shareTimer);
      shareTimer=setTimeout(()=>label.textContent='Sao chép liên kết',2000)}
    catch{window.prompt('Sao chép liên kết',url.href)}
  };
  if(direct){
    const params=initial.searchParams,levels=params.get('soc')||'';
    if(/^\d{1,3}(-\d{1,3}){3}$/.test(levels)&&levels.split('-').every(n=>+n<=100))values=levels.split('-').map(Number);
    passive=params.get('method')==='passive';
    if(/^\d{1,4}$/.test(params.get('step')))t=Math.min(1,+params.get('step')/1000);
    launch();
  }
})();
