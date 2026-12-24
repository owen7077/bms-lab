/* BMS Lab. The presentation effects are independent of the numerical inputs. */
(()=>{
 'use strict';
 const hero=$('.hero'), product=$('#product'), images=$$('.render'),stage=$('.stage'), flux=$('#flux');
 const ctx=flux.getContext('2d'), fine=matchMedia('(pointer:fine)'), TAU=Math.PI*2;
 const ease='cubic-bezier(.16,.84,.17,1)';
 const run=(node,frames,duration=680,delay=0,easing=ease)=>{
   if(!moving||!node?.animate)return;
   return node.animate(frames,{duration,delay,easing,fill:'backwards'});
 };
 const lift=(el,wait=0,d=18,ms=720)=>run(el,[{opacity:0,transform:'translateY('+d+'px)'},{opacity:1,transform:'translateY(0)'}],ms,wait);
 function copy(first=false){
   const offset=first?40:0;
   $$('.title-line').forEach((line,i)=>run(line,[
     {opacity:0,transform:'translate3d(0,.36em,0) rotate(1.3deg)',clipPath:'inset(0 0 96% -5%)'},
     {opacity:1,transform:'none',clipPath:'inset(-10% -5% -10% -5%)'}
   ],first?940:680,offset+80*i));
   lift($('.subtitle'),offset+120,16);lift($('.actions'),offset+190,12);
 }
 function labels(){
   run($('.leaders path'),[{strokeDasharray:'62 62',strokeDashoffset:62},{strokeDasharray:'62 62',strokeDashoffset:0}],860,350);
   $$('.callout').forEach((node,i)=>lift(node,450+i*80,9,580));
   $$('.leaders g').forEach(node=>run(node,[{opacity:0},{opacity:1}],640,450));
 }
 function open(){
   if(location.hash&&location.hash!=='#tong-quan'||scrollY>120)return;
   copy(true);labels();lift($('.intro .kicker'),0,12);lift($('.hero-foot'),330,18);
   run(stage,[{opacity:0,transform:'translate(5%,6%) scale(.83) rotate(7deg)'},{opacity:1,transform:'none'}],1180);
   run($('.field'),[{opacity:.12},{opacity:1}],1340);
   run(flux,[{opacity:0},{opacity:1}],1100,310);
 }
 let scene=0,time=0,px=0,py=0,mx=0,my=0,engaged=0,inside=false,energy=0;
 let size=0,last=0,raf=0,visible=true,sceneAnimations=[];
 const palette=[['98,255,235','67,187,255','137,121,255'],['218,159,255','162,148,255','88,204,255'],['255,201,134','255,127,91','255,123,179']];
 const {sin,cos,exp,pow,PI}=Math;
 const clamp=(a,min,max)=>Math.min(max,Math.max(min,a));
 const col=(rgb,a)=>'rgba('+rgb+','+clamp(a,0,1)+')';
 // Coordinates relative to the product box, independent of display density.
 function spark(x,y,r,c,a,sharp=false){
   const l=ctx.createRadialGradient(x,y,0,x,y,r);
   l.addColorStop(0,col(c,a));l.addColorStop(.16,col(c,a*.53));l.addColorStop(.55,col(c,a*.13));l.addColorStop(1,col(c,0));
   ctx.fillStyle=l;ctx.fillRect(x-r,y-r,2*r,2*r);
   if(sharp){ctx.beginPath();ctx.arc(x,y,r*.093,0,TAU);ctx.fillStyle=col('239,255,255',a);ctx.fill()}
 }
 function flare(x,y,c,a,k=1){
   ctx.save();ctx.translate(x,y);ctx.rotate(-.27);
   spark(0,0,.047*k,c,.91*a,true);
   ctx.scale(1,.033);spark(0,0,.142*k,c,.77*a);ctx.restore()
 }
 function route(coords,color,alpha=.32,weight=.0011){
   ctx.beginPath();let move=true;
   for(const p of coords){if(!p){move=true;continue}if(move)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);move=false}
   ctx.strokeStyle=col(color,alpha);ctx.lineWidth=weight;ctx.stroke()
 }
 const modulo=n=>n-Math.floor(n);
 // Dim base traces and a shorter, brighter pulse with a fading tail.
 function trace(fn,f,c,bright=1,scale=1){
   let p=fn(f);
   for(let j=0;j<12;j++){
     const a=fn(f-.006*j),b=fn(f-.006*(j+1));if(!a||!b)continue;
     const fac=(1-j/12)**1.55;
     route([a,b],c,.95*bright*fac,(.0015+.002*fac)*scale);
     route([a,b],c,.18*bright*fac,.009*scale)
   }
   if(p)spark(...p,.043*scale,c,bright,true)
 }
 function cell(colors){
   const phase=sin(time*.66)*.18+.09*px;
   ctx.save();ctx.rotate(-.7854);
   const turnAt=(t,offset=0)=>{
     if(t<0||t>1)return null;
     const u=t*TAU*2.00+phase-1.41;
     const v=cos(u)*(.232+.026*sin(t*8)+offset+.018*engaged);
     if(sin(u)<0&&Math.abs(v)<.139)return null;
     return [(t-.5)*.842+.009*sin(u)+offset*.45,v]
   };
   for(let j=0;j<3;j++){
     const line=[],o=[0,.009,-.016][j];
     for(let i=0;i<=230;i++)line.push(turnAt(i/230,o));
     route(line,colors[j],j?.19:.41,j?.00094:.00145);
     if(!j)route(line,colors[0],.055,.009)
   }
   for(let j=0;j<4;j++){
     const f=modulo(.122*time+.25*j+.127);
     trace(turnAt,f,colors[j%2],Math.min(f*18,(1-f)*16,1)*(.86+.26*engaged),j%2?.71:1.08)
   }
   for(let i=0;i<60;i++){
     const t=modulo(i*.618+time*.035),pt=turnAt(t,.027*sin(i*103+time*.7));if(!pt)continue;
     ctx.fillStyle=col(colors[i%2],(.3+.24*sin(i+time))*Math.min(1,t*9,(1-t)*9));
     ctx.fillRect(pt[0],pt[1],.0027,.0027)
   }
   const beam=modulo(.19*time+.46);
   const pos=(beam-.5)*.47+.05;
   ctx.save();ctx.translate(pos,0);ctx.scale(.28,1);spark(0,0,.167,colors[0],.36*sin(beam*PI));ctx.restore();
   ctx.restore();
   flare(.293,-.287,colors[0],.65+.28*sin(2*time),1);
   flare(-.237,.21,colors[1],.40+.27*cos(time*1.5),.82)
 }
 function board(colors){
   // Connection paths reach both edges of the PCB.
   for(let side of [-1,1]){
     for(let k=0;k<6;k++){
       const p=k*.039-.091,r=side*(.243-.59*p);
       const y=side*p,x=r;
       const corner=.07+k*.012;
       const point=t=>{
         if(t<0||t>1)return null;
         return [x+side*t*.39,y+side*clamp(t*.39-corner,0,.104)*((k>2)?1:-1)]
       };
       const path=[0,corner/.39,(corner+.104)/.39,1].map(point);
       const color=colors[k%3];
       route(path,color,.18,.00145);spark(x,y,.008,color,.68,true);
       const f=modulo(time*(.22+k*.018)+.45*side+.64*k);
       trace(point,f,color,(1-f)*.9,.8);
     }
   }
   flare(.024,-.012,colors[0],.54+.22*sin(time*2));
   flare(-.132,.21,colors[2],.5+.33*cos(time),.6);
 }
 function pack(colors){
   for(let j=0;j<3;j++){
     const f=t=>{
       let u=t*TAU,v=sin(u),k=cos(u);
       const x=(.47+j*.044)*k,y=.183*v+.041*j+.092;
       if(v<0&&Math.abs(x)<.35)return null;
       return [x*.89+y*.45,-x*.45+y*.89]
     };
     const line=[];for(let k=0;k<=150;k++)line.push(f(k/150));
     route(line,colors[j],.31-j*.055,.0016);
     const turn=.034+j*.295+time*(.072+j*.014);
     for(let k=0;k<2;k++)trace(f,turn+k*.5,colors[j],.9,.91)
   }
   for(let k=0;k<5;k++){
     const t=modulo(time*.39+k/5);
     const x=(k-2)*.061+.31*t-.15,y=(k-2)*.04-.31*t+.061;
     spark(x,y,.043,colors[0],.82*sin(t*PI),true)
   }
   flare(-.15,.21,colors[1],.53+.21*sin(time*2))
 }
 function paint(){
   if(!scene)return;
   if(!ctx||!size)return;
   ctx.setTransform(size,0,0,size,flux.width/2,flux.height/2);ctx.clearRect(-.755,-.755,1.51,1.51);
   ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
   const c=palette[scene];
   [cell,board,pack][scene](c);
   if(energy>.01){
     const radius=.21+.57*(1-energy);
     for(let j=0;j<88;j++){
       const a=TAU*j/88,r=radius*(.84+.32*sin(j*53.16));
       const x=cos(a)*r,y=sin(a)*r;
       route([[x,y],[x*(1.005+.102*energy),y*(1.005+.102*energy)]],c[j%3],.72*energy,.0018);
     }
     spark(0,0,.59,c[1],.24*energy)
   }
 }
 function fit(){
   if(!ctx)return;
   const w=Math.round(Math.min(1250,product.offsetWidth*1.5*Math.min(devicePixelRatio,1.6)));
   if(!w||flux.width===w&&size)return;
   flux.width=flux.height=w;size=w/1.5;paint()
 }
 function update(ts){
   raf=0;if(!visible||!moving||document.hidden||document.body.classList.contains('modal-open'))return;
   const d=Math.min(.068,(ts-last)*.001);
   if(d>=.031){
     last=ts;time+=d*(1+.7*engaged);energy=Math.max(0,energy-d);
     const mix=1-exp(-d*6.2);px+=(mx-px)*mix;py+=(my-py)*mix;engaged+=((inside?1:0)-engaged)*mix;
     const tilt=(px*1.6+sin(time*.68)*.46).toFixed(2);
     const pose='translate3d('+(px*1.9).toFixed(2)+'%,'+(py*1.5+sin(time*.92)*.96).toFixed(2)+'%,0) rotate('+tilt+'deg) scale('+(1+engaged*.027).toFixed(3)+')';
     // Translation and rotation in unison keep the luminous pathways on the product.
     stage.style.transform=pose;
     flux.style.transform='translate3d('+(px*1.9/1.5).toFixed(2)+'%,'+((py*1.5+sin(time*.92)*.96)/1.5).toFixed(2)+'%,0) rotate('+tilt+'deg) scale('+(1+engaged*.027).toFixed(3)+')';
     paint()
   }
   wake()
 }
 function wake(){if(!raf&&visible&&moving&&!document.hidden)raf=requestAnimationFrame(update)}
 new ResizeObserver(fit).observe(product);fit();
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;hero.classList.toggle('offscreen',!visible);wake()}).observe(hero);
 document.addEventListener('visibilitychange',wake);
 $$('dialog').forEach(el=>el.addEventListener('close',wake));
 hero.addEventListener('pointermove',e=>{
   if(!moving||!fine.matches)return;
   const box=product.getBoundingClientRect();
   mx=clamp((e.clientX-box.left)/box.width*2-1,-1,1);my=clamp((e.clientY-box.top)/box.height*2-1,-1,1);
   inside=e.target.closest('.product')!==null;
   if(!inside){mx*=.38;my*=.38}
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{mx=my=0;inside=false});
 product.addEventListener('pointerdown',()=>{if(moving)energy=.94},{passive:true});
 document.addEventListener('slidechange',e=>{
   scene=e.detail.selected;const dir=e.detail.direction,old=e.detail.previous;
   sceneAnimations.forEach(a=>a?.cancel());sceneAnimations=[];
   if(!moving){paint();return}
   energy=1;
   sceneAnimations.push(
    run(images[old],[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-13*dir)+'%) rotate('+(-12*dir)+'deg) scale(.74)'}],410,0,'cubic-bezier(.38,0,.6,1)'),
    run(images[scene],[{opacity:0,transform:'translate3d('+(18*dir)+'%,4%,0) rotate('+(11*dir)+'deg) scale(.72)'},{opacity:1,transform:'translate3d(0,-.4%,0) rotate('+(-.66*dir)+'deg) scale(1.02)',offset:.75},{opacity:1,transform:'none'}],950,120,'cubic-bezier(.17,.74,.19,1)'),
    run(flux,[{opacity:0},{opacity:1}],650,210)
   );
   copy();lift($('.slide-name'),0,6,440);if(scene===0)labels();wake()
 });
 document.addEventListener('motionchange',()=>{
   if(!moving){
     document.getAnimations?.().forEach(a=>{if(!a.effect?.target?.closest('dialog.closing'))a.cancel()});
     stage.style.transform=flux.style.transform='';mx=my=px=py=engaged=energy=0;inside=false;time=0;paint();
   }else wake()
 });
 open();wake();

 // Gentle scroll depth, with normal document scrolling and normal anchor navigation.
 const progress=$('.read-progress'),intro=$('.intro'),field=$('.field');
 let frame=0,height=hero.offsetHeight;
 function scroll(){
   frame=0;
   const y=Math.max(0,window.scrollY);
   const page=document.documentElement.scrollHeight-innerHeight;
   progress.style.transform='scaleX('+clamp(y/Math.max(1,page),0,1).toFixed(5)+')';
   if(y>height*1.25)return;
   const t=moving?Math.min(1,y/height):0,small=innerWidth<=760;
   intro.style.translate='0 '+(t*height*(small?.04:.1)).toFixed(1)+'px';
   intro.style.opacity=1-clamp((t-.095)*(small?2.7:1.7),0,1);
   product.style.translate='0 '+(t*height*(small?.045:.095)).toFixed(1)+'px';
   product.style.rotate=(-t*(small?5:11)).toFixed(2)+'deg';
   product.style.opacity=1-clamp((t-.39)*1.92,0,1);
   field.style.translate='0 '+(t*height*.11).toFixed(2)+'px'
 }
 const redraw=()=>{if(!frame)frame=requestAnimationFrame(scroll)};
 new ResizeObserver(()=>{height=hero.offsetHeight;redraw()}).observe(document.body);
 document.addEventListener('scroll',redraw,{passive:true});
 document.addEventListener('motionchange',()=>{intro.style.opacity=product.style.opacity=1;intro.style.translate=product.style.translate=field.style.translate='';product.style.rotate='';redraw()});scroll();
 // One entrance per section, without a loading cover or scroll lock.
 const effects=new Map();
 const activity=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('inactive',!e.isIntersecting)),{rootMargin:'95px'});
 $$('.page').forEach(section=>activity.observe(section));
 const appear=new IntersectionObserver(entries=>{
   for(const e of entries){
     if(!e.isIntersecting)continue;
     appear.unobserve(e.target);
     if(moving)effects.get(e.target)?.();
     effects.delete(e.target);
   }
 },{rootMargin:'0px 0px -6% 0px'});
 const reveal=(el,show)=>{if(el){effects.set(el,show);appear.observe(el)}};
 for(const sel of ['.inner-copy','.section-head','.teaser']){
   $$(sel).forEach(section=>{
     const label=$('.kicker',section),title=$('h2',section),caption=$('p:not(.kicker)',section);
     reveal(label,()=>{
       lift(label,0,12);run(title,[{opacity:0,transform:'translateY(31px)',clipPath:'inset(0 0 80% -6%)'},{opacity:1,transform:'translateY(0)',clipPath:'inset(-10% -4% -10% -6%)'}],835,70);
       if(caption&&sel!=='.inner-copy')lift(caption,165);
     })
   })
 }
 const model=$('#model');
 reveal(model,()=>run(model,[{opacity:.16,transform:'scale(.9) rotate(-5deg)'},{opacity:1,transform:'none'}],1280));
 for(const a of $$('.accordion')){
   const rows=$$('details',a);
   reveal(a,()=>rows.forEach((row,k)=>lift(row,k*64,16)))
 }
 const revealChart=plot=>{
   const trace=$('.traces',plot);
   run(trace,[{clipPath:'inset(-8% 100% -8% -3%)'},{clipPath:'inset(-8% -4% -8% -3%)'}],930,35,'cubic-bezier(.27,.54,.3,.97)')
 };
 const panel=$('#cycleApp'),pulse=$('#pulsePlot');
 reveal(panel,()=>{lift(panel,30,30,960);revealChart($('#cyclePlot'))});
 reveal(pulse,()=>{revealChart(pulse);$$('.score-track span').forEach((bar,i)=>run(bar,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],785,i*86))});
 document.addEventListener('traceschange',()=>{if(moving){revealChart(pulse);lift($('#traceTitle'),0,6,390);lift($('#methodNote'),35,7,500)}});
 document.addEventListener('phasechange',()=>{lift($('#cycleFact'),0,8,480)});
 document.addEventListener('layerchange',e=>{model.dataset.layer=e.detail;run($('.scope'),[{opacity:.12,scale:'.87'},{opacity:1,scale:'1'}],760)});
 document.addEventListener('pointermove',e=>{
   if(!moving||!fine.matches)return;
   const btn=e.target.closest('.btn, .console, #authors summary');
   if(!btn)return;
   const r=btn.getBoundingClientRect();
   btn.style.setProperty('--spot',Math.round(100*(e.clientX-r.x)/r.width)+'%');
   btn.style.setProperty('--shine',Math.round(100*(e.clientY-r.y)/r.height)+'%')
 },{passive:true});
 // Distances are measured before and after the disclosure, so expanded text never uses a guessed height.
 const resizing=new WeakMap();
 window.changeDetails=(list,selected,allowClose=false)=>{
   const state=list.map(row=>row.open);
   const start=list.map(el=>el.getBoundingClientRect().height);
   list.forEach((el,i)=>{
     resizing.get(el)?.cancel();
     el.open=el===selected&&(!allowClose||!state[i])
   });
   if(!moving)return;
   const end=list.map(el=>el.getBoundingClientRect().height);
   list.forEach((el,i)=>{
     if(Math.abs(start[i]-end[i])<1)return;
     const effect=run(el,[{height:start[i]+'px',overflow:'clip'},{height:end[i]+'px',overflow:'clip'}],430);
     if(effect)resizing.set(el,effect)
   })
 };
 const authors=$$('#authors details');
 authors.forEach(d=>$('summary',d).onclick=e=>{e.preventDefault();window.changeDetails(authors,d,true)});
 // Animated glass highlight on tabs. It follows keyboard and pointer selection alike.
 $$('.tabs').forEach(row=>{
   function sync(){
     const b=$('[aria-pressed="true"]',row);if(!b||!b.offsetWidth)return;
     row.style.setProperty('--tab-width',b.offsetWidth+'px');
     row.style.setProperty('--tab-x',b.offsetLeft+'px');
     row.classList.add('tracked')
   }
   new MutationObserver(sync).observe(row,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
   new ResizeObserver(sync).observe(row);sync()
 });
 document.fonts.ready.then(()=>window.dispatchEvent(new Event('resize')));
 // ThreeUI Orbital Sphere, reprojected onto Canvas for devices without a GPU.
 // The five paths correspond to the five chapters. Focusing a name highlights its orbit.
 const network=$('#network'),g=network.getContext('2d'),points=[],count=6100;
 if(!g)return;
 for(let i=0;i<count;i++){
   const phi=Math.acos(-1+2*i/count),theta=Math.sqrt(count*PI)*phi;
   const x=cos(theta)*sin(phi),y=sin(theta)*sin(phi),z=cos(phi);
   const noise=sin(x*7.7)*cos(y*7.7)*sin(z*7.7)+cos(x*13.2)*.4;
   if(noise<=-.1)continue;
   let d=1+noise*.083;points.push([x*d,y*d,z*d,noise>.54])
 }
 const hues=['101,255,222','106,181,255','178,149,255','109,245,255','255,168,119'];
 let netOn=false,netRAF=0,netStep=0,netTime=0,index=-1,orbR=0;
 function orbit(t){
   g.clearRect(-2,-2,4,4);g.globalCompositeOperation='lighter';
   const a=t*.173,ca=cos(a),sa=sin(a);
   for(let layer=0;layer<2;layer++){
     g.fillStyle=layer?'#a4ffffde':'#709fff91';
     for(const [x,y,z,strong] of points){
       if(Boolean(layer)!==strong)continue;
       const u=ca*x+sa*z,v=ca*z-sa*x;
       const sc=3.8/(4-.64*v),p=(strong?.011:.008)*sc;
       g.globalAlpha=.58+.34*v;
       g.fillRect(u*sc,y*sc,p,p)
     }
   }
   g.globalAlpha=1;
   for(let j=0;j<5;j++){
     const angle=j*PI/5+.15*sin(t*.3+j),r=1.17+j*.042,c=hues[j];
     g.save();g.rotate(angle);g.scale(1,.27+.12*sin(.34*t+j));
     g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=index===j?.013:.006;g.strokeStyle=col(c,index===j?.95:.45);g.stroke();
     const u=j*1.7+t*(.6+j*.065);g.translate(cos(u)*r,sin(u)*r);
     g.scale(1,1/(.27+.12*sin(.34*t+j)));
     g.beginPath();g.arc(0,0,index===j?.044:.024,0,TAU);g.fillStyle=col(c,.95);g.fill();
     const glow=g.createRadialGradient(0,0,0,0,0,.17);glow.addColorStop(0,col(c,.8));glow.addColorStop(1,col(c,0));
     g.fillStyle=glow;g.fillRect(-.18,-.18,.36,.36);g.restore()
   }
 }
 function orbitFrame(ms){
   netRAF=0;if(!moving||!netOn||document.hidden||document.body.classList.contains('modal-open'))return;
   if(ms-netStep>=39){netTime+=Math.min(75,ms-netStep)/1000;orbit(netTime);netStep=ms}
   orbitStart()
 }
 const orbitStart=()=>{if(!netRAF&&netOn&&moving)netRAF=requestAnimationFrame(orbitFrame)};
 authors.forEach((el,k)=>{
   const active=()=>{index=k;orbit(netTime)};
   el.addEventListener('mouseenter',active);el.addEventListener('focusin',active)
 });
 $('#authors').addEventListener('mouseleave',()=>{index=authors.findIndex(d=>d.open);orbit(netTime)});
 new ResizeObserver(()=>{
   const w=Math.round(network.offsetWidth*Math.min(devicePixelRatio,1.7));if(!w)return;
   network.width=network.height=w;orbR=w/3;g.setTransform(orbR,0,0,orbR,w/2,w/2);orbit(netTime)
 }).observe(network);
 new IntersectionObserver(([e])=>{netOn=e.isIntersecting;orbitStart()}).observe(network);
 document.addEventListener('visibilitychange',orbitStart);document.addEventListener('motionchange',orbitStart);
 $$('dialog').forEach(el=>el.addEventListener('close',orbitStart))
})();

(()=>{
 const shell=$('#shell65'),light=$('#light65'),button=$('#scan65');
 let cut=true, effects=[];
 function reveal(open,initial=false){
   effects.forEach(a=>a.cancel());effects=[];
   cut=open;
   const a='inset(0 0 0 0)',b='inset(100% 0 0 0)';
   shell.style.clipPath=cut?b:a;
   button.setAttribute('aria-pressed',String(cut));
   $('span',button).textContent=cut?'Xem vỏ pin':'Xem mặt cắt';
   if(!moving||!shell.animate)return;
   const timing={duration:initial?1750:1080,delay:initial?660:0,fill:'backwards',easing:'cubic-bezier(.42,0,.24,1)',direction:cut?'normal':'reverse'};
   effects=[shell.animate([{clipPath:a},{clipPath:b}],timing),light.animate([0,.17,.83,1].map(p=>({offset:p,transform:'translateY('+(p*100)+'%)',opacity:p>0&&p<1?1:0})),timing)];
 }
 button.onpointerdown=e=>e.stopPropagation();
 button.onclick=()=>reveal(!cut);
 document.addEventListener('slidechange',e=>{if(!e.detail.selected)reveal(true,true)});
 document.addEventListener('motionchange',()=>{if(!moving)effects.forEach(a=>a.cancel())});
 reveal(true,true);
})();
