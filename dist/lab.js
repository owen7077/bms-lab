/* Static readings from the original V3 files. No streaming, fabricated values or sampling interpolation. */
(()=>{
 const stroke=(x1,y1,x2,y2,attrs='class="guide"')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+attrs+'/>';
 const label=(x,y,t,anchor='middle',color)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'"'+(color?' style="fill:'+color+'"':'')+'>'+t+'</text>';
 const path=(d,c,a='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" '+a+'/>';
 const point=(x,y,c,r=4,a='')=>'<circle cx="'+x+'" cy="'+y+'" fill="'+c+'" stroke="#0a1619" stroke-width="1.45" r="'+r+'" '+a+'/>';
 const svg=(w,h,body)=>'<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+body+'</svg>';
 const fix=q=>q.toFixed(2);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const mint='#65f9d6',blue='#66c5ff';
 const stages=$$('#phaseTabs button'),cyclePlot=$('#cyclePlot'),play=$('#playCycle'),slider=$('#scrub'),rate=$('#rate');
 const cycleFacts=['Sau 30 phút xả ở 2,1 A, mức sạc giảm từ 80% xuống 55%.','Khi ngắt tải, phần sụt áp do nội trở biến mất và phân cực giảm dần. Điện áp phục hồi trong khi mức sạc giữ ở 55%.','Sau 15 phút nạp ở 1,05 A với hiệu suất Coulomb 95%, mức sạc đạt 60,94%.'];
 let tick=0,percent=0,xf,vf,sf,cursor,dots,past,playing=false,animation=0,stamp=0,clock=0,rateIdx=1,phase=-1;
 const speeds=[30,120,300,1];
 function time(t){return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')}
 function drawCycle(){
   const w=cyclePlot.clientWidth,h=cyclePlot.clientHeight,pad=w<420?29:37,rgt=w<420?40:49,top=25,bottom=h-36;
   if(w<=0)return;
   xf=t=>pad+t/3300*(w-pad-rgt);vf=v=>bottom-(bottom-top)*(v-3.6)/.4;sf=s=>bottom-(bottom-top)*(s-.5)/.4;
   let axis='',defs='<defs><linearGradient x1="0" y1="0" x2="0" y2="1" id="areaG"><stop stop-color="#50f6d4" stop-opacity=".19"/><stop offset="1" stop-color="#50f6d4" stop-opacity="0"/></linearGradient><clipPath id="pastCycle"><rect id="pastRect" width="0" height="'+h+'"/></clipPath></defs>';
   for(let i=0;i<5;i++){
     let y=sf(.5+i/10);axis+=stroke(pad,y,w-rgt,y)+label(pad-10,y+4,50+i*10,'end',mint)+label(w-rgt+9,y+4,vn(3.6+i/10,1),'start',blue)
   }
   for(const m of [0,10,20,30,40,55]){
     let x=xf(m*60);axis+=label(x,h-9,m===55?'55′':m);
     if(m===30||m===40)axis+=stroke(x,top,x,bottom,'stroke="#7291978f" stroke-dasharray="3 4"')
   }
   const line=(i,y)=>cyclic.map((r,t)=>t<70||t%20===0||t>=1799&&t<1871||t>=2399&&t<2471?(t?'L':'M')+fix(xf(t))+','+fix(y(r[i])):'').join('');
   const s=line(1,sf),v=line(2,vf);
   const lines=path(v,blue)+path(s,mint);
   const fill='<path d="'+s+' L'+xf(3300)+' '+bottom+'H'+pad+'Z" fill="url(#areaG)"/>';
   const mark=stroke(0,top,0,bottom,'id="needle" stroke="#eafffc99" stroke-width="1.2"')+point(0,0,mint,5,'id="socP"')+point(0,0,blue,5,'id="volP"');
   cyclePlot.innerHTML=svg(w,h,defs+axis+'<g class="traces">'+fill+'<g opacity=".6">'+lines+'</g><g clip-path="url(#pastCycle)">'+lines+'</g></g>'+mark);
   cursor=$('#needle');dots=[$('#socP'),$('#volP')];past=$('#pastRect');seek(tick)
 }
 function seek(t){
   tick=clamp(Math.round(t),0,3300);
   const [amp,soc,v]=cyclic[tick],p=tick<1800?0:tick<2400?1:2;
   if(p!==phase){phase=p;setActive(stages,p);$('#cycleFact').textContent=cycleFacts[p];$('#cycleApp').dataset.phase=p;document.dispatchEvent(new Event('phasechange'))}
   $('#socVal').textContent=vn(soc*100)+'%';$('#voltVal').textContent=vn(v,3)+' V';
   $('#ampVal').textContent=vn(amp).replace('-','−')+' A';$('#socBattery').style.setProperty('--fill',soc*100+'%');
   $('#timeCode').textContent=time(tick);slider.value=String(tick);slider.style.setProperty('--pct',tick/33+'%');
   slider.setAttribute('aria-valuetext',Math.floor(tick/60)+' phút '+tick%60+' giây, '+stages[p].textContent+', mức sạc '+vn(soc*100)+'%');
   if(!cursor)return;
   let x=xf(tick);cursor.setAttribute('transform','translate('+x+',0)');past.setAttribute('width',x);
   dots[0].setAttribute('transform','translate('+x+','+sf(soc)+')');dots[1].setAttribute('transform','translate('+x+','+vf(v)+')')
 }
 function run(now){
   if(!playing)return;
   const delta=Math.min(.15,(now-stamp)/1000);stamp=now;clock=clamp(clock+delta*speeds[rateIdx],0,3300);
   if(Math.round(clock)!==tick)seek(clock);if(tick>=3300){pause();return}
   animation=requestAnimationFrame(run)
 }
 function pause(){$('#cycleApp').classList.remove('running');playing=false;cancelAnimationFrame(animation);play.setAttribute('aria-label','Phát mô phỏng');setIcon(play,'play')}
 function start(){
   if(tick>=3300)seek(0);if(playing)return;
   $('#cycleApp').classList.add('running');playing=true;clock=tick;stamp=performance.now();setIcon(play,'pause');play.setAttribute('aria-label','Tạm dừng mô phỏng');animation=requestAnimationFrame(run)
 }
 play.onclick=()=>playing?pause():start();
 $('#resetCycle').onclick=()=>{pause();seek(0)};
 rate.onclick=()=>{rateIdx=(rateIdx+1)%speeds.length;rate.textContent=speeds[rateIdx]+'×';rate.setAttribute('aria-label','Tốc độ '+speeds[rateIdx]+' lần. Nhấn để đổi')};
 stages.forEach((b,i)=>b.onclick=()=>{pause();seek([0,1800,2400][i])});
 slider.oninput=()=>{pause();seek(Number(slider.value))};
 $('#startSim').onclick=()=>{if(tick>=3300||!playing)seek(0);start()};
 const at=e=>{if(!xf)return;pause();seek(((e.clientX-cyclePlot.getBoundingClientRect().left)-xf(0))/(xf(3300)-xf(0))*3300)};
 cyclePlot.onpointerdown=e=>{cyclePlot.setPointerCapture(e.pointerId);at(e)};
 cyclePlot.onpointermove=e=>{if(cyclePlot.hasPointerCapture(e.pointerId))at(e)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&playing&&performance.now()-stamp<250&&tick>8)pause()}).observe($('#mo-phong'));
 new ResizeObserver(drawCycle).observe(cyclePlot);drawCycle();
 const charts=$('#pulsePlot'),cells=$('#cellSelect'),volts=$('#voltSelect'),methods=$$('#studies button');
 const files=['kiem_tra_cheo','doi_chieu_12_cell','xung_va_du_doan'];
 const allSeries=[
  [['Đo được','#f0f9ff'],['Rint','#f9b577'],['Tuyến tính','#8ab4ff'],['1RC',mint]],
  [['Đo được','#f0f9ff'],['Rint','#f9b577'],['1RC theo mốc',mint],['1RC cố định','#8ab4ff']],
  [['Đo được','#f0f9ff'],['Rint','#f9b577'],['1RC',mint]]
 ];
 let study=0,show=-1,xPos,table,points,series;
 function updateSources(id){
   study=id;setActive(methods,id);
   let data=pulses[id],cell=cells.value;
   if(id===2)volts.value='3.7';volts.disabled=id===2;
   const opts=Object.keys(data[volts.value]);
   cells.innerHTML=opts.map(a=>'<option>'+a+'</option>').join('');
   cells.value=opts.includes(cell)?cell:'A11';
   $('#saveCSV').href='data/'+files[study]+'.csv';show=-1;updateData()
 }
 function updateData(){
   show=-1;
   table=pulses[study][volts.value];points=table[cells.value];series=allSeries[study];
   const grouped=study===2?points:Object.values(table).flat();
   $('#traceTitle').textContent='Sụt áp trên cell '+cells.value;
   $('#metricScope').textContent='RMSE · '+(study===2?cells.value+' · 6 mẫu':(study===0?'12 cell · 72 mẫu':'6 cell · 36 mẫu'))+' · '+volts.value.replace('.',',')+' V';
   const note=[
     'Mỗi lượt giữ lại một cell để đối chiếu. Cả ba mô hình đều khớp trên 11 cell còn lại ở 3,7 V.',
     'Sáu cell dùng để khớp, sáu cell dùng để đối chiếu. Bộ 1RC cố định luôn lấy tham số tại 3,7 V.',
     'Nhóm khớp tham số trên A10 rồi giữ nguyên khi đối chiếu A11 và A12. '+(cells.value==='A10'?'Đây là sai số hiệu chỉnh.':'Đây là sai số đối chiếu.')
   ];
   const errors=series.slice(1).map((_,i)=>Math.sqrt(grouped.reduce((sum,r)=>sum+(r[i+2]-r[1])**2,0)/grouped.length));
   $('#scores').innerHTML=errors.map((e,i)=>'<div class="score" style="--col:'+series[i+1][1]+';--val:'+e/5.1*100+'%"><div class="score-head"><span>'+series[i+1][0]+'</span><b>'+vn(e)+' mV</b></div><div class="score-track"><span></span></div></div>').join('');
   $('#methodNote').textContent=note[study];
   $('#pulseKeys').innerHTML=series.map(([key,c])=>'<span style="--col:'+c+'">'+key+'</span>').join('');
   drawPulses();document.dispatchEvent(new Event('traceschange'))
 }
 function drawPulses(){
   let w=charts.clientWidth,h=charts.clientHeight,top=20,bottom=h-34,pad=33,right=20;
   if(!points||!w)return;
   xPos=t=>pad+(w-right-pad)*t/5;
   const y=v=>bottom-(bottom-top)*(v-30)/20;
   let axes='',paths='',markers='';
   for(const val of [30,35,40,45,50]){const k=y(val);axes+=stroke(pad,k,w-right,k)+label(pad-10,k+4,val,'end')}
   for(const t of [0,1,2,3,4,5]){let x=xPos(t);axes+=label(x,h-9,t===5?'5 s':t)}
   const strokeSet=['stroke-dasharray="1 4" opacity=".80"','stroke-dasharray="7 6"','stroke-dasharray="4 5"',''];
   series.forEach(([key,c],i)=>{
     const measured=i===0,isRC=key.startsWith('1RC')&&key!=='1RC cố định';
     const d=points.map((r,k)=>(k?'L':'M')+fix(xPos(r[0]))+','+fix(y(r[i+1]))).join('');
     paths+=path(d,c,measured?strokeSet[0]:isRC?'':strokeSet[i===1?1:2]);
     if(measured||isRC)markers+=points.map(r=>point(xPos(r[0]),y(r[i+1]),c,measured?5:3.2)).join('')
   });
   charts.innerHTML=svg(w,h,axes+'<g class="traces">'+paths+markers+'</g>'+stroke(0,top,0,bottom,'id="pulseNeedle" visibility="hidden" stroke="#c0f6e7aa" stroke-dasharray="4 3"'))+'<div class="read-tip" role="status" hidden></div>';
   showSample(show)
 }
 function showSample(index){
   show=index;const tip=$('.read-tip',charts),line=$('#pulseNeedle');
   if(!tip)return;
   tip.hidden=show<0;line.setAttribute('visibility',show<0?'hidden':'visible');
   if(show<0)return;
   const r=points[index],x=xPos(r[0]);line.setAttribute('transform','translate('+x+',0)');
   tip.innerHTML='<span>'+cells.value+' · '+vn(r[0],3)+' s</span>'+series.map(([name,c],i)=>'<div><span style="color:'+c+'">'+name+'</span><b>'+vn(r[i+1])+' mV</b></div>').join('');
   tip.style.left=clamp(x<charts.clientWidth/2?x+12:x-12-tip.offsetWidth,0,charts.clientWidth-tip.offsetWidth)+'px';
 }
 function pick(e){let x=e.clientX-charts.getBoundingClientRect().left;
   let nearest=points.reduce((at,r,i)=>Math.abs(xPos(r[0])-x)<Math.abs(xPos(points[at][0])-x)?i:at,0);if(nearest!==show)showSample(nearest)}
 charts.onpointerdown=pick;charts.onpointermove=pick;charts.onpointerleave=e=>{if(e.pointerType!=='touch')showSample(-1)};
 charts.onkeydown=e=>{if(e.key==='Escape')showSample(-1);if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();showSample(e.key==='Home'?0:e.key==='End'?5:clamp(show+(e.key==='ArrowLeft'?-1:1),0,5))}};
 charts.onblur=()=>showSample(-1);document.addEventListener('pointerdown',e=>{if(show>=0&&!charts.contains(e.target))showSample(-1)});
 methods.forEach((b,i)=>b.onclick=()=>updateSources(i));volts.onchange=updateData;cells.onchange=updateData;
 updateSources(0);new ResizeObserver(drawPulses).observe(charts);
})();
