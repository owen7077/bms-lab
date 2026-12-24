/* Representative cylindrical Li-ion cell and BMS. Distances and foil thicknesses
   are exaggerated for visibility. Coordinates are in illustration units. */
const hardwareModels = (() => {
  const cell = [
    ['Nắp cực dương', 'Nắp cực dương (+)', 'Đầu tiếp xúc phía trên nối với lá nhôm qua tai dẫn điện. Gioăng bao quanh giữ nắp cách điện với vỏ thép.'],
    ['Gioăng', 'Gioăng cách điện', 'Vòng polymer làm kín miệng cell và cách điện nắp dương với vỏ kim loại mang điện thế cực âm.'],
    ['Đĩa thoát khí', 'Đĩa thoát khí', 'Rãnh mỏng trên đĩa tạo đường mở có chủ đích khi áp suất bên trong tăng quá mức.'],
    ['Tai nối', 'Tai nối cực dương', 'Dải nhôm nối lá góp dòng dương với cụm nắp. Nếp gấp giúp dải kim loại nằm gọn trong khoảng trống trên cuộn pin.'],
    ['Cuộn điện cực', 'Cuộn điện cực', 'Hai điện cực và màng ngăn cuốn xen kẽ thành nhiều vòng. Các lớp ngoài được trải rộng để lộ cấu trúc bên trong.'],
    ['Lá nhôm', 'Lá góp dòng nhôm', 'Lá nhôm mỏng đỡ vật liệu cực dương và dẫn electron giữa lớp hoạt tính với tai nối.'],
    ['Cực dương', 'Lớp hoạt tính cực dương', 'Khi cell xả, vật liệu ở cực dương tiếp nhận ion Li⁺ từ chất điện phân và electron từ mạch ngoài.'],
    ['Màng ngăn', 'Màng ngăn xốp', 'Màng cách điện ngăn hai điện cực chạm nhau. Chất điện phân thấm vào các lỗ nhỏ để ion Li⁺ đi qua.'],
    ['Cực âm', 'Lớp hoạt tính cực âm', 'Ở cell dùng graphite, ion Li⁺ xen giữa các lớp carbon khi sạc và rời khỏi cấu trúc này khi xả.'],
    ['Lá đồng', 'Lá góp dòng đồng', 'Lá đồng tiếp xúc với lớp hoạt tính cực âm, dẫn electron đến đầu âm qua mối nối bên trong cell.'],
    ['Vỏ thép', 'Vỏ thép và đáy cực âm (−)', 'Vỏ kim loại bao kín cụm điện cực. Trong cấu trúc minh họa này, đáy vỏ đồng thời là đầu nối âm của cell.'],
    ['Áo bọc', 'Áo bọc cách điện', 'Ống polymer ôm sát vỏ thép để cách điện với các chi tiết xung quanh. Hình cắt mở để lộ phần vỏ phía dưới.']
  ];
  const board = [
    ['Giắc đo cell', 'Giắc đo điện áp cell', 'Dây đo nối từng điểm giữa các cell với bo mạch. IC đo lấy hiệu điện thế giữa hai điểm liền kề để đọc điện áp từng cell.'],
    ['Cân bằng', 'Điện trở cân bằng', 'Khi nhánh cân bằng đóng, một phần dòng điện đi qua điện trở. Cell có mức sạc cao hơn nhả bớt năng lượng dưới dạng nhiệt.'],
    ['IC đo AFE', 'IC đo tín hiệu · AFE', 'Khối đo tương tự thu điện áp từng cell và tín hiệu cảm biến, chuyển chúng thành dữ liệu số cho vi điều khiển.'],
    ['Vi điều khiển', 'Vi điều khiển · MCU', 'Bộ xử lý tổng hợp dữ liệu đo, ước lượng mức sạc và phối hợp với mạch bảo vệ để điều khiển quá trình nạp, xả.'],
    ['Giao tiếp CAN', 'Mạch giao tiếp CAN', 'IC thu phát chuyển tín hiệu logic của bộ điều khiển thành tín hiệu vi sai trên cặp dây CAN H và CAN L.'],
    ['Nguồn DC/DC', 'Bộ nguồn DC/DC', 'IC chuyển đổi, cuộn cảm và tụ lọc tạo nguồn điện áp thấp, ổn định cho các khối điện tử trên bo.'],
    ['MOSFET', 'MOSFET công suất', 'Các transistor đóng hoặc ngắt đường dẫn dòng. Hai nhóm mắc đối chiều cho phép điều khiển riêng chiều nạp và chiều xả.'],
    ['Shunt', 'Điện trở đo dòng · Shunt', 'Mạch đo đọc sụt áp rất nhỏ trên điện trở đã biết. Theo định luật Ohm, dòng qua bộ pin bằng sụt áp chia cho điện trở.'],
    ['Cảm biến NTC', 'Cảm biến nhiệt độ · NTC', 'Điện trở của đầu dò NTC giảm khi nhiệt độ tăng. BMS quy đổi tín hiệu đo để theo dõi nhiệt độ tại vị trí đặt đầu dò.'],
    ['Cọc nguồn', 'Cọc công suất B− và P−', 'Trên bo minh họa, B− nối với cực âm bộ pin. P− là đầu âm phía tải và bộ sạc, qua đường bảo vệ công suất.'],
    ['Bo mạch in', 'Bo mạch in · PCB', 'Nền cách điện giữ các linh kiện đúng vị trí. Đường dẫn trên mặt bo và các lỗ mạ đồng nối những khối chức năng với nhau.'],
    ['Lớp đồng', 'Lớp đồng bên trong PCB', 'Các vùng đồng rộng phân phối dòng điện và giúp dàn nhiệt. Lớp đồng được tách khỏi nền bo để dễ quan sát.']
  ];

  const PI = Math.PI;
  const tau = 2 * PI;

  // Keep all printed surfaces in one atlas. Each component becomes a single
  // indexed mesh so the hundreds of pins and pads do not cost a draw call each.
  function createKit(T, blank=false) {
    const root = new T.Group();
    const parts = [];
    const atlas = document.createElement('canvas');
    atlas.width = atlas.height = blank ? 1 : 2048;
    const ctx = atlas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, atlas.width, atlas.height);

    function print(x, y, w, h, paint) {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();
      paint(ctx, w, h);
      ctx.restore();
      return [x + 1, y + 1, w - 2, h - 2];
    }

    function part(id, center, anchor, offset, turn = [0, 0, 0], delay = 0) {
      const group = new T.Group();
      root.add(group);
      parts[id] = { id, group, anchor: new T.Vector3(...anchor),
        center: new T.Vector3(...center), offset: new T.Vector3(...offset), turn, delay };
      group.position.copy(parts[id].center);
      return group;
    }

    function add(group, geometry, finish, position, rotation = [0, 0, 0], stamp) {
      const mesh = new T.Mesh(geometry, null);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.userData = {finish, stamp};
      group.add(mesh);
      return mesh;
    }

    const cube = new T.BoxGeometry();
    function box(group, finish, x, y, z, w, h, d, angle = 0) {
      const mesh = add(group, cube, finish, [x, y, z], [0, angle, 0]);
      mesh.scale.set(w, h, d);
      return mesh;
    }

    function plate(group, finish, x, y, z, w, h, d, bevel, holes = []) {
      const a = w / 2 - bevel, b = d / 2 - bevel;
      const r = Math.min(bevel * 1.5, a, b);
      const s = new T.Shape();
      s.moveTo(-a + r, -b);
      s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r);
      s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
      s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r);
      s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
      for (const [hx, hz, radius] of holes) {
        const hole = new T.Path();
        hole.absarc(hx, -hz, radius, 0, tau, true);
        s.holes.push(hole);
      }
      const geo = new T.ExtrudeGeometry(s, {
        depth: h - 2 * bevel, bevelSegments: 2, curveSegments: 5,
        bevelSize: bevel, bevelThickness: bevel
      });
      add(group, geo, finish, [x, y - h / 2 + bevel, z], [-PI / 2, 0, 0]);
    }

    function cyl(g, finish, r, h, y, x = 0, z = 0, segments = 64) {
      return add(g, new T.CylinderGeometry(r, r, h, segments), finish, [x, y, z]);
    }
    function band(g, finish, r, height, y, start = -PI, arc = tau, stamp) {
      const geo = new T.CylinderGeometry(r, r, height, 96, 1, true, start, arc);
      return add(g, geo, finish, [0, y, 0], undefined, stamp);
    }
    function ring(g, finish, r, tube, y, x = 0, z = 0, span = tau, angle = 0) {
      const geo = new T.TorusGeometry(r, tube, 8, span === tau ? 64 : 16, span);
      geo.rotateX(-PI / 2);
      add(g, geo, finish, [x, y, z], [0, angle, 0]);
    }
    function disk(g, finish, r, inner, y, x = 0, z = 0, stamp) {
      const geo = new T.RingGeometry(inner, r, 80);
      if (stamp) {
        const {uv, position} = geo.attributes;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, .5 + position.getX(i) / (2 * r), .5 + position.getY(i) / (2 * r));
        }
      }
      add(g, geo, finish, [x, y, z], [-PI/2, 0, 0], stamp);
    }
    function decal(g, finish, x, y, z, w, d, stamp) {
      add(g, new T.PlaneGeometry(w, d), finish, [x, y, z], [-PI / 2, 0, 0], stamp);
    }

    function merge(group, id) {
      const vertices = [], normals = [], uv = [], styles = [], indices = [];
      const vec = new T.Vector3();
      for (const mesh of group.children) {
        mesh.updateMatrix();
        const normalMatrix = new T.Matrix3().getNormalMatrix(mesh.matrix);
        const {position, normal, uv:coords} = mesh.geometry.attributes;
        const index = mesh.geometry.index;
        const {finish, stamp} = mesh.userData;
        const base = vertices.length / 3;
        for (let i = 0; i < position.count; i++) {
          vec.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix);
          vertices.push(vec.x, vec.y, vec.z);
          vec.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix);
          normals.push(vec.x, vec.y, vec.z);
          if (stamp) {
            uv.push((stamp[0] + stamp[2] * coords.getX(i)) / atlas.width,
                    (stamp[1] + stamp[3] * (1 - coords.getY(i))) / atlas.height);
          } else uv.push(0, 0);
          styles.push(finish);
        }
        for (let i = 0; i < (index ? index.count : position.count); i++) {
          indices.push(base + (index ? index.getX(i) : i));
        }
      }
      group.clear();
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setAttribute('finish', new T.Float32BufferAttribute(styles, 1));
      geo.setIndex(indices);
      geo.computeBoundingBox();
      const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({side:T.DoubleSide}));
      mesh.userData.id = id;
      group.add(mesh);
      return mesh;
    }
    return {T, root, parts, atlas, print, part, add, box, plate, cyl, band, ring, disk, decal, merge};
  }

  // RGB in display space, followed by the strength of studio reflections.
  const finishes = [
    [171,189,205,.9], [31,45,59,.34], [214,103,48,.85], [13,29,40,.18],
    [45,245,212,.18], [213,232,232,.28], [240,178,76,.81], [14,74,76,.22],
    [243,248,255,.08], [50,71,90,.25], [16,171,177,.6], [107,132,145,.78],
    [50,40,75,.19], [151,130,255,.3], [231,80,42,.26], [255,255,255,.42]
  ];
  const [steel, black, copper, ink, mint, ceramic, gold, solder, printWhite, graphite,
    oxide, nickel, violet, lilac, red, bright] = finishes.map((_, i) => i);

  function lettering(c, text, x, y, size, color = 'white') {
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold ' + size + 'px Arial, sans-serif';
    c.fillText(text, x, y);
  }

  function buildCell(kit) {
    const {T, part, print, cyl, band, box, disk, ring, add, merge} = kit;
    const sleeveArt = print(0, 0, 1536, 408, (c,w,h) => {
      c.fillStyle = '#162533'; c.fillRect(0,0,w,h);
      for (let x=0; x<w; x+=8) {
        c.fillStyle = x%40 ? '#57707d' : '#c4e1e7';
        c.fillRect(x,24,2,x%40 ? 12 : 20);
      }
      for (const x of [w*.5, w*.15, w*.85]) {
        lettering(c, 'Li-ion', x, 150, 98);
        lettering(c, '2 1 7 0 0', x, 227, 33, '#a6fff2');
        lettering(c, '−', x, 331, 63);
      }
      c.fillStyle = '#37e9ca'; c.fillRect(0, h-17, w, 6);
    });
    const coilTop = print(0, 416, 768, 768, (c,w) => {
      c.translate(w/2,w/2);
      for (let i = 385; i>0; i-=3) {
        c.fillStyle = ['#334952','#c47948','#b4c5bf','#455967','#21313a'][Math.floor(i/3)%5];
        c.beginPath(); c.arc(0,0,i,0,tau); c.fill();
      }
    });
    const winding = print(0, 1192, 1536, 840, (c,w,h) => {
      const lacquer=c.createLinearGradient(0,0,0,h);
      ['#153539','#27676d','#174451','#0d2a33'].forEach((s,i)=>lacquer.addColorStop([0,.18,.76,1][i],s));
      c.fillStyle=lacquer; c.fillRect(0,0,w,h);
      for(let x=0; x<w; x+=9) {
        c.fillStyle = x%90 === 0 ? '#99c7bf76' : '#49868842';
        c.fillRect(x,0,2,h);
        c.fillStyle = '#0c2f3b45'; c.fillRect(x+2,0,3,h);
      }
      for (let y of [18, h-27]) {
        c.fillStyle='#ec9b65'; c.fillRect(0,y,w,9);
        c.fillStyle='#d8fffb'; c.fillRect(0,y+2,w,2);
      }
    });
    const porous = print(800,440,320,728,(c,w,h) => {
      c.fillStyle='#dff6ff'; c.fillRect(0,0,w,h);
      c.fillStyle='#b1d6e2';
      for(let y=0; y<h; y+=6) for(let x=0; x<w; x+=5) c.fillRect(x,y,2,2);
    });
    const carbon = print(1130,440,300,728,(c,w,h) => {
      c.fillStyle='#344957'; c.fillRect(0,0,w,h);
      c.fillStyle='#263d4a';
      // Irregular graphite grains avoid the moiré of parallel lines.
      let seed=21700;
      const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      for(let i=0;i<16500;i++) {
        c.fillStyle=i%5?'#12202c55':'#92b2c853';
        c.fillRect(random()*w,random()*h,1.8,1.6);
      }
    });

    const cap = part(0, [0,2.72,0], [.24,.31,.22], [0,2.12,0]);
    cyl(cap,black,.94,.19,-.03);
    cyl(cap,steel,.91,.17,.062);
    ring(cap,steel,.91,.044,.101);
    disk(cap,graphite,.79,.41,.155);
    disk(cap,nickel,.709,.52,.16);
    for(let i=0; i<6; i++) ring(cap,ink,.621,.057,.14,0,0,.69,i*PI/3);
    ring(cap,steel,.78,.018,.164);
    cyl(cap,steel,.473,.14,.205);
    ring(cap,steel,.438,.033,.273);
    cyl(cap,nickel,.4,.016,.285);
    disk(cap,steel,.39,.0,.294);
    for(let r of [.277,.303,.329,.355])disk(cap,nickel,r,r-.008,.295);
    for(let r of [.823,.852])ring(cap,nickel,r,.006,.15);
    for (let angle of [0,PI/2]) box(cap,ink,0,.299,0,.32,.011,.045,angle);
    ring(cap,mint,.925,.021,-.111);
    disk(cap,nickel,.83,.26,-.128);

    const seal = part(1,[0,2.51,0],[-.78,.04,.38],[0,1.48,0], [0,0,0], .07);
    ring(seal,mint,.84,.086,0);
    ring(seal,ink,.745,.045,0);
    band(seal,oxide,.915,.095,-.047);
    ring(seal,mint,.908,.02,-.095);

    const vent = part(2,[0,2.355,0],[.78,.012,.1],[0,.89,0], [0,0,0], .12);
    cyl(vent,nickel,.82,.075,0);
    ring(vent,steel,.803,.03,.038);
    cyl(vent,steel,.689,.034,.047);
    ring(vent,black,.47,.011,.067);
    ring(vent,steel,.5,.022,.064);
    disk(vent,nickel,.32,0,.071);
    for (let i=0;i<3;i++) {
      const a = i*tau/3;
      box(vent,graphite,.36*Math.sin(a),.073,.36*Math.cos(a),.019,.008,.48,a);
    }
    const tab = part(3,[0,2.175,0],[-.15,.08,.05],[0,.41,0], [0,-.33,0],.13);
    box(tab,steel,-.27,-.13,.05,.3,.48,.042);
    box(tab,steel,-.12,.11,.05,.58,.05,.3);
    box(tab,steel,.146,.174,.05,.05,.163,.3);
    box(tab,steel,.24,.26,.05,.238,.04,.3);
    for(const z of [-.02,.12]) cyl(tab,nickel,.038,.015,.283,.25,z,18);

    const core = part(4,[0,-.055,0],[0,1.14,.716],[0,.05,0], [0,.4,0], .1);
    band(core,bright,.714,4.25,0,-PI,tau,winding);
    band(core,graphite,.113,4.25,0);
    for(const s of [-1,1]) {
      disk(core,bright,.716,.11,s*2.128,0,0,coilTop);
      ring(core,copper,.7,.019,s*2.127);
      ring(core,mint,.716,.016,s*1.95);
      ring(core,nickel,.118,.013,s*2.119);
    }

    // Thin cylindrical ribbons fan out from a single turn of the wound stack.
    function leaf(id, material, radius, height, x, y, yaw, stamp) {
      const half = .59;
      const edge = material===printWhite ? ceramic : material;
      const g = part(id,[0,-.05,0],[0,.15,radius],[x,y,.08],[0,yaw,-x*.043],.17+Math.abs(x)*.07);
      band(g,material,radius,height,0,-half,2*half,stamp);
      for (const side of [-1,1]) {
        box(g,edge,side*radius*Math.sin(half),0,radius*Math.cos(half),.019,height,.029,side*half);
        ring(g,edge,radius,.012,side*height/2,0,0,2*half,-PI/2-half);
      }
    }
    leaf(5,steel,.741,4.08,-2.25,.15,-.1);
    leaf(6,oxide,.763,3.92,-1.15,.03,-.04);
    leaf(7,printWhite,.789,4.15,1.14,-.03,.075,porous);
    leaf(8,printWhite,.813,3.92,2.15,-.24,.17,carbon);
    leaf(9,copper,.841,4.08,3.20,-.42,.21);

    const can = part(10,[0,-.177,0],[-.86,-1.83,.21],[0,-1.07,0],[0,0,0],.05);
    band(can,nickel,.939,5.39,0,1.44,tau-2.88);
    band(can,steel,.944,1.54,-1.93);
    for(const a of [1.44,tau-1.44]) {
      box(can,steel,.935*Math.sin(a),.77,.935*Math.cos(a),.03,3.84,.021,a);
    }
    for(const y of [2.55,2.664]) ring(can,steel,.932,.019,y,0,0,tau-2.88,1.44-PI/2);
    ring(can,steel,.94,.023,-1.16);
    cyl(can,steel,.966,.12,-2.745);
    ring(can,steel,.934,.04,-2.78);
    cyl(can,nickel,.805,.032,-2.817);
    box(can,ink,0,-2.838,0,.43,.012,.058);

    const wrap = part(11,[0,-2.02,0],[0,-.08,.98],[0,-1.83,0],[0,0,0],0);
    band(wrap,bright,.98,1.575,0,-PI,tau,sleeveArt);
    ring(wrap,black,.961,.021,-.788);
    ring(wrap,mint,.965,.022,.785);
    ring(wrap,steel,.954,.02,.74);
    const jacket = new T.Group();
    const wrapper = print(1552,0,480,1056,(c,w,h)=>{
      c.fillStyle='#162838'; c.fillRect(0,0,w,h);
      c.fillStyle='#55fee0'; c.fillRect(0,17,w,5);
      for (const x of [w*.5,w*.15,w*.85]) {
        lettering(c,'+',x,88,52,'#d6fff7');
        c.fillStyle='#447483'; c.fillRect(x-1,185,2,470);
        c.fillStyle='#42f4d1'; c.fillRect(x-1,185,2,176);
        for(let i=0;i<13;i++)c.fillRect(x-5,740+9*i,i%3?11:17,3);
      }
    });
    band(jacket,bright,.973,1,0,-PI,tau,wrapper);
    merge(jacket,11);
    // The upper sleeve is retracted to expose the cutaway.
    return {
      mount() { wrap.add(jacket); },
      pose(amount, sleeve=jacket) {
        const k = Math.min(1, amount * 2.4);
        sleeve.visible = k < 1;
        sleeve.scale.y = Math.max(.001,3.815*(1-k));
        sleeve.position.y = .786+sleeve.scale.y/2;
      }
    };
  }

  function buildBoard(kit) {
    const {T, print, part, plate, add, box, band, cyl, disk, ring, decal} = kit;
    const width = 6.6, depth = 4.35;
    const holes = [];
    for (const x of [-2.97,2.97]) for (const z of [-1.84,1.84]) holes.push([x,z,.178]);
    const pcb = part(10,[0,0,0],[-2.5,.087,1.976],[0,-1.07,0]);
    const plane = part(11,[0,-.096,0],[1.52,0,2.09],[0,-1.86,0]);
    plate(pcb,solder,0,0,0,width,.162,depth,.028,holes);
    plate(plane,copper,0,0,0,width-.028,.026,depth-.028,.008,holes);

    for(let i=0;i<19;i++){
      let x=(i-9)*.265;
      cyl(pcb,gold,.041,.017,.095,x,2.089,12);
      cyl(pcb,ink,.021,.019,.096,x,2.089,12);
    }
    const padMarks = [];
    function pad(x,z,w,d) {
      padMarks.push([x,z,w,d]);
      box(pcb,gold,x,.096,z,w,.014,d);
    }

    const connect = part(0,[-1.6,.1,-1.71],[0,.44,0],[-.6,.92,-.6],[0,0,0],.09);
    box(connect,ceramic,0,.065,0,1.82,.125,.56);
    box(connect,ceramic,0,.27,.252,1.82,.41,.068);
    box(connect,ceramic,0,.23,-.252,1.82,.33,.068);
    box(connect,ceramic,0,.36,.294,.65,.1,.1);
    for(const s of [-1,1]) box(connect,ceramic,s*.873,.24,0,.074,.46,.55);
    for(let i=0;i<9;i++) {
      const x=(i-4)*.18;
      box(connect,gold,x,.28,0,.048,.326,.048);
      box(connect,nickel,x,.019,.305,.065,.045,.211);
      pad(x-1.6,-1.4,.077,.245);
    }
    const resistors=part(1,[-1.6,.112,-.94],[-.68,.135,0],[-.93,.58,-.08],[0,0,0],.12);
    function passive(g, x, z, w, d, h, material) {
      const y = (g === pcb ? .092 : 0) + h/2;
      box(g, material, x,y,z,w,h,d);
      for(const side of [-1,1]) box(g,steel,x,y,z+side*d*.432,w+.008,h+.009,d*.187);
    }
    for(let i=0;i<8;i++) {
      const x=(i-3.5)*.237;
      passive(resistors,x,0,.153,.40,.135,ink);
      box(resistors,ceramic,x,.137,0,.061,.005,.012);
      for(const side of [-1,1]) pad(x-1.6,-.94+side*.175,.165,.145);
    }

    function marking(x,y,text,size=66,sub='') {
      return print(x,y,384,252,(c,w,h)=>{
        const resin=c.createLinearGradient(0,0,w,h);
        resin.addColorStop(0,'#30404e');resin.addColorStop(.53,'#172330');resin.addColorStop(1,'#0e1723');
        c.fillStyle=resin;c.fillRect(0,0,w,h);
        c.strokeStyle='#a7d4ea30';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);
        c.fillStyle='#c4d5cf'; c.beginPath(); c.arc(24,24,6,0,tau); c.fill();
        lettering(c,text,w/2,sub?107:126,size,'#f0ffff');
        if(sub) lettering(c,sub,w/2,172,26,'#9bc1d3');
      });
    }
    const mcuMark = marking(0,1390,'BMS',115,'MCU    •    U1');
    const afeMark = marking(400,1390,'AFE',96,'VC 0 – 8');
    const canMark = marking(800,1390,'CAN',90);
    const fetMark = marking(1200,1390,'MOS',75);
    const shuntMark = print(1600,1390,384,220,(c,w,h)=>{
      c.fillStyle='#202634'; c.fillRect(0,0,w,h);
      lettering(c,'R002',w/2,h/2,90);
    });

    function chip(g, x, z, w, d, count, stamp, sides = 4) {
      const h=.173;
      plate(g,black,x,h/2+.044,z,w,h,d,.027);
      decal(g,printWhite,x,h+.046,z,w-.09,d-.09,stamp);
      for(let side=0;side<sides;side++){
        const vertical=side>=2, sign=side%2===0?1:-1;
        const spacing=(vertical?d:w)/(count+1);
        for(let k=1;k<=count;k++){
          const s=(k-(count+1)/2)*spacing;
          const px=vertical?x+sign*w*.5:x+s;
          const pz=vertical?z+s:z+sign*d*.5;
          const lead = (ext,y,depth,height)=>{
            box(g,steel,px+(vertical?sign*ext:0),y,pz+(vertical?0:sign*ext),
              vertical?depth:spacing*.54,height,vertical?spacing*.54:depth);
          };
          lead(.035,.109,.105,.034);
          lead(.083,.068,.03,.109);
          lead(.134,.018,.115,.037);
          // A rounded meniscus at the toe of each gull-wing lead.
          cyl(g,nickel,Math.min(.029,spacing*.32),.039,.018,
            px+(vertical?sign*.189:0),pz+(vertical?0:sign*.189),10);
          lead(.17,.038,.044,.015);
          pad(g.position.x+px+(vertical?sign*.14:0),g.position.z+pz+(vertical?0:sign*.14),
            vertical?.212:spacing*.72,vertical?spacing*.72:.212);
        }
      }
    }
    const afe=part(2,[-1.65,.106,.10],[-.27,.23,.11],[-.54,1.10,.56],[0,0,0],.18);
    chip(afe,0,0,1.07,.78,10,afeMark,2);
    const mcu=part(3,[.03,.107,-.13],[0,.23,0],[0,2.16,.07],[0,0,0],.02);
    chip(mcu,0,0,1.21,1.21,12,mcuMark);
    for (let s of [-1,1]) {
      box(mcu,lilac,0,.045,s*.589,1.07,.032,.025);
      box(mcu,lilac,s*.59,.045,0,.025,.032,1.07);
    }
    const can=part(4,[1.54,.106,-1.21],[.14,.23,.12],[.2,1.36,-.59],[0,0,0],.13);
    chip(can,0,.25,.804,.48,5,canMark,2);
    box(can,black,0,.099,-.49,1.01,.18,.365);
    for(let i=0;i<4;i++) {
      const x=(i-1.5)*.235;
      box(can,gold,x,.234,-.49,.073,.48,.074);
      pad(x+1.54,-1.7,.118,.132);
    }
    const power=part(5,[2.28,.103,.06],[.245,.60,-.06],[.74,1.05,-.08],[0,0,0],.21);
    plate(power,graphite,-.51,.21,0,.66,.42,.68,.068);
    cyl(power,black,.263,.061,.42,-.51,0,24);
    for(let k=0;k<4;k++) ring(power,copper,.27,.031,.141+k*.073,-.51,0);
    for(let i=0;i<2;i++) {
      const x=.169+i*.56;
      cyl(power,black,.25,.09,.051,x);
      cyl(power,nickel,.218,.517,.34,x);
      band(power,steel,.223,.445,.345).position.x=x;
      ring(power,steel,.211,.016,.586,x);
      for(let angle of [-.785,.785]) box(power,graphite,x,.601,0,.295,.009,.017,angle);
      pad(2.28+x,.06,.426,.446);
    }
    pad(1.77,.06,.65,.66);
    const dcMark = print(675,1660,344,232,(c,w,h)=>{
      c.fillStyle='#151b24';c.fillRect(0,0,w,h);
      lettering(c,'DC',w/2,h/2,105);
    });
    chip(power,.25,-.87,.627,.397,4,dcMark,2);

    const fets=part(6,[.52,.109,1.43],[.39,.19,0],[.12,.91,1.06],[0,0,0],.13);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.723;
      box(fets,nickel,x,.039,0,.615,.062,.635);
      plate(fets,ink,x,.139,0,.603,.17,.577,.029);
      decal(fets,printWhite,x,.225,0,.53,.477,fetMark);
      pad(.52+x,1.37,.646,.677);
      for(let j=-1;j<=1;j++) {
        box(fets,steel,x+j*.155,.069,.336,.076,.106,.124);
        box(fets,steel,x+j*.155,.017,.418,.076,.034,.148);
        pad(.52+x+j*.155,1.87,.102,.188);
      }
    }
    const shunt=part(7,[-1.68,.109,1.406],[0,.152,.06],[-.46,.36,.95],[0,0,0],.19);
    box(shunt,ink,0,.065,0,1.008,.13,.453);
    decal(shunt,printWhite,0,.134,0,.628,.431,shuntMark);
    for(let side of [-1,1]){
      box(shunt,steel,side*.436,.067,0,.259,.156,.485);
      pad(-1.68+side*.436,1.406,.36,.54);
    }

    const ntc=part(8,[.068,.105,-1.735],[.27,.45,-.422],[-.16,.81,-1.03],[0,0,0],.16);
    box(ntc,ceramic,0,.134,0,.53,.268,.274);
    for(let side of [-1,1]){
      const v=side*.121;
      pad(.068+v,-1.735,.153,.32);
      const path=new T.CatmullRomCurve3([
        new T.Vector3(v,.198,0),new T.Vector3(v,.436,-.07),
        new T.Vector3(.138+v*.77,.511,-.21),new T.Vector3(.29+v*.42,.442,-.44)
      ]);
      add(ntc,new T.TubeGeometry(path,14,.034,8,false),side>0?red:graphite,[0,0,0]);
    }
    const bead=add(ntc,new T.SphereGeometry(.145,16,12),red,[.289,.442,-.467]);
    bead.scale.z=1.31;

    const terminals=part(9,[0,.106,.835],[-2.89,.263,0],[0,.39,.36],[0,0,0],.23);
    for(let s of [-1,1]) {
      const x=s*2.89;
      box(terminals,copper,x,.064,0,.654,.124,.68);
      cyl(terminals,nickel,.26,.128,.155,x,0,6);
      disk(terminals,gold,.244,.127,.22,x);
      cyl(terminals,ink,.121,.01,.222,x);
      ring(terminals,steel,.119,.013,.233,x);
      pad(x,.835,.692,.707);
    }

    // Draw conductive paths, pads, vias and silk screen in board coordinates.
    function circuit(c,w,h,inner) {
      const finish=c.createLinearGradient(0,0,w,h);
      (inner?['#703a20','#b86632','#713721']:['#124548','#09393c','#031e25']).forEach((v,i)=>finish.addColorStop(i/2,v));
      c.fillStyle=finish;c.fillRect(0,0,w,h);
      c.scale(w/width,h/depth); c.translate(width/2,depth/2);
      function via(x,z,r=.033) {
        c.fillStyle=inner?'#ffc181':'#d7ac63';
        c.beginPath(); c.arc(x,z,r,0,tau); c.fill();
        c.fillStyle='#060e13'; c.beginPath(); c.arc(x,z,r*.53,0,tau); c.fill();
      }
      function track(points,thickness=.017,light=false) {
        c.beginPath(); c.moveTo(...points[0]);
        points.slice(1).forEach(p=>c.lineTo(...p));
        c.strokeStyle=inner?'#40211d':'#031f24'; c.lineWidth=thickness+.018;c.stroke();
        c.strokeStyle=inner?'#f29954':light?'#42d9b3':'#218377';
        c.lineWidth=thickness;c.stroke();
      }
      for(let i=0;i<46;i++) {
        const a=i*tau/46;
        const u=Math.cos(a),v=Math.sin(a);
        const r=.78/Math.max(Math.abs(u),Math.abs(v));
        const m=1.09+.066*(i%4);
        const x=m*u,z=m*v;
        const tx=2.53*u,tz=1.63*v;
        track([[u*r,v*r],[x,z],[tx,z],[tx,tz]],.015,i%5===0);
        via(tx,tz,.024);
      }
      for(let i=0;i<9;i++) {
        const x=-2.32+i*.18;
        track([[x,-1.67],[x,-.717],[x+.154,-.56],[x+.154,-.39]],.026,i%2===0);
      }
      for (let s of [-1,1]) {
        for(let j=0;j<7;j++) {
          const x=s*(3.16-j*.054),z=-1.37+j*.105;
          track([[x,.461],[x,z+.284],[x-.28*s,z],[s*(2.04+j*.07),z]],.018,j===1);
          via(x-.28*s,z);
        }
        for (let i=0;i<18;i++) via(s*(.14+i*.139),1.998,.021);
        track([[2.85*s,.85],[s*2.31,1.39],[s*.54,1.39]],.22);
        track([[s*3.196,-1.65],[s*3.196,1.62]],.021,true);
      }
      for (let [x,z,w,d] of padMarks) {
        c.fillStyle=inner?'#592b20':'#092428';c.fillRect(x-w/2-.014,z-d/2-.014,w+.028,d+.028);
        c.fillStyle=inner?'#e2915d':'#b58b51';c.fillRect(x-w/2,z-d/2,w,d);
      }
      if (inner) return;
      // Solder mask relief around the copper landing pads, even with the IC lifted.
      c.lineWidth=.009;
      for(const [x,z,a,b] of padMarks) {
        c.strokeStyle='#0a141e80';c.strokeRect(x-a/2-.009,z-b/2-.009,a+.018,b+.018);
        c.fillStyle='#ffefbb85';c.fillRect(x-a/2,z-b/2,a,.009);
      }
      c.strokeStyle='#86b8ac'; c.lineWidth=.009;
      for (let [x,z,w,d] of [[0,-.13,1.74,1.74],[-1.65,.09,1.21,1.28],[2.27,0,1.82,.858],[-1.61,-.96,1.99,.55]]) {
        c.strokeRect(x-w/2,z-d/2,w,d);
      }
      c.scale(.001,.001);
      for(const [str,x,z] of [['BMS   /   8S',-1650,912],['MCU',0,-1145],['VC0',-2340,-1321],['NTC',70,-2030],['CAN',1510,-2016],['DC / DC',1820,584],['B−',-2890,1370],['P−',2890,1370],['SHUNT',-1640,1860],['AFE',-1650,71]]) {
        lettering(c,str,x,z,117,'#ccede5');
      }
    }

    const layer = print(0,0,2048,1350,(c,w,h)=>circuit(c,w,h,false));
    const copperArt = print(0,1660,580,382,(c,w,h)=>circuit(c,w,h,true));
    // Map the printed layer to the actual drilled faces, preserving through holes.
    function face(g, height, texture, style) {
      const shape = new T.Shape();
      const a=width/2-.035, b=depth/2-.035;
      shape.moveTo(-a,-b+.09); shape.lineTo(-a+.09,-b); shape.lineTo(a-.09,-b);
      shape.lineTo(a,-b+.09); shape.lineTo(a,b-.09); shape.lineTo(a-.09,b);
      shape.lineTo(-a+.09,b); shape.lineTo(-a,b-.09); shape.closePath();
      for(const [x,z,r] of holes) {
        const cut=new T.Path();
        cut.absarc(x,-z,r,0,tau,true); shape.holes.push(cut);
      }
      const geo=new T.ShapeGeometry(shape,12);
      const {uv,position}=geo.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/depth);
      add(g,geo,style,[0,height,0],[-PI/2,0,0],texture);
    }
    face(pcb,.084,layer,printWhite);
    face(plane,.016,copperArt,bright);
    face(plane,-.016,copperArt,bright);
    for (const [x,z,r] of holes) {
      disk(pcb,gold,.281,r,.088,x,z);
      ring(pcb,steel,r+.015,.019,.096,x,z);
      disk(plane,gold,.265,r,-.018,x,z);
    }
    for(let i=0; i<7; i++) {
      passive(pcb,-2.871,-1.161+i*.198,.202,.113,.084,i%3?graphite:gold);
      passive(pcb,1.095,-.54+i*.199,.216,.115,.086,i%2?nickel:gold);
    }
    for(let k=0;k<7;k++)passive(pcb,-.489+k*.155,.94,.093,.154,.068,graphite);
    return {};
  }

  function make(T, kind) {
    const kit = createKit(T);
    // Envelope only: 70.2 / 21.7 from TL030. Keep the exploded offsets illustrative.
    if(kind==='cell') kit.root.scale.y=(70.2/21.7)/(5.98/1.96);
    const extra = kind === 'cell' ? buildCell(kit) : buildBoard(kit);
    for (const item of kit.parts) kit.merge(item.group, item.id);
    extra.mount?.();
    return {root:kit.root, parts:kit.parts, atlas:kit.atlas, pose:extra.pose};
  }
  // Share the immutable mesh buffers and printed atlas between the two views.
  // Each view has independent transforms, shader uniforms and visibility.
  const stock={};
  function build(T,kind){
    const asset=stock[kind] ||= make(T,kind);
    const root=asset.root.clone();
    const parts=asset.parts.map(p=>({...p,group:root.children[asset.root.children.indexOf(p.group)],emphasis:0}));
    const sleeve=kind==='cell'?parts[11].group.children.find(g=>g.isGroup):null;
    return {root,parts,atlas:asset.atlas,pose:amount=>asset.pose?.(amount,sleeve)};
  }

  const pack=[
    ['Nắp trên','Nắp bảo vệ','Nắp che bo mạch và đầu nối. Các gân và vít trên nắp giúp nhận biết hướng của bộ pin.'],
    ['Bo BMS','Bo mạch quản lý pin','Bo nhận điện áp từng nhóm cell và tín hiệu nhiệt độ. Hai cấu hình dùng chung hình minh họa bo mạch.'],
    ['Cầu chì','Cầu chì bảo vệ','Phần tử nóng chảy giúp ngắt mạch khi dòng điện quá lớn. Mô hình không thể hiện trị số định mức.'],
    ['Dây đo','Bó dây đo điện áp','BMS đo điện thế giữa hai điểm nối liền kề để xác định điện áp từng nhóm. Đường đi của dây đã được giản lược.'],
    ['Thanh trên','Thanh nối phía trên','Thanh kim loại nối các đầu cực. Đổi cấu hình để thấy các cầu nối đơn chuyển thành các bản nối theo cặp.'],
    ['Cụm cell','Tám cell Li-ion 21700','Mỗi cell có điện áp danh định 3,6 V và dung lượng điển hình 4,2 Ah.'],
    ['Đầu dò','Cảm biến nhiệt NTC','Điện trở của đầu dò giảm khi nhiệt độ tăng. BMS dùng tín hiệu này để theo dõi nhiệt tại điểm đặt cảm biến.'],
    ['Thanh dưới','Thanh nối phía dưới','Thanh nối phân bố ở cả hai mặt. Xoay cụm pin từ dưới lên để thấy các mối nối phía đáy.'],
    ['Tản nhiệt','Tấm truyền nhiệt','Tấm đáy tiếp xúc qua lớp cách điện giúp phân bố nhiệt từ các cell. Mô hình minh họa tản nhiệt thụ động.'],
    ['Vỏ ngoài','Vỏ và đế bộ pin','Thân vỏ giữ khung và che các phần mang điện. Chọn X-Ray để quan sát chi tiết bên trong.'],
    ['Cổng điện','Đầu nối sạc và tải','Hai cổng kết nối bộ pin với bộ sạc và tải ngoài. Màu sắc dùng để phân biệt chi tiết, không quy định chân đấu nối.'],
    ['Khung giữ','Khung định vị cell','Khung cách điện giữ khoảng cách giữa các cell và đỡ các thanh nối.']
  ];
  function makePack(T,dual){
    const k=createKit(T),{part,box,plate,cyl,add,merge}=k;
    const centers=Array.from({length:8},(_,i)=>[(i%4-1.5)*1.52,i<4?.785:-.785]);
    const stamp=k.print(1064,1680,580,332,(c,w,h)=>{
      c.fillStyle='#142f46';c.fillRect(0,0,w,h);
      lettering(c,'BMS LAB',w/2,118,94,'#ddffff');
      lettering(c,dual?'4S2P   /   14.4 V':'8S1P   /   28.8 V',w/2,247,47,'#67ffdc');
    });
    const lid=part(0,[0,3.32,0],[-1.5,.12,1.16],[0,4.66,0]);
    plate(lid,graphite,0,0,0,7.27,.20,4.79,.075);
    plate(lid,ink,0,.108,0,6.91,.045,4.44,.018);
    k.decal(lid,bright,0,.138,.07,3.9,1.4,stamp);
    for(const s of [-1,1]){
      for(let i=0;i<7;i++)box(lid,nickel,s*2.64,.14,-.97+i*.31,.78,.049,.064,-.2);
      for(const z of [-1.93,1.93]){
        cyl(lid,nickel,.108,.066,.149,s*3.17,z,14);
        box(lid,ink,s*3.17,.185,z,.12,.016,.034,.74);
      }
      box(lid,mint,0,.123,s*2.16,4.16,.032,.032);
    }
    const pcb=part(1,[0,2.59,0],[.03,.28,-.13],[0,2.88,0],[0,0,0],.055);
    const fuse=part(2,[2.69,2.52,1.38],[0,.23,.03],[1.33,1.97,.49]);
    box(fuse,ink,0,.075,0,1.02,.18,.39);
    box(fuse,red,0,.245,0,.47,.206,.263);
    for(const x of [-.366,.366]){
      box(fuse,gold,x,.211,0,.254,.13,.32);
      cyl(fuse,nickel,.067,.045,.301,x,0,16);
    }
    const wire=part(3,[-3.1,2.18,0],[-.14,.188,1.01],[-1.28,1.57,-.07]);
    for(let i=0;i<(dual?5:9);i++){
      const u=i*.056;
      const pts=[[-.18+u,0,1.66],[-.23+u,.21,.97],[-.23+u,.21,-1.01],[-.16+u,.26,-1.53],[.34+u,.38,-1.86],[.94+i*.134,.59,-1.86]];
      const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
      add(wire,new T.TubeGeometry(path,24,.023,6,false),[mint,nickel,copper,ceramic,oxide][i%5],[0,0,0]);
    }
    box(wire,ceramic,.07,.044,1.68,.64,.14,.17);
    const upper=part(4,[0,2.218,0],[-1.52,.052,.785],[0,1.49,0],[0,0,0],.12);
    const lower=part(7,[0,-2.218,0],[0,-.047,.785],[0,-1.35,0],[0,0,0],.11);
    function bridge(g,a,b){
      const [x,z]=centers[a],[u,v]=centers[b];
      box(g,copper,(x+u)/2,0,(z+v)/2,Math.abs(x-u)+.34,.062,Math.abs(z-v)+.34);
    }
    if(dual){
      for(let i=0;i<4;i++){bridge(upper,i,i+4);bridge(lower,i,i+4)}
      for(let i=0;i<3;i++)bridge(i===1?lower:upper,i,i+1);
    }else{
      const route=[0,1,2,3,7,6,5,4];
      for(let i=0;i<7;i++)bridge(i%2?lower:upper,route[i],route[i+1]);
    }
    const tubes=part(5,[0,0,0],[-.76,.86,1.467],[0,0,0]);
    const grid=part(11,[0,1.91,0],[2.98,.04,1.48],[0,.77,0]);
    plate(grid,graphite,0,0,0,6.39,.16,3.46,.047,centers.map(([x,z])=>[x,z,.708]));
    centers.forEach(([x,z],i)=>{
      const sign=(i+(dual?0:Math.floor(i/4)))%2?-1:1;
      cyl(tubes,ink,.684,3.98,0,x,z,44);
      cyl(tubes,solder,.69,.984,-1.456*sign,x,z,44);
      for(const h of [-1.91,-.967,1.88])cyl(tubes,mint,.693,.033,h*sign,x,z,40);
      for(const j of [-1,1]){
        cyl(tubes,steel,.655,.107,2.028*j,x,z,36);
        cyl(tubes,black,.518,.038,2.102*j,x,z,36);
        cyl(tubes,nickel,j===sign?.326:.49,.074,2.144*j,x,z,32);
        const g=j===1?upper:lower;
        cyl(g,copper,.29,.074,0,x,z,32);
        for(const q of [-1,1])for(const t of [-1,1]){
          cyl(g,steel,.048,.018,.041*j,x+q*.093,z+t*.084,14);
          cyl(g,graphite,.021,.012,.046*j,x+q*.093,z+t*.084,12);
        }
        box(tubes,ceramic,x,1.55*j,z+.684,.195,.026,.012);
        if(j===sign)box(tubes,ceramic,x,1.55*j,z+.684,.026,.195,.012);
      }
      for(let j=0;j<7;j++)box(tubes,j===0?mint:graphite,x,(-1.15-.064*j)*sign,z+.69,.29-j*.023,.019,.013);
    });
    const ntc=part(6,[2.28,.4,1.48],[0,0,.075],[1.52,-.08,.6]);
    box(ntc,ink,0,.87,0,.063,1.74,.062);box(ntc,red,0,0,0,.29,.54,.123);box(ntc,gold,0,.15,.062,.19,.045,.014);
    const cold=part(8,[0,-2.46,0],[-2.05,.118,1.61],[0,-2.42,0]);
    plate(cold,nickel,0,0,0,6.67,.194,3.93,.053);
    plate(cold,oxide,0,.11,0,6.31,.051,3.62,.02);
    for(let i=0;i<23;i++)box(cold,steel,-3.01+.273*i,-.133,0,.083,.103,3.66);
    const shell=part(9,[0,-2.826,0],[.41,.19,2.32],[-8.65,-1.25,-.51]);
    plate(shell,graphite,0,0,0,7.23,.22,4.78,.087);
    for(const s of [-1,1]){
      box(shell,ink,0,2.99,s*2.299,7.18,5.93,.128);
      box(shell,graphite,s*3.52,2.99,0,.127,5.93,4.61);
      for(const x of [-3.49,3.49]){
        box(shell,nickel,x,3,s*2.302,.124,5.92,.175);
        cyl(shell,gold,.075,5.92,3,x*.957,s*2.072,12);
      }
      for(const y of [.29,5.82])box(shell,mint,0,y,s*2.373,6.89,.046,.026);
      for(let i=0;i<11;i++)box(shell,graphite,s*3.609,3,-1.95+i*.391,.082,5.59,.131);
    }
    add(shell,new T.PlaneGeometry(3.98,1.4),bright,[-.56,3.19,2.371],[0,0,0],stamp);
    for(let i=0;i<11;i++)box(shell,i===0?mint:graphite,-2.39+i*.211,1.44,2.38,.085,.298,.035);
    const io=part(10,[2.29,.07,2.41],[0,.465,.24],[1.29,-1.17,.45]);
    box(io,graphite,0,0,0,1.05,1.86,.18);
    for(const y of [-.426,.426]){
      box(io,y>0?gold:oxide,0,y,.118,.816,.62,.21);
      box(io,black,0,y,.24,.703,.50,.063);
      for(const x of [-.181,.181])box(io,nickel,x,y,.32,.087,.28,.12);
    }
    for(const p of k.parts)if(p.id!==1)merge(p.group,p.id);
    const original=stock.board ||= make(T,'board'),ctx=k.atlas.getContext('2d');
    ctx.drawImage(original.atlas,0,0,2048,1660,0,0,2048,1660);
    ctx.drawImage(original.atlas,0,1660,1050,388,0,1660,1050,388);
    const board=original.root.clone();
    board.scale.set(.908,.771,.87);
    board.traverse(m=>{if(m.isMesh)m.userData.id=1});
    pcb.add(board);
    return {root:k.root,parts:k.parts,atlas:k.atlas,centers};
  }
  function equipCut(T,m,isPack){
    const kit=createKit(T,true),g=new T.Group();
    let uv=[1,417,766,766];
    if(isPack){
      const ctx=m.atlas.getContext('2d');
      for(let i=187;i>0;i-=4){ctx.fillStyle=['#264055','#d78e59','#d3e7ed','#1d2e45'][Math.floor(i/4)%4];ctx.beginPath();ctx.arc(1849,1851,i,0,tau);ctx.fill()}
      uv=[1663,1665,372,372];
    }
    kit.atlas.width=kit.atlas.height=2048;
    const R=isPack?.685:.973;
    for(const [x,z] of m.centers||[[0,0]]){
      kit.disk(g,steel,R,R*.91,0,x,z);
      kit.disk(g,copper,R*.91,R*.85,0,x,z);
      kit.disk(g,bright,R*.85,0,0,x,z,uv);
    }
    const id=isPack?5:4;
    kit.merge(g,id);m.parts[id].group.add(g);
    g.visible=false;m.section=g;return m;
  }
  return {cell,board,pack,finishes,build(T,kind,dual=false){
    const asset=kind==='pack'?makePack(T,dual):build(T,kind);
    return kind==='board'?asset:equipCut(T,asset,kind==='pack');
  }};

})();
