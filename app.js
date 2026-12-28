(function() {
  const DATA = window.ARCSAR_DATA;
  const PROTO = window.ARCSAR_PROTOCOLS;
  const EXP = window.ARCSAR_EXPORTER;
  const ORIGIN = DATA.origin;
  const SITES = DATA.sites;

  const STORAGE_KEY = "wuhan_arcsar_workbench_v2";

  // ===================== GEO & URL HELPERS =====================
  function transformLat(x, y) {
    let r = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x));
    r += (20*Math.sin(6*x*Math.PI) + 20*Math.sin(2*x*Math.PI))*2/3;
    r += (20*Math.sin(y*Math.PI) + 40*Math.sin(y/3*Math.PI))*2/3;
    r += (160*Math.sin(y/12*Math.PI) + 320*Math.sin(y*Math.PI/30))*2/3;
    return r;
  }
  function transformLon(x, y) {
    let r = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x));
    r += (20*Math.sin(6*x*Math.PI) + 20*Math.sin(2*x*Math.PI))*2/3;
    r += (20*Math.sin(x*Math.PI) + 40*Math.sin(x/3*Math.PI))*2/3;
    r += (150*Math.sin(x/12*Math.PI) + 300*Math.sin(x/30*Math.PI))*2/3;
    return r;
  }
  function gcjToWgs(lat, lon) {
    const a = 6378245.0, ee = 0.00669342162296594323;
    let dLat = transformLat(lon - 105.0, lat - 35.0);
    let dLon = transformLon(lon - 105.0, lat - 35.0);
    const radLat = lat / 180.0 * Math.PI;
    let magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * Math.PI);
    dLon = (dLon * 180.0) / (a / sqrtMagic * Math.cos(radLat) * Math.PI);
    return [lat - dLat, lon - dLon];
  }
  function destPoint(lat, lon, distM, brngDeg) {
    const R = 6371000, d = distM / R, br = brngDeg * Math.PI / 180;
    const f1 = lat * Math.PI / 180, l1 = lon * Math.PI / 180;
    const f2 = Math.asin(Math.sin(f1)*Math.cos(d) + Math.cos(f1)*Math.sin(d)*Math.cos(br));
    const l2 = l1 + Math.atan2(Math.sin(br)*Math.sin(d)*Math.cos(f1), Math.cos(d) - Math.sin(f1)*Math.sin(f2));
    return [f2 * 180 / Math.PI, l2 * 180 / Math.PI];
  }
  function haversineM(a, b) {
    const R = 6371000, dLat = (b[0]-a[0])*Math.PI/180, dLon = (b[1]-a[1])*Math.PI/180;
    const f1 = a[0]*Math.PI/180, f2 = b[0]*Math.PI/180;
    const s = Math.sin(dLat/2)**2 + Math.cos(f1)*Math.cos(f2)*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.sqrt(s));
  }
  function amapNavUrl(s) {
    const dst = s.navTarget || s.parking;
    const lbl = s.navTargetLabel || (s.shortName + "停车位");
    return `https://uri.amap.com/navigation?from=${ORIGIN.gcj[1]},${ORIGIN.gcj[0]},${encodeURIComponent(ORIGIN.name)}&to=${dst[1]},${dst[0]},${encodeURIComponent(lbl)}&mode=car&policy=1&src=arcsar_wuhan&coordinate=gaode&callnative=1`;
  }
  function escHtml(v) {
    return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function nowHMS() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  function todayISO() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }
  function copyText(txt, okMsg) {
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast(okMsg || "已复制"));
    else {
      const ta = document.createElement("textarea"); ta.value = txt;
      document.body.appendChild(ta); ta.select(); document.execCommand("copy");
      document.body.removeChild(ta); toast(okMsg || "已复制");
    }
  }

  // ===================== PERSISTENT LOCALSTORAGE STATE =====================
  function buildDefaultLog(siteId) {
    const s = SITES.find(x => x.id === siteId) || SITES[0];
    const p = PROTO.SITES[siteId];
    const m = p.defaultMeta;
    return {
      crMode: "std", // "std" (9.0mm) | "short" (6.0mm)
      updatedAt: "",
      meta: {
        date: todayISO(),
        weather: "晴 / 干地 / 微风",
        operators: "A: ___ / B: ___",
        supportMode: m.supportMode,
        H0: m.H0,
        holePitch: m.holePitch,
        baseWidth: m.baseWidth,
        p0Coord: `${s.p0[1].toFixed(5)}, ${s.p0[0].toFixed(5)}`,
        cr2L0: m.cr2L0,
        cr2Dir: m.cr2Dir,
        cr1R: m.cr1R, cr1DH: m.cr1DH, cr1Elev: m.cr1Elev,
        cr2R: m.cr2R, cr2DH: m.cr2DH, cr2Elev: m.cr2Elev
      },
      rows: p.steps.map(st => ({
        no: st.no,
        mod: st.mod,
        code: st.code,
        action: st.action,
        pos: st.pos,
        height: st.height,
        pitch: st.pitch,
        crKey: st.crKey,
        frames: st.frames,
        isH: st.isH,
        isChalk: st.isChalk,
        done: false,
        startTime: "",
        endTime: "",
        crActual: "",
        measH: "",
        mark: st.markDef || "",
        note: ""
      })),
      chalk: p.chalkRows.map(c => ({ ...c }))
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          parsed.logs = parsed.logs || {};
          parsed.checklists = parsed.checklists || {};
          parsed.customItems = parsed.customItems || [];
          parsed.rulesAck = parsed.rulesAck || {};
          return parsed;
        }
      }
    } catch (e) {}
    return { logs: {}, checklists: {}, customItems: [], rulesAck: {} };
  }

  const STORE = loadStore();
  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(STORE));
    } catch (e) {}
  }

  function getLog(siteId) {
    if (!STORE.logs[siteId]) {
      STORE.logs[siteId] = buildDefaultLog(siteId);
      saveStore();
    }
    return STORE.logs[siteId];
  }
  function getChecklistState(siteId) {
    if (!STORE.checklists[siteId]) STORE.checklists[siteId] = {};
    return STORE.checklists[siteId];
  }

  // Resolve dynamic CR2 target label based on mode ("std" vs "short") and platform ("cart" vs "tripod")
  function resolveCrTarget(siteId, log, row) {
    const p = PROTO.SITES[siteId];
    const sched = PROTO.CR2_SCHEDULES[p.mode][log.crMode || "std"];
    if (row.crKey === "init") return { isTurn: false, val: 0, text: "0.00 (预紧初值)" };
    if (row.crKey && sched[row.crKey] != null) {
      const idxNum = row.crKey.slice(1);
      const val = Number(sched[row.crKey]).toFixed(2);
      const delta = sched["d" + idxNum];
      return { isTurn: true, val, text: `★拧${idxNum}: ${val} (${delta})` };
    }
    // Carry forward last milestone value for clarity
    let lastVal = "0.00";
    for (const r of log.rows) {
      if (r.no === row.no) break;
      if (r.crKey && sched[r.crKey] != null) lastVal = Number(sched[r.crKey]).toFixed(2);
    }
    return { isTurn: false, val: lastVal, text: `保持 ${lastVal} (免跑)` };
  }

  // Compute Chalk Ground Truth table live
  function computeChalkRows(log) {
    const L = parseFloat(log.meta.baseWidth) || 80;
    let prevX = null, prevYmid = null;
    return log.chalk.map(c => {
      if (c.isOrigin) {
        prevX = 0; prevYmid = 0;
        return { ...c, B: "0.00", stepB: "0.00", yaw: "0.00", gateText: "原点基准", gateLevel: "safe" };
      }
      const dx = parseFloat(c.dxR), dyR = parseFloat(c.dyR), dyL = parseFloat(c.dyL);
      const hasAll = !Number.isNaN(dx) && !Number.isNaN(dyR) && !Number.isNaN(dyL);
      if (!hasAll) {
        return { ...c, B: "", stepB: "", yaw: "", gateText: "待填尺量", gateLevel: "idle" };
      }
      const yMid = (dyR + dyL) / 2;
      const B = Math.hypot(dx, yMid);
      const stepB = (prevX !== null) ? Math.hypot(dx - prevX, yMid - prevYmid) : B;
      const sinArg = Math.max(-1, Math.min(1, (dyR - dyL) / L));
      const yaw = Math.asin(sinArg) * 180 / Math.PI;
      prevX = dx; prevYmid = yMid;
      let gateText = "SAFE (≤35cm)", gateLevel = "safe";
      if (B > 50) { gateText = "SUPERCRITICAL (>50cm)"; gateLevel = "bad"; }
      else if (B > 35) { gateText = "CAUTION (35~50cm)"; gateLevel = "warn"; }
      return {
        ...c,
        B: B.toFixed(2),
        stepB: stepB.toFixed(2),
        yaw: yaw.toFixed(2),
        gateText,
        gateLevel
      };
    });
  }

  // ===================== APP STATE =====================
  let activeSite = SITES[0];
  let activeView = "map"; // "map" | "protocol" | "logbook" | "checklist"
  let curP0 = [...activeSite.p0];
  let curAz = activeSite.azCenter;
  let curHalf = activeSite.azHalf;
  let curRmax = activeSite.rMax;
  let showAllRoutes = false;
  let dragP0Enabled = false;
  let measureMode = false;
  let measurePts = [];
  let equipFilterNeeded = false;
  let sidebarFilter = "all"; // "all" | "dam" | "slope" | "cart"

  // 90s Wheel Relaxation Timer state
  let timerSec = 90;
  let timerRunning = false;
  let timerHandle = null;

  function beepDone() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [880, 1175].forEach((freq, idx) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "sine"; osc.frequency.value = freq;
        g.gain.setValueAtTime(0.14, ctx.currentTime + idx * 0.2);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.2 + 0.25);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.2);
        osc.stop(ctx.currentTime + idx * 0.2 + 0.26);
      });
    } catch (e) {}
  }

  function updateTimerUI() {
    const dig = document.getElementById("timer-digits");
    const box = document.getElementById("timer-widget");
    const btn = document.getElementById("btn-timer-toggle");
    if (!dig || !box || !btn) return;
    const m = Math.floor(timerSec / 60), s = timerSec % 60;
    dig.textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
    box.classList.toggle("running", timerRunning && timerSec > 0);
    box.classList.toggle("done", timerSec === 0);
    btn.textContent = timerRunning ? "⏸ 暂停" : (timerSec === 0 ? "✓ 已稳" : "▶ 开始90s");
  }

  function toggleTimer() {
    if (timerSec === 0) timerSec = 90;
    timerRunning = !timerRunning;
    clearInterval(timerHandle);
    if (timerRunning) {
      timerHandle = setInterval(() => {
        timerSec = Math.max(0, timerSec - 1);
        if (timerSec === 0) {
          timerRunning = false;
          clearInterval(timerHandle);
          beepDone();
          toast("✅ 90 秒锁刹静置完成！轮胎与底座已稳定，可开始采有效帧");
        }
        updateTimerUI();
      }, 1000);
    }
    updateTimerUI();
  }
  function resetTimer() {
    timerRunning = false;
    clearInterval(timerHandle);
    timerSec = 90;
    updateTimerUI();
  }

  // ===================== MAP ENGINE (AMAP NATIVE GCJ-02) =====================
  const map = L.map("map", {
    center: [30.52, 114.42], zoom: 10, minZoom: 8, maxZoom: 19, zoomControl: false
  });
  L.control.zoom({ position: "bottomleft" }).addTo(map);
  L.control.scale({ position: "bottomleft", imperial: false }).addTo(map);

  const lyrSat = L.tileLayer("https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}", {
    subdomains: ["1","2","3","4"], maxZoom: 19, maxNativeZoom: 18, attribution: "高德卫星影像 (GCJ-02)"
  });
  const lyrRoadLbl = L.tileLayer("https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}", {
    subdomains: ["1","2","3","4"], maxZoom: 19, maxNativeZoom: 18, opacity: 0.92
  });
  const lyrVec = L.tileLayer("https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}", {
    subdomains: ["1","2","3","4"], maxZoom: 19, maxNativeZoom: 18, attribution: "高德电子地图 (GCJ-02)"
  });

  function setBasemap(mode) {
    [lyrSat, lyrRoadLbl, lyrVec].forEach(l => { if (map.hasLayer(l)) map.removeLayer(l); });
    if (mode === "sat_lbl") { lyrSat.addTo(map); lyrRoadLbl.addTo(map); }
    else if (mode === "sat_pure") { lyrSat.addTo(map); }
    else { lyrVec.addTo(map); }
    document.querySelectorAll(".tbtn[data-base]").forEach(b => b.classList.toggle("active", b.dataset.base === mode));
  }
  setBasemap("sat_lbl");
  document.querySelectorAll(".tbtn[data-base]").forEach(b => b.addEventListener("click", () => setBasemap(b.dataset.base)));

  const grpOrigin = L.layerGroup().addTo(map);
  const grpOverviewPins = L.layerGroup().addTo(map);
  const grpRoutes = L.layerGroup().addTo(map);
  const grpZones = L.layerGroup().addTo(map);
  const grpFov = L.layerGroup().addTo(map);
  const grpDeploy = L.layerGroup().addTo(map);
  const grpElim = L.layerGroup();
  const grpMeasure = L.layerGroup().addTo(map);

  L.marker(ORIGIN.gcj, {
    icon: L.divIcon({ className: "", html: `<div class="whu-pin">★ 起点：武大信息学部</div>`, iconSize: [148, 26], iconAnchor: [74, 13] }),
    zIndexOffset: 900
  }).bindPopup(`<b>★ 出发基准点：${ORIGIN.name}</b><br/>${ORIGIN.addr}<br/>高德 GCJ-02: <code>${ORIGIN.gcj[1]},${ORIGIN.gcj[0]}</code>`).addTo(grpOrigin);

  DATA.eliminated.forEach(e => {
    L.marker(e.pos, {
      icon: L.divIcon({
        className: "",
        html: `<div style="width:22px;height:22px;border-radius:50%;background:#dc2626;border:2px solid #fff;color:#fff;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.6);">×</div>`,
        iconSize: [22, 22], iconAnchor: [11, 11]
      })
    }).bindPopup(`<b style="color:#fca5a5;">× 已淘汰：${e.name}</b><br/>${e.reason}`).addTo(grpElim);
  });

  SITES.forEach(s => {
    const mk = L.marker(s.p0, {
      icon: L.divIcon({
        className: "",
        html: `<div class="pin-badge" style="width:32px;height:32px;background:${s.color};">${s.code}</div>`,
        iconSize: [32, 32], iconAnchor: [16, 16]
      }),
      zIndexOffset: 500
    });
    mk.bindTooltip(`${s.code} ${s.shortName} · 🚗 ${s.driveKm} km (${s.driveMin} min)`, { direction: "top", offset: [0, -14] });
    mk.on("click", () => selectSite(s.id, "route"));
    mk.addTo(grpOverviewPins);
  });

  function renderRoutes() {
    grpRoutes.clearLayers();
    if (!document.getElementById("chk-route").checked) return;
    const list = showAllRoutes ? SITES : [activeSite];
    list.forEach(s => {
      const isAct = s.id === activeSite.id;
      L.polyline(s.routePath, { color: "#020617", weight: isAct ? 8 : 5, opacity: isAct ? 0.65 : 0.35 }).addTo(grpRoutes);
      const line = L.polyline(s.routePath, {
        color: s.color, weight: isAct ? 4.5 : 2.6, opacity: isAct ? 0.96 : 0.65,
        dashArray: isAct ? null : "6,6"
      }).addTo(grpRoutes);
      if (isAct) {
        const mid = s.routePath[Math.floor(s.routePath.length * 0.52)];
        L.marker(mid, {
          interactive: false,
          icon: L.divIcon({
            className: "",
            html: `<div class="route-pill">🚗 ${s.driveKm} km · 约 ${s.driveMin} 分钟</div>`,
            iconSize: [168, 28], iconAnchor: [84, 14]
          }),
          zIndexOffset: 750
        }).addTo(grpRoutes);
      } else {
        line.on("click", () => selectSite(s.id, "route"));
      }
    });
  }

  function updateLiveReadout() {
    const dTgt = Math.round(haversineM(curP0, activeSite.targetCenter));
    const dCr2 = Math.round(haversineM(curP0, activeSite.cr2));
    const bMax = (0.72 * dTgt * (2.7 * Math.PI / 180)).toFixed(1);
    const wAz  = (dTgt * (2.7 * Math.PI / 180)).toFixed(1);
    const wgs = gcjToWgs(curP0[0], curP0[1]);
    document.getElementById("rp-live").innerHTML =
      `P0 高德: <b>${curP0[1].toFixed(5)}, ${curP0[0].toFixed(5)}</b><br/>` +
      `P0 WGS84: ${wgs[1].toFixed(5)}, ${wgs[0].toFixed(5)}<br/>` +
      `至目标心: <b>${dTgt} m</b> | 至CR2: <b>${dCr2} m</b><br/>` +
      `免重标半径 B_max≈<b>${bMax} m</b> | 方位宽≈<b>${wAz} m</b>`;
  }

  function renderFov() {
    grpFov.clearLayers();
    updateLiveReadout();
    if (!document.getElementById("chk-fov").checked) return;
    if (map.getZoom() < 14) return;
    const az1 = curAz - curHalf, az2 = curAz + curHalf;
    const pts = [curP0];
    for (let i = 0; i <= 60; i++) pts.push(destPoint(curP0[0], curP0[1], curRmax, az1 + (az2 - az1) * i / 60));
    L.polygon(pts, { color: "#00f0ff", weight: 1.8, dashArray: "6,5", fillColor: "#00f0ff", fillOpacity: 0.11, interactive: false }).addTo(grpFov);

    const step = curRmax <= 280 ? 80 : (curRmax <= 400 ? 100 : (curRmax <= 550 ? 150 : 200));
    for (let rm = step; rm <= curRmax; rm += step) {
      const arcPts = [];
      for (let i = 0; i <= 48; i++) arcPts.push(destPoint(curP0[0], curP0[1], rm, az1 + (az2 - az1) * i / 48));
      L.polyline(arcPts, { color: "#38bdf8", weight: 1.5, dashArray: "3,5", opacity: 0.9, interactive: false }).addTo(grpFov);
      const tagPt = destPoint(curP0[0], curP0[1], rm, az2 + 2);
      L.marker(tagPt, {
        interactive: false,
        icon: L.divIcon({
          className: "",
          html: `<div style="color:#38bdf8;font-size:11px;font-weight:800;text-shadow:0 0 4px #000,0 0 4px #000;white-space:nowrap;">R=${rm}m</div>`,
          iconSize: [52, 16], iconAnchor: [0, 8]
        })
      }).addTo(grpFov);
    }
  }

  function renderDeploy() {
    grpDeploy.clearLayers();
    if (!document.getElementById("chk-deploy").checked) return;
    if (map.getZoom() < 14) return;
    const s = activeSite;

    if (s.carAccessPath) {
      if (s.unpavedAccess) {
        L.polyline(s.carAccessPath, { color: "#020617", weight: 7, opacity: 0.72 }).addTo(grpDeploy);
        L.polyline(s.carAccessPath, { color: "#f97316", weight: 4, dashArray: "8,7", opacity: 0.96 })
          .bindPopup(`<b>${s.unpavedLabel || "未铺装矿车便道"}</b><br/>橙色虚线为非柏油进场段（175 m 林荫修复便道 + 215 m 土黄色发卡矿车坡道），建议 SUV 晴天空车先行踩点，切勿冒充公路盲闯！`).addTo(grpDeploy);
      } else {
        L.polyline(s.carAccessPath, { color: "#4ade80", weight: 3.5, opacity: 0.92 }).addTo(grpDeploy);
      }
    }
    if (s.cartPushPath) {
      L.polyline(s.cartPushPath, { color: "#020617", weight: 6.5, opacity: 0.65 }).addTo(grpDeploy);
      L.polyline(s.cartPushPath, { color: "#38bdf8", weight: 3.8, dashArray: "7,6", opacity: 0.96 })
        .bindPopup(`<b>${s.cartPushLabel || "平滑硬化绿道推车路线"}</b><br/>天蓝虚线为公园无车平滑硬化绿道推车段（非机动车道，平推小车零爬坡，须核查入口隔离桩间距 ≥60 cm）。`).addTo(grpDeploy);
    }
    if (s.gateCheck) {
      const gTag = s.gateCheckTag || "⚠️ 西口岗亭/土坡入口";
      L.marker(s.gateCheck, {
        icon: L.divIcon({
          className: "",
          html: `<div class="map-tag" style="border-color:#f97316;color:#fed7aa;background:rgba(67,20,7,0.92);">${gTag}</div>`,
          iconSize: [148, 22], iconAnchor: [74, 24]
        }),
        zIndexOffset: 680
      }).bindPopup(`<b>${gTag}</b><br/>${s.gateCheckLabel}<br/>高德: <code>${s.gateCheck[1].toFixed(5)},${s.gateCheck[0].toFixed(5)}</code>`).addTo(grpDeploy);
    }
    L.marker(s.parking, {
      icon: L.divIcon({
        className: "",
        html: `<div class="map-tag" style="border-color:#4ade80;color:#86efac;">🚗 停车/卸车位</div>`,
        iconSize: [104, 22], iconAnchor: [52, -8]
      }),
      zIndexOffset: 650
    }).bindPopup(`<b>🚗 停车/进场位</b><br/>${s.parkingLabel}<br/>高德: <code>${s.parking[1].toFixed(5)},${s.parking[0].toFixed(5)}</code>`).addTo(grpDeploy);

    if (s.walkPath) {
      L.polyline(s.walkPath, {
        color: s.cartLevel === "bad" ? "#f87171" : "#facc15",
        weight: 2.8, dashArray: "5,6", opacity: 0.92
      }).addTo(grpDeploy);
    }

    [
      [s.cr1, "▲ CR1 静止参考", "静止大角反射器参考点（留出不参与重定位求解，高出水面防多径）"],
      [s.cr2, "▲ CR2 测微盲测", "螺旋测微滑台小角反（仅拧 5~6 次验证盲测精度）"]
    ].forEach(([pt, lbl, desc]) => {
      L.marker(pt, {
        icon: L.divIcon({
          className: "",
          html: `<div class="map-tag" style="border-color:#facc15;color:#fef08a;">${lbl}</div>`,
          iconSize: [100, 22], iconAnchor: [50, 24]
        }),
        zIndexOffset: 640
      }).bindPopup(`<b>${lbl}</b><br/>${desc}<br/>距当前 P0 斜距: <b>${Math.round(haversineM(curP0, pt))} m</b>`).addTo(grpDeploy);
    });

    const p0Mk = L.marker(curP0, {
      draggable: dragP0Enabled,
      icon: L.divIcon({
        className: "",
        html: `<div style="padding:3px 9px;border-radius:999px;background:#00f0ff;color:#050a14;border:2px solid #fff;font-weight:900;font-size:12px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,240,255,0.55);cursor:${dragP0Enabled?'grab':'pointer'};">★ P0 雷达机位${dragP0Enabled?' (可拖)':''}</div>`,
        iconSize: [110, 26], iconAnchor: [55, 28]
      }),
      zIndexOffset: 850
    }).bindPopup(`<b>${s.p0Label}</b><br/>高德 GCJ-02: <code>${curP0[1].toFixed(5)},${curP0[0].toFixed(5)}</code><br/>首站 3 档建议: <b>${s.pitchSOP}</b>`).addTo(grpDeploy);

    p0Mk.on("drag", e => {
      const ll = e.target.getLatLng();
      curP0 = [ll.lat, ll.lng];
      renderFov();
    });
    p0Mk.on("dragend", () => {
      renderDeploy();
      const log = getLog(activeSite.id);
      log.meta.p0Coord = `${curP0[1].toFixed(5)}, ${curP0[0].toFixed(5)}`;
      saveStore();
      toast("已更新 P0 位置并自动同步至本场地记录表！");
    });
  }

  function renderZones() {
    grpZones.clearLayers();
    if (!document.getElementById("chk-zones").checked) return;
    if (map.getZoom() < 14) return;
    const s = activeSite;
    if (s.rockPoly) {
      L.polygon(s.rockPoly, { color: "#facc15", weight: 2.2, dashArray: "6,5", fillColor: "#facc15", fillOpacity: 0.12 })
        .bindPopup(`<b>目标刚性裸岩/砌石有效区 (workMask)</b><br/>${s.vegBadge}<br/>高差: ${s.deltaZ}`).addTo(grpZones);
    }
    if (s.avoidPoly) {
      L.polygon(s.avoidPoly, { color: "#f87171", weight: 2.0, dashArray: "4,5", fillColor: "#ef4444", fillOpacity: 0.14 })
        .bindPopup(`<b style="color:#fca5a5;">避障 / 掩膜剔除提示</b><br/>${s.avoidLabel}`).addTo(grpZones);
    }
  }

  function syncZoomLayers() {
    const zoomedIn = map.getZoom() >= 14;
    if (zoomedIn && map.hasLayer(grpOverviewPins)) map.removeLayer(grpOverviewPins);
    else if (!zoomedIn && !map.hasLayer(grpOverviewPins)) map.addLayer(grpOverviewPins);
    renderDeploy();
    renderZones();
    renderFov();
  }
  map.on("zoomend", syncZoomLayers);

  // Distance ruler
  function renderMeasure() {
    grpMeasure.clearLayers();
    if (!measurePts.length) {
      document.getElementById("measure-text").textContent = "测距模式：请在卫星图上依次点击量测斜距";
      return;
    }
    let total = 0;
    measurePts.forEach((pt, idx) => {
      L.circleMarker(pt, { radius: 5, color: "#fff", weight: 2, fillColor: "#f59e0b", fillOpacity: 1 }).addTo(grpMeasure);
      if (idx > 0) {
        const seg = haversineM(measurePts[idx-1], pt);
        total += seg;
        L.polyline([measurePts[idx-1], pt], { color: "#fbbf24", weight: 3, dashArray: "6,4" }).addTo(grpMeasure);
        const mid = [(measurePts[idx-1][0]+pt[0])/2, (measurePts[idx-1][1]+pt[1])/2];
        L.marker(mid, {
          interactive: false,
          icon: L.divIcon({ className: "", html: `<div class="map-tag" style="border-color:#fbbf24;color:#fde047;">${seg >= 1000 ? (seg/1000).toFixed(2)+' km' : Math.round(seg)+' m'}</div>`, iconSize: [70, 20], iconAnchor: [35, 10] })
        }).addTo(grpMeasure);
      }
    });
    document.getElementById("measure-text").textContent = `已选 ${measurePts.length} 点 · 总斜距：${total >= 1000 ? (total/1000).toFixed(2)+' km' : Math.round(total)+' m'}`;
  }
  function setMeasure(on) {
    measureMode = on;
    document.getElementById("btn-measure").classList.toggle("warn-on", on);
    document.getElementById("measure-banner").classList.toggle("show", on);
    map.getContainer().style.cursor = on ? "crosshair" : "";
    if (!on) { measurePts = []; grpMeasure.clearLayers(); }
    else renderMeasure();
  }
  map.on("click", e => {
    if (!measureMode) return;
    measurePts.push([e.latlng.lat, e.latlng.lng]);
    renderMeasure();
  });

  // ===================== EQUIPMENT LIST HELPER =====================
  function buildSiteEquipmentRows(siteId) {
    const reqMode = PROTO.siteReqMode(siteId);
    const chkState = getChecklistState(siteId);
    const rows = [];
    PROTO.EQUIPMENT_CATALOG.forEach(cat => {
      cat.items.forEach(it => {
        const reqType = it.req[reqMode] || "opt";
        const reqLabel = reqType === "req" ? "本场地必带" : (reqType === "opt" ? "建议选带" : "本场地免带");
        rows.push({
          ...it,
          catId: cat.catId,
          catName: `${cat.catIcon} ${cat.catName}`,
          reqType,
          reqLabel,
          checked: !!chkState[it.id]
        });
      });
    });
    // Append user custom items
    (STORE.customItems || []).forEach(ci => {
      rows.push({
        id: ci.id,
        name: ci.name,
        spec: ci.spec || "用户自定义携带项",
        catId: "custom",
        catName: "✨ E. 自定义补充物品",
        reqType: "req",
        reqLabel: "自定义必带",
        isCustom: true,
        checked: !!chkState[ci.id]
      });
    });
    return rows;
  }

  function updateAllBadges() {
    const log = getLog(activeSite.id);
    const doneCnt = log.rows.filter(r => r.done).length;
    document.getElementById("nav-log-badge").textContent = `${doneCnt}/${log.rows.length}`;

    const eqRows = buildSiteEquipmentRows(activeSite.id).filter(r => r.reqType === "req");
    const eqDone = eqRows.filter(r => r.checked).length;
    document.getElementById("nav-eq-badge").textContent = `${eqDone}/${eqRows.length}`;

    // Update top active chip
    document.getElementById("top-site-dot").style.background = activeSite.color;
    document.getElementById("top-site-name").textContent = `${activeSite.code} ${activeSite.shortName}`;

    // Update per-card progress bars in sidebar
    SITES.forEach(s => {
      const lg = getLog(s.id);
      const d = lg.rows.filter(r => r.done).length;
      const tot = lg.rows.length;
      const pct = tot ? Math.round(d / tot * 100) : 0;
      const fill = document.getElementById(`bar-${s.id}`);
      const txt = document.getElementById(`prog-${s.id}`);
      if (fill) fill.style.width = `${pct}%`;
      if (txt) txt.textContent = `记录 ${d}/${tot}`;
    });
  }

  // ===================== SIDEBAR RENDER =====================
  function buildSidebar() {
    const listEl = document.getElementById("site-list");
    listEl.innerHTML = "";
    const filtered = SITES.filter(s => {
      if (sidebarFilter === "40km") return !!s.within40;
      if (sidebarFilter === "1h") return !!s.within1h;
      if (sidebarFilter === "dam") return s.category === "dam";
      return true;
    });
    filtered.forEach(s => {
      const card = document.createElement("div");
      card.className = "site-card" + (s.id === activeSite.id ? " active" : "");
      card.id = "card-" + s.id;
      card.innerHTML = `
        <div class="sc-top">
          <div class="sc-name-wrap">
            <span class="sc-code" style="background:${s.color};">${s.code}</span>
            <span class="sc-name">${s.name}</span>
          </div>
          <span class="sc-tag">${s.rankTag}</span>
        </div>
        <div class="sc-drive">
          <span>🚗 驾车 <strong>${s.driveKm} km</strong> · 约 <strong>${s.driveMin} min</strong></span>
          <span style="color:#94a3b8;">高差 ${s.deltaZ}</span>
        </div>
        <div class="sc-pills">
          <span class="pill ${s.vegLevel}">🪨 ${s.vegBadge}</span>
          <span class="pill ${s.cartLevel}">🚜 ${s.cartBadge}</span>
        </div>
        <div class="sc-progress">
          <span id="prog-${s.id}">记录 0/19</span>
          <div class="sc-bar-wrap"><div class="sc-bar-fill" id="bar-${s.id}" style="width:0%"></div></div>
        </div>
        <div class="sc-actions">
          <button class="act-btn" data-act="route">🗺️ 路线</button>
          <button class="act-btn primary" data-act="sat">🛰️ 卫星</button>
          <button class="act-btn amber" data-act="protocol">📋 方案</button>
          <button class="act-btn purple" data-act="logbook">📝 记录</button>
        </div>
      `;
      card.addEventListener("click", ev => {
        const btn = ev.target.closest("[data-act]");
        if (btn) {
          ev.stopPropagation();
          const act = btn.dataset.act;
          if (act === "protocol") { selectSite(s.id, "none"); switchView("protocol"); }
          else if (act === "logbook") { selectSite(s.id, "none"); switchView("logbook"); }
          else { switchView("map"); selectSite(s.id, act); }
        } else {
          selectSite(s.id, activeView === "map" ? "route" : "none");
        }
        document.getElementById("sidebar").classList.remove("mobile-open");
      });
      listEl.appendChild(card);
    });
  }

  function renderSiteSwitcherHtml() {
    return `
      <div class="site-switcher-bar no-print">
        <div class="site-pills">
          ${SITES.map(s => `
            <button class="sp-btn ${s.id === activeSite.id ? "active" : ""}" data-switch-site="${s.id}">
              <span class="sp-dot" style="background:${s.color};"></span>
              ${s.code} ${s.shortName}
            </button>`).join("")}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn-mini" data-jump-view="map-sat">🛰️ 切回高德卫星看机位</button>
          <a class="btn-mini" href="${amapNavUrl(activeSite)}" target="_blank" rel="noopener" style="color:#86efac;border-color:#22c55e;">🧭 一键高德导航</a>
        </div>
      </div>`;
  }

  function bindSwitcherBar(rootEl) {
    rootEl.querySelectorAll("[data-switch-site]").forEach(btn => {
      btn.addEventListener("click", () => selectSite(btn.dataset.switchSite, "none"));
    });
    rootEl.querySelectorAll("[data-jump-view='map-sat']").forEach(btn => {
      btn.addEventListener("click", () => {
        switchView("map");
        setTimeout(() => selectSite(activeSite.id, "sat"), 60);
      });
    });
  }

  // ===================== VIEW 2: SITE EXPERIMENTAL PROTOCOL =====================
  function renderProtocolView() {
    const s = activeSite;
    const p = PROTO.SITES[s.id];
    const sched = PROTO.CR2_SCHEDULES[p.mode];
    const root = document.getElementById("protocol-root");

    root.innerHTML = `
      ${renderSiteSwitcherHtml()}

      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-badges" style="margin-bottom:8px;">
              <span class="pill good">${s.code} ${s.rankTag}</span>
              <span class="pill warn">🚜 ${p.modeBadge}</span>
              <span class="pill info">🚗 武大出发 ${s.driveKm} km · 约 ${s.driveMin} min</span>
            </div>
            <div class="hero-title">${p.missionTitle}</div>
            <div class="hero-sub">${p.scientificRole}</div>
          </div>
          <div class="hero-cta">
            <button class="btn-solid" id="proto-go-log">📝 去填本场地记录表</button>
            <button class="btn-solid amber" id="proto-go-eq">🎒 核对本场地清单</button>
            <button class="btn-solid ghost" id="proto-go-sat">🛰️ 卫星架设视图</button>
          </div>
        </div>
      </div>

      <!-- Verified Methodological Foundation from 40cb64a7 -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">🔬 方法论与 7 批次递进实验硬指标锚定（源自前期 12-09 ~ 12-25 完整成果）</div>
          <span class="card-sub">无 RTK · 无外部 DEM · 无倾角仪 · 严格 Holdout 留出双角反</span>
        </div>
        <div class="kpi-grid">
          ${PROTO.CONSTANTS.benchSummary.map(b => `
            <div class="kpi-box">
              <div class="kpi-lbl">${b.label}</div>
              <div class="kpi-val">${b.val}</div>
              <div class="kpi-sub">${b.sub}</div>
            </div>`).join("")}
        </div>
      </div>

      <!-- Bespoke Per-Site Engineering Schematic -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">📐 本场地专属实验布设剖面与俯视作业图</div>
          <span class="card-sub">P0 高德: ${s.p0[1].toFixed(5)}, ${s.p0[0].toFixed(5)} · 停车位: ${s.parking[1].toFixed(5)}, ${s.parking[0].toFixed(5)}</span>
        </div>
        <div class="svg-frame">${window.buildSiteSvg(s)}</div>
      </div>

      <!-- 4 Core Design Specs -->
      <div class="grid-2">
        <div class="spec-box">
          <h4>📡 首站 3 档俯仰自标定与单库免重标半径</h4>
          <p><b>推荐三档：</b><span style="color:#fde047;font-weight:800;">${p.pitchAngles.join(" / ")}</span>（仅首站做 1 次，归 0° 定位孔后全天锁死！）</p>
          <p style="margin-top:5px;"><b>选档依据：</b>${p.pitchReason}</p>
          <p style="margin-top:5px;"><b>单库跨尺度推演：</b>${p.bMaxFormula}</p>
        </div>
        <div class="spec-box">
          <h4>🌫️ 长距线性大气 c1·R 与 workMask 掩膜策略</h4>
          <p><b>大气反演策略：</b>${p.apsPolicy}</p>
          <p style="margin-top:5px;"><b>workMask 范围：</b>${p.workMaskSpec}</p>
          <p style="margin-top:5px;"><b>高差与斜距：</b>R0 ≈ ${s.r0} m · ΔZ = ${s.deltaZ} · 路线：${s.driveRoad}</p>
        </div>
        <div class="spec-box">
          <h4>👥 双人外业极简分工（控制变量零失误）</h4>
          <ul>
            <li><b>雷达端：</b>${p.crewA}</li>
            <li style="margin-top:4px;"><b>角反端：</b>${p.crewB}</li>
          </ul>
        </div>
        <div class="spec-box">
          <h4>🎯 CR2 仅 5–6 次关键里程碑刻度对照（防跑断腿+零误报盲测）</h4>
          <p><b>标准跨整周版（推荐）：</b>${sched.std.label}</p>
          <p style="color:#fde68a;margin-top:3px;">刻度序列：0.00 → ${Object.keys(sched.std).filter(k=>k.startsWith("m")).map(k=>Number(sched.std[k]).toFixed(2)).join(" → ")} mm</p>
          <p style="margin-top:6px;"><b>短滑台备选版（余量 <9mm）：</b>${sched.short.label}</p>
          <p style="color:#7dd3fc;margin-top:3px;">刻度序列：0.00 → ${Object.keys(sched.short).filter(k=>k.startsWith("m")).map(k=>Number(sched.short[k]).toFixed(2)).join(" → ")} mm</p>
        </div>
      </div>

      <!-- Field Time Budget Timeline -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">⏱️ 现场作业时间线与阶段节奏（不含往返车程约 1.5 ~ 2.0 小时）</div>
          <span class="card-sub">每站至少采 3 帧防 ±0.48° 编码器跳变 · 推车锁刹后静置 90 秒</span>
        </div>
        <div class="timeline">
          ${p.timeBudget.map((t, i) => `
            <div class="tl-item">
              <div class="tl-min">阶段 ${i + 1} · 约 ${t.min}</div>
              <div class="tl-phase">${t.phase}</div>
              <div class="tl-desc">${t.desc}</div>
            </div>`).join("")}
        </div>
      </div>
    `;

    bindSwitcherBar(root);
    document.getElementById("proto-go-log").addEventListener("click", () => switchView("logbook"));
    document.getElementById("proto-go-eq").addEventListener("click", () => switchView("checklist"));
    document.getElementById("proto-go-sat").addEventListener("click", () => {
      switchView("map");
      setTimeout(() => selectSite(activeSite.id, "sat"), 60);
    });
  }

  // ===================== VIEW 3: INTERACTIVE FIELD LOGBOOK =====================
  function renderLogbookView() {
    const s = activeSite;
    const p = PROTO.SITES[s.id];
    const log = getLog(s.id);
    const m = log.meta;
    const computedChalk = computeChalkRows(log);
    const doneCount = log.rows.filter(r => r.done).length;
    const totalFrames = log.rows.reduce((acc, r) => acc + (Number(r.frames) || 0), 0);

    const calcElev = (r, dh) => {
      const rn = parseFloat(r), dn = parseFloat(dh);
      if (rn > 0 && !Number.isNaN(dn) && Math.abs(dn) <= rn) return (Math.asin(dn / rn) * 180 / Math.PI).toFixed(2) + "°";
      return "—";
    };

    const modBanners = p.mode === "cart" ? {
      prep: "【准备阶段】双侧裸岩/护坡入扇区、CR1/CR2 居中 ±10°、画 P0 框与底框 L0/R0 十字",
      m1:   `【模块 1 · 首站 P0 精简 3 档俯仰自标定 (${p.pitchAngles.join("/")})】全天唯一 1 次动俯仰！车、孔、台高、CR2 全不动`,
      m2:   "【模块 2 · 锁车台面刚性 6 孔单变量闭环】车轮死锁！去偶回奇回 X0 死锁；全天仅步 07 踩 1 次液压升 +3.5cm",
      m3:   "【模块 3 · 底座死锁 X0：纯偏航 + 推车二维闭环 + 3m 重返 SOP】每站停稳锁刹后必静置 90s 再采帧，仅点 L/R 粉笔点"
    } : {
      prep: "【准备阶段】重型三脚架气泡调平 ≤1.0°、喷涂 P0 框与垂球十字、对岸高台安放 CR1/CR2",
      m1:   `【模块 1 · 首站 P0 精简 3 档俯仰自标定 (${p.pitchAngles.join("/")})】全天唯一 1 次动俯仰！脚架与 CR2 全不动`,
      m2:   "【模块 2 · 中轴纯垂向升降 + 梯度搬站】仅 T_z4 升中轴 +4cm 并立刻落回 H0；横移 15 → 30 → 45 cm",
      m3:   "【模块 3 · 异路折返闭环 + 撤架重返无桩 SOP + 超临界告警】点记地面标记，收工统一量尺填表四"
    };

    let lastMod = "";
    const stepRowsHtml = log.rows.map((r, idx) => {
      let banner = "";
      if (r.mod !== lastMod && modBanners[r.mod]) {
        lastMod = r.mod;
        banner = `<tr class="mod-row mod-${r.mod}"><td colspan="14">${modBanners[r.mod]}</td></tr>`;
      }
      const crInfo = resolveCrTarget(s.id, log, r);
      return `${banner}
        <tr class="${r.done ? "step-done" : ""}" data-row-idx="${idx}">
          <td><input type="checkbox" class="chk-done" data-rf="done" ${r.done ? "checked" : ""} /></td>
          <td><b>${escHtml(r.no)}</b></td>
          <td><span class="code-chip">${escHtml(r.code)}</span></td>
          <td class="col-action">${escHtml(r.action)}</td>
          <td style="white-space:nowrap;">${escHtml(r.pos)}</td>
          <td>${r.isH ? `<span class="h-alert-pill">${escHtml(r.height)}</span>` : escHtml(r.height)}</td>
          <td class="${r.pitch !== "0°" ? "pitch-alert" : ""}">${escHtml(r.pitch)}</td>
          <td>${crInfo.isTurn ? `<span class="cr-turn-pill">${escHtml(crInfo.text)}</span>` : `<span class="cr-skip-pill">${escHtml(crInfo.text)}</span>`}</td>
          <td><b>${r.frames}</b></td>
          <td>
            <div class="time-cell">
              <input class="cell-inp" data-rf="startTime" value="${escHtml(r.startTime)}" placeholder="时间/首帧" />
              <button class="time-btn" data-stamp="startTime" title="填入当前北京时间">▶</button>
            </div>
          </td>
          <td>
            <div class="time-cell">
              <input class="cell-inp" data-rf="endTime" value="${escHtml(r.endTime)}" placeholder="时间/末帧" />
              <button class="time-btn" data-stamp="endTime" title="填入当前北京时间">■</button>
            </div>
          </td>
          <td>
            <input class="cell-inp ${crInfo.isTurn ? "hl-red" : ""}" data-rf="crActual" value="${escHtml(r.crActual)}" placeholder="${crInfo.isTurn ? "实拧刻度" : "免拧"}" />
          </td>
          <td>
            <input class="cell-inp ${r.isH ? "hl" : ""}" data-rf="measH" value="${escHtml(r.measH)}" placeholder="${r.isH ? "★填H(cm)" : "落底"}" />
          </td>
          <td>
            <input class="cell-inp left" data-rf="note" value="${escHtml(r.note)}" placeholder="${escHtml(r.mark || "行人/废帧/照片")}" />
          </td>
        </tr>`;
    }).join("");

    const chalkHtml = computedChalk.map((c, idx) => `
      <tr data-chalk-idx="${idx}">
        <td><b>${escHtml(c.no)}</b></td>
        <td style="text-align:left;padding-left:10px;"><b>${escHtml(c.code)}</b></td>
        <td>${escHtml(c.pt)}</td>
        <td><input class="cell-inp" style="min-width:54px;max-width:74px;" data-cf="dxR" value="${escHtml(c.dxR)}" ${c.isOrigin ? "readonly" : ""} placeholder="cm" /></td>
        <td><input class="cell-inp" style="min-width:54px;max-width:74px;" data-cf="dyR" value="${escHtml(c.dyR)}" ${c.isOrigin ? "readonly" : ""} placeholder="cm" /></td>
        <td><input class="cell-inp" style="min-width:54px;max-width:74px;" data-cf="dyL" value="${escHtml(c.dyL)}" ${c.isOrigin ? "readonly" : ""} placeholder="cm" /></td>
        <td style="font-weight:800;color:#38bdf8;" id="ck-b-${idx}">${c.B || "—"}</td>
        <td style="font-weight:800;color:#7dd3fc;" id="ck-s-${idx}">${c.stepB || "—"}</td>
        <td style="font-weight:800;color:#fde047;" id="ck-y-${idx}">${c.yaw ? c.yaw + "°" : "—"}</td>
        <td id="ck-g-${idx}"><span class="gate-pill gate-${c.gateLevel}">${c.gateText}</span></td>
      </tr>`).join("");

    const root = document.getElementById("logbook-root");
    root.innerHTML = `
      ${renderSiteSwitcherHtml()}

      <!-- Sticky Field Logbook Action & Timer Toolbar -->
      <div class="log-sticky-bar no-print">
        <div class="log-stat-row">
          <span class="pill good">${s.code} ${s.shortName}</span>
          <span style="font-size:12.5px;font-weight:800;">进度：<b style="color:#38bdf8;" id="log-done-stat">${doneCount} / ${log.rows.length}</b> 步 · 计划 <b style="color:#fde047;">${totalFrames}</b> 帧</span>
          <span class="save-badge" id="save-status">✓ 已自动本地存储${log.updatedAt ? " · " + log.updatedAt : ""}</span>
          <div style="display:inline-flex;align-items:center;gap:4px;background:#0a101d;border:1px solid #263449;border-radius:8px;padding:2px;">
            <button class="tbtn ${log.crMode === "std" ? "active" : ""}" data-crmode="std" style="padding:4px 8px;font-size:11px;">CR2标准 9.0mm</button>
            <button class="tbtn ${log.crMode === "short" ? "active" : ""}" data-crmode="short" style="padding:4px 8px;font-size:11px;">短滑台 6.0mm</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
          <div class="timer-widget" id="timer-widget" title="12-25 铁律：推车急停锁刹后必静置 1~2 分钟释放轮胎与 TPU 应力">
            <span style="font-size:11px;color:#cbd5e1;font-weight:700;">⏱ 锁刹静置</span>
            <span class="timer-digits" id="timer-digits">01:30</span>
            <button class="btn-mini" id="btn-timer-toggle" style="padding:3px 7px;">▶ 开始90s</button>
            <button class="btn-mini" id="btn-timer-reset" style="padding:3px 6px;">↺</button>
          </div>

          <button class="btn-solid ghost" id="btn-wide-table" title="收起/展开左侧边栏获得最大表格宽度">↔ 全宽填表</button>
          <button class="btn-solid green" id="btn-exp-xlsx">📊 导出 Excel (.xlsx)</button>
          <button class="btn-solid" id="btn-exp-csv">📄 导出 MATLAB CSV</button>
          <button class="btn-solid ghost" id="btn-exp-json">💾 备份 JSON</button>
          <button class="btn-solid ghost" id="btn-imp-json">📂 导入恢复</button>
          <button class="btn-solid ghost" id="btn-print-log">🖨️ 打印 A4</button>
          <button class="btn-solid danger" id="btn-reset-log">↺ 重置</button>
        </div>
      </div>

      <!-- Section 1: Basic Metadata -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">一、开机前基础参数、场地坐标与环境登记（实时自动保存）</div>
          <button class="btn-mini no-print" id="btn-sync-p0">📍 同步地图当前 ★P0 坐标</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>实验日期</label><input type="date" data-mf="date" value="${escHtml(m.date)}" /></div>
          <div class="field"><label>天气 / 温湿度 / 风速</label><input data-mf="weather" value="${escHtml(m.weather)}" /></div>
          <div class="field"><label>操作员 A (雷达端) / B (角反端)</label><input data-mf="operators" value="${escHtml(m.operators)}" /></div>
          <div class="field"><label>承载平台与支撑方式</label><input data-mf="supportMode" value="${escHtml(m.supportMode)}" /></div>
          <div class="field"><label>落底基准台高 / 中轴高 H0 (cm)</label><input data-mf="H0" value="${escHtml(m.H0)}" /></div>
          <div class="field"><label>相邻孔距 / 标称步距 d0 (cm)</label><input data-mf="holePitch" value="${escHtml(m.holePitch)}" /></div>
          <div class="field"><label>车底框 L0-R0 宽度 (cm，用于算偏航)</label><input data-mf="baseWidth" value="${escHtml(m.baseWidth)}" /></div>
          <div class="field"><label>P0 高德坐标 (GCJ-02 经度,纬度)</label><input data-mf="p0Coord" value="${escHtml(m.p0Coord)}" /></div>
          <div class="field"><label>CR2 顺向预紧初值 L0 (mm)</label><input data-mf="cr2L0" value="${escHtml(m.cr2L0)}" /></div>
          <div class="field"><label>CR2 推进方向确认（相位正负号基准）</label>
            <select data-mf="cr2Dir">
              <option value="push" ${m.cr2Dir !== "pull" ? "selected" : ""}>向雷达推近 (-ΔR · 负相位)</option>
              <option value="pull" ${m.cr2Dir === "pull" ? "selected" : ""}>拉远雷达 (+ΔR · 正相位)</option>
            </select>
          </div>
          <div class="field"><label>精确中心载频与四分之一波长 (E1)</label><div class="readonly-val">16.85 GHz · λ/4 = 4.448 mm</div></div>
          <div class="field"><label>首站 3 档俯仰方案（仅做 1 次）</label><div class="readonly-val">${p.pitchAngles.join(" / ")}</div></div>
        </div>
      </div>

      <!-- Section 2: Corner Reflector External Geometry -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">二、双角反外部几何真值登记（激光测距仪实测 · 严格留出不入解）</div>
          <span class="card-sub">填斜距 R 与高差 ΔH 后自动计算理论仰角 arcsin(ΔH/R)</span>
        </div>
        <div class="grid-2">
          <div class="spec-box">
            <h4>▲ CR1 大角反（全天静止 · 0.00 mm 虚警基准）</h4>
            <div class="cr-grid">
              <div class="field"><label>斜距 R (m)</label><input data-mf="cr1R" value="${escHtml(m.cr1R)}" /></div>
              <div class="field"><label>高差 ΔH (m)</label><input data-mf="cr1DH" value="${escHtml(m.cr1DH)}" /></div>
              <div class="field"><label>激光仰角 (°)</label><input data-mf="cr1Elev" value="${escHtml(m.cr1Elev)}" /></div>
              <div class="field"><label>公式换算仰角</label><div class="readonly-val" id="calc-cr1-el">${calcElev(m.cr1R, m.cr1DH)}</div></div>
            </div>
          </div>
          <div class="spec-box">
            <h4>▲ CR2 小角反（精密测微滑台 · 导轨对准雷达视线）</h4>
            <div class="cr-grid">
              <div class="field"><label>斜距 R (m)</label><input data-mf="cr2R" value="${escHtml(m.cr2R)}" /></div>
              <div class="field"><label>高差 ΔH (m)</label><input data-mf="cr2DH" value="${escHtml(m.cr2DH)}" /></div>
              <div class="field"><label>激光仰角 (°)</label><input data-mf="cr2Elev" value="${escHtml(m.cr2Elev)}" /></div>
              <div class="field"><label>公式换算仰角</label><div class="readonly-val" id="calc-cr2-el">${calcElev(m.cr2R, m.cr2DH)}</div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 3: Main Step-by-Step Field Recording Table -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">三、全流程单变量解耦逐站记录表（点 ▶ / ■ 一键打当前时间戳，也支持手填帧号 F01）</div>
          <button class="btn-mini no-print" id="btn-add-row">＋ 追加自定义补测站</button>
        </div>
        <div class="table-scroll">
          <table class="log-tbl">
            <thead>
              <tr>
                <th style="width:40px;">完成</th>
                <th style="width:46px;">步号</th>
                <th style="width:105px;">状态代号</th>
                <th>现场单变量操作步骤（每次只动 1 个物理量）</th>
                <th>车位 / 孔位</th>
                <th>台高 / 中轴</th>
                <th style="width:58px;">俯仰</th>
                <th style="width:155px;">CR2 累计目标 (mm)</th>
                <th style="width:46px;">帧数</th>
                <th style="width:118px;">开始时间 / 首帧</th>
                <th style="width:118px;">结束时间 / 末帧</th>
                <th style="width:88px;">CR2 实拧</th>
                <th style="width:88px;">实测台高 H</th>
                <th style="width:150px;">标记点与现场备注</th>
              </tr>
            </thead>
            <tbody id="log-tbody">${stepRowsHtml}</tbody>
          </table>
        </div>
      </div>

      <!-- Section 4: Post-Session Ground Mark Ruler Table -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">四、收工地面标记 90 秒统一量尺 → 自动解算基线、单跳步长、整车偏航与三级门控</div>
          <span class="card-sub">依据基准宽 L0-R0 = ${escHtml(m.baseWidth)} cm 自动计算 ψ = arcsin((ΔY_R - ΔY_L) / L)</span>
        </div>
        <div class="table-scroll">
          <table class="log-tbl" style="min-width:740px;">
            <thead>
              <tr>
                <th>步号</th>
                <th>状态代号</th>
                <th>地面标记</th>
                <th>侧移 ΔX_R</th>
                <th>右前 ΔY_R</th>
                <th>左前 ΔY_L</th>
                <th>基线 B(cm)</th>
                <th>单跳(cm)</th>
                <th>偏航 ψ(°)</th>
                <th>三级门控</th>
              </tr>
            </thead>
            <tbody id="chalk-tbody">${chalkHtml}</tbody>
          </table>
        </div>
      </div>
    `;

    bindSwitcherBar(root);
    updateTimerUI();

    const markSaved = () => {
      log.updatedAt = nowHMS();
      saveStore();
      const sb = document.getElementById("save-status");
      if (sb) sb.textContent = `✓ 已自动本地存储 · ${log.updatedAt}`;
      updateAllBadges();
    };

    // Meta input listeners
    root.querySelectorAll("[data-mf]").forEach(inp => {
      inp.addEventListener("input", () => {
        const k = inp.dataset.mf;
        log.meta[k] = inp.value;
        markSaved();
        if (k === "cr1R" || k === "cr1DH") {
          document.getElementById("calc-cr1-el").textContent = calcElev(log.meta.cr1R, log.meta.cr1DH);
        } else if (k === "cr2R" || k === "cr2DH") {
          document.getElementById("calc-cr2-el").textContent = calcElev(log.meta.cr2R, log.meta.cr2DH);
        } else if (k === "baseWidth") {
          refreshChalkCells(log);
        }
      });
    });

    // Step row inputs & timestamp buttons
    root.querySelectorAll("#log-tbody tr[data-row-idx]").forEach(tr => {
      const idx = Number(tr.dataset.rowIdx);
      tr.querySelectorAll("[data-rf]").forEach(inp => {
        const evName = inp.type === "checkbox" ? "change" : "input";
        inp.addEventListener(evName, () => {
          const rf = inp.dataset.rf;
          log.rows[idx][rf] = inp.type === "checkbox" ? inp.checked : inp.value;
          if (rf === "done") {
            tr.classList.toggle("step-done", inp.checked);
            document.getElementById("log-done-stat").textContent = `${log.rows.filter(r => r.done).length} / ${log.rows.length}`;
          }
          markSaved();
        });
      });
      tr.querySelectorAll("[data-stamp]").forEach(btn => {
        btn.addEventListener("click", () => {
          const field = btn.dataset.stamp;
          const ts = nowHMS();
          log.rows[idx][field] = ts;
          const inp = tr.querySelector(`[data-rf="${field}"]`);
          if (inp) inp.value = ts;
          if (field === "endTime") {
            log.rows[idx].done = true;
            const ck = tr.querySelector(`[data-rf="done"]`);
            if (ck) ck.checked = true;
            tr.classList.add("step-done");
            document.getElementById("log-done-stat").textContent = `${log.rows.filter(r => r.done).length} / ${log.rows.length}`;
          }
          markSaved();
          toast(`步 ${log.rows[idx].no} 已记录时间 ${ts}`);
        });
      });
    });

    // Chalk table live recalculation
    function refreshChalkCells(lg) {
      const comp = computeChalkRows(lg);
      comp.forEach((c, i) => {
        const bEl = document.getElementById(`ck-b-${i}`);
        const sEl = document.getElementById(`ck-s-${i}`);
        const yEl = document.getElementById(`ck-y-${i}`);
        const gEl = document.getElementById(`ck-g-${i}`);
        if (bEl) bEl.textContent = c.B || "—";
        if (sEl) sEl.textContent = c.stepB || "—";
        if (yEl) yEl.textContent = c.yaw ? c.yaw + "°" : "—";
        if (gEl) gEl.innerHTML = `<span class="gate-pill gate-${c.gateLevel}">${c.gateText}</span>`;
      });
    }
    root.querySelectorAll("#chalk-tbody tr[data-chalk-idx]").forEach(tr => {
      const idx = Number(tr.dataset.chalkIdx);
      tr.querySelectorAll("[data-cf]").forEach(inp => {
        inp.addEventListener("input", () => {
          log.chalk[idx][inp.dataset.cf] = inp.value;
          refreshChalkCells(log);
          markSaved();
        });
      });
    });

    // CR2 schedule switch
    root.querySelectorAll("[data-crmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        log.crMode = btn.dataset.crmode;
        markSaved();
        renderLogbookView();
        toast(log.crMode === "short" ? "已切换为短滑台 6.0 mm 备选刻度序列" : "已切换为标准 9.0 mm 跨整周刻度序列");
      });
    });

    // Timer wiring
    document.getElementById("btn-timer-toggle").addEventListener("click", toggleTimer);
    document.getElementById("btn-timer-reset").addEventListener("click", resetTimer);
    document.getElementById("btn-wide-table").addEventListener("click", () => {
      document.getElementById("btn-toggle-sidebar").click();
    });

    // Sync P0 from map
    document.getElementById("btn-sync-p0").addEventListener("click", () => {
      log.meta.p0Coord = `${curP0[1].toFixed(5)}, ${curP0[0].toFixed(5)}`;
      const inp = root.querySelector(`[data-mf="p0Coord"]`);
      if (inp) inp.value = log.meta.p0Coord;
      markSaved();
      toast("已同步地图当前 ★P0 高德坐标！");
    });

    // Add custom row
    document.getElementById("btn-add-row").addEventListener("click", () => {
      const nextNo = String(log.rows.length + 1).padStart(2, "0");
      log.rows.push({
        no: nextNo, mod: "m3", code: `EXT_${nextNo}`,
        action: "【自定义补测站】现场临时复扫或追加验证工况（可于备注说明细节）",
        pos: "自定义站位", height: "落底 H0", pitch: "0°", crKey: null,
        frames: 3, isH: false, isChalk: false, done: false,
        startTime: "", endTime: "", crActual: "", measH: "", mark: "", note: ""
      });
      markSaved();
      renderLogbookView();
      toast(`已追加自定义站位 EXT_${nextNo}`);
    });

    // Export buttons
    const buildExportPayload = () => {
      const enrichedRows = log.rows.map(r => {
        const cr = resolveCrTarget(s.id, log, r);
        return { ...r, isTurn: cr.isTurn, crTargetVal: cr.val, crTargetText: cr.text };
      });
      return {
        site: s,
        proto: p,
        log: { ...log, rows: enrichedRows },
        computedChalk: computeChalkRows(log),
        checklistRows: buildSiteEquipmentRows(s.id),
        checklistState: getChecklistState(s.id)
      };
    };

    document.getElementById("btn-exp-xlsx").addEventListener("click", () => {
      EXP.exportFieldXlsx(buildExportPayload());
      toast("✅ 已生成 3 工作表 Excel (.xlsx) 文件并开始下载！");
    });
    document.getElementById("btn-exp-csv").addEventListener("click", () => {
      EXP.exportFieldCsv(buildExportPayload());
      toast("✅ 已导出 UTF-8 MATLAB CSV 记录表！");
    });
    document.getElementById("btn-exp-json").addEventListener("click", () => {
      EXP.exportJson(buildExportPayload());
      toast("✅ 已导出完整 JSON 备份文件（可跨设备导入恢复）");
    });
    document.getElementById("btn-imp-json").addEventListener("click", () => {
      document.getElementById("json-import-input").click();
    });
    document.getElementById("btn-print-log").addEventListener("click", () => window.print());
    document.getElementById("btn-reset-log").addEventListener("click", () => {
      if (!confirm(`确定重置【${s.code} ${s.shortName}】的实验记录表并清空已填内容吗？建议先导出 JSON 备份。`)) return;
      STORE.logs[s.id] = buildDefaultLog(s.id);
      saveStore();
      renderLogbookView();
      updateAllBadges();
      toast("已恢复本场地默认空白记录表");
    });
  }

  // JSON Backup Import handler
  document.getElementById("json-import-input").addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !parsed.log || !Array.isArray(parsed.log.rows)) throw new Error("格式无效");
        const targetId = parsed.siteId && PROTO.SITES[parsed.siteId] ? parsed.siteId : activeSite.id;
        STORE.logs[targetId] = parsed.log;
        if (parsed.checklistState) STORE.checklists[targetId] = parsed.checklistState;
        saveStore();
        selectSite(targetId, "none");
        renderLogbookView();
        renderChecklistView();
        toast(`✅ 已成功恢复【${SITES.find(x => x.id === targetId).shortName}】记录表与清单！`);
      } catch (err) {
        toast("❌ 导入失败：请选择本网页导出的 JSON 备份文件");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  // ===================== VIEW 4: EQUIPMENT CHECKLIST & 8 IRON RULES =====================
  function renderChecklistView() {
    const s = activeSite;
    const p = PROTO.SITES[s.id];
    const allRows = buildSiteEquipmentRows(s.id);
    const reqRows = allRows.filter(r => r.reqType === "req");
    const reqDone = reqRows.filter(r => r.checked).length;
    const reqPct = reqRows.length ? Math.round(reqDone / reqRows.length * 100) : 0;

    // Group by category
    const cats = new Map();
    allRows.forEach(r => {
      if (equipFilterNeeded && r.reqType === "skip") return;
      if (!cats.has(r.catName)) cats.set(r.catName, []);
      cats.get(r.catName).push(r);
    });

    const catsHtml = Array.from(cats.entries()).map(([catName, items]) => `
      <div class="equip-cat">
        <div class="equip-cat-head">
          <span>${catName}</span>
          <span style="font-size:11.5px;color:#94a3b8;">${items.filter(i=>i.checked).length} / ${items.length} 已勾</span>
        </div>
        <div>
          ${items.map(it => `
            <div class="equip-item ${it.reqType === "skip" ? "is-skip" : ""} ${it.checked ? "is-checked" : ""}">
              <input type="checkbox" class="eq-chk" data-eq-id="${escHtml(it.id)}" ${it.checked ? "checked" : ""} />
              <div class="eq-body">
                <div class="eq-top">
                  <span class="eq-name">${escHtml(it.name)}</span>
                  <span class="req-tag ${it.reqType}">${it.reqLabel}</span>
                  ${it.isCustom ? `<button class="btn-mini" data-del-custom="${escHtml(it.id)}" style="padding:1px 6px;font-size:10px;color:#fca5a5;">删除</button>` : ""}
                </div>
                <div class="eq-spec">${escHtml(it.spec)}</div>
              </div>
            </div>`).join("")}
        </div>
      </div>`).join("");

    const rulesHtml = PROTO.FIELD_IRON_RULES.map((r, idx) => {
      const ack = !!STORE.rulesAck[r.num];
      return `
        <div class="rule-card ${r.level}">
          <div class="rule-head">
            <span class="rule-num">${r.num}</span>
            <span class="rule-orig">${r.origin}</span>
          </div>
          <div class="rule-title">${r.title}</div>
          <div class="rule-body">${r.body}</div>
          <label class="rule-check">
            <input type="checkbox" data-rule-ack="${r.num}" ${ack ? "checked" : ""} style="accent-color:#22c55e;" />
            <span>出发前核查：${r.check}</span>
          </label>
        </div>`;
    }).join("");

    const root = document.getElementById("checklist-root");
    root.innerHTML = `
      ${renderSiteSwitcherHtml()}

      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-badges" style="margin-bottom:7px;">
              <span class="pill good">${s.code} ${s.shortName}</span>
              <span class="pill warn">🚜 ${p.modeBadge}</span>
              <span class="pill info">必带物品装车进度：${reqDone} / ${reqRows.length} (${reqPct}%)</span>
            </div>
            <div class="hero-title">🎒 本场地智能适配外业装备清单 & 8 条防坑铁律</div>
            <div class="hero-sub">切换不同场地后，黄色升降小车、18mm 胶合板、重型三脚架、反光锥筒与测试函会自动切换为「必带 / 选带 / 本场地免带」，避免搬错 50 kg 重装备！</div>
          </div>
          <div class="hero-cta">
            <button class="btn-solid green" id="btn-eq-check-req">☑ 一键全选必带</button>
            <button class="btn-solid ghost" id="btn-eq-filter">${equipFilterNeeded ? "👁 显示全部项" : "🎯 隐藏免带项"}</button>
            <button class="btn-solid amber" id="btn-eq-export-md">📝 导出清单 (.md)</button>
            <button class="btn-solid danger" id="btn-eq-clear">↺ 清空勾选</button>
          </div>
        </div>
        <div class="sc-bar-wrap" style="height:8px;"><div class="sc-bar-fill" style="width:${reqPct}%"></div></div>
      </div>

      <!-- Packing Checklist Categories -->
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${catsHtml}
        <div class="card no-print" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input id="custom-eq-name" class="cell-inp left" style="flex:1;min-width:200px;padding:8px 10px;" placeholder="＋ 添加自定义物品（如：无人机航拍、备用螺丝刀、防晒帽...）" />
          <input id="custom-eq-spec" class="cell-inp left" style="flex:1;min-width:200px;padding:8px 10px;" placeholder="规格或用途备注（选填）" />
          <button class="btn-solid" id="btn-add-custom-eq">添加至清单</button>
        </div>
      </div>

      <!-- 8 Field Iron Rules -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">🛡️ 外业成败 8 条防坑铁律（浓缩 12-09 / 12-16 / 12-23 / 12-25 全批次实测教训）</div>
          <span class="card-sub">勾选状态自动保存在本地浏览器</span>
        </div>
        <div class="rules-grid">${rulesHtml}</div>
      </div>

      <!-- MATLAB Back-Office Processing Cheat Sheet -->
      <div class="card">
        <div class="card-head">
          <div class="card-title">💻 回室 MATLAB (+arcsar/) 解算参数速查卡</div>
          <span class="card-sub">代码基线：project_arcsar_16ghz/src/+arcsar/</span>
        </div>
        <div class="matlab-grid">
          ${PROTO.MATLAB_CHEATSHEET.map(m => `
            <div class="ml-item">
              <div class="ml-k">${m.k}</div>
              <div class="ml-v">${m.v}</div>
            </div>`).join("")}
        </div>
      </div>
    `;

    bindSwitcherBar(root);

    const chkState = getChecklistState(s.id);
    root.querySelectorAll(".equip-item").forEach(rowEl => {
      const chk = rowEl.querySelector("[data-eq-id]");
      if (!chk) return;
      rowEl.addEventListener("click", ev => {
        if (ev.target.closest("[data-del-custom]")) return;
        if (ev.target !== chk) chk.checked = !chk.checked;
        chkState[chk.dataset.eqId] = chk.checked;
        saveStore();
        renderChecklistView();
        updateAllBadges();
      });
    });
    root.querySelectorAll("[data-del-custom]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delCustom;
        STORE.customItems = STORE.customItems.filter(x => x.id !== id);
        delete chkState[id];
        saveStore();
        renderChecklistView();
        updateAllBadges();
        toast("已移除自定义物品");
      });
    });
    root.querySelectorAll("[data-rule-ack]").forEach(chk => {
      chk.addEventListener("change", () => {
        STORE.rulesAck[chk.dataset.ruleAck] = chk.checked;
        saveStore();
      });
    });

    document.getElementById("btn-eq-check-req").addEventListener("click", () => {
      reqRows.forEach(r => { chkState[r.id] = true; });
      saveStore();
      renderChecklistView();
      updateAllBadges();
      toast(`已勾选本场地全部 ${reqRows.length} 项必带装备！`);
    });
    document.getElementById("btn-eq-filter").addEventListener("click", () => {
      equipFilterNeeded = !equipFilterNeeded;
      renderChecklistView();
    });
    document.getElementById("btn-eq-clear").addEventListener("click", () => {
      STORE.checklists[s.id] = {};
      saveStore();
      renderChecklistView();
      updateAllBadges();
      toast("已清空本场地清单勾选");
    });
    document.getElementById("btn-eq-export-md").addEventListener("click", () => {
      EXP.exportChecklistMd(s, allRows);
      toast("✅ 已导出 Markdown 装备清单！");
    });
    document.getElementById("btn-add-custom-eq").addEventListener("click", () => {
      const nameEl = document.getElementById("custom-eq-name");
      const specEl = document.getElementById("custom-eq-spec");
      const name = nameEl.value.trim();
      if (!name) { toast("请输入物品名称"); return; }
      const id = "custom_" + Date.now();
      STORE.customItems.push({ id, name, spec: specEl.value.trim() });
      chkState[id] = false;
      saveStore();
      renderChecklistView();
      updateAllBadges();
      toast(`已添加「${name}」到物品清单`);
    });
  }

  // ===================== VIEW & SITE ORCHESTRATION =====================
  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.view === viewName));
    document.querySelectorAll(".view-pane").forEach(p => p.classList.toggle("active", p.id === "view-" + viewName));
    if (viewName === "map") {
      setTimeout(() => map.invalidateSize(), 60);
    } else if (viewName === "view3d") {
      window.ARCSAR_VIEW3D.renderView3D(document.getElementById("view3d-root"), activeSite);
    } else if (viewName === "protocol") {
      renderProtocolView();
    } else if (viewName === "logbook") {
      renderLogbookView();
    } else if (viewName === "checklist") {
      renderChecklistView();
    }
  }

  function selectSite(siteId, mapMode) {
    activeSite = SITES.find(s => s.id === siteId) || SITES[0];
    curP0 = [...activeSite.p0];
    curAz = activeSite.azCenter;
    curHalf = activeSite.azHalf;
    curRmax = activeSite.rMax;

    document.querySelectorAll(".site-card").forEach(c => c.classList.toggle("active", c.id === "card-" + activeSite.id));
    document.getElementById("sl-az").value = curAz;
    document.getElementById("val-az").textContent = curAz + "°";
    document.getElementById("sl-rmax").value = curRmax;
    document.getElementById("val-rmax").textContent = curRmax + " m";
    document.querySelectorAll(".fov-w").forEach(b => b.style.background = Number(b.dataset.half) === curHalf ? "#0284c7" : "");

    document.getElementById("rb-title").textContent = `武大信息学部 ➔ ${activeSite.code} ${activeSite.name}`;
    document.getElementById("rb-meta").textContent = `🚗 驾车 ${activeSite.driveKm} km · 约 ${activeSite.driveMin} 分钟`;
    document.getElementById("rb-road").textContent = `路线：${activeSite.driveRoad}  |  首站3档：${activeSite.pitchSOP}`;
    document.getElementById("btn-top-nav").href = amapNavUrl(activeSite);

    renderRoutes();
    syncZoomLayers();

    if (mapMode === "route") {
      const b = L.latLngBounds(activeSite.routePath);
      map.fitBounds(b, { paddingTopLeft: [60, 110], paddingBottomRight: [90, 70], maxZoom: 12 });
    } else if (mapMode === "sat") {
      setBasemap("sat_lbl");
      map.flyTo(activeSite.center, activeSite.zoom, { duration: 0.9 });
    }

    updateAllBadges();
    if (activeView === "view3d") window.ARCSAR_VIEW3D.renderView3D(document.getElementById("view3d-root"), activeSite);
    else if (activeView === "protocol") renderProtocolView();
    else if (activeView === "logbook") renderLogbookView();
    else if (activeView === "checklist") renderChecklistView();
  }

  // ===================== GLOBAL EVENT WIRING =====================
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("btn-toggle-sidebar").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    if (window.innerWidth <= 860) {
      sb.classList.toggle("mobile-open");
    } else {
      sb.classList.toggle("collapsed");
      setTimeout(() => map.invalidateSize(), 240);
    }
  });

  document.getElementById("btn-overview").addEventListener("click", () => {
    switchView("map");
    setTimeout(() => {
      const allPts = [ORIGIN.gcj, ...SITES.map(s => s.p0)];
      map.fitBounds(L.latLngBounds(allPts), { padding: [70, 70] });
    }, 60);
  });
  document.getElementById("btn-top-route").addEventListener("click", () => selectSite(activeSite.id, "route"));
  document.getElementById("btn-top-sat").addEventListener("click", () => selectSite(activeSite.id, "sat"));
  document.getElementById("btn-top-3d").addEventListener("click", () => switchView("view3d"));
  document.getElementById("btn-top-protocol").addEventListener("click", () => switchView("protocol"));
  document.getElementById("btn-top-log").addEventListener("click", () => switchView("logbook"));

  document.getElementById("btn-all-routes").addEventListener("click", function() {
    showAllRoutes = !showAllRoutes;
    this.classList.toggle("active", showAllRoutes);
    renderRoutes();
    if (showAllRoutes) {
      const allPts = [ORIGIN.gcj, ...SITES.map(s => s.p0)];
      map.fitBounds(L.latLngBounds(allPts), { padding: [70, 70] });
    }
  });

  document.getElementById("chk-elim").addEventListener("change", e => {
    if (e.target.checked) grpElim.addTo(map); else map.removeLayer(grpElim);
  });
  document.getElementById("chk-route").addEventListener("change", renderRoutes);
  document.getElementById("chk-fov").addEventListener("change", renderFov);
  document.getElementById("chk-deploy").addEventListener("change", renderDeploy);
  document.getElementById("chk-zones").addEventListener("change", renderZones);
  document.getElementById("chk-drag-p0").addEventListener("change", e => {
    dragP0Enabled = e.target.checked;
    renderDeploy();
    if (dragP0Enabled) toast("现在可在卫星图上直接拖动 ★ P0 试摆并自动同步记录表！");
  });

  document.getElementById("sl-az").addEventListener("input", e => {
    curAz = Number(e.target.value);
    document.getElementById("val-az").textContent = curAz + "°";
    renderFov();
  });
  document.getElementById("sl-rmax").addEventListener("input", e => {
    curRmax = Number(e.target.value);
    document.getElementById("val-rmax").textContent = curRmax + " m";
    renderFov();
  });
  document.querySelectorAll(".fov-w").forEach(b => b.addEventListener("click", () => {
    curHalf = Number(b.dataset.half);
    document.querySelectorAll(".fov-w").forEach(x => x.style.background = x === b ? "#0284c7" : "");
    renderFov();
  }));
  document.getElementById("btn-copy-gcj").addEventListener("click", () => {
    copyText(`${curP0[1].toFixed(5)},${curP0[0].toFixed(5)}`, `已复制 ${activeSite.shortName} P0 高德坐标`);
  });
  document.getElementById("btn-reset-p0").addEventListener("click", () => {
    curP0 = [...activeSite.p0]; curAz = activeSite.azCenter; curHalf = activeSite.azHalf; curRmax = activeSite.rMax;
    document.getElementById("sl-az").value = curAz; document.getElementById("val-az").textContent = curAz + "°";
    document.getElementById("sl-rmax").value = curRmax; document.getElementById("val-rmax").textContent = curRmax + " m";
    renderFov(); renderDeploy(); toast("已恢复默认推荐机位");
  });
  document.getElementById("rp-toggle").addEventListener("click", () => {
    const rp = document.getElementById("radar-panel");
    rp.classList.toggle("collapsed");
    document.getElementById("rp-arrow").textContent = rp.classList.contains("collapsed") ? "▸" : "▾";
  });

  document.getElementById("btn-measure").addEventListener("click", () => setMeasure(!measureMode));
  document.getElementById("btn-measure-clear").addEventListener("click", () => { measurePts = []; renderMeasure(); });
  document.getElementById("btn-measure-exit").addEventListener("click", () => setMeasure(false));

  // Sidebar category filter pills
  document.querySelectorAll("#sb-filter-bar .flt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      sidebarFilter = btn.dataset.flt;
      document.querySelectorAll("#sb-filter-bar .flt-btn").forEach(b => b.classList.toggle("active", b === btn));
      buildSidebar();
      updateAllBadges();
    });
  });

  // Boot
  buildSidebar();
  selectSite(SITES[0].id, "route");
})();
