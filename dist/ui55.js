const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>Array.from(root.querySelectorAll(q));
const icon = name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const setIcon = (el,name)=>$('use',el).setAttribute('href','#'+name);
const setActive = (buttons,index)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
const vn = (num,n=2)=>num.toFixed(n).replace('.',',');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!reduced.matches;
try{if(localStorage.getItem('bms-motion')==='off')moving=false}catch{}
document.documentElement.classList.toggle('still',!moving);
(()=>{
 const header=$('#header'),nav=$('nav'),links=$$('a',nav),menu=$('.mobile-menu');
 const sections=links.map(l=>$(l.hash));
 let tops=[],bottom=0,activeLink=-1;
 function mapPage(){
   tops=sections.map(s=>s.getBoundingClientRect().top+scrollY);
   bottom=document.documentElement.scrollHeight-innerHeight;
   track();
 }
 function track(){
   header.classList.toggle('scrolled',scrollY>20);
   const y=scrollY+innerHeight*.38;
   let current=tops.reduce((n,t,i)=>t<y?i:n,0);
   if(scrollY+2>=bottom)current=links.length-1;
   if(current===activeLink)return;
   activeLink=current;
   links.forEach((l,i)=>{if(i===current)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})
 }
 const changes=new ResizeObserver(mapPage);
 [document.body,...sections].forEach(s=>changes.observe(s));
 mapPage();window.addEventListener('scroll',track,{passive:true});window.addEventListener('resize',mapPage);
 function expand(state){
   header.classList.toggle('expanded',state);
   menu.setAttribute('aria-expanded',String(state));menu.setAttribute('aria-label',state?'Đóng menu':'Mở menu');setIcon(menu,state?'close':'menu')
 }
 menu.addEventListener('click',()=>expand(!header.classList.contains('expanded')));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
 document.addEventListener('focusin',e=>{if(!header.contains(e.target))expand(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){expand(false);menu.focus()}});
 const mobile=matchMedia('(max-width:850px)');
 let stopDock;
 function changeBar(){
   stopDock?.();stopDock=null;expand(false);
   if(moving&&!mobile.matches&&window.createTopDockController)stopDock=createTopDockController(nav,()=>({proximity:113,spring:.19,damping:.7,widthGrowth:12,heightGrowth:3,drop:0,lockTrack:true}))
 }
 mobile.addEventListener('change',changeBar);
 document.addEventListener('motionchange',changeBar);
 const slides=$$('.render'),dots=$$('.steps button'),product=$('#product');
 let selected=0;
 const title=$('#heading'),subtitle=$('.subtitle'),demo=$('#demo'),openDemo=$('#seeDemo'),tabs=$('#demoTabs');
 const stories=[
  [title.innerHTML,subtitle.textContent],
  ['<span class="title-line">Bo mạch </span><br><span class="title-line chroma">quản lý pin</span>','Bo mạch BMS nhận tín hiệu điện áp, dòng điện và nhiệt độ từ bộ pin.','chip','Xem tín hiệu'],
  ['<span class="title-line">Cân bằng </span><br><span class="title-line chroma">mức sạc</span>','Nếu một cell đầy trước các cell còn lại, BMS xử lý độ lệch này thế nào?','battery','Thử cân bằng']
 ];
 function updateStory(){
   const [heading,body,symbol,action]=stories[selected];
   title.innerHTML=heading;subtitle.textContent=body;
   const board = selected === 1;
   $('#explore').hidden = selected === 2;
   $('#explore').href = board ? '#bo-bms' : '#cau-tao';
   $('#startSim').hidden = board;
   openDemo.hidden = !selected;
   openDemo.classList.toggle('primary', !board);
   openDemo.classList.toggle('glass', board);
   if(selected)openDemo.innerHTML=icon(symbol)+action;

 }
 // Chapter 2. The visual shows signal paths, not live sensor readings.
 const paths=[
   ['Điện áp','charge','Giám sát cell','battery','BMS so sánh điện áp từng cell với các giới hạn cho phép. Một cell có thể đã đầy dù điện áp tổng của cả bộ pin vẫn có vẻ bình thường.'],
   ['Dòng điện','activity','Ước lượng SoC','equalizer','BMS cộng dồn điện lượng nạp vào và xả ra theo thời gian. Từ mức sạc ban đầu và dung lượng ước tính, nó cập nhật phần trăm pin còn lại.'],
   ['Nhiệt độ','temp','Bảo vệ nhiệt','chip','Các cảm biến nhiệt theo dõi những vị trí khác nhau trong bộ pin. Khi nhiệt độ vượt ngưỡng, BMS có thể yêu cầu giảm dòng hoặc ngắt nạp, xả.']
 ];
 // Equal capacities and ideal charge redistribution. This example is independent of the recorded P42A pulses.
 const startLevels=[88,72,80,64],low=Math.min(...startLevels),mean=startLevels.reduce((a,b)=>a+b,0)/startLevels.length;
 const modes=[
   ['Ban đầu',startLevels,'Cell 01 ở mức 88%, còn cell 04 ở mức 64%. Nếu cùng nạp với một dòng điện, cell 01 sẽ đầy trước. Hãy thử hai cách cân bằng.'],
   ['Thụ động',startLevels.map(()=>low),'Điện trở xả phần điện dư của ba cell có mức sạc cao hơn. Khi cả bốn cell cùng về 64%, phần năng lượng chênh lệch đã tỏa thành nhiệt.'],
   ['Chủ động',startLevels.map(()=>mean),'Mạch chuyển năng lượng từ cell 01 và 03 sang cell 02 và 04. Trong ví dụ lý tưởng này, cả bốn cell đạt mức sạc trung bình 76%.']
 ];
 const wires=$('#signals'),cells=$('#cells');
 cells.innerHTML=startLevels.map((v,i)=>'<div class="cell-stat"><b>'+v+'%</b><div class="battery-body" aria-hidden="true"><div style="--fill:'+v+'%"></div></div>Cell 0'+(i+1)+'</div>').join('');
 function showMode(i){
   setActive($$('button',tabs),i);
   if(selected===1){
     const [input,inIcon,output,outIcon,description]=paths[i];
     $('#inputNode').innerHTML=icon(inIcon)+input;
     $('#outputNode').innerHTML=icon(outIcon)+output;
     $('#demoText').textContent=description;
   }else{
     const [,levels,description]=modes[i];
     cells.dataset.mode=i;
     $$('.cell-stat',cells).forEach((el,k)=>{
        $('b',el).textContent=levels[k]+'%';
        $('.battery-body div',el).style.setProperty('--fill',levels[k]+'%');
     });
     $('#demoText').textContent=description;
   }
 }
 openDemo.onclick=()=>{
   const board=selected===1;
   $('#demoTitle').innerHTML=board?'Từ tín hiệu <em>đến quyết định.</em>':'Bốn cell, <em>hai cách cân bằng.</em>';
   $('#demoNote').textContent=board?'Sơ đồ nguyên lý · Battery Management System':'Ví dụ giả định với bốn cell cùng dung lượng. Cân bằng chủ động được giản lược theo bảo toàn điện tích, bỏ qua tổn hao.';
   tabs.innerHTML=(board?paths:modes).map(row=>'<button>'+row[0]+'</button>').join('');
   $$('button',tabs).forEach((b,i)=>b.onclick=()=>showMode(i));
   wires.hidden=!board;cells.hidden=board;
   showMode(0);demo.showModal();document.body.classList.add('modal-open');
   $('#hideDemo').focus({preventScroll:true});
 };
 $('#hideDemo').onclick=()=>dismissPanel(demo);
 demo.addEventListener('close',()=>document.body.classList.remove('modal-open'));
 demo.onclick=e=>{if(e.target===demo){const r=demo.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissPanel(demo)}};
 const tour=$('#tour'),hero=$('.hero');
 let tourOn=false,tourTimer;
 const period=8500;
 // The clock is independent of rendering speed. Pause on dialogs, hidden tabs and section exit.
 function scheduleScene(){
   clearTimeout(tourTimer);
   hero.classList.remove('playing');
   if(!tourOn||document.hidden||document.querySelector('dialog[open]'))return;
   void tour.offsetWidth;
   hero.classList.add('playing');
   tourTimer=setTimeout(()=>{
     if(!tourOn||document.hidden||document.querySelector('dialog[open]'))return;
     slide(selected+1,true);scheduleScene()
   },period)
 }
 function setTour(active){
   tourOn=active;
   tour.title=active?'Dừng chuyển cảnh':'Tự động chuyển cảnh';
   tour.setAttribute('aria-label',tour.title);setIcon(tour,active?'pause':'play');
   scheduleScene()
 }
 tour.onclick=()=>setTour(!tourOn);
 document.addEventListener('visibilitychange',scheduleScene);
 const modals=new MutationObserver(scheduleScene);
 $$('dialog').forEach(el=>modals.observe(el,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.45&&tourOn)setTour(false)},{threshold:[0,.45]}).observe(hero);
 function slide(index,automatic=false){
   if(!automatic&&tourOn)setTour(false);
   let previous=selected;
   selected=(index+slides.length)%slides.length;
   if(previous===selected)return;
   hero.dataset.scene=selected;
   product.classList.toggle('other',selected!==0);
   slides.forEach((s,i)=>{s.classList.toggle('selected',i===selected);s.setAttribute('aria-hidden',String(i!==selected))});
   updateStory();setActive(dots,selected);$('.slide-name').textContent=dots[selected].getAttribute('aria-label');
   $$('.callout').forEach(n=>n.setAttribute('aria-hidden',String(selected!==0)));document.dispatchEvent(new CustomEvent('slidechange',{detail:{previous,selected,direction:(selected-previous+3)%3===1?1:-1}}));
 }
 dots.forEach((btn,i)=>btn.addEventListener('click',()=>slide(i)));
 $('#previous').onclick=()=>slide(selected-1);$('#nextSlide').onclick=()=>slide(selected+1);
 $('.slide-controls').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();slide(selected+(e.key==='ArrowRight'?1:-1));dots[selected].focus()}};
 let down=null;
 product.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];product.setPointerCapture(e.pointerId)});
 product.addEventListener('pointerup',e=>{if(!down)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)slide(selected+(dx>0?-1:1));down=null});
 product.addEventListener('pointercancel',()=>down=null);
 const motion=$('#motion');
 function motionChange(active){
   moving=active;const label=active?'Tắt chuyển động':'Bật chuyển động';
   $('.motion span').textContent=label;
   $('#motionTop').setAttribute('aria-label',label);$('#motionTop').title=label;
   if(!active)setTour(false);
   document.documentElement.classList.toggle('still',!active);
   document.dispatchEvent(new CustomEvent('motionchange',{detail:active}))
 }
 motionChange(moving);
 $('#motionTop').onclick=motion.onclick=()=>{
   motionChange(!moving);
   try{if(moving)localStorage.removeItem('bms-motion');else localStorage.setItem('bms-motion','off')}catch{}
 };
 reduced.addEventListener('change',e=>{
    let allowed=!e.matches;
    try{if(localStorage.getItem('bms-motion')==='off')allowed=false}catch{}
    motionChange(allowed)
 });
 const info=$$('#layers details');
 info.forEach((d,i)=>$('summary',d).onclick=e=>{
   e.preventDefault();if(window.changeDetails)window.changeDetails(info,d);else info.forEach((v,j)=>v.open=i===j);
   document.dispatchEvent(new CustomEvent('layerchange',{detail:i}));
 });
 const safe=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 $('#authors').innerHTML=chapters.map(([author,title,brief,href],i)=>'<details name="team"><summary><span class="index">0'+(i+1)+'</span><div><h3>'+safe(author)+'</h3><span>'+safe(title)+'</span></div></summary><div class="bio"><p>'+safe(brief)+'</p><a class="text-cta" href="'+safe(href)+'" target="_blank" rel="noopener noreferrer">'+icon('file')+'Mở Chương '+(i+1)+' trên Drive</a></div></details>').join('');
 function dismissPanel(panel){
   if(!moving||!panel.animate)return panel.close();
   if(panel.classList.contains('closing'))return;
   panel.classList.add('closing');
   const close=panel.animate([{opacity:1,transform:'none'},{opacity:0,transform:panel.id==='library'?'translateX(68px)':'translateY(12px) scale(.96)'}],{duration:205,easing:'cubic-bezier(.5,0,.62,.72)'});
   close.finished.catch(()=>{}).then(()=>{panel.classList.remove('closing');panel.close()});
 }
 $$('dialog').forEach(p=>p.addEventListener('cancel',e=>{e.preventDefault();dismissPanel(p)}));
 const lib=$('#library'),search=$('#searchBox'),results=$('#references');
 const categories={all:'Tất cả',nhom:'Nhóm',pin:'Pin Li-ion',soc:'BMS và SoC',soh:'SoH và EIS',ecm:'Mô hình',nhiet:'An toàn',data:'Dữ liệu'};
 $('#filters').innerHTML=Object.entries(categories).map(([key,title])=>'<button data-cat="'+key+'">'+title+'</button>').join('');
 let category='all';
 const normalize=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]+/g,' ').trim();
 function fill(){
   const q=normalize(search.value).split(' ');
   $$('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cat===category));
   const list=references.filter(([k,id,title,who])=>{
    const hay=normalize([id,title,who,categories[k],k==='nhom'?'chương':''].join(' '));
    return (category==='all'||k===category)&&q.every(part=>hay.includes(part))
   });
   $('#refCount').textContent=list.length+' tài liệu';
   results.innerHTML=list.map(([k,id,title,by,url,link])=>'<div class="ref"><a class="ref-core" href="'+safe(url)+'" '+(id==='CSV'?'download':'target="_blank" rel="noopener noreferrer"')+'><span class="ref-id">'+safe(id)+'</span><div><h3>'+safe(title)+'</h3><p>'+safe(by)+'</p></div></a>'+(link?'<a class="tag" target="_blank" rel="noreferrer" href="'+safe(link)+'" aria-label="Nguồn xuất bản cho '+safe(title)+'">'+(link.includes('doi.org')?'DOI':'Hãng')+'</a>':'')+'</div>').join('')||'<p class="empty">Chưa tìm thấy tài liệu phù hợp.</p><button class="btn glass" id="clearAll">Xóa bộ lọc</button>';
   if(!list.length)$('#clearAll').onclick=()=>{search.value='';category='all';fill();search.focus()};
   results.scrollTop=0;
 }
 $$('[data-library]').forEach(b=>b.onclick=()=>{category=b.dataset.library;search.value='';fill();lib.showModal();$('#dismiss').focus({preventScroll:true});document.body.classList.add('modal-open')});
 $('#dismiss').onclick=()=>dismissPanel(lib);lib.addEventListener('close',()=>document.body.classList.remove('modal-open'));
 lib.onclick=e=>{if(e.target===lib&&e.clientX<lib.getBoundingClientRect().left)dismissPanel(lib)};
 $('[data-cat]').parentElement.addEventListener('click',e=>{if(e.target.dataset.cat){category=e.target.dataset.cat;fill()}});
 search.oninput=fill;
})();
