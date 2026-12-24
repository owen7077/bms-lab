/* Component navigator. Labels, ray casting, the close-up and the two
   renderers all use the same part IDs and transforms. */
(() => {
  const app = $('#anatomy'), stage = $('#model'), host = $('#viewer');
  const names = $('#partNames'), leaders = $('#leaders3d'), pen = leaders.getContext('2d');
  const tabs = $$('#modelTypes button'), slider = $('#separation'), spin = $('#spin');
  const inspect = $('#inspect'), labels = $('#labelsToggle'), theater = $('#theater');
  const explode = $('#explode'), hint = $('#modelHint');
  const compact = matchMedia('(max-width:650px)');
  const pad = x => String(x).padStart(2,'0');
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const ids = ['cell','board','pack'];
  const hashes = ['#cau-tao','#bo-bms','#bo-pin'];
  let pack=false,dual=false,lens='normal';
  const modes=['normal','ray','slice'],lensBtns=$$('#lenses button'),circuits=$$('#wiring button');
  const optic=$('.optic'),depth=$('#depth55'),depthText=$('#depthValue'),level={ray:43,slice:56};
  const cache = {};
  const state = {width:0,height:0,amount:1,zoom:1,solo:-1,labels:true};
  const pointers = new Map();
  let lastHover=null, hitFrame=0;
  const zoomDock=$('#zoomTools');
  function dockZoom(){
    if(compact.matches) $('.part-step').after(zoomDock);
    else stage.append(zoomDock);
  }
  dockZoom();
  let customSlots=null, rearrange=false;
  let kind, board, data, selected, hover=-1, pins=[], starts=[];
  let T, camera, engine, ray, subject, loading=false, live=false, queued=0, last=0;
  let orbit=moving, phase=0, transition, requested=1, intro=true, focused=false;
  let goal, angle, drag, zoomTarget=1, renderWidth=0, renderHeight=0, renderDpr=0;
  const isSolo = () => state.solo>=0;
  const canDraw = () => live && !document.hidden && !document.querySelector('dialog[open]');
  const describe = (button,text) => {
    button.title=text;
    button.setAttribute('aria-label',text);
  };
  for (const b of $$('button[aria-label]',app)) b.title=b.getAttribute('aria-label');

  // References are scoped to what each document actually shows. The source
  // for a part is a visual or functional comparison, never a manufacturing drawing.
  const sheet=$('#evidence');
  const tl=id=>references.find(row=>row[1]===id)[4];
  const guide='https://www.ti.com/lit/ug/sluuc32a/sluuc32a.pdf#page=';
  const design='https://www.batterydesign.net/';
  const elec=design+'electrical/high-voltage-system/';
  const citations={
    housing:['Battery Design · Enclosure','Vỏ và nắp bảo vệ','Đối chiếu vai trò cơ khí của vỏ. Bố trí gân, lỗ và nắp của mô hình do nhóm minh họa.',design+'pack/pack-enclosure/'],
    module:['Battery Design · Module Design','Tổ chức cell trong mô-đun','Tham khảo nguyên lý ghép nối tiếp và song song. Hai cách sắp xếp tám cell là ví dụ minh họa.',design+'module/module-design/'],
    bar:['Battery Design · Busbars','Thanh nối dẫn điện','Chỉ đối chiếu nguyên lý liên kết. Vị trí thanh nối đã được giản lược.',elec+'busbars/'],
    plug:['Battery Design · Connectors','Đầu nối của bộ pin','Kiểu cổng và chân tiếp xúc là minh họa.',elec+'connectors/'],
    loom:['Battery Design · Harness','Dây đo điện áp','Đối chiếu vai trò của bó dây tín hiệu. Mô hình rút gọn đường đi của dây.',design+'battery-management-system/harness/'],
    thermal:['Battery Design · Cooling','Tản nhiệt cho cụm pin','Tấm đáy minh họa đường truyền nhiệt. Không mô phỏng hiệu suất làm mát.',design+'battery-cooling-options/'],
    fuse:['Battery Design · Fuses','Bảo vệ mạch điện','Tài liệu về hệ điện áp cao chỉ dùng để tham khảo nguyên lý.',elec+'fuses/'],
    p42:['Molicel · INR-21700-P42A','Thông số cell P42A','Đường kính, chiều cao và loại vỏ lấy từ mục Physical Characteristics. Bản thông số của nhóm nằm ở TL030.','https://www.molicel.com/product/inr-21700-p42a/'],
    dimensions:['TL030 · Molicel · Drive','Kích thước và vật liệu vỏ','Bản dữ liệu nhóm sử dụng ghi vỏ thép, đường kính tối đa 21,7 mm và chiều cao tối đa 70,2 mm.',tl('TL030')],
    cap:['Asirvatham và cộng sự · 2026','Cụm nắp và đường thoát khí','Đối chiếu cơ cấu thoát khí, cách điện và mối nối điện cực ở các thiết kế hình trụ. Mẫu 21700 trong nghiên cứu là P45B, khác P42A.','https://doi.org/10.3390/batteries12020072'],
    winding:['Baazouzi và cộng sự · 2023','Mặt cắt cuộn điện cực','Hình 4 mô tả cấu tạo chung. Hình 5 cho thấy các lớp cuốn và vị trí tai nối qua ảnh CT cell INR21700-M50LT.','https://doi.org/10.3390/batteries9060309'],
    foil:['TL005 · VDE · 2022 · Drive','Điện cực và màng ngăn','Hình 1 diễn giải đường đi của ion khi xả. Hình 6 so sánh cấu tạo cell hình trụ, lăng trụ và dạng túi.',tl('TL005')],
    ti:['Texas Instruments · BQ76942EVM','Bo đánh giá và linh kiện đo','Bo đánh giá cho 3–10 cell nối tiếp có IC giám sát, điện trở đo dòng, cảm biến nhiệt và transistor công suất.','https://www.ti.com/tool/BQ76942EVM'],
    circuit:['TI · SLUUC32A · Tr. 39','Mạch đo từng cell','Hình 5-9 trình bày sơ đồ nối các ngõ vào của IC giám sát. Số ngõ vào trên bo mẫu và mô hình 8S khác nhau.',guide+'39'],
    layout:['TI · SLUUC32A · Tr. 24–28','Bố trí linh kiện và các lớp đồng','Xem hình 5-2 để xác định linh kiện trên mặt bo. Hình 5-3 đến 5-6 cho thấy các lớp mạch in thực tế.',guide+'24'],
    pack:['TI · TIDA-010216','Điều khiển MOSFET ở nhánh âm','Thiết kế tham khảo 16S minh họa công tắc ở nhánh âm, nguồn phụ và giao tiếp CAN. Mô hình giản lược số linh kiện.','https://www.ti.com/tool/TIDA-010216'],
    control:['TL003 · Nexperia · Drive','Điều khiển và cân bằng thụ động','Hình 7 trình bày sơ đồ khối BMS, hình 8 mô tả cân bằng thụ động và hình 10 mô tả mạch giám sát cell.',tl('TL003')],
    sensing:['TL002 · VDE · 2021 · Drive','Các đại lượng BMS theo dõi','Đối chiếu chức năng đo dòng, điện áp và nhiệt độ với phần mô tả nhiệm vụ giám sát của BMS.',tl('TL002')]
  };
  const reading={
    pack:['housing','ti','fuse','loom','bar','module','sensing','bar','thermal','housing','plug','module'],
    cell:['cap','cap','cap','winding','winding','foil','foil','foil','foil','foil','dimensions','winding'],
    board:['circuit','control','circuit','control','pack','pack','pack','ti','ti','pack','layout','layout']
  };
  const groups={pack:['module','p42','bar','loom','ti','sensing','thermal','housing','plug','fuse'],cell:['p42','winding','cap','foil','dimensions'],board:['ti','circuit','layout','pack','control','sensing']};
  const publicDocs=new Set([...groups.pack.filter(k=>k!=='sensing'),'p42','winding','cap','ti','circuit','layout','pack']);
  for(const key of publicDocs){
    const [by,title,,url]=citations[key];
    if(!references.some(r=>r[4]===url||r[5]===url))
      references.push([groups.cell.includes(key)?'pin':'soc','3D',title,by,url]);
  }
  function openEvidence(kind,selected,paired=dual){
    const board=kind==="board", data=hardwareModels[kind];
    const main=reading[kind][selected];
    const entry=(key)=>{
      const [by,title,caption,url]=citations[key];
      const a=document.createElement('a');
      a.href=url;a.target='_blank';a.rel='noopener noreferrer';
      for(const [tag,copy] of [['small',by],['strong',title+' ↗'],['span',caption]]){
        const node=document.createElement(tag);
        node.textContent=copy;a.append(node);
      }
      return a;
    };
    sheet.classList.toggle('board',board);
    $('#evidenceHeading').textContent=kind==='pack'?'Bộ pin Li-ion · 8 cell':board?'Bo quản lý pin 8S':'Cell Li-ion 21700';
    $('#specLine').textContent=kind==='pack'?(paired?'4S2P · 14,4 V · 8,4 Ah':'8S1P · 28,8 V · 4,2 Ah'):board?'8 nhóm nối tiếp   ·   9 điểm đo   ·   CAN':'P42A   ·   3,6 V danh định   ·   4.200 mAh điển hình';
    $('#modelScope').textContent=kind==='pack'?
      'Tám cell P42A giống nhau, mỗi cell 3,6 V danh định và 4,2 Ah điển hình. Hai cấu hình có cùng năng lượng danh định khoảng 121 Wh, bỏ qua tổn hao. Kết cấu là hình minh họa, không phải sơ đồ lắp ráp hay ảnh X-quang.':board?
      'Bo 8S do nhóm minh họa theo chức năng. Mạch đo, công tắc và giao tiếp được đối chiếu với các thiết kế khác nhau. Đường đồng và vị trí chân IC chỉ để minh họa, không dùng để đấu nối.':
      'Vỏ ngoài tham chiếu kích thước tối đa của P42A. Cụm nắp và cuộn pin thể hiện cấu tạo phổ biến của cell hình trụ. Các lớp được làm dày để dễ phân biệt.';
    $('#forPart').textContent=pad(selected+1)+'  ·  '+data[selected][1];
    $('#primaryRef').replaceChildren(entry(main));
    $('#moreRefs').replaceChildren(...groups[kind].filter(key=>key!==main).map(entry));
    document.body.classList.add('modal-open');
    sheet.showModal();
    sheet.scrollTop=0;
  }
  $('#modelDocs').onclick=$('#partEvidence').onclick=()=>openEvidence(kind,selected);
  document.addEventListener('filmreference',e=>openEvidence(e.detail.kind,e.detail.part,false));
  $('#closeEvidence').onclick=()=>sheet.close();
  sheet.addEventListener('close',()=>document.body.classList.remove('modal-open'));
  sheet.addEventListener('click',e=>{
    if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close();
  });


  function standardView() {
    if(!isSolo()&&lens==='slice')return {pitch:1.03,yaw:pack?.38:-.1,roll:pack?-.06:-.48};
    if(pack)return {pitch:isSolo()?.63:lens==='ray'?.51:.38,yaw:.38,roll:-.06};
    if (isSolo()) {
      if (board) return {pitch:selected===8 ? .38:.72,yaw:.48,roll:-.09};
      if (selected<3) return {pitch:.76,yaw:.12,roll:-.37};
      if (selected===3) return {pitch:.4,yaw:.38,roll:-.19};
      return {pitch:.32,yaw:-.21,roll:-.41};
    }
    const mobile=compact.matches;
    return board ? {pitch:mobile ? .87:.78,yaw:mobile ? .28:.44,roll:mobile?-.04:-.085} :
      {pitch:.32,yaw:-.065,roll:mobile?-.17:-.62};
  }
  function home(immediate=false) {
    goal=standardView();
    rearrange=false;
    if(customSlots){customSlots=null;layoutPins()}
    if(immediate || !moving) angle={...goal};
    zoomTarget=1;
    if(immediate || !moving) state.zoom=1;
    if(moving && immediate && isSolo()) {
      angle.yaw-=.23;
      angle.pitch-=.06;
      state.zoom=.81;
    }
    phase=0;
    schedule();
  }

  // Fixed label slots keep the text stationary while the anchor moves.
  function layoutPins() {
    if (!pins.length) return;
    const mobile=compact.matches;
    const sides = customSlots || (pack?(mobile?
      {top:[3,0,1],left:[4,9,8],right:[2,11,6],bottom:[7,5,10]}:
      {left:[0,3,4,5,9,8],right:[1,2,11,6,10,7]}):null) || (board ? (mobile ?
      {top:[0,8,4],left:[1,2,9],right:[3,5,6],bottom:[10,7,11]} :
      {left:[8,0,1,2,9,10],right:[4,5,3,6,7,11]}) :
      {left:[1,3,5,6,10,11],right:[0,2,4,7,8,9]});
    for (const [side,row] of Object.entries(sides)) {
      const end=side==='top'||side==='bottom';
      row.forEach((id,i)=>{
        const el=pins[id];
        el.className='pin '+side+(end?' end':'');
        const pos=end ? (side==='top'?6:94) : row.length===3 ? 26+24*i : 9+16.4*i;
        el.style.top=pos+'%';
        el.style.left=end ? 17+i*33+'%' : '';
        el.dataset.side=side;
        const short=['Giắc đo','Cân bằng','AFE','MCU','CAN','DC/DC','MOSFET','Shunt','NTC','B− / P−','PCB','Lớp đồng'];
        const item=board&&mobile&&!end&&customSlots?short[id]:data[id][0];
        if(el.lastElementChild.textContent!==item)el.lastElementChild.textContent=item;
      });
    }
    starts=pins.map(el=>{
      const side=el.dataset.side;
      const l=el.offsetLeft,t=el.offsetTop,w=el.offsetWidth;
      const x=side==='left'?l+w:l;
      const half=el.lastElementChild.offsetHeight*.5;
      return {x,y:t,half,side};
    });
  }

  // After a large rotation, redistribute the callouts around the silhouette
  // in screen order. Never move a target while the pointer is dragging.
  function arrangeProjection() {
    const ref=standardView();
    const delta=Math.abs(Math.atan2(Math.sin(state.yaw-ref.yaw),Math.cos(state.yaw-ref.yaw)));
    if(delta<.52&&Math.abs(state.pitch-ref.pitch)<.36){
      customSlots=null;
    }else{
      const anchors=subject.parts.map(p=>{
        const v=p.anchor.clone().applyMatrix4(p.group.matrixWorld).project(camera);
        return {id:p.id,x:v.x,y:v.y};
      });
      const byX=(a,b)=>a.x-b.x;
      const byY=(a,b)=>b.y-a.y;
      const col=items=>items.sort(byY).map(p=>p.id);
      const row=items=>items.sort(byX).map(p=>p.id);
      const n=state.mobileBoard?3:6;
      customSlots={};
      if(state.mobileBoard){
        anchors.sort(byY);
        customSlots.top=row(anchors.splice(0,n));
        customSlots.bottom=row(anchors.splice(-n));
      }
      anchors.sort(byX);
      customSlots.left=col(anchors.slice(0,n));
      customSlots.right=col(anchors.slice(n));
    }
    layoutPins();
    rearrange=false;
  }

  // Camera offsets are in model units. Both renderers, picking and labels
  // share this projection, including during a move between two components.
  let macro=false, dx65=0, dy65=0, scale65=1, flow=false, clock65=0, step65=0;
  const back65=$('#back65'), flow65=$('#flow65'), signal65=$('#signal65');
  const routes={cell:[11,10,4,5,6,7,8,9],board:[0,2,3,4],pack:[5,3,1]};
  function setFlow(on){
    flow=on; clock65=0;
    signal65.hidden=!on;
    flow65.setAttribute('aria-pressed',String(on));
    flow65.textContent=on?'Dừng':kind==='cell'?'Quét lớp':'Tín hiệu';
    if(on){setOrbit(false);preview(-1);schedule()}
  }
  function close65(reset=false){
    setFlow(false);
    macro=false;focused=false;
    stage.classList.remove('macro65');back65.hidden=true;
    if(reset){dx65=dy65=0;scale65=1}
  }
  function focus65(){
    setFlow(false);macro=true;
    stage.classList.add('macro65');back65.hidden=false;
    preview(-1);
  }
  back65.onclick=()=>{close65();preview(-1);schedule()};
  flow65.onclick=()=>{
    if(flow){setFlow(false);schedule();return}
    if(isSolo()||lens!=='normal')return;
    if(requested!==1||intro)separate(1,700);
    focused=false;setFlow(true);
  };
  function camera65(ease){
    if(!macro&&scale65===1&&dx65===0&&dy65===0)return;
    let dx=0,dy=0,k=1;
    if(macro){
      const box=new T.Box3(), tmp=new T.Box3();
      subject.parts[selected].group.traverseVisible(o=>{
        if(o.isMesh)box.union(tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
      });
      if(!box.isEmpty()){
        const center=box.getCenter(new T.Vector3()), dims=box.getSize(new T.Vector3());
        dx=center.x-camera.position.x;dy=center.y-camera.position.y;
        k=clamp(Math.min(state.width*.52/dims.x,state.height*.73/dims.y)*state.zoom/camera.zoom,1.06,board?4.3:3.2);
      }
    }
    dx65=ease(dx65,dx);dy65=ease(dy65,dy);scale65=ease(scale65,k);
    camera.position.x+=dx65;camera.position.y+=dy65;
    camera.zoom*=scale65;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  function trace65(dt){
    const route=routes[kind];
    if(moving&&!transition)clock65+=dt;
    step65=moving?clock65/(board||pack?1150:720):route.length-1;
    if(step65>route.length+.5){setFlow(false);return}
    const i=Math.min(route.length-1,Math.floor(step65));
    const label=(board||pack?'Tín hiệu minh họa':'Từ vỏ đến lõi')+'  ·  '+data[route[i]][0];
    if(label!==signal65.textContent)signal65.textContent=label;
  }
  function drawFlow65(){
    const route=routes[kind];
    const points=route.map(i=>{
      const p=subject.parts[i],v=p.anchor.clone().applyMatrix4(p.group.matrixWorld).project(camera);
      return [(v.x+1)*state.width/2,(1-v.y)*state.height/2];
    });
    pen.save();pen.globalAlpha=1;pen.lineWidth=1.65;
    pen.shadowColor=pen.strokeStyle=board?'#88cfff':'#55ffdc';pen.shadowBlur=8;
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i], [u,v]=points[i+1]||points[i],f=clamp(step65-i,0,1);
      pen.globalAlpha=i<=step65?1:.33;
      pen.fillStyle='#e4fffa';pen.beginPath();pen.arc(x,y,3,0,Math.PI*2);pen.fill();
      if(i>step65)continue;
      const px=x+(u-x)*f,py=y+(v-y)*f;
      pen.beginPath();pen.moveTo(x,y);pen.lineTo(px,py);pen.stroke();
      if(!f||f<1||i===points.length-1){
        pen.beginPath();pen.arc(px,py,5,0,Math.PI*2);pen.fill();
        pen.beginPath();pen.arc(px,py,10,0,Math.PI*2);pen.stroke();
      }
    }
    pen.restore();
  }

  function drawPins() {
    const {width:w,height:h,amount}=state;
    pen.clearRect(0,0,w,h);
    if(flow)return drawFlow65();
    if (lens!=="normal"||!state.labels || isSolo() || amount<.25) return;
    if(!starts.length)return;
    const active=macro||hover<0?selected:hover;
    const color=pack?'#72f7ee':board?'#9dcaff':'#60f9d6';
    const fade=clamp((amount-.25)/.57,0,1);
    const mobile=compact.matches;
    const ordered=subject.parts.filter(p=>p.id!==active);
    ordered.push(subject.parts[active]);
    pen.lineCap='round';
    pen.lineJoin='round';
    for(const p of ordered) {
      const id=p.id;
      if(macro && id!==selected)continue;
      const pin=starts[id];
      if(!pin)continue;
      const point=p.anchor.clone().applyMatrix4(p.group.matrixWorld).project(camera);
      const x=(1+point.x)*w/2, y=(1-point.y)*h/2;
      if(x<0||x>w||y<0||y>h)continue;
      const primary=id===active;
      const dir=pin.side==='left'||pin.side==='top'?1:-1;
      const end=pin.side==='top'||pin.side==='bottom';
      const a=pin.x+(end?0:dir*(mobile?4:10));
      const b=pin.y+(end?dir*(pin.half+3):0);
      const gap=mobile?4:11;
      pen.beginPath();
      pen.moveTo(a,b);
      // A gently curved leader leaves the label at right angles to its edge.
      // At high zoom keep only the focused line where the model fills the margin.
      const crowded=(end?y-b:x-a)*dir<gap;
      if(crowded&&!primary)continue;
      if(end) {
        pen.bezierCurveTo(a,b+(y-b)*.54,x,y-(y-b)*.32,x,y);
      }else{
        const dx=x-a;
        pen.bezierCurveTo(a+dx*.52,b,x-dx*.31,y,x,y);
      }
      const muted=pointers.size||state.zoom>1.16;
      pen.globalAlpha=fade*(primary ? .97 : muted ? .13 : hover>=0||focused ? .24 : mobile ? .62 : .47);
      if(primary){
        pen.save();pen.lineWidth=4;pen.strokeStyle='#03142388';pen.stroke();pen.restore();
      }
      pen.strokeStyle=primary?color:'#93bdce';
      pen.lineWidth=primary?1.5:.9;
      pen.stroke();
      const r=primary?(mobile?3:4):mobile?1.7:2.45;
      if(primary){
        pen.globalAlpha=fade*.26;
        pen.fillStyle=color;
        pen.beginPath();pen.arc(x,y,r*2.8,0,Math.PI*2);pen.fill();
      }
      pen.globalAlpha=fade*(primary?1:hover>=0 ? .54:.86);
      pen.fillStyle=primary?color:'#d6f5fd';
      pen.strokeStyle='#122334';pen.lineWidth=1.15;
      pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill();pen.stroke();
    }
    pen.globalAlpha=1;
  }

  function animateIn(el) {
    if(!moving||!el.animate)return;
    el.animate([{opacity:.25,translate:'0 5px'},{opacity:1,translate:'none'}],
      {duration:360,easing:'cubic-bezier(.21,.7,.26,1)'});
  }
  function writePart() {
    const [,title,caption]=data[selected];
    $('#partTitle').textContent=title;
    $('#partEvidence span').textContent=citations[reading[kind][selected]][0]+'  ↗';
    $('#past5').href='v5.html'+(pack?'#hanh-trinh':hashes[Number(board)]);
    $('#past41').href='v41.html'+hashes[Number(board)];
    $('#pastVersion').href='v4.html'+hashes[Number(board)];
    $('#partText').textContent=pack&&selected===5?
      (dual?'Bốn nhóm nối tiếp, mỗi nhóm gồm hai cell song song. Dung lượng điển hình mỗi nhóm là 8,4 Ah.':'Tám cell nối tiếp. Điện áp danh định cộng lại thành 28,8 V, dung lượng điển hình vẫn là 4,2 Ah.')+' Cả hai cấu hình đều xấp xỉ 121 Wh danh định.':caption;
    $('#partPosition').innerHTML='<b>'+pad(selected+1)+'</b> / '+data.length;
    setActive(pins,selected);
    layoutPins();
    animateIn($('#partCopy'));
  }
  function preview(id) {
    if(hover===id)return;
    if(hover>=0)pins[hover]?.classList.remove('hot');
    hover=id;
    if(hover>=0)pins[hover].classList.add('hot');
    host.classList.toggle('pointing',id>=0);
    schedule();
  }
  function createPins() {
    names.replaceChildren();
    pins=data.map(([label,title],i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.innerHTML='<small aria-hidden="true">'+pad(i+1)+'</small><span>'+label+'</span>';
      describe(b,title);
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(i)});
      b.addEventListener('pointerleave',()=>preview(-1));
      b.onfocus=()=>{if(b.matches(':focus-visible'))preview(i)};
      b.onblur=()=>preview(-1);
      b.onclick=()=>choose(i);
      names.appendChild(b);
      return b;
    });
  }

  function showDepth(){
    depthText.textContent=depth.value+'%';
    depth.style.setProperty('--depth',depth.value+'%');
    depth.setAttribute('aria-valuetext',depthText.textContent);
  }
  depth.oninput=()=>{level[lens]=+depth.value;showDepth();schedule()};
  function selectLens(mode){
    if(board)return;
    const first=mode==='normal';
    state.solo=-1;
    setOrbit(false);preview(-1);
    close65(true);lens=mode;focused=false;rearrange=false;customSlots=null;
    if(!first){selected=pack?5:4;writePart()}
    separate(first?1:0,first?680:0);
    home(true);visibility();animateIn(host);
  }
  lensBtns.forEach((b,i)=>b.onclick=()=>selectLens(modes[i]));
  circuits.forEach((b,i)=>b.onclick=()=>{
    if(!pack||dual===!!i)return;
    dual=!!i;setActive(circuits,i);
    $('#packStats').textContent=dual?'14,4 V · 8,4 Ah':'28,8 V · 4,2 Ah';
    if(engine)loadGeometry();
    writePart();schedule();
  });
  function visibility() {
    flow65.hidden=isSolo()||lens!=='normal';
    const single=isSolo(),scan=lens!=='normal', clean=single||!state.labels||scan;
    optic.hidden=board;
    $('#packSettings').hidden=!pack;
    $('#lensTip').hidden=pack;
    $('#lensTip').textContent=lens==='ray'?'Kéo thanh trượt để đổi độ mờ của vỏ.':lens==='slice'?'Kéo thanh trượt để thay đổi độ cao mặt cắt.':'Chọn X-Ray để nhìn xuyên vỏ.';
    setActive(lensBtns,modes.indexOf(lens));
    $('#lensLabel').hidden=depth.hidden=depthText.hidden=!scan;
    if(scan){
      $('#lensLabel').textContent=lens==='slice'?'Độ cao':'Độ mờ';
      depth.value=level[lens];showDepth();
    }
    inspect.hidden=labels.hidden=explode.hidden=scan;
    app.classList.toggle('scanned',scan);
    stage.classList.toggle('clean',clean);
    names.hidden=clean;
    leaders.hidden=clean;
    labels.disabled=single;
    labels.setAttribute('aria-pressed',String(!clean));
    $('#degree').hidden=slider.hidden=single||scan;
    $('span',inspect).textContent=single?'Xem toàn bộ':'Xem riêng';
    setIcon(inspect,single?'layerIcon':'focusPart');
    hint.lastChild.textContent=single?'Xem chi tiết':'Kéo để xoay';
    layoutPins();
    updateControls();
    schedule();
  }
  function updateControls() {
    const percent=Math.round(state.amount*100);
    const open=requested>=.5;
    if(+slider.value!==percent)slider.value=percent;
    slider.style.setProperty('--open',percent+'%');
    slider.setAttribute('aria-valuetext',percent+'%');
    $('#degree').textContent=percent+'%';
    $('span',explode).textContent=isSolo()?'Toàn bộ':open?'Ghép lại':'Tách lớp';
    if($('use',explode).getAttribute('href')!==(isSolo()?'#prev':'#layerIcon'))setIcon(explode,isSolo()?'prev':'layerIcon');
    stage.classList.toggle('folded',percent<30);
    // Keep names discoverable when the internal parts are inside the housing.
    names.style.opacity=String(.58+.42*clamp(state.amount*1.5,0,1));
  }
  function setOrbit(value) {
    if(orbit && !(value&&moving) && angle){
      const yaw=Math.sin(phase)*(isSolo() ? .4:board ? .12:.18);
      const pitch=.037*Math.sin(phase*1.36);
      angle.yaw+=yaw;goal.yaw+=yaw;
      angle.pitch+=pitch;goal.pitch+=pitch;
      phase=0;
    }
    orbit=value&&moving;
    spin.disabled=!moving;
    describe(spin,!moving?'Chuyển động đã tắt':orbit?'Dừng xoay':'Tự động xoay');
    setIcon(spin,orbit?'pause':'play');
    schedule();
  }
  function separate(value,ms=1250) {
    close65();intro=false;
    requested=value;
    transition=null;
    if(moving && ms>0 && Math.abs(state.amount-value)>.001){
      transition={from:state.amount,to:value,ms,start:null};
    } else state.amount=value;
    updateControls();
    schedule();
  }
  function isolate(single) {
    preview(-1);
    setOrbit(false);
    close65(true); flow65.hidden=single; state.solo=single?selected:-1;
    if(single)separate(1,0);
    focused=!single;
    home(true);
    visibility();
    animateIn(host);
  }
  function choose(i) {
    if(lens!=='normal')selectLens('normal');
    const prior=selected;
    selected=(i+data.length)%data.length;
    const again=macro&&i===prior;
    setOrbit(false);
    if(isSolo()){
      state.solo=selected;
      home(true);
      animateIn(host);
    }else if(requested<1 || !transition && state.amount<1)separate(1,850);
    if(!isSolo()){
      if(again)close65();
      else { focus65();focused=true; }
    }
    writePart();
    schedule();
  }
  function changeModel(type,link=false) {
    if(kind===type)return;
    preview(-1);
    kind=type;board=type==='board';pack=type==='pack';lens='normal';customSlots=null;rearrange=false;
    close65(true);data=hardwareModels[kind];
    selected=pack?5:board?3:4;
    app.classList.toggle('pack',pack);
    focused=false;
    app.classList.toggle('board',board);
    $('#insideTitle em').textContent=pack?'bộ pin.':board?'bo BMS.':'cell pin.';
    setActive(tabs,ids.indexOf(kind));
    if(link)history.replaceState(null,'',hashes[ids.indexOf(kind)]);
    if(!engine) {
      const poster=$('.poster',host);
      if(poster){
        poster.src=pack?'media/module.webp':board?'media/board.webp':'media/cell.webp';
        poster.alt=pack?'Bộ pin 8 cell':board?'Bo mạch BMS':'Cell pin hình trụ';
      }
    }
    state.solo=-1;
    state.labels=true;
    state.mobileBoard=(board||pack)&&compact.matches;
    transition=null;
    state.amount=moving?0:1;
    intro=moving;
    requested=1;
    createPins();
    writePart();
    home(true);
    visibility();
    setOrbit(moving);
    if(engine)loadGeometry();
  }
  tabs.forEach((b,i)=>b.onclick=()=>changeModel(ids[i],true));
  window.addEventListener('hashchange',()=>{
    const i=hashes.indexOf(location.hash);
    if(i>=0)changeModel(ids[i]);
  });
  document.addEventListener('layerchange',e=>{
    const targets=pack?[5,1,3,6]:board?[1,7,2,8]:[4,6,8,2];
    if(isSolo())isolate(false);
    choose(targets[e.detail]);
  });
  inspect.onclick=()=>isolate(!isSolo());
  $('#nextPart').onclick=()=>choose(selected+1);
  $('#backPart').onclick=()=>choose(selected-1);
  explode.onclick=()=>{
    if(isSolo())return isolate(false);
    preview(-1);
    focused=false;
    separate(requested>=.5?0:1);
  };
  slider.oninput=()=>{
    focused=false;
    setOrbit(false);
    separate(Number(slider.value)/100,0);
  };
  labels.onclick=()=>{
    state.labels=!state.labels;
    preview(-1);
    visibility();
  };
  spin.onclick=()=>setOrbit(!orbit);
  $('#resetModel').onclick=()=>{
    close65();
    setOrbit(false);
    home();
  };
  function zoom(factor) {
    setOrbit(false);
    zoomTarget=clamp(zoomTarget*factor,.64,2.6);
    schedule();
  }
  $('#zoomIn').onclick=()=>zoom(1.17);
  $('#zoomOut').onclick=()=>zoom(1/1.17);


  // Expand in place to retain the WebGL context, focus and original page position.
  const background=$$('body > .skip,header,footer,main > section:not(#cau-tao),.diagnosis');
  const oldInert=new Set();
  let returnOffset=0;
  function toggleWide() {
    const wide=!app.classList.contains('wide');
    const wrapper=app.parentElement;
    if(wide) {
      returnOffset=wrapper.getBoundingClientRect().top;
      // Hold a real space for the stage so layout and focus changes cannot
      // scroll the background during full-screen inspection.
      wrapper.style.paddingTop=app.offsetHeight+'px';
      app.classList.add('wide');
      app.scrollTop=0;
      for(const el of background){
        if(el.inert)oldInert.add(el);
        el.inert=true;
      }
      app.setAttribute('role','dialog');
      app.setAttribute('aria-modal','true');
      app.setAttribute('aria-labelledby','insideTitle');
    }else{
      app.classList.remove('wide');
      wrapper.style.paddingTop='';
      for(const el of background)if(!oldInert.has(el))el.inert=false;
      oldInert.clear();
      for(const attr of ['role','aria-modal','aria-labelledby'])app.removeAttribute(attr);
    }
    setIcon(theater,wide?'collapseView':'expandView');
    describe(theater,wide?'Thu nhỏ khung nhìn':'Mở rộng khung nhìn');
    theater.focus({preventScroll:true});
    resize();
    if(!wide) {
      const restore=()=>{
        if(app.classList.contains('wide'))return;
        const delta=wrapper.getBoundingClientRect().top-returnOffset;
        if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
      };
      restore();
      requestAnimationFrame(restore);
    }
  }
  theater.onclick=toggleWide;
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    if((macro||flow)&&live)return back65.onclick();
    if(app.classList.contains('wide'))toggleWide();
    else if(isSolo()&&app.contains(e.target))isolate(false);
  });

  function pick(e) {
    if(!subject||!camera||isSolo()||lens!=='normal')return -1;
    const r=host.getBoundingClientRect();
    const point={x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height};
    ray.setFromCamera(point,camera);
    const meshes=[];
    subject.root.traverseVisible(m=>{if(m.isMesh)meshes.push(m)});
    const hits=ray.intersectObjects(meshes,false);
    return hits[0]?.object.userData.id??-1;
  }
  function rotate(dx,dy) {
    setOrbit(false);
    rearrange=true;
    goal.yaw+=dx;
    goal.pitch=clamp(goal.pitch+dy,-Math.PI*.91,Math.PI*.91);
    schedule();
  }
  const distance=()=>{
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  };
  host.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    lastHover=null;
    const {pointerId:id,clientX:x,clientY:y}=e;
    host.setPointerCapture(id);
    pointers.set(id,{x,y});
    preview(-1);
    setOrbit(false);
    if(pointers.size===1)drag={x,y,moved:false};
    else {
      drag.moved=true;
      drag.gap=distance();
    }
  });
  host.addEventListener('pointermove',e=>{
    const {pointerId:id,clientX:x,clientY:y}=e;
    if(!pointers.has(id)) {
      if(e.pointerType==='mouse' && !isSolo()){
        lastHover=e;
        if(!hitFrame)hitFrame=requestAnimationFrame(()=>{
          hitFrame=0;
          if(lastHover && canDraw() && !pointers.size)preview(pick(lastHover));
        });
      }
      return;
    }
    const prev=pointers.get(id);
    pointers.set(id,{x,y});
    if(pointers.size>1) {
      const gap=distance();
      zoom(gap/drag.gap);
      drag.gap=gap;
    } else if(drag.moved||Math.hypot(x-drag.x,y-drag.y)>4) {
      drag.moved=true;
      rotate((x-prev.x)*.009,(y-prev.y)*.008);
    }
  });
  host.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId))return;
    schedule();
    if(!drag.moved) {
      const i=pick(e);
      if(i>=0)choose(i);else if(macro||flow)back65.onclick();
    }
  });
  const cancel=e=>{if(pointers.delete(e.pointerId))schedule()};
  host.addEventListener('lostpointercapture',cancel);
  host.addEventListener('pointercancel',cancel);
  host.addEventListener('pointerleave',()=>{lastHover=null;preview(-1)});
  host.addEventListener('wheel',e=>{
    if(!app.classList.contains('wide')||e.ctrlKey||e.metaKey)return;
    if(app.scrollHeight>app.clientHeight+2&&!e.shiftKey)return;
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0016));
  },{passive:false});
  host.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const actions={
      ArrowLeft:()=>rotate(-.19,0),ArrowRight:()=>rotate(.19,0),
      ArrowUp:()=>rotate(0,-.14),ArrowDown:()=>rotate(0,.14),
      Home:()=>$('#resetModel').click(),'+':()=>zoom(1.17),'=':()=>zoom(1.17),
      '-':()=>zoom(1/1.17),' ':()=>lens==='normal'?explode.click():selectLens('normal'),Enter:()=>lens==='normal'?inspect.click():selectLens('normal')
    };
    if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
  };

  function schedule() {
    if(!queued&&subject&&canDraw())queued=requestAnimationFrame(frame);
  }
  function resize(force=false) {
    const w=host.clientWidth,h=host.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(!w||!h)return;
    if(force!==true&&w===state.width&&h===state.height&&renderDpr===dpr)return;
    state.width=w;state.height=h;
    renderDpr=dpr;renderWidth=renderHeight=0;
    leaders.width=Math.round(w*dpr);
    leaders.height=Math.round(h*dpr);
    pen.setTransform(dpr,0,0,dpr,0,0);
    layoutPins();
    schedule();
  }
  function frame(now) {
    queued=0;
    if(!canDraw()||!state.width||!state.height)return;
    if(now-last<engine.interval-.75){
      schedule();
      return;
    }
    const dt=clamp(now-last,1,100);
    last=now;
    if(intro&&!macro&&!flow)separate(1,1950);else intro=false;
    if(transition){
      transition.start??=now;
      const {start,ms,from,to}=transition;
      const k=clamp((now-start)/ms,0,1);
      state.amount=from+(to-from)*(.5-.5*Math.cos(k*Math.PI));
      if(k>=1)transition=null;
      updateControls();
    }
    const damping=moving?1-Math.exp(-dt/(pointers.size?41:108)):1;
    let settled=true;
    const approach=(a,b)=>{
      if(Math.abs(a-b)<.0009)return b;
      settled=false;
      return a+(b-a)*damping;
    };
    for(const key of ['pitch','yaw','roll'])angle[key]=approach(angle[key],goal[key]);
    if(orbit&&!pointers.size)phase+=dt*.00044;

    state.pitch=angle.pitch+.037*Math.sin(phase*1.36);
    state.yaw=angle.yaw+Math.sin(phase)*(isSolo() ? .4:board ? .12:.18);
    state.roll=angle.roll;
    state.zoom=approach(state.zoom,zoomTarget);
    if(flow)trace65(dt);
    subject.sweep=flow&&moving&&!transition&&kind==="cell" ? (step65/8-.5)*12 : null;
    const slow=engine.interval>30;
    stage.classList.toggle('zoomed',state.zoom>1.12);
    const active=macro||hover<0?selected:hover;
    for(const p of subject.parts) {
      const route=routes[kind];
      const value=flow?(moving?(p.id===route[Math.min(route.length-1,Math.floor(step65))]?1.1:-.69):route.includes(p.id)?.88:-.75):
        macro?(p.id===selected?.69:-1.38):isSolo()||lens!=='normal'?0:p.id===active?(hover>=0 ? .94:focused ? .7:.19):
        (hover>=0?-.75:focused?-.48:0);
      p.emphasis=slow?value:approach(p.emphasis||0,value);
    }
    subject.cut=lens==='slice'?(level.slice/50-1)*(pack?1.84:1.94):null;
    subject.veil=lens==='ray'?(pack?[0,9,11]:[10,11]):null;
    if(subject.section){
      subject.section.visible=lens==='slice';
      subject.section.position.y=(subject.cut??0)-subject.parts[pack?5:4].center.y-.006;
    }
    subject.density=level.ray/43;
    const labelled=state.labels;
    if(lens!=='normal')state.labels=false;
    hardwareStudio.pose(T,subject,camera,state);
    camera65(approach);
    state.labels=labelled;
    const changing=(flow&&moving)||!!transition||!settled||pointers.size>0;
    // Once motion settles, supersample even a standard-resolution screen.
    // This keeps the thin IC pins, lettering and foil edges legible.
    const pixels=state.width*state.height;
    let ratio=renderDpr;
    if(slow) {
      if(changing)ratio=Math.min(renderDpr,Math.sqrt(295000/pixels));
      else if(orbit)ratio=Math.min(renderDpr,Math.sqrt(730000/pixels));
      else ratio=2;
    }
    if(renderWidth!==state.width || renderHeight!==state.height || state.scale!==ratio) {
      renderWidth=state.width;renderHeight=state.height;state.scale=ratio;
      engine.resize(state.width,state.height,ratio);
    }
    engine.draw(subject,camera,board?[.42,.67,1]:[.28,.98,.85]);
    if(rearrange&&!macro&&!changing&&!isSolo()&&state.amount>.65)arrangeProjection();
    drawPins();
    // Static CPU fallback remains crisp after the initial movement.
    if(orbit||transition||!settled||flow&&moving)schedule();
  }

  function loadGeometry() {
    const key=pack&&dual?'dual':kind;
    if(!cache[key])cache[key]=hardwareModels.build(T,kind,dual);
    if(engine.interval>30 && intro)setOrbit(false);
    subject=cache[key];
    for(const p of subject.parts)p.emphasis=0;
    resize(true);
    animateIn(host);
    schedule();
  }
  function init() {
    if(loading||engine)return;
    loading=true;
    const start=()=>{
      T=window.THREE;
      ray=new T.Raycaster();
      camera=new T.OrthographicCamera(-1,1,1,-1,.05,100);
      engine=hardwareStudio.create(T,host,()=>resize(true));
      host.classList.remove('waiting');
      loadGeometry();
    };
    loadHardware().then(start,()=>{
      loading=false;
      host.classList.remove('waiting');
      const retry=document.createElement('button');
      retry.textContent='Tải lại mô hình 3D';
      retry.className='btn glass';
      retry.style='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)';
      retry.onclick=()=>{retry.remove();init()};
      host.append(retry);
    });

  }
  document.addEventListener('motionchange',()=>{
    if(!moving)separate(requested,0);
    setOrbit(moving);
  });
  changeModel(ids[hashes.indexOf(location.hash)]||'cell');
  new ResizeObserver(resize).observe(host);
  window.addEventListener('resize',resize);
  compact.addEventListener('change',()=>{
    dockZoom();
    state.mobileBoard=(board||pack)&&compact.matches;
    layoutPins();
    home(true);
  });
  document.fonts.ready.then(()=>{layoutPins();schedule()});
  const warm=new IntersectionObserver(([e])=>{
    if(e.isIntersecting){warm.disconnect();init()}
  },{rootMargin:'270px'});
  warm.observe(host);
  new IntersectionObserver(([e])=>{
    live=e.isIntersecting&&e.intersectionRatio>=.08;
    if(live){init();schedule()}
  },{threshold:[0,.08]}).observe(host);
  document.addEventListener('visibilitychange',schedule);
  $$('dialog').forEach(d=>d.addEventListener('close',schedule));
})();
