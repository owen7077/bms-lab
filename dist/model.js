/* Interactive cutaway. The stylized diagnostic colors are illustrative, not thermal or SoH measurements.
   The local Three.js r149 runtime is the one shipped with ThreeUI. */
(()=>{
 const host=$('#viewer'),play=$('#spin'),reset=$('#resetModel'),PI=Math.PI;
 let booted=false,visible=false,spin=moving,drag=null,rotation=0,tilt=.39,roll=-.51,displaced=1,
   last=0,phase=0,raf=0,draw=null,resizeEngine=null,mode=0,goal=1;
 const assembly=$('#explode');
 function spread(value){
   goal=value;
   const separated=goal>.45;
   assembly.querySelector('span').textContent=separated?'Ghép lại':'Tách lớp';
   assembly.setAttribute('aria-label',separated?'Ghép lại mô hình':'Tách lớp mô hình');
   host.parentElement.classList.toggle('folded',!separated);
   render()
 }
 assembly.onclick=()=>spread(goal>.45?0:1);
 const controls=()=>{
   play.setAttribute('aria-label',spin?'Dừng xoay':'Tự động xoay');
   setIcon(play,spin?'pause':'play');
 };
 function frame(ms){
   raf=0;if(!draw||!visible||document.hidden)return;
   let dt=Math.min(.05,(ms-last)*.001);if(dt<.027){raf=requestAnimationFrame(frame);return}
   last=ms;
   if(spin)phase+=dt*.66;
   displaced+= (goal-displaced)*(moving?1-Math.exp(-dt*4.5):1);
   if(Math.abs(goal-displaced)<.002)displaced=goal;
   draw(rotation+.38*Math.sin(phase),tilt+.046*Math.sin(phase*.7),roll,displaced,mode,phase);
   if(spin||displaced!==goal)raf=requestAnimationFrame(frame);
 }
 const render=()=>{if(!raf&&visible&&draw)raf=requestAnimationFrame(frame)};
 const resize=()=>{if(!host.offsetWidth||!resizeEngine)return;resizeEngine(host.clientWidth,host.clientHeight);render()};
 function toggle(auto){spin=auto;controls();render()}
 play.onclick=()=>toggle(!spin);
 function home(){rotation=phase=0;tilt=.39;roll=-.51;render()}
 reset.onclick=home;
 document.addEventListener('layerchange',e=>{mode=e.detail;spread([1,.08,.66,.21][mode])});
 document.addEventListener('motionchange',e=>toggle(e.detail));
 document.addEventListener('visibilitychange',render);
 host.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={x:e.clientX,y:e.clientY,ax:rotation,ay:tilt};host.setPointerCapture(e.pointerId)};
 host.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.abs(dx)+Math.abs(dy)<3)return;toggle(false);rotation=drag.ax+dx*.012;tilt=Math.min(1.13,Math.max(-1.13,drag.ay+dy*.008));render()};
 host.onlostpointercapture=host.onpointercancel=host.onpointerup=()=>drag=null;
 host.onkeydown=e=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home',' '].includes(e.key)){
  e.preventDefault();if(e.key==='Home'){home();return}if(e.key===' '){toggle(!spin);return}
  toggle(false);rotation+=e.key==='ArrowLeft'?-.19:e.key==='ArrowRight'?.19:0;
  tilt=Math.min(1.13,Math.max(-1.13,tilt+(e.key==='ArrowUp'?.16:e.key==='ArrowDown'?-.16:0)));render()
 }};
 function init(){
   if(booted)return;booted=true;
   if(moving&&goal===1)displaced=.01;
   const test=document.createElement('canvas');
   const gl=test.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})||test.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
   if(!gl){fallback();resize();return}
   const script=document.createElement('script');script.src='vendor/three.min.js';
   script.onload=()=>{try{createEngine(test,gl)}catch{fallback()}resize()};
   script.onerror=()=>{fallback();resize()};
   document.head.append(script);
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){init();render()}},{rootMargin:'170px'}).observe(host);
 new ResizeObserver(resize).observe(host);controls();
 function createEngine(surface,gl){
   const T=window.THREE,renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:true,powerPreference:'low-power'});
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,100);
   const root=new T.Group(),cap=new T.Group(),base=new T.Group(),jelly=new T.Group(),shield=new T.Group();
   scene.add(root);root.add(base,jelly,cap,shield);
   const canvas=renderer.domElement;
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();resize()},{once:true});
   const vertexShader='varying vec3 N;varying vec3 P;varying vec3 W;varying vec2 UV;void main(){N=normalize(normalMatrix*normal);P=position;W=(modelViewMatrix*vec4(position,1.)).xyz;UV=uv;gl_Position=projectionMatrix*vec4(W,1.);}';
   const fragmentShader=`
    uniform vec3 tint;uniform float gloss;uniform float light;uniform float detail;uniform float uMode;uniform float uTime;
    varying vec3 N;varying vec3 P;varying vec3 W;varying vec2 UV;
    float lobe(float x,float s){return exp(-abs(x)*s);}
    float noise(vec2 p){return fract(sin(dot(p,vec2(42.2,115.8)))*700.1);}
    void main(){
     vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
     vec3 v=normalize(-W);vec3 r=reflect(-v,n);
     float f=pow(1.-max(0.,dot(n,v)),2.2);
     float h=r.x-.33*r.y+.11*r.z;
     float t=r.y-.27*r.x;
     float lit=.14+.4*max(0.,dot(n,normalize(vec3(-.55,.66,.7))))+.08*max(0.,-n.y);
     vec3 studio=vec3(.78,.90,1.)*(lobe(h+.52,4.)*.48+lobe(h+.42,21.)*.68+lobe(h-.55,10.)*.62+lobe(t-.76,16.)*.46);
     studio+=vec3(.82,1.,.97)*(lobe(h+.70,57.)*.55+lobe(t+.83,14.)*.37);
     studio+=vec3(.01,.66,.55)*lobe(r.x-.98,5.)*.72;
     float a=atan(P.x,P.z);float b=length(P.xz);
     float brushed=noise(vec2(floor(P.y*600.+b*420.),floor(a*40.)))-.5;
     vec3 tex=tint;
     if(detail==1.){
       float rib=.5+.5*cos(a*168.);
       tex*=.55+.45*rib;
       studio+=vec3(.82,.55,.22)*pow(rib,7.)*.18;
     }
     vec3 color=tex*lit+(studio*(gloss+.4*f))*(.48+tex*.85)+vec3(.31,.58,.6)*f*.69+brushed*.042;
     if(detail==2.){
       float line=step(.96,fract((a+3.14159)*14.0));
       float shortMark=step(.83,fract((a+3.14159)*1.6));
       color+=vec3(.58,.77,.76)*line*step(abs(P.y-.37),.05+shortMark*.09);
       color+=vec3(.24,.32,.35)*step(.96,fract((a+3.14)*39.0))*step(abs(P.y+.28),.16);
     }
     if(light>.0){
       color=tex*(light+.3*studio.g)+vec3(.4,.72,.77)*f*.8;
     }
     if(detail==3.){
       float stripes=.5+.5*cos(145.*a);
       float band=.5+.5*cos(29.*a+0.5*sin(uTime));
       float l=.35+.28*band+.18*stripes+pow(stripes,8.)*.32;
       color=tex*l+studio*.22+vec3(.69,1.,1.)*f*.6;
       if(uMode==1.)color*=P.y<.99?1.1:.18;
       if(uMode==2.)color+=vec3(.3,.52,1.)*pow(.5+.5*sin(P.y*9.-uTime*4.+a*3.),12.)*.75;
       if(uMode==3.)color=mix(color,vec3(1.,.39,.1),smoothstep(-1.36,.7,P.y)*.85);
     }
     gl_FragColor=vec4(color,1.);
    }`;
   const modes={value:0},clock={value:0};
   const mat=(tint,gloss=.77,light=0,detail=0)=>new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{tint:{value:new T.Vector3(...tint)},gloss:{value:gloss},light:{value:light},detail:{value:detail},uMode:modes,uTime:clock}});
   const steel=mat([.61,.66,.69],.96),dark=mat([.045,.062,.077],.48),ink=mat([.028,.048,.054],.32,0,2),
        copper=mat([.92,.45,.21],.85),foil=mat([.74,.46,.24],.67,0,1),ivory=mat([.73,.81,.82],.62),
        core=mat([.04,.91,.77],.75,.65,3),lume=mat([.15,1.,.85],.8,1.17),graphite=mat([.1,.145,.15],.48,0,1);
   const add=(node,geometry,material,y=0)=>{const ob=new T.Mesh(geometry,material);ob.position.y=y;node.add(ob);return ob};
   const cyl=(node,r,h,y,m,angle=0,sweep=2*PI,open=false)=>add(node,new T.CylinderGeometry(r,r,h,96,1,open,angle,sweep),m,y);
   const ring=(group,r,t,y,m,angle=0,arc=PI*2)=>{
     const ob=add(group,new T.TorusGeometry(r,t,10,100,arc),m,y);ob.rotation.order='YXZ';ob.rotation.x=PI*.5;ob.rotation.y=angle;return ob
   };
   // Circular stacked cap, concentric underside, sealing ring and terminal.
   cyl(cap,1,.23,0,dark);ring(cap,.954,.048,.102,steel);ring(cap,.973,.025,-.105,steel);
   cyl(cap,.921,.09,.14,steel);ring(cap,.846,.026,.193,dark);cyl(cap,.802,.048,.199,dark);
   cyl(cap,.538,.057,.23,steel);ring(cap,.50,.03,.265,graphite);
   cyl(cap,.425,.128,.305,steel);ring(cap,.406,.021,.367,steel);
   for(let i=0;i<6;i++){let s=ring(cap,.672,.043,.222,graphite,PI*i/3,.52);s.rotation.y+=.263}
   cyl(cap,.862,.07,-.156,steel);cyl(cap,.812,.044,-.202,copper);
   const gasket=new T.Group();root.add(gasket);
   ring(gasket,.903,.058,0,lume);ring(gasket,.845,.025,0,steel);ring(gasket,.735,.066,0,dark);
   const foilcap=new T.Group();root.add(foilcap);
   cyl(foilcap,.811,.055,0,copper);ring(foilcap,.79,.025,.027,steel);
   for(let i=1;i<=11;i++)ring(foilcap,.085+i*.056,.013,.029,i%3===0?dark:copper);
   // The progressively wider openings reveal each underlying collector.
   cyl(jelly,.506,4.28,0,core);
   const layer=(r,h,angle,start,mat,edge)=>{
     const arc=2*PI-angle;
     cyl(jelly,r,h,0,mat,start,arc,true);
     for(let y of [h/2,-h/2]){
        let flat=add(jelly,new T.RingGeometry(r-.056,r,100,1,start-PI/2,arc),edge,y);
        flat.rotation.x=-PI/2;
     }
     for(let a of [start,start+arc]){
      const strip=add(jelly,new T.BoxGeometry(.015,h,.053),edge);strip.position.set((r-.024)*Math.sin(a),0,(r-.024)*Math.cos(a));strip.rotation.y=a;
     }
   };
   layer(.57,4.19,.92,.37,graphite,steel);layer(.624,4.12,1.42,.64,ivory,ivory);
   layer(.689,4.03,1.88,.85,foil,copper);layer(.745,3.93,2.49,1.17,graphite,steel);
   layer(.791,3.85,2.95,1.4,ivory,ivory);layer(.843,3.76,3.39,1.63,copper,copper);
   for(let s of [-1,1]){
     cyl(jelly,.85,.07,s*2.128,dark);cyl(jelly,.823,.07,s*2.183,steel);
     ring(jelly,.828,.016,s*2.22,lume);
     for(let j=1;j<17;j++)ring(jelly,.104+j*.042,.015,s*2.224,j%2?copper:dark);
     cyl(jelly,.112,.065,s*2.215,graphite);
   }
   cyl(shield,.985,3.86,0,dark,1.77,2.76,true);cyl(shield,1,3.86,0,ink,1.77,2.76,true);
   for(let a of [1.77,4.53]){const edge=add(shield,new T.BoxGeometry(.018,3.86,.022),steel);edge.rotation.y=a;edge.position.set(.99*Math.sin(a),0,.99*Math.cos(a))}
   cyl(base,1,1.12,0,ink);cyl(base,1.003,.069,.564,steel);cyl(base,1,.028,.617,lume);cyl(base,1.004,.10,-.569,steel);
   ring(base,.975,.032,-.61,steel);cyl(base,.907,.04,-.635,dark);
   for(let i=0;i<3;i++)ring(base,.998,.009,-.507+i*.04,graphite);
   const orient=new T.Group();scene.remove(root);scene.add(orient);orient.add(root);
   const group=new T.Group();scene.remove(orient);group.add(orient);scene.add(group);
   draw=(yaw,pitch,roll,spread,m,t)=>{
      modes.value=m;clock.value=t;group.rotation.z=roll;orient.rotation.x=pitch;root.rotation.y=yaw;
      jelly.position.y=.19*spread;cap.position.y=2.55+spread*1.31;gasket.position.y=2.313+spread*.91;
      foilcap.position.y=2.262+spread*.51;base.position.y=-2.425-.61*spread;shield.position.y=-spread*.50;
      root.scale.setScalar(1-.11*spread);
      renderer.render(scene,cam);
   };
   resizeEngine=(w,h)=>{cam.aspect=w/h;cam.position.z=Math.max(14.9,10.9*h/w);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(w,h,false)};
   host.replaceChildren(canvas);
 }
 // Orthographic software renderer for devices where WebGL is unavailable.
 function fallback(){
   let cvs=document.createElement('canvas'),c=cvs.getContext('2d');host.replaceChildren(cvs);
   let w,h,d;
   resizeEngine=(W,H)=>{d=Math.min(2,devicePixelRatio);w=W;h=H;cvs.width=w*d;cvs.height=h*d};
   draw=(yaw,pitch,roll,spread,m,t)=>{
     c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.rotate(-roll);
     let scale=Math.min(h/8.55,w/6.7)*(1.09-.09*spread);c.scale(scale,scale);
     const cy=Math.cos(pitch),sy=Math.sin(pitch);
     const palettes=[
        ['#0b1015','#61747a','#202f32','#081317','#445558','#0d1d20'],
        ['#384748','#f0ffff','#788687','#20282c','#afc9ca','#1b292d'],
        ['#582a1e','#f9b17d','#cb7a4d','#60301e','#ffdeaa','#513126'],
        ['#00655d','#abfff4','#14c8ad','#004744','#4bf5d4','#094e4a'],
        ['#234c62','#a3dbff','#529acc','#0a283e','#699adb','#305369'],
        ['#782903','#ffe0b1','#fb8e45','#ac2e08','#ff742f','#963608']
     ];
     function gradient(r,id){let v=c.createLinearGradient(-r,0,r,0);palettes[id].forEach((col,i)=>v.addColorStop([0,.19,.37,.6,.89,1][i],col));return v}
     const list=[];
     function drum(y,r,len,id,detail=false){list.push({y,r,len,id,detail})}
     drum(-2.42-spread*.67,1,1.12,0);drum(-3.015-spread*.67,1,.084,1);drum(-1.81-spread*.67,1,.074,3);
     drum(.14,.84,4,0,true);drum(2.17,.84,.06,1);drum(2.28+.43*spread,.85,.09,2);drum(2.4+.90*spread,.95,.08,3);
     drum(2.61+1.25*spread,1,.25,0);drum(2.755+1.25*spread,.945,.07,1);drum(2.809+1.25*spread,.826,.064,0);drum(2.93+1.25*spread,.43,.18,1);
     for(let {y,r,len,id,detail} of list.sort((a,b)=>(a.y-b.y)*(sy>=0?1:-1))){
       let u=(-y-len/2)*cy,b=(-y+len/2)*cy;
       c.fillStyle=gradient(r,id);c.beginPath();c.ellipse(0,sy>=0?b:u,r,Math.abs(r*sy),0,0,2*PI);c.fill();c.fillRect(-r,u,2*r,b-u);
       if(detail){
         for(let j=0;j<160;j++){
           let a=-PI/2+j*PI/160,k=Math.abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))),x=r*Math.sin(a),t0=r*sy*Math.cos(a);
           let mat=k<.48?[3,3,4,5][m]:k<.7?2:k<.9?1:k<1.25?0:k<1.5?2:0;
           c.strokeStyle=gradient(r,mat);c.lineWidth=.025;c.beginPath();c.moveTo(x,u+t0);c.lineTo(x,b+t0);c.stroke();
           if(j%3===0){c.strokeStyle='#101a1e70';c.lineWidth=.006;c.stroke()}
         }
       }
       let end=sy>=0?u:b;c.fillStyle=gradient(r,id);c.beginPath();c.ellipse(0,end,r,Math.abs(sy*r),0,0,2*PI);c.fill();
       c.strokeStyle='#b4d7d7';c.lineWidth=.009;c.stroke();
       if(id===2||detail)for(let j=1;j<15;j++){let rad=j*r/15;c.beginPath();c.ellipse(0,end,rad,Math.abs(sy*rad),0,0,2*PI);c.strokeStyle=j%2?'#ac6637':'#2d434d';c.lineWidth=.021;c.stroke()}
     }
   }
 }
})();
