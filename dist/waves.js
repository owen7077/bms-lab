/* A projection of the ThreeUI Stream Convergence sine fields.
   Higher strand count, depth bands, point lights and a masked foreground.
   Uses a canvas path renderer so the landing scene works without WebGL. */
(()=>{
 const screen=document.getElementById('stream'),ctx=screen.getContext('2d',{alpha:true});
 const field=document.createElement('canvas'),g=field.getContext('2d');
 screen.before(field);
 let scene=0;
 const colors=[['20,243,231','119,116,255','130,255,243'],['148,127,255','84,166,255','233,217,255'],['255,141,86','255,80,143','255,232,186']];
 const box=document.getElementById('product');
 let W=0,H=0,D=1,small=false,visible=true,paused=!moving;
 let seed=179,lights=[],dust=[],raf=0,now=0,then=0,fade=0,origin=0;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,PI,exp}=Math;
 const bell=(x,w)=>exp(-x*x/(w*w));
 function curve(x,z,i) {
   // Wave packets contract at a node, then spread to either side.
   const f=small ? x*.76+.17 : x;
   const t=6.3*f+z*.63+i;
   const base=.746-.27*(f-.38)+.09*sin(f*7.62-1.1)+.15*cos(f*4.5-.93)-(small?.062:.125)*bell(f-.29,.198)+.048*sin(10*f-1)*bell(f-.1,.235)-.026*bell(f-.49,.15);
   const group=(.065*sin(9.8*f+2.7*i+z*.34)+.11*cos(7*f-2*i+z*.91))*i;
   const delta=(.078+ .07*cos(f*9.3-.83+i*2))*z+.049*sin(t*1.54)*z;
   return H*(base+group+delta+.022*sin(t*2.05-1.2)*i+(small?.034:0));
 }
 function glow(c,x,y,r,color,a) {
   const p=c.createRadialGradient(x,y,0,x,y,r);
   p.addColorStop(0,'rgba('+color+','+a+')');p.addColorStop(.27,'rgba('+color+','+a*.45+')');p.addColorStop(1,'rgba('+color+',0)');
   c.fillStyle=p;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function paint(){
   seed=98;lights=[];dust=[];g.clearRect(0,0,W,H);
   g.globalCompositeOperation='lighter';
   for(let i=0;i<2;i++){
     const tint=colors[scene][i],n=small?65:114;
     for(let j=0;j<n;j++){
       let z=(rng()-.5)*2,dx=(rng()-.5)*.006,opacity=(rng()**3*.27+.055)*(i?1.03:1.1);
       let color=(j%12===1)?colors[scene][2]:tint;
       let y=(x)=>curve(x+dx,z,i)+dx*H*2;
       g.beginPath();for(let x=-.01;x<1.015;x+=.008){g.lineTo(x*W,y(x))}
       g.strokeStyle='rgba('+color+','+opacity+')';g.lineWidth=.38+.5*rng();g.stroke();
       if(j%6===1){g.lineWidth=3+rng()*12;g.strokeStyle='rgba('+color+',.018)';g.stroke()}
       const count=Math.round((.035+.045*rng())*W);
       for(let k=0;k<count;k++){
         let x=rng(),a=rng()**2*.71+.075,yy=y(x)+(rng()-.5)*rng()**2*H*.16;
         const size=.4+1.2*rng()**3;
         g.fillStyle='rgba('+color+','+a+')';g.fillRect(x*W,yy,size,size);
       }
       lights.push({start:rng(),speed:.017+rng()*.062,z,i,dx,size:rng()**2*1.55+.42,color,phase:6*rng()})
     }
   }
   g.globalCompositeOperation='destination-in';
   if(!small){
     const grad=g.createLinearGradient(0,0,W,0);
     for (const [m,a] of [[0,.74],[.195,.48],[.36,.64],[.56,.96],[.76,.77],[1,.96]]) grad.addColorStop(m,'rgba(0,0,0,'+a+')');
     g.fillStyle=grad;g.fillRect(0,0,W,H)
   }
   const up=g.createLinearGradient(0,0,0,H);
   for(const [m,a] of (small?[[0,0],[.22,.03],[.38,.57],[.56,.86],[.81,.6],[1,0]]:[[0,0],[.15,.09],[.34,.76],[.55,1],[.82,.97],[.905,.67],[1,0]]))up.addColorStop(m,'rgba(0,0,0,'+a+')');
   g.fillStyle=up;g.fillRect(0,0,W,H);
   g.globalCompositeOperation='lighter';
   const count=Math.min(6000,W*H/218);
   for(let k=0;k<count;k++){
     const x=rng(),v=rng(),y=(k%3?v:curve(x,rng()*2-1,k%2)/H+(v-.5)*.39);
     const a=(small?Math.min(1,y*2):.09+Math.pow(x,1.1)) * Math.max(0,Math.min(y*5,1,(1-y)*6))*rng()**2;
     const size=.4+rng()**7*1.75,col=k%3?colors[scene][0]:colors[scene][2];
     g.fillStyle='rgba('+col+','+a*.8+')';g.beginPath();g.arc(x*W,y*H,size/2,0,PI*2);g.fill();
     if(k%12==0) dust.push({x:x*W,y:y*H,a,r:size*.88+.25,s:rng(),v:rng()*6,col})
     if(size>1.7&&a>.28)glow(g,x*W,y*H,6,col,a*.4)
   }
   occlude(g);
 }
 function draw(t){
   ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
   const colorsNow=colors[scene];
   // Packets run along the stream. A separate canvas carries the near-field trajectories.
   for(let k=0;k<8;k++){
     const i=k%2,z=.25*sin(k*9.24),x=(1.32+t*(.115+.013*k)+.169*k)%1.34-.12;
     let a=(small?.62:.3+.62*Math.min(1,Math.max(0,x*2)))*Math.min(1,Math.max(0,(curve(x,z,i)/H-.26)*7));
     const col=colorsNow[i===1?1:2];
     if(x<0||x>1.14)continue;
     const trace=ctx.createLinearGradient((x-.138)*W,0,x*W,0);
     trace.addColorStop(0,'rgba('+col+',0)');trace.addColorStop(1,'rgba('+col+','+a*.95+')');
     ctx.beginPath();
     for(let n=0;n<=35;n++){let u=x-.14+.004*n;ctx.lineTo(u*W,curve(u,z,i))}
     ctx.strokeStyle=trace;ctx.lineWidth=1.1;ctx.stroke();
     glow(ctx,x*W,curve(x,z,i),12,col,.64*a);glow(ctx,x*W,curve(x,z,i),3.2,'247,255,255',a);
   }
   ctx.globalCompositeOperation='lighter';
   for(const p of lights){
     const x=(p.start+t*p.speed)%1,y=curve(x+p.dx,p.z,p.i)+p.dx*H*2;
     let a=(.48+.28*cos(p.phase+t*1.02))*(small?.82:.08+.92*Math.min(1,Math.max(0,(x-.25)*2.2)));
     if(small)a*=Math.min(1,Math.max(0,(y/H-.26)*8));
     if(p.size>1.35)glow(ctx,x*W,y,6*p.size,p.color,a*.75);
     ctx.fillStyle='rgba('+p.color+','+a+')';ctx.beginPath();ctx.arc(x*W,y,p.size*.76,0,2*PI);ctx.fill()
   }
   for(const p of dust){
     let y=(p.y+H-(t*(1+p.s*3))%H)%H,x=p.x+12*sin(p.v+t*.35),a=(.62+.37*sin(t+p.v))*p.a;
     if(p.r>1.5)glow(ctx,x,y,p.r*5,p.col,a*.45);
     ctx.beginPath();ctx.fillStyle='rgba('+p.col+','+a+')';ctx.arc(x,y,p.r,0,2*PI);ctx.fill()
   }
   occlude(ctx)
 }
 function occlude(ctx){
   // Keep the fine current paths behind the material, including the dark sleeve.
   const {x,y,w}=mask;
   ctx.globalCompositeOperation='destination-out';ctx.save();ctx.translate(x,y);
   ctx.rotate(-.815);ctx.lineCap='round';ctx.lineWidth=w*.283;
   ctx.strokeStyle='#000';
   if(box.classList.contains('other')){
     const a=ctx.createRadialGradient(0,0,w*.31,0,0,w*.47);a.addColorStop(0,'black');a.addColorStop(1,'transparent');ctx.fillStyle=a;ctx.fillRect(-w,-w,2*w,2*w);
   }else{
     ctx.beginPath();ctx.moveTo(-w*.418,0);ctx.lineTo(w*.413,0);ctx.stroke();
   }
   ctx.restore();ctx.globalCompositeOperation='source-over';
 }
 let mask={x:0,y:0,w:0}
 function resize(){
   let r=screen.getBoundingClientRect(),b=box.getBoundingClientRect();
   W=r.width;H=r.height;if(!W||!H)return;D=Math.min(1.5,devicePixelRatio||1,1720/W);small=innerWidth<=760;
   for(const c of [screen,field]){c.width=Math.round(W*D);c.height=Math.round(H*D);c.getContext('2d').setTransform(D,0,0,D,0,0)}
   mask={x:b.left-r.left+b.width/2,y:b.top-r.top+b.height/2,w:b.width};paint();draw(now)
 }
 function frame(ts){raf=0;if(!visible||paused||document.hidden||document.body.classList.contains('modal-open'))return;
   if(ts-then>32){now+=Math.min(70,ts-then)/1000;then=ts;draw(now)}
   raf=requestAnimationFrame(frame)
 }
 function refresh(){if(!raf)raf=requestAnimationFrame(frame);if(paused)draw(now)}
 new ResizeObserver(resize).observe(screen);new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(screen);
 document.addEventListener('visibilitychange',refresh);
 document.addEventListener('motionchange',e=>{paused=!e.detail;refresh()});
 document.querySelectorAll('dialog').forEach(el=>el.addEventListener('close',refresh));
 document.addEventListener('slidechange',e=>{
   scene=e.detail.selected;paint();draw(now);
   if(!paused&&field.animate)field.animate([{opacity:.17},{opacity:1}],{duration:850,easing:'ease-out'});
 });
 resize();document.fonts.ready.then(resize);refresh();
})();
