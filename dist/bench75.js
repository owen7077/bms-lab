// BMS Lab 7.5 · compare the recorded cross-validation samples.
// Each row keeps the original timestamp and values in mV.
(()=>{
  'use strict';
  const source=pulses[0],names=Object.keys(source['3.7']);
  const models={'1RC':4,'Rint':2,'Tuyến tính':3};
  const isCell=x=>names.includes(x),isModel=x=>Object.hasOwn(models,x);
  const ramp=[[128,193,255],[101,246,205],[255,187,128]];
  function shade(f){
    const i=f>.5?1:0;
    return 'rgb('+ramp[i].map((v,j)=>Math.round(v+(ramp[i+1][j]-v)*(2*f-i))).join(',')+')';
  }
  function snapshot(level,name,ref,k){
    const table=source[level],a=table[name],b=isCell(ref)?table[ref]:a,col=isCell(ref)?1:models[ref];
    const cells=names.map(id=>({id,value:table[id][k][1]}));
    const ranked=cells.slice().sort((x,y)=>y.value-x.value);
    const low=ranked.at(-1),high=ranked[0],span=high.value-low.value;
    for(const c of cells)c.color=shade(span?(c.value-low.value)/span:.5);
    const x=a[k][1],y=b[k][col];
    return {a,b,col,cells,ranked,low,high,x,y,diff:Math.abs(x-y),timeA:a[k][0],timeB:b[k][0]};
  }
  const dialog=$('#bench75'),rack=$('#rack75'),panel=$('#plot75'),levels=$$('#levels75 button'),
    order=$('#order75'),compare=$('#ref75'),play=$('#run75'),timeline=$('#steps75'),
    copy=$('#copy75'),share=$('#share75'),paper=references.find(row=>row[1]==='TL028');
  $('#paper75').href=paper[5]||paper[4];
  const params=new URLSearchParams(location.search),direct=params.get('lab')==='12';
  let name='A11',level='3.7',ref='1RC',k=5,sorted=false,playing=false,timer=0,copyTimer=0,draw,latest;
  const label=id=>id;
  const unit=v=>vn(v)+' mV',time=t=>vn(t,3)+' s';
  const options=(title,values)=>{
    const group=document.createElement('optgroup');group.label=title;
    for(const value of values)group.append(new Option(value,value));
    compare.append(group);
  };
  options('Mô hình',Object.keys(models));options('Cell đo được',names);
  const cells=Object.fromEntries(names.map(id=>{
    const tile=document.createElement('button');
    tile.innerHTML='<div class="unit75"><b>'+label(id)+'</b></div><span></span>';
    tile.onclick=e=>{
      stop();
      if(e.shiftKey&&id!==name)ref=id;
      else {if(id===ref)ref=name;name=id}
      refresh();
    };
    rack.append(tile);
    return [id,tile];
  }));
  const ticks=Array.from({length:6},(_,n)=>{
    const b=document.createElement('button');
    b.onclick=()=>seek(n);timeline.append(b);return b;
  });
  function updateRack(v){
    const list=sorted?v.ranked:v.cells;
    if(moving)for(const tile of Object.values(cells))tile.getAnimations().forEach(a=>a.finish());
    const positions=moving?list.map(c=>cells[c.id].getBoundingClientRect()):null;
    list.forEach(({id,color,value},i)=>{
      const tile=cells[id];
      tile.style.order=i;tile.style.setProperty('--light75',color);
      tile.setAttribute('aria-pressed',String(id===name));tile.classList.toggle('ref75',id===ref);
      tile.title=id+' · '+unit(value)+(id===name?' · Đang chọn':' · Shift + nhấp để đối chiếu');
      tile.setAttribute('aria-label',id+', '+unit(value)+(id===ref?', đối chiếu':''));
      $('span',tile).textContent=vn(value);
    });
    if(positions){
      const next=list.map(c=>cells[c.id].getBoundingClientRect());
      list.forEach(({id},i)=>{
        const dx=positions[i].left-next[i].left,dy=positions[i].top-next[i].top;
        if(Math.abs(dx)+Math.abs(dy)>1)cells[id].animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],
          {duration:390,easing:'cubic-bezier(.22,.75,.22,1)'});
      });
    }
    $('#low75').textContent=vn(v.low.value);$('#high75').textContent=unit(v.high.value);
  }
  function chart(){
    if(!dialog.open||!latest)return;
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w||!h)return;
    const left=36,end=w-21,top=14,bottom=h-29;
    const X=t=>left+(end-left)*t/5,Y=v=>bottom-(v-30)*(bottom-top)/20;
    const line=(x,y,a,b)=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="#c0e2ff24"/>';
    const text=(x,y,t,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+t+'</text>';
    let grid='';
    for(const v of [30,35,40,45,50])grid+=line(left,Y(v),end,Y(v))+text(left-10,Y(v)+4,v,'end');
    for(let i=0;i<=5;i++)grid+=text(X(i),bottom+24,i===5?'5 s':i);
    const trace=(color,dash)=>'<g stroke="'+color+'" fill="none"><path stroke-width="2.6" stroke-linejoin="round" '+dash+'/>'+
      '<g fill="#071725" stroke-width="2">'+ '<circle r="3.6"/>'.repeat(6)+'</g>'+
      '<g class="spot75"><circle r="12" stroke="none" fill="'+color+'" opacity=".19"/><circle r="5" stroke-width="2" fill="#fff"/></g></g>';
    panel.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><linearGradient id="area75" x2="0" y2="1"><stop stop-color="#60efda" stop-opacity=".16"/><stop offset="1" stop-color="#60efda" stop-opacity="0"/></linearGradient></defs>'+
      grid+'<path fill="url(#area75)"/><line y1="'+top+'" y2="'+bottom+'" stroke="#b9f9ff80" stroke-dasharray="4 5"/>'+
      trace('#ffbb80','stroke-dasharray="6 5"')+trace('#71f6d4','')+'</svg>';
    const [area,guide,second,first]=Array.from($('svg',panel).children).slice(-4);
    function set(group,rows,col){
      const pts=rows.map(r=>[X(r[0]),Y(r[col])]),d='M'+pts.join('L');
      group.children[0].setAttribute('d',d);
      Array.from(group.children[1].children).forEach((c,n)=>{
        c.setAttribute('cx',pts[n][0]);c.setAttribute('cy',pts[n][1]);
      });
      group.children[2].style.transform='translate('+pts[k][0]+'px,'+pts[k][1]+'px)';
      return d;
    }
    draw=v=>{
      const d=set(first,v.a,1);set(second,v.b,v.col);
      area.setAttribute('d',d+'V'+bottom+'H'+left+'Z');
      guide.setAttribute('x1',X(v.timeA));guide.setAttribute('x2',X(v.timeA));
    };
    panel.onpointerdown=e=>{
      const dx=e.clientX-panel.getBoundingClientRect().left;
      const a=latest.a;
      seek(a.reduce((best,row,i)=>Math.abs(dx-X(row[0]))<Math.abs(dx-X(a[best][0]))?i:best,0));
    };
    draw(latest);
  }
  function refresh(){
    if(!dialog.open)return;
    const v=latest=snapshot(level,name,ref,k);
    updateRack(v);
    levels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));
    order.setAttribute('aria-pressed',String(sorted));
    $('span',order).textContent=sorted?'Theo mã cell':'Xếp theo giá trị';
    order.title=sorted?'Khôi phục thứ tự A1 đến A12':'Xếp theo sụt áp từ cao xuống thấp';
    compare.value=ref;
    for(const opt of compare.options)opt.disabled=opt.value===name;
    $('#cell75').textContent='Cell '+name;
    $('#real75').textContent=name+' đo được';
    $('#other75').textContent=ref+(isCell(ref)?' đo được':' dự đoán');
    $('#value75').textContent=unit(v.x);$('#pred75').textContent=unit(v.y);$('#diff75').textContent=unit(v.diff);
    for(const [key,val] of [['value75',v.x],['pred75',v.y],['diff75',v.diff]]){
      $('#'+key).title=vn(val,4)+' mV';
    }
    $('#stamp75').textContent=isCell(ref)?'Mẫu '+(k+1)+'  ·  '+name+' tại '+time(v.timeA)+'  ·  '+ref+' tại '+time(v.timeB):
      'Kiểm tra chéo  ·  Giữ riêng '+name+', khớp mô hình trên 11 cell còn lại ở 3,7 V.';
    panel.setAttribute('aria-label','Sụt áp theo thời gian. '+name+' '+unit(v.x)+', '+ref+' '+unit(v.y)+'. Nhấp vào biểu đồ để chọn mẫu.');
    if(draw)draw(v);else chart();
    $('#sample75').textContent=k+1;$('#clock75').textContent=time(v.timeA);
    timeline.style.setProperty('--percent',(k*20)+'%');
    ticks.forEach((b,i)=>{
      b.classList.toggle('done75',i<=k);
      b.setAttribute('aria-pressed',String(k===i));
      b.setAttribute('aria-label',b.title='Mẫu '+(i+1)+' · '+time(v.a[i][0]));
    });
    $('#prev75').disabled=k===0;$('#next75').disabled=k===5;
    copy.hidden=true;
    $('span',share).textContent='Chép liên kết';
  }
  function stop(){
    clearTimeout(timer);playing=false;
    setIcon(play,'play');play.setAttribute('aria-label',play.title=k===5?'Phát lại xung xả':'Phát xung xả');
  }
  function seek(n){k=Math.max(0,Math.min(5,n));stop();refresh()}
  play.onclick=()=>{
    if(playing)return stop();
    if(k===5)k=0;
    playing=true;setIcon(play,'pause');play.setAttribute('aria-label',play.title='Tạm dừng');
    const rows=source[level][name],start=performance.now()-rows[k][0]*1000;
    function step(){
      refresh();
      if(k===5)return stop();
      timer=setTimeout(()=>{k++;step()},Math.max(0,start+1000*rows[k+1][0]-performance.now()));
    }
    step();
  };
  $('#prev75').onclick=()=>seek(k-1);$('#next75').onclick=()=>seek(k+1);
  order.onclick=()=>{sorted=!sorted;refresh()};
  $('#pair75').onclick=()=>{stop();name=latest.high.id;ref=latest.low.id;refresh()};
  compare.onchange=()=>{ref=compare.value;refresh()};
  levels.forEach(b=>b.onclick=()=>{stop();level=b.dataset.level;refresh()});
  const readState=()=>{
    if(!direct)return;
    const a=params.get('cell'),b=params.get('ref'),u=params.get('v'),n=params.get('sample');
    if(isCell(a))name=a;
    if((isCell(b)||isModel(b))&&b!==name)ref=b;
    if(Object.hasOwn(source,u))level=u;
    if(/^[1-6]$/.test(n))k=Number(n)-1;
    sorted=params.get('rank')==='1';
  };
  share.onclick=async()=>{
    stop();clearTimeout(copyTimer);
    const link=new URL('v75.html',location.href);
    link.search=new URLSearchParams({lab:'12',v:level,cell:name,ref,sample:k+1,rank:sorted?1:0});
    copy.value=link.href;copy.hidden=false;copy.focus();copy.select();
    try{
      await navigator.clipboard.writeText(link.href);
      if(copy.hidden)return;
      $('span',share).textContent='Đã chép';
    }catch{
      if(copy.hidden)return;
      $('span',share).textContent='Nhấn Ctrl+C';
    }
    copyTimer=setTimeout(()=>{$('span',share).textContent='Chép liên kết'},3800);
  };
  copy.onclick=()=>copy.select();
  copy.onblur=()=>{copy.hidden=true};
  function open(fromResearch){
    if(document.querySelector('dialog[open]'))return;
    if(fromResearch){
      name=$('#cellSelect').value;level=$('#voltSelect').value;ref='1RC';k=5;sorted=false;
    }
    document.body.classList.add('modal-open');dialog.showModal();
    dialog.scrollTop=0;draw=null;stop();refresh();
    if(moving)Object.values(cells).forEach((tile,i)=>tile.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:390,delay:i*28,fill:'backwards',easing:'ease-out'}));
  }
  $('#open75').onclick=()=>open(false);
  $('#research75').onclick=()=>open(true);
  $('#close75').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target===compare||e.target===copy)return;
    const values={ArrowLeft:k-1,ArrowRight:k+1,Home:0,End:5};
    if(Object.hasOwn(values,e.key)){e.preventDefault();seek(values[e.key])}
  });
  dialog.addEventListener('close',()=>{
    document.body.classList.remove('modal-open');stop();
    if(direct){
      const url=new URL(location.href);
      for(const key of ['lab','cell','ref','sample','rank','v'])url.searchParams.delete(key);
      history.replaceState(null,'',url);
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)stop()});
  new ResizeObserver(chart).observe(panel);
  if(direct){readState();open(false)}
})();
