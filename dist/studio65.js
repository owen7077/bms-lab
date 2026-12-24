/* One geometry and material set for both renderers. The small CPU rasterizer
   keeps rotation, disassembly and picking available without a WebGL context. */
const hardwareStudio = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const tile = 192, size = tile * 4;
  function reflections() {
    // A light tent, two overhead strips and a cyan rim, sampled by view normal.
    const pixels = new Uint8ClampedArray(size * size * 4);
    const strip = (distance, width) => Math.exp(-Math.abs(distance) * width);
    for (let y=0; y<tile; y++) for (let x=0; x<tile; x++) {
      const u = 2*x/(tile-1)-1, v = 2*y/(tile-1)-1;
      const r = Math.min(1, u*u + v*v);
      const nx = u * Math.sqrt(2-r), ny = v * Math.sqrt(2-r), nz = 1-r;
      const rx = 2*nx*nz, ry = 2*ny*nz, rz = 2*nz*nz-1;
      const h = rx - ry*.35;
      const t = ry + rx*.27;
      const edge = (1-nz)**3;
      const key = Math.max(0, -.41*nx+.72*ny+.53*nz);
      const light = .355 + .50*key + .24*nz + .14*Math.max(0,-nx);
      const narrow = .73*strip(h+.56,18) + .43*strip(h+.75,51) +
        .62*strip(h-.69,24) + .49*strip(t-.96,24) + .28*strip(t+.83,22);
      const wide = .5*strip(h+.4,4) + .35*strip(t-.82,4) + .16*strip(h-.48,7);
      const rim = .74*edge + .76*strip(rx-.91,6)*Math.max(0,-rz+.22);
      hardwareModels.finishes.forEach(([red,green,blue,gloss], i) => {
        const idx = 4*((Math.floor(i/4)*tile+y)*size + (i%4)*tile+x);
        const soft = i===4 || i===13 ? .95 : light;
        const spec = (narrow + wide) * gloss;
        const shine = spec * (.24+.76*gloss) + .26*strip(t+.55,38)*gloss*gloss;
        const boost = soft*(1-.46*gloss) + shine*.75;
        const reflection = rim * (.30+.62*gloss);
        pixels[idx] = red*boost + (i===2||i===6?111:82)*shine + 46*reflection;
        pixels[idx+1] = green*boost + 95*shine + 181*reflection;
        pixels[idx+2] = blue*boost + (i===2||i===6?74:102)*shine + 196*reflection;
        pixels[idx+3] = 255;
      });
    }
    return new Uint8Array(pixels.buffer);
  }

  const vertexShader = `
    attribute float finish;
    varying vec3 normalV;
    varying vec3 positionV;
    varying vec2 printed;
    varying vec2 tileOrigin;
    void main() {
      printed = uv;
      tileOrigin = vec2(mod(finish,4.),floor(finish/4.))*.25;
      normalV = normalMatrix*normal;
      positionV = (modelViewMatrix*vec4(position,1.)).xyz;
      gl_Position = projectionMatrix*vec4(positionV,1.);
    }`;
  const fragmentShader = `
    uniform sampler2D materials;
    uniform sampler2D markings;
    uniform vec3 accent;
    uniform float emphasis;
    uniform float sweep;
    uniform vec4 cutPlane;
    uniform float veil;
    uniform float density;
    varying vec3 normalV;
    varying vec3 positionV;
    varying vec2 printed;
    varying vec2 tileOrigin;
    void main() {
      if(dot(cutPlane,vec4(positionV,1.))>0.)discard;
      vec3 n = normalize(normalV);
      if (n.z < 0.) n = -n;
      vec2 coord = n.xy / sqrt(1.+n.z) + positionV.xy*.026;
      vec2 sampleAt = tileOrigin + .125 + .1243*clamp(coord,-1.,1.);
      vec3 color = texture2D(materials,sampleAt).rgb;
      if (printed.x > 0.) color *= texture2D(markings,printed).rgb;
      float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      color += (grain-.5)*.026;
      color *= 1.+min(emphasis,0.)*.53;
      color += max(emphasis,0.) * (accent*(.13+.58*pow(1.-n.z,2.)) + .065);
      float streak = abs(positionV.x-.32*positionV.y-sweep);
      color += vec3(.61,.91,1.)*(.35*exp(-streak*4.)+.42*exp(-streak*34.));
      if(veil>0.) {
        float rim=pow(1.-abs(n.z),3.);
        color=mix(color,vec3(.22,.84,1.),.63);
        gl_FragColor=vec4(color,clamp((.105+.40*rim)*density,0.,1.));
      }else gl_FragColor = vec4(color,1.);
    }`;

  function sectionPlane(T,model,camera){
    if(model.cut==null)return [0,0,0,-1];
    const v=new T.Matrix4().copy(model.root.matrixWorld).invert().multiply(camera.matrixWorld).elements;
    return [v[1],v[5],v[9],v[13]-model.cut];
  }
  function gpu(T, canvas, context, light) {
    const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    const swatches = new T.DataTexture(light, size, size);
    swatches.magFilter = swatches.minFilter = T.LinearFilter;
    swatches.needsUpdate = true;
    const accent = new T.Vector3();
    const shader = new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
      uniforms:{density:{value:1},cutPlane:{value:new T.Vector4()},veil:{value:0},sweep:{value:50},materials:{value:swatches}, markings:{value:null}, emphasis:{value:0}, accent:{value:accent}}});
    const translucent=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
      transparent:true,depthWrite:false,uniforms:{...shader.uniforms,veil:{value:1}}});
    translucent.forceSinglePass=true;
    const maps = new WeakMap();
    function draw(model, camera, tint) {
      if (!maps.has(model)) {
        const texture = new T.CanvasTexture(model.atlas);
        texture.flipY = false;
        texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
        maps.set(model,texture);
        model.root.traverse(mesh => {
          if (!mesh.isMesh) return;
          mesh.material = shader;
          mesh.onBeforeRender = () => {
            shader.uniforms.emphasis.value = model.parts[mesh.userData.id].emphasis;
            mesh.material.uniformsNeedUpdate = true;
          };
        });
      }
      shader.uniforms.cutPlane.value.fromArray(sectionPlane(T,model,camera));
      shader.uniforms.density.value=model.density??1;
      model.root.traverse(mesh=>{if(mesh.isMesh)mesh.material=model.veil?.includes(mesh.userData.id)?translucent:shader});
      accent.fromArray(tint);
      shader.uniforms.markings.value = maps.get(model);
      shader.uniforms.sweep.value=model.sweep??50;
      renderer.autoClear=!model.append;
      renderer.render(model.root, camera);
    }
    function resize(w,h,dpr) {
      renderer.setPixelRatio(Math.min(dpr,2,Math.sqrt(2600000/(w*h))));
      renderer.setSize(w,h,false);
    }
    return {canvas,draw,resize,interval:1000/60};
  }

  function software(T, canvas, light) {
    const ctx = canvas.getContext('2d');
    let image, depth, width, height, atlas, subject;
    const stamps=new WeakMap(), resolution=1024;
    const transform = new T.Matrix4();
    const normal = new T.Matrix3();
    const point = new T.Vector3();
    let projected = new Float32Array(0);
    const buffers=new Map();
    function resize(w,h,dpr) {
      const k = Math.min(dpr,2,Math.sqrt(2450000/(w*h)));
      width = canvas.width = Math.max(1,Math.round(w*k));
      height = canvas.height = Math.max(1,Math.round(h*k));
      // Retain at most two resolutions for alternating motion and detail.
      const key=width+'x'+height;
      if(!buffers.has(key)){
        if(buffers.size===2)buffers.delete(buffers.keys().next().value);
        buffers.set(key,[ctx.createImageData(width,height),new Float32Array(width*height)]);
      }
      [image,depth]=buffers.get(key);
    }

    // Orthographic projection makes barycentric interpolation exact for UVs.
    function raster(mesh, camera, tint, focus, clip,ghost) {
      const {attributes,index} = mesh.geometry;
      const {position,normal:normals,uv,finish} = attributes;
      const stride = 7;
      if (projected.length < position.count*stride) projected = new Float32Array(position.count*stride);
      const p = projected;
      transform.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld);
      normal.getNormalMatrix(transform);
      const scale = width * camera.zoom / (camera.right-camera.left);
      for (let i=0; i<position.count; i++) {
        const a = i*stride;
        point.fromBufferAttribute(position,i).applyMatrix4(transform);
        p[a] = point.x*scale+width/2;
        p[a+1] = height/2-point.y*scale;
        p[a+2] = point.z;
        const sx = point.x*.026, sy = point.y*.026;
        point.fromBufferAttribute(normals,i).applyNormalMatrix(normal);
        const k = (point.z<0?-1:1)/Math.sqrt(1+Math.abs(point.z));
        p[a+3] = clamp(point.x*k+sx,-1,1);
        p[a+4] = clamp(point.y*k+sy,-1,1);
        p[a+5] = uv.getX(i)*resolution;
        p[a+6] = uv.getY(i)*resolution;
      }
      const dst=image.data;
      const [nxC,nyC,nzC,dC]=clip;
      const gain=1+Math.min(focus,0)*.53;
      const active=Math.max(0,focus);
      for(let i=0;i<index.count;i+=3) {
        const a=index.array[i]*stride,b=index.array[i+1]*stride,c=index.array[i+2]*stride;
        const ax=p[a],ay=p[a+1], bx=p[b],by=p[b+1], cx=p[c],cy=p[c+1];
        const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(Math.abs(det)<.02)continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));
        const x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
        const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)));
        const y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)));
        const style=finish.array[index.array[i]];
        const tileStart=(Math.floor(style/4)*size+style%4)*tile;
        // Clip each scanline to the triangle before sampling materials.
        const ux=(by-cy)/det,uy=(cx-bx)/det;
        const vx=(cy-ay)/det,vy=(ax-cx)/det;
        const du=ux+vx;
        for(let y=y0;y<=y1;y++) {
          const u0=uy*(y-cy)-ux*cx, v0=vy*(y-cy)-vx*cx;
          let lo=x0,hi=x1;
          if(ux>0) lo=Math.max(lo,(-.00001-u0)/ux);
          else if(ux<0) hi=Math.min(hi,(-.00001-u0)/ux);
          else if(u0<-.00001)continue;
          if(vx>0) lo=Math.max(lo,(-.00001-v0)/vx);
          else if(vx<0) hi=Math.min(hi,(-.00001-v0)/vx);
          else if(v0<-.00001)continue;
          if(du>0) hi=Math.min(hi,(1.00001-u0-v0)/du);
          else if(du<0)lo=Math.max(lo,(1.00001-u0-v0)/du);
          else if(u0+v0>1.00001)continue;
          for(let x=Math.ceil(lo);x<=hi;x++) {
            const u=u0+ux*x,v=v0+vx*x,w=1-u-v;
            const z=p[a+2]*u+p[b+2]*v+p[c+2]*w;
            const px=y*width+x;
            if(z<depth[px])continue;
            if(subject.cut!=null && nxC*(x-width/2)/scale+nyC*(height/2-y)/scale+nzC*z+dC>0)continue;
            depth[px]=z;
            const nx=p[a+3]*u+p[b+3]*v+p[c+3]*w;
            const ny=p[a+4]*u+p[b+4]*v+p[c+4]*w;
            const col=Math.round((nx+1)*.5*(tile-1));
            const row=Math.round((ny+1)*.5*(tile-1));
            const m=(tileStart+row*size+col)*4;
            const tx=clamp(Math.floor(p[a+5]*u+p[b+5]*v+p[c+5]*w),0,resolution-1);
            const ty=clamp(Math.floor(p[a+6]*u+p[b+6]*v+p[c+6]*w),0,resolution-1);
            const tex=(ty*resolution+tx)*4;
            const halo=active*(.13+.58*(nx*nx+ny*ny)**2);
            if(ghost){
              const a=Math.min(1,(subject.density??1)*(.16+.38*(nx*nx+ny*ny)**2));
              const alpha=dst[px*4+3]/255*(1-a);
              for(let j=0;j<3;j++)dst[px*4+j]=(dst[px*4+j]*alpha+[52,209,255][j]*a)/(alpha+a);
              dst[px*4+3]=255*(alpha+a);
              continue;
            }
            for(let j=0;j<3;j++) {
              dst[px*4+j]=light[m+j]*gain*(tex?atlas[tex+j]/255:1)+255*halo*tint[j]+active*16;
            }
            dst[px*4+3]=255;
          }
        }
      }
    }
    function draw(model,camera,tint) {
      if (subject!==model) {
        subject=model;
        if(!stamps.has(model)) {
          const map=document.createElement('canvas');
          map.width=map.height=resolution;
          const context=map.getContext('2d');
          context.imageSmoothingQuality='high';
          context.drawImage(model.atlas,0,0,resolution,resolution);
          stamps.set(model,context.getImageData(0,0,resolution,resolution).data);
        }
        atlas=stamps.get(model);
      }
      if(!model.append){
        depth.fill(-Infinity);
        image.data.fill(0);
      }
      const clip=sectionPlane(T,model,camera);
      for(let i=0;i<(model.veil?2:1);i++)model.root.traverseVisible(mesh=>{
        if(!mesh.isMesh||!!model.veil?.includes(mesh.userData.id)!==!!i)return;
        raster(mesh,camera,tint,model.parts[mesh.userData.id].emphasis,clip,!!i);
      });
      ctx.putImageData(image,0,0);
      if(model.sweep!=null){
        const u=width/2+camera.zoom*model.sweep*width/(camera.right-camera.left), v=height/2;
        const g=ctx.createLinearGradient(u-width*.14,v-width*.045,u+width*.14,v+width*.045);
        for(const [k,a] of [[0,0],[.47,.22],[.5,.69],[.53,.22],[1,0]])g.addColorStop(k,'rgba(194,249,255,'+a+')');
        ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle=g;ctx.fillRect(0,0,width,height);ctx.restore();
      }
    }
    return {canvas,draw,resize,interval:1000/24};
  }

  function create(T, container, invalidate) {
    const light = reflections();
    let engine;
    function fallback() {
      engine = software(T,document.createElement('canvas'),light);
      container.replaceChildren(engine.canvas);
      invalidate();
    }
    const canvas = document.createElement('canvas');
    const options = {alpha:true,antialias:true,powerPreference:'low-power'};
    try {
      const gl = canvas.getContext('webgl2',options) || canvas.getContext('webgl',options);
      if (gl) engine = gpu(T, canvas, gl, light);
    } catch (error) {
      console.warn('WebGL',error);
    }
    if(engine) {
      canvas.addEventListener('webglcontextlost',fallback,{once:true});
      container.replaceChildren(canvas);
    } else {
      engine = software(T,document.createElement('canvas'),light);
      container.replaceChildren(engine.canvas);
    }
    return {
      resize:(...args)=>engine.resize(...args),
      draw:(...args)=>engine.draw(...args),
      get interval() {return engine.interval;}
    };
  }

  // Fit to projected component bounds, keeping the centering independent of
  // the labels. Use the same matrices for pins, picking and the rendering.
  function pose(T, model, camera, state) {
    const {root,parts} = model;
    const {width,height,amount,yaw,pitch,roll,zoom,solo} = state;
    const single = solo >= 0;
    root.rotation.set(pitch,yaw,roll,'ZXY');
    const bounds = model.bounds || (model.bounds=new T.Box3());
    bounds.makeEmpty();
    const box = model.scratchBox || (model.scratchBox=new T.Box3());
    for(const p of parts) {
      p.group.visible = !single || p.id===solo;
      if(!p.group.visible)continue;
      // Seat components progressively, preserving exact closed and open poses.
      const delay=Math.min(.34,p.delay*1.25);
      const f = clamp((amount-delay)/(1-delay),0,1);
      const t = single ? 0 : f*f*(3-2*f);
      p.group.position.copy(p.center).addScaledVector(p.offset,t);
      p.group.rotation.set(p.turn[0]*t,p.turn[1]*t,p.turn[2]*t);
    }
    model.pose?.(single?0:amount);
    state.direct?.(model);
    root.updateMatrixWorld(true);
    root.traverseVisible(mesh=>{
      if(mesh.isMesh) bounds.union(box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
    });
    bounds.getCenter(camera.position);
    camera.position.z=24;
    const extent = bounds.getSize(model.extent || (model.extent=new T.Vector3()));
    const maxWidth = single || !state.labels ? .89 : state.mobileBoard ? .674 : width<600 ? .558 : .625;
    const pxPerUnit = Math.min(width*maxWidth/extent.x, height*(state.mobileBoard && state.labels && !single ? .71 : .93)/extent.y);
    camera.left=-width/2; camera.right=width/2;
    camera.top=height/2; camera.bottom=-height/2;
    camera.zoom=pxPerUnit*zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }
  return {create,pose};
})();
