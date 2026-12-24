/* Each record includes its projection and crop. Key poses stay resident.
   Re-order work on seek. Only two in-flight decodes may be stale. */
function filmDecoder(send,base,threaded){
  const source=[],status=[],resident=new Set(),busy=new Set(),fail=[],retry=[];
  let id=0,dir=1,active=false,light=false,still=false,save=false,all=false;
  const keep=n=>source[n]&&(source[n].key||(!still&&(source[n].guide||Math.abs(n-id)<(light?39:84))));
  const score=n=>Math.abs(n-id)*(dir*(n-id)<0?1.3:1);
  async function fetchPart(k){
    if(status[k])return;
    status[k]=1;
    try{
      const r=await fetch(new URL('film6-'+k+'.bin',base),{priority:k===0?'high':k===1?'auto':'low'});
      if(!r.ok)throw Error(r.status);
      const raw=await r.arrayBuffer(),d=new DataView(raw);
      for(let offset=0;offset<raw.byteLength;){
        const n=d.getUint16(offset,true),size=d.getUint32(offset+2,true);
        if(n>448||offset+64+size>raw.byteLength)throw Error('film6');
        const w=d.getUint16(offset+6,true),x=d.getUint16(offset+8,true),y=d.getUint16(offset+10,true);
        const xy=Array.from({length:26},(_,i)=>d.getInt16(offset+12+2*i,true)*.1);
        offset+=64;
        source[n]={n,w,x,y,xy,key:k===0,guide:k===1,blob:new Blob([new Uint8Array(raw,offset,size)],{type:'image/webp'})};
        offset+=size;
      }
      status[k]=2;pump();
    }catch{
      retry[k]=(retry[k]||0)+1;
      setTimeout(()=>{status[k]=0;if(active&&retry[k]<3)fetchPart(k)},900*retry[k]);
    }
  }
  async function bitmap(blob){
    if(typeof createImageBitmap==='function')try{return await createImageBitmap(blob)}catch{}
    if(threaded)throw Error('worker bitmap');
    const u=URL.createObjectURL(blob),im=new Image();
    try{im.src=u;await im.decode();return im}finally{URL.revokeObjectURL(u)}
  }
  function pump(){
    if(!active)return;
    while(busy.size<(threaded?2:1)){
      let n=-1,best=Infinity;
      for(let j=0;j<source.length;j++){
        if(!keep(j)||resident.has(j)||busy.has(j)||fail[j])continue;
        const p=source[j].key?-1000+score(j):source[j].guide?Math.min(26,score(j)):score(j);
        if(p<best){best=p;n=j}
      }
      if(n<0)break;
      busy.add(n);
      const {blob,w,x,y,xy}=source[n];
      bitmap(blob).then(img=>{
        if(!keep(n)){img.close?.();return}
        resident.add(n);send({n,w,x,y,xy,img},[img]);
      }).catch(()=>{fail[n]=true;if(threaded){active=false;send({fallback:true})}})
        .finally(()=>{busy.delete(n);if(threaded)pump();else setTimeout(pump,0)});
    }
  }
  return opts=>{
    ({id,dir,active,light,still,save,all}=opts);
    const evict=[];
    for(const j of resident)if(!keep(j)||(!active&&!source[j].key&&!source[j].guide)){resident.delete(j);evict.push(j)}
    if(evict.length)send({evict});
    if(!active)return;
    fetchPart(0);
    if(!still){
      fetchPart(1);
      const k=Math.min(3,Math.floor(id/112));fetchPart(2+k);
      if(!save){
        if(k<3&&id%112>28)fetchPart(3+k);
        if(k>0&&id%112<80)fetchPart(1+k);
        if(all)for(let i=2;i<6;i++)fetchPart(i);
      }
    }
    pump();
  };
}
if(typeof document==='undefined'){
  const update=filmDecoder((msg,transfer)=>postMessage(msg,transfer),self.location.href,true);
  onmessage=e=>update(e.data);
}
