// Interactive WebGL 3D Satellite-Draped Terrain Sandbox + Radar LOS Elevation Profile
// + Verified Ground-Level Street View Gallery & External 3D/Panorama Launchers (zero external CDN)
window.ARCSAR_VIEW3D = (function() {
  // Real-scene photo & external 3D/panorama metadata per site
  const REAL_SCENE_META = {
    hongqi_dam: {
      baiduPanoId: "09000200122105251804033582S",
      baiduPanoHeading: 355,
      baiduLabel: "打开百度 360° 街景（S101 纸金路 · 2021-05）",
      xhsKeyword: "武汉江夏 凤栖湖公园 大坝 绿道",
      biliKeyword: "武汉 江夏 凤栖湖公园 航拍",
      demNote: "采用 AWS Terrarium Z14 (~9.5 m/px) 三维地形：可见主坝顶 ~45 m vs 南侧广场 ~30 m（结构高差 ~15 m，含东侧进水塔达 18~20 m）；郑店中学西入口路高程 46.9 m 与坝顶平齐，推车零爬坡。",
      honestTake: "★ 实景与 3D 核验结论：S101 南侧 2021 街景实拍证实道路与坝脚间有高大行道树与绿化带遮挡，彻底印证「绝不站南广场、必须从郑店中学西口上西岸 U 型硬化半岛扫北侧 205 m 纯混凝土迎水坝」。注意公园 2025 年刚完成升级，建议点下方小红书/B站看最新 2025–2026 航拍，并现场实查西口限宽石墩间距 ≥60 cm。",
      photos: [
        { src: "./assets/sv/hongqi_west_school_2015.jpg", badge: "百度街景 · 2015-09", title: "西侧「郑店中学」进场路实景", cap: "与主坝顶同高（Z≈46.9 m）的西侧柏油街口，沿此路直行至尽头即公园西口，免爬东侧 +17.6% 陡坡。" },
        { src: "./assets/sv/hongqi_s101_2021.jpg", badge: "百度街景 · 2021-05", title: "南侧 S101 纸金路正北望大坝实景", cap: "可见南侧路边与坝脚之间树木茂密，完美解释为何不能站南广场扫背水坡，必须绕西岸扫北侧迎水纯混凝土坝面。" }
      ]
    },
    jiufeng_dam: {
      baiduPanoId: "09000200011604101455477642H",
      baiduPanoHeading: 75,
      baiduLabel: "打开百度 360° 街景（九峰水库堤顶路 · 2016-04）",
      xhsKeyword: "武汉 光谷 九峰水库 兰亭公园 大坝",
      biliKeyword: "武汉 九峰水库 兰亭公园 航拍",
      demNote: "Terrarium 3D 地形清晰呈现九峰水库坐落于九峰山南麓谷地（北山高达 129 m，下游兰亭公园谷底 ~50 m，坝顶 ~59 m）。",
      honestTake: "⚠️ 百度实景街景重大实锤（必看！）：站在堤顶路和东岸实拍照片清晰显示——水库北侧（迎水侧）正常蓄水位几乎齐平堤顶路面，水面以上仅露出 ~1.5~2 m 护栏与小白闸房！真正 8~10 m 的阶梯跌水落差全在南侧「兰亭公园」叠水溢洪道。因此本点位不能做大高差三维标定主战场，仅适合作为 28 分钟同城电源/小车联调练手场！",
      photos: [
        { src: "./assets/sv/jiufeng_crest_2016.jpg", badge: "百度街景 · 2016-04", title: "堤顶路主坝顶向东实拍（关键实锤！）", cap: "清晰可见左侧迎水侧库水几乎与路面齐平，水面以上仅露 ~1.5~2 m 护栏与小白闸房；双车道柏油路宽阔平直。" },
        { src: "./assets/sv/jiufeng_east_to_dam_2016.jpg", badge: "百度街景 · 2016-04", title: "东岸机位附近向西南回望主坝实拍", cap: "模拟 P0 视向回看主坝：水上可见部分极矮（主要靠闸房/护栏/对岸构筑物），右侧为开阔水面与北侧山体。" },
        { src: "./assets/sv/jiufeng_south_2016.jpg", badge: "百度街景 · 2016-04", title: "主坝南侧下游（现兰亭公园方向）实拍", cap: "坝体 8~10 m 垂直落差主要在南侧下游，现已改造为兰亭公园叠水瀑布与绿化景观（树草较多）。" }
      ]
    },
    tudishan_bowl: {
      baiduPanoId: null,
      xhsKeyword: "武汉 江夏 土地山 采石场 矿坑",
      biliKeyword: "武汉 江夏 土地山 矿坑 航拍",
      demNote: "★ 特别采用 2011–2015 年 Copernicus GLO-30 三维高程（摒弃已过时的 2000 年 SRTM 山顶旧数据）：实测清晰呈现真实环形采坑漏斗——中心坑底水潭低至 41 m，南缘平场 P0 约 45~54 m，正北多层纯白灰岩壁逐级抬升至 76 m（真实垂直高差 22~35 m）！",
      honestTake: "★ 实景核查诚实说明：百度街景采集车从未驶入 Y045 范湛线及矿坑内部（500 m 内无任何公开街景），下方展示 Z18 0.51 m/px 纯卫星特写与 Copernicus 真实 3D 采坑地形。图上可肉眼辨认南缘平场停放的 4~5 辆工程车以及西口 (114.19077) 白色岗亭/白车，务必晴天开 SUV 先空车探西口门禁与 215 m 发卡土坡！",
      photos: [
        { src: "./assets/sv/tudishan_z18_aerial.jpg", badge: "高德 Z18 · 0.51 m/px 纯卫星", title: "土地山矿坑西口、发卡矿道与南缘平场高清实景", cap: "北弯 (114.18920) 右转 175 m 林荫道 → 西口白房/车 → 180° 发卡黄土矿车坡道 → 南缘平场可见 4~5 辆停放车辆，正北即纯白裸岩台阶。" }
      ]
    }
  };

  function gcjToWgs(lat, lon) {
    const a = 6378245.0, ee = 0.00669342162296594323;
    const tlat = (x, y) => -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x))
      + (20*Math.sin(6*x*Math.PI) + 20*Math.sin(2*x*Math.PI))*2/3
      + (20*Math.sin(y*Math.PI) + 40*Math.sin(y/3*Math.PI))*2/3
      + (160*Math.sin(y/12*Math.PI) + 320*Math.sin(y*Math.PI/30))*2/3;
    const tlon = (x, y) => 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x))
      + (20*Math.sin(6*x*Math.PI) + 20*Math.sin(2*x*Math.PI))*2/3
      + (20*Math.sin(x*Math.PI) + 40*Math.sin(x/3*Math.PI))*2/3
      + (150*Math.sin(x/12*Math.PI) + 300*Math.sin(x/30*Math.PI))*2/3;
    let dLat = tlat(lon - 105.0, lat - 35.0), dLon = tlon(lon - 105.0, lat - 35.0);
    const radLat = lat / 180 * Math.PI;
    let magic = 1 - ee * Math.sin(radLat) ** 2;
    const sm = Math.sqrt(magic);
    dLat = (dLat * 180) / ((a * (1 - ee)) / (magic * sm) * Math.PI);
    dLon = (dLon * 180) / (a / sm * Math.cos(radLat) * Math.PI);
    return [lat - dLat, lon - dLon];
  }

  function googleEarthUrl(site) {
    const [wlat, wlon] = gcjToWgs(site.targetCenter[0], site.targetCenter[1]);
    const hdg = Math.round(site.azCenter || 0);
    return `https://earth.google.com/web/@${wlat.toFixed(6)},${wlon.toFixed(6)},60a,520d,35y,${hdg}h,62t,0r`;
  }

  function sampleDem(dem, lat, lon) {
    const [lat0, lat1, lon0, lon1] = dem.bounds;
    const N = dem.n;
    const fx = Math.max(0, Math.min(1, (lon - lon0) / (lon1 - lon0)));
    const fy = Math.max(0, Math.min(1, (lat1 - lat) / (lat1 - lat0)));
    const c = fx * (N - 1), r = fy * (N - 1);
    const c0 = Math.floor(c), c1 = Math.min(N - 1, c0 + 1);
    const r0 = Math.floor(r), r1 = Math.min(N - 1, r0 + 1);
    const dc = c - c0, dr = r - r0;
    const z = dem.z;
    return (1 - dc)*(1 - dr)*z[r0*N+c0] + dc*(1 - dr)*z[r0*N+c1] + (1 - dc)*dr*z[r1*N+c0] + dc*dr*z[r1*N+c1];
  }

  function haversineM(a, b) {
    const R = 6371000, dLat = (b[0]-a[0])*Math.PI/180, dLon = (b[1]-a[1])*Math.PI/180;
    const f1 = a[0]*Math.PI/180, f2 = b[0]*Math.PI/180;
    const s = Math.sin(dLat/2)**2 + Math.cos(f1)*Math.cos(f2)*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.sqrt(s));
  }

  function buildLosProfileSvg(site, dem) {
    const steps = 48;
    const p0 = site.p0, tgt = site.targetCenter;
    const totalR = Math.max(10, haversineM(p0, tgt));
    const samples = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const la = p0[0] + (tgt[0] - p0[0]) * t;
      const lo = p0[1] + (tgt[1] - p0[1]) * t;
      samples.push({ r: t * totalR, z: sampleDem(dem, la, lo) });
    }
    const zs = samples.map(p => p.z);
    const zMin = Math.min(...zs) - 3;
    const zMax = Math.max(...zs) + 5;
    const zSpan = Math.max(8, zMax - zMin);
    const W = 560, H = 190, pl = 46, pr = 18, pt = 22, pb = 30;
    const pw = W - pl - pr, ph = H - pt - pb;
    const sx = r => pl + (r / totalR) * pw;
    const sy = z => pt + (1 - (z - zMin) / zSpan) * ph;

    const polyPts = samples.map(p => `${sx(p.r).toFixed(1)},${sy(p.z).toFixed(1)}`).join(" ");
    const areaPts = `${pl},${pt+ph} ${polyPts} ${pl+pw},${pt+ph}`;
    const zP0 = samples[0].z, zTgt = samples[samples.length - 1].z;
    const dZ = zTgt - zP0;
    const elDeg = (Math.atan2(dZ, totalR) * 180 / Math.PI).toFixed(1);

    let yTicks = "";
    for (let i = 0; i <= 4; i++) {
      const zv = zMin + (zSpan * i / 4);
      const yy = sy(zv);
      yTicks += `<line x1="${pl}" y1="${yy.toFixed(1)}" x2="${pl+pw}" y2="${yy.toFixed(1)}" stroke="#1e293b" stroke-dasharray="3,4"/>
        <text x="${pl-6}" y="${(yy+3).toFixed(1)}" fill="#94a3b8" font-size="10" text-anchor="end">${zv.toFixed(0)}m</text>`;
    }
    let xTicks = "";
    for (let i = 0; i <= 4; i++) {
      const rv = totalR * i / 4;
      const xx = sx(rv);
      xTicks += `<text x="${xx.toFixed(1)}" y="${H-10}" fill="#94a3b8" font-size="10" text-anchor="middle">${Math.round(rv)}m</text>`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;background:#0a1120;border-radius:10px;border:1px solid #263449;">
      <defs>
        <linearGradient id="losFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.06"/>
        </linearGradient>
      </defs>
      ${yTicks}${xTicks}
      <polygon points="${areaPts}" fill="url(#losFill)"/>
      <polyline points="${polyPts}" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
      <line x1="${sx(0).toFixed(1)}" y1="${(sy(zP0)-5).toFixed(1)}" x2="${sx(totalR).toFixed(1)}" y2="${(sy(zTgt)-5).toFixed(1)}" stroke="#facc15" stroke-width="1.6" stroke-dasharray="5,4"/>
      <circle cx="${sx(0).toFixed(1)}" cy="${sy(zP0).toFixed(1)}" r="5" fill="#00f0ff" stroke="#fff" stroke-width="1.6"/>
      <circle cx="${sx(totalR).toFixed(1)}" cy="${sy(zTgt).toFixed(1)}" r="5" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <text x="${pl+6}" y="15" fill="#e2e8f0" font-size="11" font-weight="700">雷达视线剖面 (P0 → 目标心): R=${Math.round(totalR)}m · DEM高差 ΔZ=${dZ>=0?"+":""}${dZ.toFixed(1)}m · 仰角 ${elDeg}°</text>
      <text x="${sx(0)+8}" y="${Math.max(pt+14, sy(zP0)-9).toFixed(1)}" fill="#00f0ff" font-size="10" font-weight="800">★P0 (${zP0.toFixed(1)}m)</text>
      <text x="${sx(totalR)-8}" y="${Math.max(pt+14, sy(zTgt)-9).toFixed(1)}" fill="#fde047" font-size="10" font-weight="800" text-anchor="end">▲目标 (${zTgt.toFixed(1)}m)</text>
    </svg>`;
  }

  // ===================== PURE WEBGL 3D TEXTURED TERRAIN ENGINE =====================
  let activeCleanup = null;

  function mount3DCanvas(wrapEl, site, dem, initialState) {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
    const glCanvas = wrapEl.querySelector("#v3d-gl");
    const hudCanvas = wrapEl.querySelector("#v3d-hud");
    const gl = glCanvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
    const ctx = hudCanvas.getContext("2d");

    const state = {
      yaw: initialState.yaw,     // radians (camera azimuth around center)
      pitch: initialState.pitch, // radians (elevation above horizon)
      dist: initialState.dist,   // camera distance in normalized scene units
      exag: initialState.exag    // vertical exaggeration
    };

    const N = dem.n;
    const span = Math.max(dem.spanX, dem.spanY);
    const sxScale = dem.spanX / span; // ~1.0
    const syScale = dem.spanY / span; // ~1.0
    const zBase = dem.zMin;
    const zUnit = 1.0 / span; // meters -> scene units

    // Build static UV and index buffers + dynamic position buffer
    const verts = new Float32Array(N * N * 3);
    const uvs = new Float32Array(N * N * 2);
    const indices = new Uint16Array((N - 1) * (N - 1) * 6);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const i = r * N + c;
        uvs[i * 2] = c / (N - 1);
        uvs[i * 2 + 1] = r / (N - 1);
      }
    }
    let idx = 0;
    for (let r = 0; r < N - 1; r++) {
      for (let c = 0; c < N - 1; c++) {
        const tl = r * N + c, tr = tl + 1, bl = (r + 1) * N + c, br = bl + 1;
        indices[idx++] = tl; indices[idx++] = bl; indices[idx++] = tr;
        indices[idx++] = tr; indices[idx++] = bl; indices[idx++] = br;
      }
    }

    function updateVerts() {
      for (let r = 0; r < N; r++) {
        const y = (0.5 - r / (N - 1)) * syScale; // +Y is North
        for (let c = 0; c < N; c++) {
          const x = (c / (N - 1) - 0.5) * sxScale; // +X is East
          const z = (dem.z[r * N + c] - zBase) * zUnit * state.exag;
          const i = (r * N + c) * 3;
          verts[i] = x; verts[i + 1] = z; verts[i + 2] = -y; // WebGL: X=East, Y=Up, Z=South (-North)
        }
      }
    }
    updateVerts();

    function llToWorld(lat, lon, liftM = 3.5) {
      const [lat0, lat1, lon0, lon1] = dem.bounds;
      const fx = (lon - lon0) / (lon1 - lon0);
      const fy = (lat1 - lat) / (lat1 - lat0);
      const x = (fx - 0.5) * sxScale;
      const yNorth = (0.5 - fy) * syScale;
      const zM = sampleDem(dem, lat, lon);
      const yUp = (zM - zBase) * zUnit * state.exag + liftM * zUnit * Math.max(1, state.exag * 0.7);
      return [x, yUp, -yNorth, zM];
    }

    // Minimal 4x4 matrix math (column-major for WebGL)
    function mat4Persp(fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy / 2), nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    }
    function mat4LookAt(eye, ctr, up) {
      let zx = eye[0]-ctr[0], zy = eye[1]-ctr[1], zz = eye[2]-ctr[2];
      let zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
      let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
      let xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      return new Float32Array([
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
        -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1
      ]);
    }
    function mat4Mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
          o[c*4+r] = a[0*4+r]*b[c*4+0] + a[1*4+r]*b[c*4+1] + a[2*4+r]*b[c*4+2] + a[3*4+r]*b[c*4+3];
      return o;
    }
    function projectPt(mvp, p, W, H) {
      const x = mvp[0]*p[0] + mvp[4]*p[1] + mvp[8]*p[2] + mvp[12];
      const y = mvp[1]*p[0] + mvp[5]*p[1] + mvp[9]*p[2] + mvp[13];
      const z = mvp[2]*p[0] + mvp[6]*p[1] + mvp[10]*p[2] + mvp[14];
      const w = mvp[3]*p[0] + mvp[7]*p[1] + mvp[11]*p[2] + mvp[15];
      if (w <= 0.01) return null;
      return [(x/w * 0.5 + 0.5) * W, (0.5 - y/w * 0.5) * H, z/w];
    }

    let posBuf = null, uMvp = null, texReady = false;
    if (gl) {
      const vsSrc = `attribute vec3 aPos; attribute vec2 aUv; uniform mat4 uMvp; varying vec2 vUv; varying float vH;
        void main(){ gl_Position = uMvp * vec4(aPos, 1.0); vUv = aUv; vH = aPos.y; }`;
      const fsSrc = `precision mediump float; uniform sampler2D uTex; varying vec2 vUv; varying float vH;
        void main(){ vec4 c = texture2D(uTex, vUv); float shade = clamp(0.86 + vH * 1.4, 0.78, 1.12); gl_FragColor = vec4(c.rgb * shade, 1.0); }`;
      const compile = (type, src) => {
        const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      uMvp = gl.getUniformLocation(prog, "uMvp");

      posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
      const aUv = gl.getAttribLocation(prog, "aUv");
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([30, 41, 59, 255]));

      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        texReady = true;
        renderFrame();
      };
      img.src = dem.tex;
      gl.enable(gl.DEPTH_TEST);
    }

    function resize() {
      const rect = wrapEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(320, Math.round(rect.width)), H = Math.max(260, Math.round(rect.height));
      glCanvas.width = W * dpr; glCanvas.height = H * dpr;
      hudCanvas.width = W * dpr; hudCanvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }

    function drawTag(x, y, text, bg, border, color) {
      ctx.font = "700 11px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      const tw = ctx.measureText(text).width;
      const bw = tw + 14, bh = 21;
      const rx = x - bw / 2, ry = y - bh - 8;
      ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(rx, ry, bw, bh, 6) : ctx.rect(rx, ry, bw, bh);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text, x, ry + bh / 2);
    }

    function renderFrame() {
      const rect = wrapEl.getBoundingClientRect();
      const W = Math.max(320, Math.round(rect.width)), H = Math.max(260, Math.round(rect.height));
      const midZ = (dem.zMax - dem.zMin) * 0.35 * zUnit * state.exag;
      const ctr = [0, midZ, 0];
      const eye = [
        Math.sin(state.yaw) * Math.cos(state.pitch) * state.dist,
        midZ + Math.sin(state.pitch) * state.dist,
        Math.cos(state.yaw) * Math.cos(state.pitch) * state.dist
      ];
      const proj = mat4Persp(44 * Math.PI / 180, W / H, 0.05, 20.0);
      const view = mat4LookAt(eye, ctr, [0, 1, 0]);
      const mvp = mat4Mul(proj, view);

      if (gl) {
        gl.clearColor(0.035, 0.055, 0.11, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(uMvp, false, mvp);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      // Draw crisp 3D HUD overlays (radar rays, P0/CR1/CR2/Parking pins, paths, north arrow)
      ctx.clearRect(0, 0, W, H);
      const p0W = llToWorld(site.p0[0], site.p0[1], 4.5);
      const p0G = llToWorld(site.p0[0], site.p0[1], 0.5);
      const pkW = llToWorld(site.parking[0], site.parking[1], 3.0);
      const c1W = llToWorld(site.cr1[0], site.cr1[1], 3.5);
      const c2W = llToWorld(site.cr2[0], site.cr2[1], 3.5);
      const tgW = llToWorld(site.targetCenter[0], site.targetCenter[1], 2.5);

      // Draw draped access/push paths on 3D surface
      const draw3DPath = (pts, color, dash) => {
        if (!pts || pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = 2.6;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        let started = false;
        pts.forEach(pt => {
          const w = llToWorld(pt[0], pt[1], 2.0);
          const pr = projectPt(mvp, w, W, H);
          if (pr) {
            if (!started) { ctx.moveTo(pr[0], pr[1]); started = true; }
            else ctx.lineTo(pr[0], pr[1]);
          }
        });
        ctx.stroke();
        ctx.restore();
      };
      if (site.carAccessPath) draw3DPath(site.carAccessPath, site.unpavedAccess ? "#f97316" : "#4ade80", site.unpavedAccess ? [6,5] : null);
      if (site.cartPushPath) draw3DPath(site.cartPushPath, "#38bdf8", [6,5]);

      // Draw 3D radar sightline rays from P0 to CR1, CR2, Target
      const p0S = projectPt(mvp, p0W, W, H);
      const p0GS = projectPt(mvp, p0G, W, H);
      const c1S = projectPt(mvp, c1W, W, H);
      const c2S = projectPt(mvp, c2W, W, H);
      const tgS = projectPt(mvp, tgW, W, H);
      const pkS = projectPt(mvp, pkW, W, H);

      if (p0S && c1S && c2S) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 240, 255, 0.14)";
        ctx.beginPath(); ctx.moveTo(p0S[0], p0S[1]); ctx.lineTo(c1S[0], c1S[1]); ctx.lineTo(c2S[0], c2S[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#00f0ff"; ctx.lineWidth = 1.8; ctx.setLineDash([5,4]);
        [c1S, c2S, tgS].forEach(pt => { if (!pt) return; ctx.beginPath(); ctx.moveTo(p0S[0], p0S[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke(); });
        ctx.restore();
      }

      // Draw vertical mast + dots + labels
      const drawPin = (scr, groundScr, fill, stroke, lbl, bg, txtCol) => {
        if (!scr) return;
        if (groundScr) {
          ctx.strokeStyle = fill; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(groundScr[0], groundScr[1]); ctx.lineTo(scr[0], scr[1]); ctx.stroke();
        }
        ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(scr[0], scr[1], 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawTag(scr[0], scr[1], lbl, bg, fill, txtCol);
      };
      drawPin(pkS, null, "#4ade80", "#052e16", `🚗 停车 (${pkW[3].toFixed(0)}m)`, "rgba(5,46,22,0.92)", "#bbf7d0");
      drawPin(c1S, null, "#facc15", "#000", `▲ CR1 (${c1W[3].toFixed(0)}m)`, "rgba(30,27,75,0.92)", "#fef08a");
      drawPin(c2S, null, "#facc15", "#000", `▲ CR2 (${c2W[3].toFixed(0)}m)`, "rgba(30,27,75,0.92)", "#fef08a");
      drawPin(p0S, p0GS, "#00f0ff", "#fff", `★ P0 雷达 (${p0W[3].toFixed(0)}m)`, "rgba(8,47,73,0.95)", "#e0f2fe");

      // North indicator compass in top-left of 3D canvas
      const nPt = projectPt(mvp, [0, midZ, -0.58], W, H);
      const cPt = projectPt(mvp, [0, midZ, 0], W, H);
      if (nPt && cPt) {
        const ang = Math.atan2(nPt[1] - cPt[1], nPt[0] - cPt[0]);
        ctx.save();
        ctx.translate(42, 42);
        ctx.fillStyle = "rgba(15,23,42,0.82)"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = "#f87171";
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-5, 2); ctx.lineTo(5, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-4, 2); ctx.lineTo(4, 2); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#fca5a5"; ctx.font = "800 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("N", 42, 14);
      }

      if (!texReady) {
        ctx.fillStyle = "rgba(15,23,42,0.75)";
        ctx.fillRect(W/2 - 90, H/2 - 16, 180, 32);
        ctx.fillStyle = "#7dd3fc"; ctx.font = "700 12px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("加载 3D 卫星贴图中...", W/2, H/2 + 4);
      }
    }

    // Orbit drag & wheel zoom controls
    let dragging = false, lx = 0, ly = 0;
    const onDown = e => {
      dragging = true;
      const pt = e.touches ? e.touches[0] : e;
      lx = pt.clientX; ly = pt.clientY;
    };
    const onMove = e => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - lx, dy = pt.clientY - ly;
      lx = pt.clientX; ly = pt.clientY;
      state.yaw -= dx * 0.0085;
      state.pitch = Math.max(0.14, Math.min(1.48, state.pitch + dy * 0.0075));
      renderFrame();
    };
    const onUp = () => { dragging = false; };
    const onWheel = e => {
      e.preventDefault();
      state.dist = Math.max(0.65, Math.min(2.8, state.dist + e.deltaY * 0.0012));
      renderFrame();
    };

    hudCanvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    hudCanvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
    hudCanvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", () => { resize(); renderFrame(); });

    resize();
    renderFrame();

    const api = {
      setExag(v) {
        state.exag = v;
        updateVerts();
        if (gl && posBuf) {
          gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
        }
        renderFrame();
      },
      setCamera(yaw, pitch, dist) {
        state.yaw = yaw; state.pitch = pitch; state.dist = dist;
        renderFrame();
      }
    };
    activeCleanup = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
    return api;
  }

  function renderView3D(rootEl, site) {
    const demAll = window.ARCSAR_DEM3D || {};
    const dem = demAll[site.id];
    if (!dem) {
      rootEl.innerHTML = `<div class="card"><div class="card-body">暂无本场地 3D 数据。</div></div>`;
      return;
    }
    const meta = REAL_SCENE_META[site.id] || {
      baiduPanoId: null,
      xhsKeyword: `武汉 ${site.shortName} 大坝`,
      biliKeyword: `武汉 ${site.shortName} 航拍`,
      demNote: `采用 ${dem.source} 真实三维数字高程网格（区域高程 ${dem.zMin}~${dem.zMax} m，跨度 ${dem.spanX}×${dem.spanY} m）叠合高德 Z17 高清卫星影像。`,
      honestTake: "提示：30 m / 9.5 m 级卫星 DEM 会平滑薄堤坝与近几年新开挖工程细节，下场前请结合 3D 地形、Google Earth 倾斜视图与现场实拍综合确认。",
      photos: []
    };

    // Smart initial camera facing from behind P0 toward target!
    const azRad = ((site.azCenter || 0) * Math.PI) / 180;
    const camYawBehindP0 = azRad + Math.PI; // camera sits behind P0 looking along azCenter
    const gEarth = googleEarthUrl(site);
    const baiduUrl = meta.baiduPanoId
      ? `https://map.baidu.com/?panoid=${meta.baiduPanoId}&heading=${meta.baiduPanoHeading || 0}&pitch=2&l=18`
      : null;
    const xhsUrl = `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(meta.xhsKeyword)}`;
    const biliUrl = `https://search.bilibili.com/all?keyword=${encodeURIComponent(meta.biliKeyword)}`;

    const photosHtml = meta.photos && meta.photos.length
      ? `<div class="v3d-photo-grid">
          ${meta.photos.map(ph => `
            <figure class="v3d-photo-card">
              <div class="v3d-photo-imgwrap">
                <img src="${ph.src}" alt="${ph.title}" loading="lazy" />
                <span class="v3d-photo-badge">${ph.badge}</span>
              </div>
              <figcaption>
                <div class="v3d-photo-title">${ph.title}</div>
                <div class="v3d-photo-cap">${ph.cap}</div>
              </figcaption>
            </figure>
          `).join("")}
        </div>`
      : `<div class="v3d-empty-sv">
          <strong>📍 百度/腾讯街景未覆盖本水库内部路面</strong>（偏远水库或景区内道路采集车未驶入）。<br/>
          可直接拖动上方 <strong>交互式 3D 卫星地形模型</strong>，或点击右侧按钮一键跳转 <strong>Google Earth 3D</strong> / <strong>B站与小红书最新无人机航拍</strong> 核实最新现场实景！
        </div>`;

    rootEl.innerHTML = `
      <div class="v3d-hero">
        <div>
          <div class="v3d-kicker">🏔️ 真实 3D DEM 卫星贴图立体模型 + 雷达视线剖面 + 地面实景核验</div>
          <h2 class="v3d-title">${site.code} ${site.name}</h2>
          <div class="v3d-sub">数据来源：<strong>${dem.source}</strong> · 覆盖范围 ${dem.spanX}×${dem.spanY} m · 区域高程 <strong>${dem.zMin}~${dem.zMax} m (ΔZ=${(dem.zMax-dem.zMin).toFixed(1)} m)</strong></div>
        </div>
        <div class="v3d-ext-links">
          ${baiduUrl ? `<a class="btn-mini" style="background:rgba(56,189,248,0.22);border-color:#38bdf8;color:#bae6fd;" href="${baiduUrl}" target="_blank" rel="noopener">🗺️ ${meta.baiduLabel}</a>` : ""}
          <a class="btn-mini" style="background:rgba(16,185,129,0.2);border-color:#10b981;color:#6ee7b7;" href="${gEarth}" target="_blank" rel="noopener">🌍 Google Earth 3D 倾斜视图</a>
          <a class="btn-mini" style="background:rgba(244,63,94,0.18);border-color:#fb7185;color:#fecdd3;" href="${xhsUrl}" target="_blank" rel="noopener">📱 小红书最新实拍</a>
          <a class="btn-mini" style="background:rgba(59,130,246,0.18);border-color:#60a5fa;color:#bfdbfe;" href="${biliUrl}" target="_blank" rel="noopener">🚁 B站无人机航拍</a>
        </div>
      </div>

      <div class="v3d-alert ${site.id === 'jiufeng_dam' ? 'warn' : 'info'}">
        ${meta.honestTake}
      </div>

      <div class="v3d-main-grid">
        <div class="card v3d-canvas-card">
          <div class="card-head">
            <span>🎮 交互式 3D 卫星地形沙盘（鼠标左键拖拽 360° 旋转俯仰 · 滚轮缩放）</span>
            <div class="v3d-ctrl-bar">
              <button class="btn-mini" id="v3d-cam-drone">🛰️ 无人机斜视</button>
              <button class="btn-mini" id="v3d-cam-p0">📡 P0 雷达视角</button>
              <button class="btn-mini" id="v3d-cam-top">🗺️ 立体俯瞰</button>
              <label class="v3d-exag-lbl">高程夸张 <strong id="v3d-exag-val">1.8×</strong>
                <input type="range" id="v3d-exag" min="1.0" max="3.5" step="0.1" value="1.8" />
              </label>
            </div>
          </div>
          <div class="v3d-stage" id="v3d-stage">
            <canvas id="v3d-gl"></canvas>
            <canvas id="v3d-hud"></canvas>
          </div>
        </div>

        <div class="v3d-side-col">
          <div class="card">
            <div class="card-head"><span>📐 雷达视线高程剖面（P0 ➔ 目标中心）</span></div>
            <div class="card-body">
              ${buildLosProfileSvg(site, dem)}
              <div class="v3d-dem-note">${meta.demNote}</div>
            </div>
          </div>
          <div class="card">
            <div class="card-head"><span>🔎 3D 高程与雷达几何速查</span></div>
            <div class="card-body v3d-kv-grid">
              <div><span>目标名义高差</span><strong>${site.deltaZ}</strong></div>
              <div><span>主视斜距 R0</span><strong>${site.r0} m</strong></div>
              <div><span>主视方位角</span><strong>${site.azCenter}° (±${site.azHalf}°)</strong></div>
              <div><span>首站 3 档俯仰</span><strong>${site.pitchSOP.split("（")[0]}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <div class="card-head">
          <span>📷 地面实景图与高清航拍核验（${site.code} ${site.shortName}）</span>
          <span style="font-size:11px;color:#94a3b8;">所有街景图均已核对拍摄年份与朝向，绝不拿旧图冒充现状</span>
        </div>
        <div class="card-body">
          ${photosHtml}
        </div>
      </div>
    `;

    const stage = rootEl.querySelector("#v3d-stage");
    const engine = mount3DCanvas(stage, site, dem, {
      yaw: camYawBehindP0 + 0.55,
      pitch: 0.46,
      dist: 1.48,
      exag: 1.8
    });

    rootEl.querySelector("#v3d-exag").addEventListener("input", e => {
      const v = parseFloat(e.target.value);
      rootEl.querySelector("#v3d-exag-val").textContent = v.toFixed(1) + "×";
      engine.setExag(v);
    });
    rootEl.querySelector("#v3d-cam-drone").addEventListener("click", () => engine.setCamera(camYawBehindP0 + 0.55, 0.46, 1.48));
    rootEl.querySelector("#v3d-cam-p0").addEventListener("click", () => engine.setCamera(camYawBehindP0, 0.24, 1.12));
    rootEl.querySelector("#v3d-cam-top").addEventListener("click", () => engine.setCamera(0, 1.25, 1.55));
  }

  return { renderView3D };
})();
