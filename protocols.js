// Site-specific experimental protocols, interactive field logbook templates,
// equipment packing catalog, and 8 field iron rules synthesized from 40cb64a7-501b-4860-b4b8-636b885f2311
window.ARCSAR_PROTOCOLS = (function() {
  const CONSTANTS = {
    fcGHz: 16.85,
    lambdaMm: 17.792,
    lambdaQtrMm: 4.448,
    lambdaHalfMm: 8.896,
    bStrongSafeCm: 15,
    bCritCm: 35,
    bAlarmCm: 50,
    azResDeg: 2.7,
    etaMin: 0.65,
    etaMax: 0.80,
    sectorDeg: 90,
    benchSummary: [
      { label: "确认中心载频 E1", val: "16.85 GHz", sub: "λ=17.792 mm · λ/4=4.448 · λ/2=8.896" },
      { label: "双闭环盲测精度 (12-25)", val: "RMSE 0.201 mm", sub: "14 站跨整周+反退 · 闭合差 0.146 mm" },
      { label: "三维位姿真值吻合", val: "1.7 / 2.6 mm", sub: "6 孔刚性 1.7 mm · 轮式(-21.5°) 2.6 mm" },
      { label: "3 m 重返单跳直解", val: "-0.006 mm", sub: "≤15 cm 安全区锁谷率 96.3%~100%" },
      { label: "长距边坡 3D+c1·R", val: "0.848 mm", sub: "23100035 14h 相比 2D 精度提升 3.0×" },
      { label: "单库免重标定律", val: "B_max = η·R·Δθ", sub: "百米边坡单库覆盖 5.5~17 m 免重标" }
    ]
  };

  // Standard (9.00 mm crosses λ/2=8.896 mm) vs Short-stage (6.00 mm crosses λ/4=4.448 mm) CR2 schedules
  const CR2_SCHEDULES = {
    cart: {
      std:   { label: "标准推荐版（总 9.00 mm，跨 λ/4 与整周 λ/2 + 消空回反退）", m1: 0.30, m2: 2.10, m3: 4.30, m4: 6.50, m5: 9.00, m6: 6.80, d1: "+0.30", d2: "+1.80", d3: "+2.20", d4: "+2.20", d5: "+2.50", d6: "-2.20(先退至6.30再正进+0.50)" },
      short: { label: "短滑台备选版（总 6.00 mm，跨 λ/4 + 消空回反退）",         m1: 0.30, m2: 1.80, m3: 3.30, m4: 4.80, m5: 6.00, m6: 4.20, d1: "+0.30", d2: "+1.50", d3: "+1.50", d4: "+1.50", d5: "+1.20", d6: "-1.80(先退至3.70再正进+0.50)" }
    },
    tripod: {
      std:   { label: "标准推荐版（总 9.00 mm，仅拧 5 次覆盖微步→跨λ/4→跨λ/2→反退）", m1: 0.50, m2: 2.50, m3: 5.00, m4: 9.00, m5: 6.80, d1: "+0.50", d2: "+2.00", d3: "+2.50", d4: "+4.00", d5: "-2.20(先退至6.30再正进+0.50)" },
      short: { label: "短滑台备选版（总 6.00 mm，仅拧 5 次跨 λ/4 + 反退）",           m1: 0.40, m2: 1.80, m3: 3.50, m4: 6.00, m5: 4.20, d1: "+0.40", d2: "+1.40", d3: "+1.70", d4: "+2.50", d5: "-1.80(先退至3.70再正进+0.50)" }
    }
  };

  // Helper to build Yellow Hydraulic Cart Control-of-Variables steps (adapted from 12-25 clean protocol)
  function makeCartSteps(cfg) {
    const [p1, p2, p3] = cfg.pitchList; // e.g. ["0°", "+12°", "+24°"] or ["-6°", "0°", "+12°"]
    const isUpOnly = p1 === "0°";
    const boardNote = cfg.usePlywood ? "2 块 18mm 胶合板拼接面" : "东南拐角光滑柏油硬地";
    const crWalkNote = cfg.crWalkNote;
    const calSteps = isUpOnly ? [
      { no: "02", mod: "m1", code: "A_0a",   pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: "0°",  crKey: null, frames: 4, isH: false, isChalk: false, markDef: "基准 0°",
        action: "【单变量：俯仰 0° 基准】四轮死锁、H0 落底、CR2 不动，0° 定位孔锁紧连采 4 帧（建 P0 参考基准与 D_A 刚性 PS 掩膜）。" },
      { no: "03", mod: "m1", code: "A_p12",  pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: p2,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "拍"+p2+"刻度照",
        action: `【单变量：俯仰 ${p2}】仅松俯仰螺丝 → 抬头转至 ${p2} 棘槽锁紧 → 拍刻度盘+机身侧影照 → 静置 15s 连采 3 帧。` },
      { no: "04", mod: "m1", code: "A_p24",  pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: p3,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "拍"+p3+"刻度照",
        action: `【单变量：俯仰 ${p3}】仅松俯仰螺丝 → 抬头转至 ${p3} 棘槽锁紧 → 拍刻度盘+机身侧影照 → 静置 15s 连采 3 帧。` },
      { no: "05", mod: "m1", code: "A_0b",   pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: "0°",  crKey: null, frames: 3, isH: false, isChalk: false, markDef: "0°锁死全天不动",
        action: "【单变量：俯仰归零锁死】旋回 0° 定位孔彻底锁死（★此后全天再也不碰俯仰！）→ 连采 3 帧核验归零重复性（预期 ≤0.05 mm）。" }
    ] : [
      { no: "02", mod: "m1", code: "A_0a",   pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: "0°",  crKey: null, frames: 4, isH: false, isChalk: false, markDef: "基准 0°",
        action: "【单变量：俯仰 0° 基准】四轮死锁、H0 落底、CR2 不动，0° 定位孔锁紧连采 4 帧（建 P0 参考基准与 D_A 刚性 PS 掩膜）。" },
      { no: "03", mod: "m1", code: "A_m6",   pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: p1,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "确认低头+拍照",
        action: `【单变量：俯仰 ${p1}】仅松俯仰螺丝 → 确认【低头】转至 ${p1} 棘槽锁紧 → 拍刻度盘+侧影照 → 静置 15s 连采 3 帧。` },
      { no: "04", mod: "m1", code: "A_p12",  pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: p3,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "确认抬头+拍照",
        action: `【单变量：俯仰 ${p3}】仅松俯仰螺丝 → 确认【抬头】转至 ${p3} 棘槽锁紧 → 拍刻度盘+侧影照 → 静置 15s 连采 3 帧。` },
      { no: "05", mod: "m1", code: "A_0b",   pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: "0°",  crKey: null, frames: 3, isH: false, isChalk: false, markDef: "0°锁死全天不动",
        action: "【单变量：俯仰归零锁死】旋回 0° 定位孔彻底锁死（★此后全天再也不碰俯仰！）→ 连采 3 帧核验归零重复性（预期 ≤0.05 mm）。" }
    ];

    return [
      { no: "01", mod: "prep", code: "PRE_00", pos: "车C0死锁 / 孔X0", height: "落底 H0", pitch: "0°", crKey: "init", frames: 0, isH: false, isChalk: true, markDef: "画P0框 & L0,R0",
        action: `①在${boardNote}摆正小车并确认坡度 ≤1.0°（手机倾角仪复核），使中间 90° 左右均有刚性岩壁/护坡、CR1/CR2 居中 ±10° 内；②4 颗 M12 螺栓锁紧于最右孔 X0，液压彻底落底 H0 并锁死四轮+垫轮楔；③沿四轮画 30×30cm P0 粉笔框并点 L0/R0 基准十字；④${crWalkNote}，CR2 顺向预紧 2.00mm 消空回记 L0。` },
      ...calSteps,
      { no: "06", mod: "m2", code: "G_x20", pos: "C0 / 孔X2 (20.32)", height: "落底 H0", pitch: "0°", crKey: "m1", frames: 3, isH: false, isChalk: false, markDef: "纯侧移 20cm",
        action: "【单变量：纯移孔 X2 + 亚毫米微步①】保持落底 H0！移 4 螺栓至左 2 孔 X2 (20.32cm) 同向顶紧孔壁；★对讲/前往第 1 次拧 CR2 微步验证亚毫米分辨！" },
      { no: "07", mod: "m2", code: "G_x20_z3", pos: "C0 / 孔X2 (20.32)", height: "★升 +3.5cm", pitch: "0°", crKey: null, frames: 3, isH: true, isChalk: false, markDef: "采完立刻落底!",
        action: "【单变量：纯垂向升降 +3.5cm】★全天唯一 1 次踩液压！X2 螺栓与 CR2 均不动（免跑），仅单向泵升约 +3.5cm，静置 30s，扫前后钢尺复核四角台高 H（精度 ≤0.5mm）；采完立刻缓慢泄压彻底落底 H0！" },
      { no: "08", mod: "m2", code: "G_x40", pos: "C0 / 孔X4 (40.64)", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: false, markDef: "纯侧移 40cm",
        action: "【单变量：纯移孔 X4 超临界】复核已落底 H0！左移 2 孔至 X4 (40.64cm > 35cm 临界红线) 4 螺栓锁紧，右端加压配重；CR2 保持不动（免跑！纯零误报盲测）。" },
      { no: "09", mod: "m2", code: "G_x50", pos: "C0 / 孔X5 (50.80)", height: "落底 H0", pitch: "0°", crKey: "m2", frames: 3, isH: false, isChalk: false, markDef: "2螺栓+左压配重",
        action: "【单变量：纯移孔 X5 极值 + 加速步②】左移 1 孔至台面满程 X5 (50.80cm = 1.45×B_crit)，正拧右侧 2 螺栓锁紧并压配重；★第 2 次拧 CR2（加速段）。" },
      { no: "10", mod: "m2", code: "G_x30", pos: "C0 / 孔X3 (30.48)", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: false, markDef: "奇数回程 30cm",
        action: "【单变量：奇数回程 X3】保持落底 H0！右移 2 孔至 X3 (30.48cm) 构成 10cm 错位空间闭合边；CR2 保持不动（免跑！）。" },
      { no: "11", mod: "m2", code: "G_x10", pos: "C0 / 孔X1 (10.16)", height: "落底 H0", pitch: "0°", crKey: "m3", frames: 3, isH: false, isChalk: false, markDef: "奇数回程 10cm",
        action: "【单变量：奇数回程 X1 + 推进③】保持落底 H0！右移 2 孔至 X1 (10.16cm)；★第 3 次拧 CR2 持续推进。" },
      { no: "12", mod: "m2", code: "G_x00_close", pos: "C0 / 孔X0 (0.00)", height: "落底 H0", pitch: "0°", crKey: "m4", frames: 3, isH: false, isChalk: true, markDef: "X0死锁不拆!",
        action: "【★刚性 (0,0,0) 精确闭环 + 跨 λ/4 ④】回到 X0 死锁全部 4 颗 M12 螺栓（★此后全天不再碰扳手！）；★第 4 次拧 CR2 正式跨过 λ/4 = 4.45mm！" },
      { no: "13", mod: "m3", code: "Y_yaw10", pos: "C0原地转 ~10°", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点记 L1, R1",
        action: "【★单变量：原地纯偏航 ~8°~12°】X0 死锁、H0 落底、CR2 不动（免跑）！松刹车原地水平转动整车约 10° → 锁死四轮 → 点 L1/R1 → ★开启 90 秒静置倒计时释放轮胎应力后再采 3 帧！" },
      { no: "14", mod: "m3", code: "M_loop1", pos: "推车去1 (~20cm)", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点记 L2, R2",
        action: `【单变量：自然推车环路去 1】在${boardNote}上向左前自然推一步（侧移 ~15~20cm、前移 ~8~12cm），锁轮点 L2/R2，静置 90s 后采 3 帧；CR2 不动（免跑！）。` },
      { no: "15", mod: "m3", code: "M_loop2", pos: "推车远2 (~38cm)", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点记 L3, R3",
        action: "【单变量：推车环路远点 2】继续向左推一步至总侧移 ~35~40cm（越过 B_crit），锁轮点 L3/R3，静置 90s 采 3 帧；CR2 不动（免跑！）。" },
      { no: "16", mod: "m3", code: "M_loop3", pos: "异路折返3", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点记 L4, R4",
        action: "【单变量：二维异路折返 3】往起点斜向后拉回一步（侧移回至 ~18cm、拉开前后环宽），锁轮点 L4/R4，静置 90s 采 3 帧；CR2 不动（免跑！）。" },
      { no: "17", mod: "m3", code: "M_box_close", pos: "回P0框闭环", height: "落底 H0", pitch: "0°", crKey: "m5", frames: 4, isH: false, isChalk: true, markDef: "点记 L5, R5",
        action: "【★真实推车闭环 + 跨整周 λ/2 ⑤】自然推回首站 P0 30×30cm 框内随意停稳（偏离原点 5~12cm，勿刻意对齐！），锁轮点 L5/R5 并静置 90s；★第 5 次拧 CR2 跨过整周 λ/2 = 8.90mm！" },
      { no: "18", mod: "m3", code: "P_revisit_rev", pos: "推走3m重返P0框", height: "落底 H0", pitch: "0°", crKey: "m6", frames: 4, isH: false, isChalk: true, markDef: "点记 L6, R6 / 消空回",
        action: "【★产品重返 SOP + 消空回反退 ⑥】把车彻底推离/转场 2~3m 再随机推回 P0 框内停稳（自然偏角 ±10°），锁轮点 L6/R6 静置 90s；★第 6 次 CR2 消空回反退（先超退 0.50mm 再正转回准刻度）！" },
      { no: "19", mod: "m3", code: "P_alarm_opt", pos: "选做·单跳 ~62cm", height: "落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点 L7,R7 / 收工量尺",
        action: "【选做 4 分钟·超临界告警压测】CR2 不动（免跑），把车推至距 P0 约 60~65cm 超临界区锁轮点 L7/R7 采 3 帧验证软件拒锁告警；★收工花 2 分钟统一量尺 L1~L7, R1~R7 填表四！" }
    ];
  }

  // Helper to build Heavy-Tripod Control-of-Variables steps (for Lingshan ② & Daye ④)
  function makeTripodSteps(cfg) {
    const [p1, p2, p3] = cfg.pitchList;
    const isDown = p2.startsWith("-");
    const calSteps = isDown ? [
      { no: "02", mod: "m1", code: "A_0a",   pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: "0°",  crKey: null, frames: 4, isH: false, isChalk: false, markDef: "基准 0°",
        action: "【单变量：俯仰 0° 基准】脚架气泡居中（≤1.0°）、中轴锁死在最低限位 H0、CR2 不动，0° 定位孔连采 4 帧建首站参考与 D_A 刚性掩膜。" },
      { no: "03", mod: "m1", code: "A_m6",   pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: p2,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "确认低头+拍照",
        action: `【单变量：下倾 ${p2}】仅松俯仰螺丝 → 低头俯视坑壁至 ${p2} 棘槽锁紧 → 拍刻度盘与侧影留证 → 静置 15s 连采 3 帧。` },
      { no: "04", mod: "m1", code: "A_m18",  pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: p3,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "确认深俯+拍照",
        action: `【单变量：深俯 ${p3}】仅松俯仰螺丝 → 低头深俯至 ${p3} 棘槽锁紧覆盖深部台阶 → 拍刻度照 → 静置 15s 连采 3 帧。` },
      { no: "05", mod: "m1", code: "A_0b",   pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: "0°",  crKey: null, frames: 3, isH: false, isChalk: false, markDef: "0°锁死全天不动",
        action: "【单变量：俯仰归零锁死】旋回 0° 定位孔彻底锁死（★此后全天不再碰俯仰！）→ 连采 3 帧核验机械复归零漂。" }
    ] : [
      { no: "02", mod: "m1", code: "A_0a",   pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: "0°",  crKey: null, frames: 4, isH: false, isChalk: false, markDef: "基准 0°",
        action: "【单变量：俯仰 0° 基准】重型脚架气泡居中（≤1.0°）、中轴落底 H0、CR2 不动，0° 定位孔连采 4 帧（同步核查 workMask 裸岩区回波）。" },
      { no: "03", mod: "m1", code: "A_p12",  pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: p2,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "拍"+p2+"刻度照",
        action: `【单变量：俯仰 ${p2}】仅松俯仰螺丝 → 抬头转至 ${p2} 棘槽锁紧 → 拍刻度照 → 静置 15s 连采 3 帧。` },
      { no: "04", mod: "m1", code: "A_p24",  pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: p3,    crKey: null, frames: 3, isH: false, isChalk: false, markDef: "拍"+p3+"刻度照",
        action: `【单变量：俯仰 ${p3}】仅松俯仰螺丝 → 抬头转至 ${p3} 棘槽锁紧 → 拍刻度照 → 静置 15s 连采 3 帧。` },
      { no: "05", mod: "m1", code: "A_0b",   pos: "脚架 P0 (0.00)", height: "中轴落底 H0", pitch: "0°",  crKey: null, frames: 3, isH: false, isChalk: false, markDef: "0°锁死全天不动",
        action: "【单变量：俯仰归零锁死】旋回 0° 定位孔彻底锁死（★此后全天不再碰俯仰！）→ 连采 3 帧核验复归重复性。" }
    ];

    return [
      { no: "01", mod: "prep", code: "PRE_00", pos: "三脚架 P0 原点", height: "中轴落底 H0", pitch: "0°", crKey: "init", frames: 0, isH: false, isChalk: true, markDef: "喷涂 P0 脚印+30cm框",
        action: `①在${cfg.padNote}展开重型三脚架并调平水准气泡（≤1.0°），确认中间 90° 覆盖双侧裸岩；②沿三脚钉与中轴垂球投影喷涂 P0 基准十字与 30×30cm 重访框，量记落底天线中心高 H0；③${cfg.crWalkNote}，CR2 顺向预紧 2.00mm 记初值 L0。` },
      ...calSteps,
      { no: "06", mod: "m2", code: "T_z4",   pos: "P0 不搬站·纯升降", height: "★中轴升 +4.0cm", pitch: "0°", crKey: "m1", frames: 3, isH: true, isChalk: false, markDef: "扫完立刻落回H0!",
        action: "【单变量：纯垂向中轴升降 +4.0cm + 微步①】三脚架脚钉纹丝不动，仅摇升中轴约 +4.0cm（扫前后钢尺精准量记 H 填第12列），验证大高差场景 2D 崩盘 vs 3D 归零；★第 1 次拧 CR2 微步！扫完立刻降回 H0 锁死！" },
      { no: "07", mod: "m2", code: "T_p15",  pos: "搬站 P1 (~15cm)", height: "中轴落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "垂球点记 P1",
        action: "【单变量：强安全区搬站 ~15cm】确认中轴落底 H0！整架横移约 15cm 重新踩稳调平（≤1.0°），垂球点记 P1；CR2 保持不动（免跑！纯零误报盲测）。" },
      { no: "08", mod: "m2", code: "T_p30",  pos: "搬站 P2 (~30cm)", height: "中轴落底 H0", pitch: "0°", crKey: "m2", frames: 3, isH: false, isChalk: true, markDef: "垂球点记 P2",
        action: "【单变量：安全上限搬站 ~30cm + 推进②】再横移约 15cm 至总基线 ~30cm（贴近推荐上限），调平点记 P2；★第 2 次拧 CR2 推进。" },
      { no: "09", mod: "m2", code: "T_p45",  pos: "搬站 P3 (~45cm)", height: "中轴落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "垂球点记 P3",
        action: "【单变量：越过临界基线 ~45cm】再横移 ~15cm 至总基线 ~45cm（> B_crit=35cm，但相对 P2 单步仅 15cm！），点记 P3；CR2 不动（免跑！）。" },
      { no: "10", mod: "m3", code: "T_ret20", pos: "异路回程 P4 (~22cm)", height: "中轴落底 H0", pitch: "0°", crKey: "m3", frames: 3, isH: false, isChalk: true, markDef: "垂球点记 P4",
        action: "【单变量：二维异路回程 + 跨 λ/4 ③】往起点斜向后退移至 ~22cm（故意带 8~12° 航向偏角与 ~10cm 前后差），调平点记 P4；★第 3 次拧 CR2 跨过 λ/4 = 4.45mm！" },
      { no: "11", mod: "m3", code: "T_box_close", pos: "回 P0 框闭环", height: "中轴落底 H0", pitch: "0°", crKey: "m4", frames: 4, isH: false, isChalk: true, markDef: "垂球点记 P5",
        action: "【★真实三脚架空间闭环 + 跨整周 λ/2 ④】搬回 P0 30×30cm 标记框内随意架稳（偏离原点 5~12cm，无需强行对中！），调平点记 P5；★第 4 次拧 CR2 跨过整周 λ/2 = 8.90mm！" },
      { no: "12", mod: "m3", code: "T_revisit", pos: "撤架重返 P0 框", height: "中轴落底 H0", pitch: "0°", crKey: "m5", frames: 4, isH: false, isChalk: true, markDef: "点记 P6 / 消空回",
        action: "【★产品无桩跨期重返 SOP + 消空回反退 ⑤】收拢三脚架离开 5m（模拟隔天重返），再自由架入 P0 框内（带自然高差 ±2cm 与偏角 ±10°）点记 P6；★第 5 次 CR2 消空回反退！" },
      { no: "13", mod: "m3", code: "T_alarm_opt", pos: "选做·单跳 ~60cm", height: "中轴落底 H0", pitch: "0°", crKey: null, frames: 3, isH: false, isChalk: true, markDef: "点 P7 / 收工量尺",
        action: "【选做 4 分钟·超临界告警压测】CR2 不动，单跳架至距 P0 约 60cm 外采 3 帧验证三级门控告警；收工用钢卷尺统一量测 P1~P7 相对 P0 的平面坐标与朝向填表四！" }
    ];
  }

  const CART_CHALK_ROWS = [
    { no: "12", code: "G_x00_close (原点)", pt: "L0, R0 (C0基准)", dxR: "0", dyR: "0", dyL: "0", isOrigin: true },
    { no: "13", code: "Y_yaw10 (纯偏航)",   pt: "L1, R1 (原地转~10°)", dxR: "", dyR: "", dyL: "" },
    { no: "14", code: "M_loop1 (环路去1)",  pt: "L2, R2", dxR: "", dyR: "", dyL: "" },
    { no: "15", code: "M_loop2 (环路远2)",  pt: "L3, R3", dxR: "", dyR: "", dyL: "" },
    { no: "16", code: "M_loop3 (异路回3)",  pt: "L4, R4", dxR: "", dyR: "", dyL: "" },
    { no: "17", code: "M_box_close (回框)", pt: "L5, R5 (回P0框闭环)", dxR: "", dyR: "", dyL: "" },
    { no: "18", code: "P_revisit_rev (重返)", pt: "L6, R6 (推走重返框)", dxR: "", dyR: "", dyL: "" },
    { no: "19", code: "P_alarm_opt (选做)", pt: "L7, R7 (选做~62cm)", dxR: "", dyR: "", dyL: "" }
  ];

  const TRIPOD_CHALK_ROWS = [
    { no: "05", code: "A_0b (原点基准)",    pt: "P0 垂球与前脚基准", dxR: "0", dyR: "0", dyL: "0", isOrigin: true },
    { no: "07", code: "T_p15 (强安全15cm)", pt: "P1 地面标记", dxR: "", dyR: "", dyL: "" },
    { no: "08", code: "T_p30 (安全30cm)",   pt: "P2 地面标记", dxR: "", dyR: "", dyL: "" },
    { no: "09", code: "T_p45 (跨临界45cm)", pt: "P3 地面标记", dxR: "", dyR: "", dyL: "" },
    { no: "10", code: "T_ret20 (异路折返)", pt: "P4 地面标记", dxR: "", dyR: "", dyL: "" },
    { no: "11", code: "T_box_close (回框)", pt: "P5 (回P0框闭环)", dxR: "", dyR: "", dyL: "" },
    { no: "12", code: "T_revisit (重返)",   pt: "P6 (撤架重返P0框)", dxR: "", dyR: "", dyL: "" },
    { no: "13", code: "T_alarm_opt (选做)", pt: "P7 (选做~60cm)", dxR: "", dyR: "", dyL: "" }
  ];

  const SITES = {
    wulongquan_gezishan: {
      siteId: "wulongquan_gezishan",
      mode: "cart",
      usePlywood: true,
      modeBadge: "黄色液压小车 + 18mm 胶合板双闭环方案",
      missionTitle: "武汉市内首个百米纯裸岩多级边坡「零 DEM 三维 + 线性大气 + 双空间闭环」主力实测",
      scientificRole: "把 12-25 校园广场已打通的『单变量解耦 + 双空间闭环 + 产品重返 SOP』完整迁移到 230 m 真实裸岩采场边坡，同步检验长距大气 c1·R 与垂向基线 tz 在多级岩台地形上的弱耦合可分离性（预期 VIF(tz) ≈ 5–9，彻底避免均匀斜坡共线）。",
      pitchAngles: ["0°", "+12°", "+24°"],
      pitchReason: "P0 位于中南平盘低位，东北多级纯灰岩台阶仰角约 +8°~+26°，采用 0°/+12°/+24° 上仰三档覆盖完整立面并避开平盘近距地面杂波。",
      bMaxFormula: "R0 ≈ 230 m ⇒ B_max = (0.65~0.80) × 230 × 0.0471 ≈ 7.0 ~ 8.7 m（全天首站建库 1 次终身免重标！）",
      apsPolicy: "必须开启线性大气项 c1·R（斜距跨度 140~320 m）；严禁开启无约束高程大气 c_z·Z（防 VIF 膨胀 3×）。",
      workMaskSpec: "rngMask: [120, 325] m；azMask: 中间 90° 扇区；剔除西侧蓄水深坑回波与 CR1/CR2 旁瓣环（±1.2 m）严格留出。",
      crewA: "操作员 A（中南平盘雷达端）：负责铺胶合板、换孔/液压升降、推车锁刹后 90s 静置计时、操作电脑采帧与记录表时间戳。",
      crewB: "操作员 B（东北裸岩台阶端）：架设 CR1（静止）与 CR2（螺旋测微滑台）于高出水面 ≥10m 干岩台，持对讲机仅按口令精准拧 6 次 CR2 并拍照复核刻度。",
      timeBudget: [
        { phase: "进场铺板与双岸架设", min: "30 min", desc: "沿西岸白路入场 → 铺 2 块 18mm 胶合板找平 → 放 CR1/CR2 + 激光量真值" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "0° / +12° / +24° / 0° 归零锁死（13 帧，全天仅动 1 次俯仰）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "28 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 胶合板推车闭环", min: "28 min", desc: "原地 10° 偏航 + 2D 推车环路回框 + 重返 SOP + 告警压测（20~23 帧）" },
        { phase: "收工量尺与安全撤场", min: "12 min", desc: "90s 统一量胶合板 L1~L7/R1~R7 坐标 → 导出记录表 Excel/JSON 备份" }
      ],
      defaultMeta: {
        siteName: "江夏 · 乌龙泉鸽子山纯裸岩采场 (①A)",
        supportMode: "黄色升降小车 + 2×18mm 胶合板拼接面",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "245", cr1DH: "46", cr1Elev: "10.8",
        cr2R: "198", cr2DH: "24", cr2Elev: "7.0",
        p0Box: "胶合板面粉笔画 30×30cm P0 框 + L0,R0"
      },
      steps: makeCartSteps({
        pitchList: ["0°", "+12°", "+24°"],
        usePlywood: true,
        crWalkNote: "操作员 B 沿东北旱坡将 CR1/CR2 稳固置于高出西侧坑湖 ≥10m 的一、二级干岩台，激光量测 R/ΔH/仰角"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    wulongquan_main: {
      siteId: "wulongquan_main",
      mode: "cart",
      usePlywood: true,
      modeBadge: "黄色液压小车 + 双岸对讲长距大气验证方案",
      missionTitle: "380 m 超宽 1.2 km 纯白灰岩断崖「长距 APS + 极佳双侧 GDOP + 单库免重标定律」验证",
      scientificRole: "验证横跨 1.2 km 纯白无植被断崖下的极佳双侧对称锚点（左:右 ≈ 50:50，横向 GDOP 最优）与 300~450 m 长距线性大气 c1·R 剥离精度，直接印证单库免重标跨尺度定律在百米级场景（B_max ≈ 11~14 m）的压倒性优势。",
      pitchAngles: ["0°", "+12°", "+24°"],
      pitchReason: "南岸高台跨平静矿坑湖斜视北侧 50~85 m 陡峻纯白断崖，采用 0°/+12°/+24° 三档覆盖从湖岸高台至崖顶的全高程带。",
      bMaxFormula: "R0 ≈ 380 m ⇒ B_max = (0.65~0.80) × 380 × 0.0471 ≈ 11.6 ~ 14.3 m（单库免重标余裕极大！）",
      apsPolicy: "强必选开启 c1·R（斜距跨度 220~450 m，水陆交界湿气梯度明显）；关闭 c_z·Z。",
      workMaskSpec: "rngMask: [240, 460] m（精确越过前方平静湖面，聚焦北岸纯白岩壁）；CR1/CR2 离湖面高度 ≥10 m 杜绝多径。",
      crewA: "操作员 A（南岸硬质矿道雷达端）：铺胶合板卸黄色小车，主导全部 18 步采集、90s 静置与电脑录数。",
      crewB: "操作员 B（北岸干燥矿道高台端）：驾车或步行绕湖至北崖高台布放 CR1/CR2，全程靠对讲机同步执行 6 次 CR2 精密拧尺。",
      timeBudget: [
        { phase: "双岸进场与高台角反布设", min: "35 min", desc: "南岸铺板卸车，同时 B 员绕湖上北岸高台放 CR1/CR2 + 对讲通联测试" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "0° / +12° / +24° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "28 min", desc: "0→50.8cm 满程 6 孔闭环 + 步 07 唯一一次 +3.5cm 升降（21 帧）" },
        { phase: "模块 3 · 胶合板推车闭环", min: "28 min", desc: "原地 10° 偏航 + 推车闭环 + 3m 重返 SOP + 超临界告警压测（20~23 帧）" },
        { phase: "收工量尺与汇总导出", min: "15 min", desc: "统一量尺 + B 员撤回北岸角反汇合 + 导出 Excel/CSV" }
      ],
      defaultMeta: {
        siteName: "江夏 · 乌龙泉主采场 1.2 km 纯白断崖 (①B)",
        supportMode: "黄色升降小车 + 2×18mm 胶合板（南岸矿道）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "410", cr1DH: "62", cr1Elev: "8.7",
        cr2R: "365", cr2DH: "38", cr2Elev: "6.0",
        p0Box: "南岸矿道胶合板画 30×30cm P0 框 + L0,R0"
      },
      steps: makeCartSteps({
        pitchList: ["0°", "+12°", "+24°"],
        usePlywood: true,
        crWalkNote: "操作员 B 绕环湖路至北崖高台（离水面 ≥10m）安放 CR1/CR2 并测试对讲机清晰度"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    lingshan_west: {
      siteId: "lingshan_west",
      mode: "tripod",
      usePlywood: false,
      modeBadge: "轻装重型三脚架 · 零门禁抗植被掩膜保底方案",
      missionTitle: "Y081 公共乡道零审批「三脚架无桩搬站闭环 + D_A 抗崖顶植被掩膜」保底实测",
      scientificRole: "在无需任何矿区审批的公开场地，验证轻装重型三脚架（无强制对中桩、自带搬站自然高差与偏航）的三维闭环精度，并实测演示 workMask 截断 + 多帧 D_A ≤ 0.18 掩膜从崖顶林地中纯净提纯裸岩刚性 PS 锚点的能力。",
      pitchAngles: ["0°", "+12°", "+24°"],
      pitchReason: "南岸干台仰视北侧 4~5 级真裸岩陡崖（R = 160~265 m，ΔZ = 40~65 m），采用 0°/+12°/+24° 三档标定岩壁三维高程。",
      bMaxFormula: "R0 ≈ 195 m ⇒ B_max = (0.65~0.80) × 195 × 0.0471 ≈ 6.0 ~ 7.3 m（全期首站建库 1 次即可！）",
      apsPolicy: "开启线性大气 c1·R，但务必在 workMask 中于 R = 270 m 处硬截断崖顶乔木，防止林区失相干点污染大气斜率拟合。",
      workMaskSpec: "rngMask: [155, 268] m（严格框定北壁真裸岩带，滤掉近距水潭与 R>270m 崖顶密林）；D_A ≤ 0.18。",
      crewA: "操作员 A（南岸高台脚架端）：负责重型三脚架调平（气泡 ≤1.0°）、地面喷漆标点、中轴升降测量与数据采集。",
      crewB: "操作员 B（西侧旱道→北崖端）：沿西侧旱道绕过水潭上北崖一/二级干岩台放 CR1/CR2，对讲同步执行 5 次 CR2 精密拧尺。",
      timeBudget: [
        { phase: "Y081 停车轻装徒步 150m", min: "25 min", desc: "放弃 50kg 黄色小车！2 人背负雷达+三脚架+户外电源步行至南岸干台" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "0° / +12° / +24° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 中轴升降与梯度搬站", min: "22 min", desc: "中轴纯升 +4cm → 横移 15 / 30 / 45 cm（12 帧）" },
        { phase: "模块 3 · 异路闭环与撤架重返", min: "24 min", desc: "异路回程 22cm → 回 P0 框闭环 → 撤架重返 SOP + 告警压测（14 帧）" },
        { phase: "收工量尺与徒步装车", min: "15 min", desc: "钢卷尺量测 P1~P7 相对 P0 坐标 → 导出记录表 → 轻装返车" }
      ],
      defaultMeta: {
        siteName: "江夏 · 灵山西侧独立裸岩矿坑 (②)",
        supportMode: "重型测量三脚架（Y081 停车徒步 150m，不带小车）",
        H0: "125.0", holePitch: "15.0", baseWidth: "60.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "215", cr1DH: "36", cr1Elev: "9.6",
        cr2R: "185", cr2DH: "18", cr2Elev: "5.6",
        p0Box: "南岸干地喷漆 30×30cm P0 框 + 垂球十字"
      },
      steps: makeTripodSteps({
        pitchList: ["0°", "+12°", "+24°"],
        padNote: "南岸干燥坚硬土石高台",
        crWalkNote: "操作员 B 沿西侧旱道绕水至北崖高台（离水面 ≥8m）布放 CR1/CR2"
      }),
      chalkRows: TRIPOD_CHALK_ROWS
    },

    xiajiasi_dam: {
      siteId: "xiajiasi_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "双车道光滑柏油 · 0m 直推黄色小车首秀方案",
      missionTitle: "黄陂夏家寺主坝冬枯期迎水纯砌石坡「零垫板全套小车流程 + 水工护坡」实测",
      scientificRole: "全武汉唯一可将整台 50 kg 黄色液压升降小车从 SUV 尾门 0 m 直卸至光滑柏油路面的免审批户外水工大坝！最适合先跑通「户外电源 + 180 m 远程标定 + 全套 12-25 单变量双闭环」外业全流程，并专项验证水利干砌块石迎水坡（0% 草皮）监测效果。",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "P0 位于坝顶东南拐角柏油路，迎水坡向下倾斜且出露高差 10~15 m，采用 -6°/0°/+12° 三档兼顾下倾水工砌石护坡与坝顶防浪墙/灯柱。",
      bMaxFormula: "R0 ≈ 180 m ⇒ B_max = (0.65~0.80) × 180 × 0.0471 ≈ 5.5 ~ 6.8 m（全天免重标！）",
      apsPolicy: "开启 c1·R（斜距 80~260 m），并将坝顶防浪墙、启闭房与灯柱一并纳入视场增加高程多样性，避免纯低坡导致 VIF(tz) 升高。",
      workMaskSpec: "严格按方位/距离框选北侧迎水干砌块石护坡（0% 草皮）；在 azMask 中彻底剔除南侧 85% 绿草皮下游背水坡！",
      crewA: "操作员 A（东南拐角柏油路雷达端）：先在车尾前后 20 m 放反光锥筒警示过车，0 m 直推黄色小车完成全套 18 步流程。",
      crewB: "操作员 B（迎水坡石阶角反端）：沿迎水坡石阶步行至水面以上 ≥3 m 干燥块石面安放 CR1/CR2，对讲同步拧 6 次 CR2，遇过路车辆提前提醒避让。",
      timeBudget: [
        { phase: "锥筒布防 + 0m 尾门直卸", min: "18 min", desc: "免垫板！打开后备箱直接推下黄色小车 + 迎水坡放 CR1/CR2" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧，务必确认 -6° 低头拍照）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 柏油丝滑推车闭环", min: "26 min", desc: "光滑柏油原地偏航 + 2D 闭环 + 3m 重返框 SOP + 告警压测（20~23 帧）" },
        { phase: "收工量尺与极速装车", min: "10 min", desc: "量柏油粉笔点 L1~L7/R1~R7 → 小车推回后备箱收工" }
      ],
      defaultMeta: {
        siteName: "黄陂 · 夏家寺水库(木兰湖)东南拐角 (水2)",
        supportMode: "黄色升降小车 · 光滑柏油路 0m 直推（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "215", cr1DH: "-8.5", cr1Elev: "-2.3",
        cr2R: "162", cr2DH: "-6.0", cr2Elev: "-2.1",
        p0Box: "柏油路粉笔画 30×30cm P0 框 + L0,R0（旁摆锥筒）"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 沿迎水坡石阶在高于冬季枯水位 ≥3m 干砌石面安放 CR1/CR2（远离下游草坡）"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    daye_superpit: {
      siteId: "daye_superpit",
      mode: "tripod",
      usePlywood: false,
      modeBadge: "顶级期刊硬岩标杆 · 观景台轻装三脚架下倾方案",
      missionTitle: "黄石大冶铁矿百米纯硬岩天坑「下倾 0/-6/-18° 大高差 + 500 m 长距大气」顶刊实测",
      scientificRole: "发表 IEEE TGRS / ISPRS JPRS 的无争议终极硬岩实测场景：15+ 级纯坚硬岩质采矿台阶、0% 植被、ΔZ > 150 m、斜距 250~650 m，呈现满屏极高相干全场景二维形变热力图，并实测验证“高位俯视天坑/大坝”的下倾三档自标定模式。",
      pitchAngles: ["0°", "-6°", "-18°"],
      pitchReason: "P0 位于南缘高台观景台俯视垂直落差百余米的深部坑壁，采用 0°/-6°/-18° 下倾三档完整覆盖上、中、深部岩质台阶。",
      bMaxFormula: "R0 ≈ 480 m ⇒ B_max = (0.65~0.80) × 480 × 0.0471 ≈ 14.7 ~ 18.1 m（百米天坑首站建库一次管全年！）",
      apsPolicy: "强必选开启长距线性大气 c1·R（斜距跨度 250~650 m，坑内微气候垂直温湿分层强）；15+ 级大高差台阶使 tz 与 c1·R 极易分离！",
      workMaskSpec: "rngMask: [220, 660] m；剔除近景护栏旁瓣；观景台东西侧安全翼台布放 CR1/CR2（或联系矿方进入下级安全马道）。",
      crewA: "操作员 A（主观景台雷达端）：提前联系黄石国家矿山公园报备科研携三脚架入园；在观景台硬化石板面执行全套下倾建库与三脚架闭环搬站。",
      crewB: "操作员 B（侧翼硬地角反端 + 游客疏导）：在观景台侧翼安全硬地/对岸可控浅台布放 CR1/CR2，并协助提醒过往游客勿遮挡雷达主扇区。",
      timeBudget: [
        { phase: "入园报备 + 步行 200m 上台", min: "30 min", desc: "广场停车 → 2 人轻装搬运重型三脚架+雷达+移动电源走台阶上观景台" },
        { phase: "模块 1 · 下倾 3 档建库", min: "16 min", desc: "0° / -6° / -18° / 0° 归零锁死（13 帧，每档拍侧影确认下倾角）" },
        { phase: "模块 2 · 中轴升降与梯度搬站", min: "22 min", desc: "中轴纯升 +4~5cm → 横移 15 / 30 / 45 cm（12 帧）" },
        { phase: "模块 3 · 异路闭环与撤架重返", min: "24 min", desc: "异路回程 22cm → 回 P0 框闭环 → 撤架重返 SOP + 告警压测（14 帧）" },
        { phase: "收工量尺与导出归档", min: "12 min", desc: "量测观景台粉笔点 P1~P7 坐标 → 导出 Excel/CSV/JSON → 下山装车" }
      ],
      defaultMeta: {
        siteName: "黄石 · 大冶铁矿东露天采场 (④)",
        supportMode: "重型测量三脚架（南缘观景台硬化石板，步行 200m）",
        H0: "130.0", holePitch: "15.0", baseWidth: "60.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "120", cr1DH: "-12", cr1Elev: "-5.7",
        cr2R: "95", cr2DH: "-10", cr2Elev: "-6.0",
        p0Box: "观景台石板美纹胶带标 30×30cm P0 框（环保不留漆）"
      },
      steps: makeTripodSteps({
        pitchList: ["0°", "-6°", "-18°"],
        padNote: "南缘主观景台宽阔硬化石板平台",
        crWalkNote: "操作员 B 在观景台侧翼开阔处（无游客遮挡、居中 ±10° 范围）安放 CR1/CR2"
      }),
      chalkRows: TRIPOD_CHALK_ROWS
    },

    lushui_dam: {
      siteId: "lushui_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "49m 纯混凝土重力坝 · 高速直达黄色小车高坝首选",
      missionTitle: "赤壁陆水大坝（三峡试验坝）「49 m 纯混凝土重力坝 + 零植被三维重定位 + c1·R」标杆实测",
      scientificRole: "武汉都市圈 1.5 小时圈内唯一的 49 m 高纯预制混凝土重力坝（0% 草皮植被！），兼具「全程高速轻松直达、柏油/硬化地面免越野可用黄色小车」与「35–49 m 真实硬混凝土高差 + 8 孔钢闸门强散射」，是发表顶刊级大坝实测图的无争议首选！",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "西岸坝下硬化观景平台对视 49 m 全高混凝土重力坝体、8 孔闸门与坝顶启闭机架，-6°/0°/+12° 三档完整覆盖底部消力墩至坝顶钢构。",
      bMaxFormula: "R0 ≈ 195 m ⇒ B_max = (0.65~0.80) × 195 × 0.0471 ≈ 6.0 ~ 7.3 m（全天首站建库 1 次免重标！）",
      apsPolicy: "开启线性大气项 c1·R（斜距 100~310 m，且大坝上下游湿气存在微梯度）；49 m 高混凝土立体结构使 VIF(tz) 极低、垂向高差极易解耦！",
      workMaskSpec: "rngMask: [95, 320] m；框选混凝土重力坝全立面与泄洪闸墩，剔除近距下游泄水河面多径区；严格留出 CR1/CR2。",
      crewA: "操作员 A（西岸主题公园硬化平台端）：负责黄色小车 19 步单变量双闭环采集、90s 锁刹静置计时、与景区友好沟通及记录表填报。",
      crewB: "操作员 B（混凝土坝体侧翼硬地端）：在西侧混凝土安全台面布放 CR1/CR2，对讲机同步拧 6 次 CR2 并协助引导零星游客勿挡主波束。",
      timeBudget: [
        { phase: "高速直达停车 + 报备推车就位", min: "25 min", desc: "停西岸主题公园 P 位 → 硬化路直推黄色小车至观景台（免胶合板！）" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧，拍刻度与侧影照）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 硬化路推车闭环", min: "26 min", desc: "原地 10° 偏航 + 2D 闭环 + 3m 重返框 SOP + 超临界告警（20~23 帧）" },
        { phase: "收工量尺与导出归档", min: "12 min", desc: "量美纹胶带标记 L1~L7/R1~R7 → 撕除胶带无痕撤场 + 导出 Excel/CSV" }
      ],
      defaultMeta: {
        siteName: "赤壁 · 陆水水库主坝（三峡试验混凝土重力坝） (水5)",
        supportMode: "黄色升降小车 · 景区硬化路面直推（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "225", cr1DH: "24", cr1Elev: "6.1",
        cr2R: "145", cr2DH: "10", cr2Elev: "4.0",
        p0Box: "硬化平台美纹胶带标 30×30cm P0 框（景区环保无痕）"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 在混凝土重力坝西侧安全台面安放 CR1/CR2（远离下游水雾，居中心 ±10°）"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    daoguanhe_dam: {
      siteId: "daoguanhe_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "旅游柏油大道 0m 直推 · 武汉市内最高差水库迎水大坡",
      missionTitle: "新洲道观河主坝「旅游柏油大道 0 m 卸小车 + 宽阔纯块石/混凝土迎水大坡」实测",
      scientificRole: "在武汉市域内彻底摆脱矿坑泥路与门岗烦恼：沿着平滑双车道旅游大道 0 m 尾门直卸黄色小车，斜扫长达 420 m、斜面展宽 45~55 m 的 0% 草皮纯块石/混凝土迎水护坡（“青山秀水”坡面），兼顾极佳可达性与 15~25 m 真实水工高差。",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "西拐角旅游柏油路位于坝顶高程，采用 -6°/0°/+12° 三档兼顾下倾 15~25 m 的迎水纯砌石大坡与坝顶混凝土防浪墙/灯柱。",
      bMaxFormula: "R0 ≈ 215 m ⇒ B_max = (0.65~0.80) × 215 × 0.0471 ≈ 6.6 ~ 8.1 m（全天首站建库 1 次免重标！）",
      apsPolicy: "开启线性大气 c1·R（斜距 90~380 m）；务必将坝顶防浪墙、启闭建筑与灯柱一并纳入视场降低 VIF(tz)。",
      workMaskSpec: "严格框选南侧迎水纯块石/混凝土护坡（0% 草皮）；在 azMask 中彻底剔除北侧下游草皮坡（虽有白色网格但格内是草）！",
      crewA: "操作员 A（旅游大道西拐角雷达端）：先在公路前后 20 m 摆反光锥筒，0 m 卸小车执行 19 步单变量双闭环与 90s 静置计时。",
      crewB: "操作员 B（迎水石坡角反端）：沿干砌石坡步行至水面以上 ≥4 m 干燥平石面布放 CR1/CR2，对讲机同步执行 6 次 CR2 精密拧尺。",
      timeBudget: [
        { phase: "锥筒布防 + 0m 尾门直卸", min: "18 min", desc: "免胶合板！旅游柏油大道直卸黄色小车 + 迎水石坡放 CR1/CR2" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧，拍刻度照留证）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 柏油丝滑推车闭环", min: "26 min", desc: "光滑柏油原地偏航 + 2D 闭环 + 3m 重返框 SOP + 告警压测（20~23 帧）" },
        { phase: "收工量尺与快速装车", min: "10 min", desc: "量测粉笔点 L1~L7/R1~R7 → 导出 Excel/CSV → 极速撤场" }
      ],
      defaultMeta: {
        siteName: "新洲 · 道观河水库主坝（旅游大道西拐角） (水4)",
        supportMode: "黄色升降小车 · 旅游柏油大道 0m 直推（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "255", cr1DH: "-12", cr1Elev: "-2.7",
        cr2R: "135", cr2DH: "-7", cr2Elev: "-3.0",
        p0Box: "西拐角柏油路粉笔画 30×30cm P0 框 + 锥筒警示"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 沿南侧迎水块石坡在高出水位 ≥4m 干石面安放 CR1/CR2（严避北侧下游草坡）"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    yuanjisi_dam: {
      siteId: "yuanjisi_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "环湖柏油路 0m 直推 · 新加固 650m 纯白混凝土面板",
      missionTitle: "黄陂院基寺主坝（59 min 直达）「新加固纯白混凝土迎水面板 + 零鱼塘绕避」实测",
      scientificRole: "距武汉大学不到 1 小时车程，采用“绕开下游鱼塘、从西端环湖柏油路斜扫北侧新加固纯白混凝土迎水护坡”的巧妙站位，获得长达 650 m、0% 植被的极齐整强反射混凝土坝面，极适合作为市内日常重复外业试验场！",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "西端半岛环湖路俯/平视北侧 650 m 纯白混凝土迎水护坡与东侧混凝土闸房、护栏，采用 -6°/0°/+12° 三档标定。",
      bMaxFormula: "R0 ≈ 240 m ⇒ B_max = (0.65~0.80) × 240 × 0.0471 ≈ 7.3 ~ 9.0 m（单库管全天！）",
      apsPolicy: "开启线性大气 c1·R（斜距 80~360 m）；同步把坝顶防浪墙与东侧闸房结构纳入工作区以增强高程梯度。",
      workMaskSpec: "严格框选北侧亮白纯混凝土迎水面板（Az ≈ 62°）；彻底掩膜剔除东南侧下游草皮坡与精养鱼塘！",
      crewA: "操作员 A（西端环湖柏油路端）：公共路边摆放反光锥筒，0 m 卸黄色小车完成全套 19 步控制变量流程（不进管理所院区）。",
      crewB: "操作员 B（迎水混凝土坡面端）：轻步走至干燥混凝土面板（离水面 ≥3 m）安放 CR1/CR2，对讲机配合完成 6 次精密拧尺，零垃圾遗留。",
      timeBudget: [
        { phase: "59 min 直抵 + 0m 卸车", min: "18 min", desc: "环湖柏油路停靠放锥筒 → 0m 推下黄色小车 + 放 CR1/CR2" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 柏油推车闭环", min: "26 min", desc: "原地偏航 + 2D 闭环 + 3m 重返框 SOP + 超临界告警（20~23 帧）" },
        { phase: "收工量尺与无痕撤场", min: "10 min", desc: "量测 L1~L7/R1~R7 → 导出 Excel/CSV → 饮用水源地零残留撤离" }
      ],
      defaultMeta: {
        siteName: "黄陂 · 院基寺水库主坝（环湖路混凝土面板） (水1)",
        supportMode: "黄色升降小车 · 环湖柏油路 0m 直推（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "310", cr1DH: "-9", cr1Elev: "-1.7",
        cr2R: "195", cr2DH: "-6.5", cr2Elev: "-1.9",
        p0Box: "环湖柏油路粉笔画 30×30cm P0 框 + 锥筒"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 在北侧纯白混凝土迎水坡高于水面 ≥3m 干燥处安放 CR1/CR2（饮用水源文明作业）"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    sangujing_dam: {
      siteId: "sangujing_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "53 min 最近水库 · 90° L 弯西堤近正交柏油首秀场",
      missionTitle: "黄陂三姑井主坝（西堤 90° 直角弯）「53 min 最近柏油直推 + 45°~65° 正交视角」演练",
      scientificRole: "全武汉离武大最近（仅 53 min）、且罕见具备 90° 垂直突出西堤的水库：站在西堤柏油路上可获 45°~65° 近正交大入射角直扫 350 m 主坝砌石迎水坡（信噪比与横向 GDOP 远优于常规掠射！），是把整台黄色小车第一次拉出校门跑通户外全链路的绝佳轻松练手场！",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "西堤柏油路平/微俯视东侧 350 m 砌石主坝，采用 -6°/0°/+12° 三档标定并检验长距 200~380 m 线性大气 c1·R。",
      bMaxFormula: "R0 ≈ 260 m ⇒ B_max = (0.65~0.80) × 260 × 0.0471 ≈ 8.0 ~ 9.8 m（全天免重标！）",
      apsPolicy: "开启 c1·R 验证长距大气；注意本坝高差偏小（8~12 m），主要考核水平双闭环、偏航、3m 重返 SOP 与大气斜率，大高差三维解耦请叠加水1/水2/坡1。",
      workMaskSpec: "rngMask: [110, 390] m；框选东侧主坝迎水纯砌石护坡与堤顶护栏，剔除南侧下游草皮与农田。",
      crewA: "操作员 A（西堤直道柏油端）：西堤安静少车，直接 0 m 卸下黄色小车，轻松跑通全套 19 步流程。",
      crewB: "操作员 B（东侧主坝迎水砌石端）：步行约 350 m 至主坝干燥砌石护坡（离水面 ≥3 m）安放 CR1/CR2，对讲同步拧 6 次 CR2。",
      timeBudget: [
        { phase: "53 min 直抵西堤 + 0m 卸车", min: "18 min", desc: "免胶合板！安静柏油堤顶直接推下黄色小车 + 放 CR1/CR2" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 堤顶丝滑推车闭环", min: "26 min", desc: "原地 10° 偏航 + 2D 闭环 + 3m 重返 SOP + 超临界告警（20~23 帧）" },
        { phase: "收工量尺与轻松返校", min: "10 min", desc: "量测 L1~L7/R1~R7 → 导出 Excel/CSV → 53 min 轻松回武大" }
      ],
      defaultMeta: {
        siteName: "黄陂 · 三姑井水库主坝（西堤 90° L弯） (水3)",
        supportMode: "黄色升降小车 · 西堤光滑柏油 0m 直推（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "335", cr1DH: "-6", cr1Elev: "-1.0",
        cr2R: "210", cr2DH: "-5", cr2Elev: "-1.4",
        p0Box: "西堤柏油路粉笔画 30×30cm P0 框 + L0,R0"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 绕西 L 角步行约 350m 至主坝迎水干砌石坡（离水 ≥3m）安放 CR1/CR2"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    lingshan_park: {
      siteId: "lingshan_park",
      mode: "cart",
      usePlywood: false,
      modeBadge: "40km内首选 · 公开景区硬化路（黄色小车/三脚架皆可）",
      missionTitle: "江夏灵山景区主矿坑（35.2 km）「铺装环湖硬化路 + 40~60 m 垂直裸岩陡崖」主力实测",
      scientificRole: "在距武大仅 35.2 km / 38 分钟车程内，彻底摆脱荒野泥路与采石场铁门困扰：依托灵山公开文旅景区北岸硬化环湖路，跨平静翡翠矿湖正扫 40~60 m 高陡纯裸岩瀑布崖壁，兼验证 workMask 截断 + D_A ≤ 0.18 滤除崖顶树林的实战能力。",
      pitchAngles: ["0°", "+12°", "+24°"],
      pitchReason: "北岸硬化环湖观景路仰视南侧 40~60 m 垂直赭红/灰岩矿坑峭壁，0°/+12°/+24° 三档覆盖整面陡崖。",
      bMaxFormula: "R0 ≈ 205 m ⇒ B_max = (0.65~0.80) × 205 × 0.0471 ≈ 6.3 ~ 7.7 m（全天首站建库 1 次终身免重标！）",
      apsPolicy: "开启线性大气 c1·R（斜距 140~255 m），但务必在 workMask 中硬截断 R > 255 m 的崖顶树林防污染大气斜率。",
      workMaskSpec: "rngMask: [135, 255] m；框选南侧垂直纯裸岩崖壁（江夏灵山矿山瀑布），剔除崖顶乔木与东侧花境草坡。",
      crewA: "操作员 A（北岸硬化环湖观景台端）：工作日前往，与园区安保出示测试函友好沟通后，用美纹胶带无痕划 P0 框执行全套 19 步流程。",
      crewB: "操作员 B（矿湖南岸干岩台端）：沿东侧游道步行绕湖至崖脚高出水面 ≥8 m 的安全干岩台安放 CR1/CR2，对讲机同步拧 6 次 CR2。",
      timeBudget: [
        { phase: "38 min 柏油直达 + 沟通就位", min: "25 min", desc: "停北岸景区停车场 → 硬化路推黄色小车就位（美纹胶带无痕标记）" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "0° / +12° / +24° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 硬化路推车闭环", min: "26 min", desc: "原地偏航 + 2D 闭环 + 3m 重返框 SOP + 告警压测（20~23 帧）" },
        { phase: "无痕撤场与导出归档", min: "12 min", desc: "量美纹胶带点位 → 撕除胶带无痕撤场 + 导出 Excel/CSV" }
      ],
      defaultMeta: {
        siteName: "江夏 · 灵山生态旅游区主矿坑 (近1)",
        supportMode: "黄色升降小车 · 景区硬化路直推（免胶合板！亦可换三脚架）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "235", cr1DH: "38", cr1Elev: "9.3",
        cr2R: "198", cr2DH: "22", cr2Elev: "6.4",
        p0Box: "北岸硬化台美纹胶带标 30×30cm P0 框（景区环保无痕）"
      },
      steps: makeCartSteps({
        pitchList: ["0°", "+12°", "+24°"],
        usePlywood: false,
        crWalkNote: "操作员 B 沿东岸游道绕至南岸陡崖下高出水面 ≥8m 干燥安全岩台安放 CR1/CR2"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    tudishan_bowl: {
      siteId: "tudishan_bowl",
      mode: "cart",
      usePlywood: true,
      modeBadge: "40km 档唯一硬岩候选 · 末 390m 修复道+发卡土坡须先探门禁",
      missionTitle: "江夏土地山纯裸岩采场（41.1 km / 37 min）「绕池塘北水泥路 → 175m 林荫道 + 215m 发卡矿道进平场」",
      scientificRole: "Z18（0.5 m/px）逐像素实路核实：从 Y045 绕方形池塘北侧水泥村道至 (114.18920, 30.28496) 右转，经 175 m 树荫修复便道与 215 m 宽阔发卡土坡直入南缘平场（图上停有 4–5 辆工程车），正北仰扫 5~6 级 0% 植被纯白石灰岩多级台阶。前提：须晴天 SUV 先探西口 (114.19077) 岗亭/门禁与土坡车辙，门锁或泥泞即转向柏油水库！",
      pitchAngles: ["0°", "+12°", "+24°"],
      pitchReason: "P0 位于南缘坑底干燥平场低位，正北 5~6 级纯白灰岩台阶逐级抬升 35~45 m，采用 0°/+12°/+24° 上仰三档全覆盖。",
      bMaxFormula: "R0 ≈ 175 m ⇒ B_max = (0.65~0.80) × 175 × 0.0471 ≈ 5.4 ~ 6.6 m（全天首站建库 1 次免重标！）",
      apsPolicy: "开启线性大气 c1·R（斜距 120~260 m）；5~6 级陡岩高差使 tz 与 c1·R 极易分离。",
      workMaskSpec: "rngMask: [110, 270] m；框选北侧 5~6 级纯白灰岩台阶，屏蔽前方坑底小积水潭与崖顶树林。",
      crewA: "操作员 A（南缘坑底平场端）：SUV 沿西南宽矿道直接驶入平场，车尾 ≤10 m 铺 2 块 18mm 胶合板卸黄色小车主导 19 步采集。",
      crewB: "操作员 B（北侧纯白灰岩一级台端）：沿西侧宽矿道缓坡步行绕至北侧干燥岩台（离水面 ≥8 m）安放 CR1/CR2，对讲同步拧 6 次 CR2。",
      timeBudget: [
        { phase: "青郑高速 37 min + 核实西口通车", min: "25 min", desc: "沿西侧村道驶入西南宽矿道抵南缘平场（若锁门立刻转向黄陂水库！）" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "0° / +12° / +24° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 板面推车双闭环", min: "26 min", desc: "原地偏航 + 2D 闭环 + 3m 重返框 SOP + 告警压测（20~23 帧）" },
        { phase: "收工量尺与导出撤场", min: "12 min", desc: "90s 统一量胶合板标记 L1~L7/R1~R7 → 导出 Excel/CSV 装车" }
      ],
      defaultMeta: {
        siteName: "江夏 · 土地山纯裸岩环形采场 (矿1)",
        supportMode: "黄色升降小车 + 2×18mm 胶合板（SUV 沿西南矿道直进平场）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "185", cr1DH: "22", cr1Elev: "6.8",
        cr2R: "165", cr2DH: "12", cr2Elev: "4.2",
        p0Box: "南缘平场胶合板面粉笔画 30×30cm P0 框 + L0,R0"
      },
      steps: makeCartSteps({
        pitchList: ["0°", "+12°", "+24°"],
        usePlywood: true,
        crWalkNote: "操作员 B 沿西侧宽矿道缓坡步行至北侧高出水面 ≥8m 的纯白灰岩一级台安放 CR1/CR2"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    hongqi_dam: {
      siteId: "hongqi_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "30km 市区首选水库 · 西岸平推 155m 直扫 205m 混凝土大坝",
      missionTitle: "江夏红旗水库（现凤栖湖公园 · 30.1 km / 33 min）「U 型西岸硬化半岛近正交扫 205 m 纯混凝土迎水坝 + 进水塔」",
      scientificRole: "全武汉 30 km 市区圈内综合条件最强的水库大坝（车程比黄陂三姑井缩短一半！）：205 m 长纯灰白混凝土/砌石迎水坝面（0% 植被）+ 突出水面的高耸混凝土进水启闭塔，Terrarium 3D DEM 实测结构高差 ~15 m（含启闭塔达 18–20 m）。利用西岸 U 型硬化半岛形成 45°~65° 近正交无遮挡视角，完美复刻 12-25 全套双闭环与长距线性大气测试。",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "P0 位于西岸硬化绿道中段平/微俯视 205 m 混凝土迎水坝坡、防浪墙与高耸进水启闭塔，-6°/0°/+12° 三档完整覆盖水面至塔顶立面。",
      bMaxFormula: "R0 ≈ 130 m ⇒ B_max = (0.65~0.80) × 130 × 0.0471 ≈ 4.0 ~ 4.9 m（全天首站建库 1 次免重标！）",
      apsPolicy: "开启线性大气 c1·R（跨水斜距 75~225 m）；务必把东侧高耸混凝土进水塔与坝顶护栏纳入视场，显著降低 VIF(tz)！",
      workMaskSpec: "rngMask: [70, 235] m；框选北侧 205 m 纯混凝土迎水坝面与进水塔（0% 草皮），严禁站在南广场（南坡脚有一排密树遮挡下部坝面）。",
      crewA: "操作员 A（西岸硬化绿道端）：汽车停郑店中学东侧柏油街（与坝顶同高，免爬坡！），沿平整公园绿道微下坡平推黄色小车 155 m 至 P0，用美纹胶带无痕划框主导 19 步采集。",
      crewB: "操作员 B（主坝迎水坡与进水塔端）：沿主坝顶步行 120~200 m 至混凝土迎水坡干台与进水塔旁安放 CR1/CR2，对讲机同步拧 6 次 CR2 并协助礼让零星散步市民。",
      timeBudget: [
        { phase: "33 min 抵郑店中学旁 + 平推 155m", min: "22 min", desc: "核查西口限宽桩 ≥60cm → 沿平缓公园绿道推黄色小车至西岸 P0（免胶合板！）" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧，拍刻度与侧影照）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 绿道平滑推车闭环", min: "26 min", desc: "原地 10° 偏航 + 2D 闭环 + 3m 重返框 SOP + 超临界告警（20~23 帧）" },
        { phase: "无痕撤场与导出归档", min: "12 min", desc: "量美纹胶带标记 L1~L7/R1~R7 → 撕除胶带无痕返车 + 导出 Excel/CSV" }
      ],
      defaultMeta: {
        siteName: "江夏 · 红旗水库主坝（凤栖湖公园） (市1)",
        supportMode: "黄色升降小车 · 西岸平整公园硬化绿道平推 155m（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "177", cr1DH: "5.5", cr1Elev: "1.8",
        cr2R: "108", cr2DH: "2.5", cr2Elev: "1.3",
        p0Box: "西岸硬化绿道美纹胶带标 30×30cm P0 框（公园无痕作业）"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 沿主坝顶将 CR1 置于东侧进水塔引桥稳固混凝土台、CR2 置于坝中迎水干燥石台（离水 ≥3m）"
      }),
      chalkRows: CART_CHALK_ROWS
    },

    jiufeng_dam: {
      siteId: "jiufeng_dam",
      mode: "cart",
      usePlywood: false,
      modeBadge: "20km 全城最近 · 工作日清晨 25 分钟光谷极速联调场",
      missionTitle: "光谷九峰水库主坝（20.4 km / 28 min）「东岸柏油堤顶路跨水 150 m 直扫六孔纯混凝土溢流闸坝」",
      scientificRole: "全武汉离武汉大学最近的纯混凝土溢流闸坝（光谷核心腹地仅 20.4 km / 不到半小时！），专门用于「工作日清晨极速户外联调」：验证大容量逆变电源续航、150 m 跨水多径抑制与黄色小车全套 19 步野外流程；上午出门中午即可回实验室跑完 MATLAB 验收！",
      pitchAngles: ["-6°", "0°", "+12°"],
      pitchReason: "东岸堤顶路临水湾平视西南侧 ~95 m 宽、6 孔纯混凝土溢流闸坝与桥墩，采用 -6°/0°/+12° 三档标定（注意坝高仅 8~10 m，宜兼采启闭机房与护栏）。",
      bMaxFormula: "R0 ≈ 142 m ⇒ B_max = (0.65~0.80) × 142 × 0.0471 ≈ 4.3 ~ 5.3 m（全天免重标！）",
      apsPolicy: "开启 c1·R 检验短距跨水湿气梯度；因坝高仅 8~10 m（高差有限），主要考核水平双闭环、偏航与野外工作流，大高差三维解耦主实验请赴凤栖湖/道观河/陆水。",
      workMaskSpec: "rngMask: [105, 195] m；严格框选中间 ~95 m 六孔纯混凝土溢流闸坝、桥墩与启闭塔，剔除西南岸书画路背后树林与偶发过路车辆。",
      crewA: "操作员 A（东岸堤顶路柏油端）：务必工作日清晨（7:30–10:30）前往，放反光锥筒后 0~15 m 卸黄色小车（若堤顶路设卡则停书画路南口平推 ~110 m），无痕美纹胶带标点。",
      crewB: "操作员 B（混凝土溢流闸坝端）：步行 ~150 m 至混凝土闸墩侧翼干燥安全台面安放 CR1/CR2，对讲机同步拧 6 次 CR2 并留意过路行人/车辆。",
      timeBudget: [
        { phase: "28 min 抵光谷堤顶路 + 锥筒布防", min: "18 min", desc: "工作日清晨到场核查临停 → 0~15m 卸小车（若设卡则南口平推 ~110m）" },
        { phase: "模块 1 · 首站 3 档建库", min: "16 min", desc: "-6° / 0° / +12° / 0° 归零锁死（13 帧）" },
        { phase: "模块 2 · 刚性 6 孔闭环", min: "26 min", desc: "X2 → X2(+3.5cm 唯一升降) → X4 → X5 → X3 → X1 → X0 死锁（21 帧）" },
        { phase: "模块 3 · 柏油推车双闭环", min: "24 min", desc: "原地偏航 + 2D 闭环 + 3m 重返框 SOP + 告警压测（20~23 帧）" },
        { phase: "收工量尺 + 中午回武大", min: "10 min", desc: "量美纹胶带 L1~L7/R1~R7 → 无痕撤场 28 min 返校处理数据" }
      ],
      defaultMeta: {
        siteName: "光谷 · 九峰水库主坝（兰亭公园旁） (市2)",
        supportMode: "黄色升降小车 · 东岸柏油堤顶路 0~15m 卸车（免胶合板！）",
        H0: "72.7", holePitch: "10.16", baseWidth: "80.0",
        cr2L0: "2.00", cr2Dir: "push",
        cr1R: "122", cr1DH: "3.0", cr1Elev: "1.4",
        cr2R: "162", cr2DH: "2.5", cr2Elev: "0.9",
        p0Box: "堤顶路临水湾美纹胶带标 30×30cm P0 框 + 反光锥筒"
      },
      steps: makeCartSteps({
        pitchList: ["-6°", "0°", "+12°"],
        usePlywood: false,
        crWalkNote: "操作员 B 步行 ~150m 至六孔混凝土溢流闸坝东西两端安全干台安放 CR1/CR2（远离水面并避让行人）"
      }),
      chalkRows: CART_CHALK_ROWS
    }
  };

  // Equipment Packing Checklist Catalog (site-aware tagging: req | opt | skip)
  // Modes: cart_ply (坡1, 坡2), cart_asph (水2, 水3, 水4, 水5), cart_park (水1 陆水), tripod_wild (坡3), tripod_park (坡4)
  const EQUIPMENT_CATALOG = [
    {
      catId: "radar", catName: "A. 核心雷达与野外供电采集组", catIcon: "📡",
      items: [
        { id: "eq_radar",   name: "16.85 GHz 商用转臂式 Arc-SAR 主机（23100084）", spec: "出发前查 0° 俯仰定位孔螺丝、旋转臂紧固及镜头无异物", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_power",   name: "大容量户外移动电源（1–2 kWh + 220V 纯正弦波逆变）", spec: "野外矿坑/大坝无市电！满电确保连续供电 ≥4 小时（含备用原装电池）", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_laptop",  name: "满电采集笔记本电脑 + 备用充电宝/车载逆变器", spec: "提前清出 ≥20 GB 硬盘空间、核对北京时间同步、关闭自动休眠", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_lan",     name: "超五类/六类屏蔽网线 ×2（主用 5m + 备用 1 根）", spec: "推车移动时留足松弛余量，防止拉扯网口引发采集掉帧", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_shade",   name: "防晒遮光罩 / 折叠小凳 / 应急防雨塑料布", spec: "户外强光下看清电脑实时成像图，突遇微雨迅速遮盖主机", req: { cart_ply: "opt", cart_asph: "opt", cart_park: "opt", tripod_wild: "opt", tripod_park: "opt" } }
      ]
    },
    {
      catId: "platform", catName: "B. 承载平台与重定位机械结构组（按场地自动适配）", catIcon: "🚜",
      items: [
        { id: "eq_cart",    name: "黄色 8×4 钻孔液压剪叉升降平台小车（~50 kg）", spec: "出发前检查四轮万向刹紧固度与液压泄压阀无缓沉漏油", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "skip", tripod_park: "skip" } },
        { id: "eq_plate",   name: "3D 打印黑色多孔底板 + 4 套 M12 螺栓螺母 + 扳手 ×2", spec: "核查 V2 TPU 垫片无开裂；全程正装，户外无需带前伸悬臂架", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "skip", tripod_park: "skip" } },
        { id: "eq_plywood", name: "2 块 1.2×1.2 m × 18 mm 覆膜胶合板 + 4 块橡胶防溜轮楔", spec: "矿区压实碎石平盘必带！光滑柏油水库大坝完全免带", req: { cart_ply: "req", cart_asph: "skip", cart_park: "skip", tripod_wild: "skip", tripod_park: "skip" } },
        { id: "eq_weight",  name: "平台车左端防倾覆配重块（或压放户外电源箱）", spec: "雷达移孔至右端 X4/X5 时压在车体另一侧，彻底消除悬臂偏重", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "skip", tripod_park: "skip" } },
        { id: "eq_tripod",  name: "重型测量三脚架（带水准气泡 + 摇臂升降中轴）+ 转接法兰", spec: "泥路/林间台阶场地必带；景区大坝若不便推小车亦可作为灵活备选", req: { cart_ply: "opt", cart_asph: "skip", cart_park: "opt", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_pad",     name: "三脚架脚钉防滑垫 / 小铁锤（土石地稳固脚钉）", spec: "防止软土缓沉引发分钟级假位移，石板观景台保护地面不刮花", req: { cart_ply: "skip", cart_asph: "skip", cart_park: "skip", tripod_wild: "req", tripod_park: "req" } }
      ]
    },
    {
      catId: "targets", catName: "C. 双角反射器与外部真值量测工具组", catIcon: "📐",
      items: [
        { id: "eq_cr1",     name: "静止大角反射器 CR1 + 稳固脚架/防风沙袋", spec: "全天零触碰，作为 0.00 mm 虚警基准（严格留出不入解）", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_cr2",     name: "移动小角反射器 CR2 + 精密螺旋测微滑台 + 干燥平垫板", spec: "★出发前检查滑台剩余行程 ≥11 mm！滑台底座压实放平防晃", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_laser",   name: "手持激光测距仪（带仰角测倾功能，量程 ≥300 m）", spec: "实测 CR1/CR2 及坝面/岩壁特征点斜距 R、高差 ΔH 与外部真实仰角", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_tape",    name: "5 m 钢卷尺（毫米刻度）+ 30 m 皮尺", spec: "量步 07 台高 H（精度 ≤0.5 mm）与收工后 L1~L7/P1~P7 地面坐标", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_chalk",   name: "粉笔 + 美纹纸胶带 + 粗头油性记号笔", spec: "画 30×30cm P0 驻车框与 L/R 角点（陆水/大冶景区务必用无痕美纹胶带！）", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_inclin",  name: "手机水平倾角仪 App（或小型数字水平盒 ±0.1°）", spec: "上场核查路面/胶合板倾角 ≤1.0°（免倾角仪红线！）", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_ts",      name: "全站仪 + 棱镜（选带，用于发表论文级外部真值互检）", spec: "架在侧后方 4~5 m 处独立复核雷达中心 3D 坐标与角反位移真值", req: { cart_ply: "opt", cart_asph: "opt", cart_park: "opt", tripod_wild: "opt", tripod_park: "opt" } }
      ]
    },
    {
      catId: "safety", catName: "D. 野外通联、准入证明与安全保障组", catIcon: "🦺",
      items: [
        { id: "eq_radio",   name: "对讲机 ×2（满电，通信距离 ≥1 km）或免提蓝牙通话", spec: "百米大坝/采场同步下达 6 次拧 CR2 口令与避让过车极关键！", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_letter",  name: "武汉大学测绘学院科研外业测试函（纸质盖章 + 电子扫描件）", spec: "进乌龙泉矿区门岗、陆水三峡试验坝或黄石矿山公园沟通的“通行证”", req: { cart_ply: "req", cart_asph: "opt", cart_park: "req", tripod_wild: "opt", tripod_park: "req" } },
        { id: "eq_cones",   name: "反光安全背心 ×2 + 折叠反光交通锥筒 ×2", spec: "道观河/院基寺/夏家寺/三姑井坝顶公路停靠作业必带！前后 20 m 设警示", req: { cart_ply: "opt", cart_asph: "req", cart_park: "opt", tripod_wild: "opt", tripod_park: "opt" } },
        { id: "eq_gloves",  name: "防滑登山鞋 + 防滑劳保手套 ×2", spec: "抬 50 kg 黄色小车上下后备箱、搬设备及走石砌护坡防滑防刮伤", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_phone",   name: "双手机（1 部拍照留证俯仰刻度与 CR2 读数 + 1 部填网页记录表）", spec: "本网页离线缓存于浏览器 LocalStorage，山里弱网也能顺畅填表导出！", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } },
        { id: "eq_water",   name: "饮用水、保温热水、干粮与简易急救创可贴", spec: "水库与矿区周边商铺稀疏，单趟实验含往返约 3.5~5 小时", req: { cart_ply: "req", cart_asph: "req", cart_park: "req", tripod_wild: "req", tripod_park: "req" } }
      ]
    }
  ];

  // 8 Battle-Tested Field Iron Rules directly from 40cb64a7-501b-4860-b4b8-636b885f2311
  const FIELD_IRON_RULES = [
    {
      num: "铁律 01", level: "danger", title: "推车锁刹后必静置 1–2 分钟再采有效帧",
      origin: "源自 2026-12-25 步 18 实测发现",
      body: "轮式小车推行急停锁死万向刹后的前 1–2 分钟，轮胎橡胶与 TPU 减震底座存在约 0.7 mm 的应力弛豫慢滑；静置稳定后同站噪声立刻回落至 <0.05 mm。本网页记录表已内置一键「⏱ 90s 锁刹静置倒计时」！",
      check: "每次移动小车锁刹后启动 90s 倒计时，人站到雷达背后再开始记首帧。"
    },
    {
      num: "铁律 02", level: "danger", title: "严格控制变量：全程落底 H0，全天仅 1 次升降",
      origin: "源自 12-16 & 12-25 零液压沉降实践",
      body: "除专门的纯垂向验证步（步 07 或 T_z4）外，所有首站建库、刚性移孔与推车环路一律在液压/中轴彻底落底的机械硬限位 H0 下采集，彻底杜绝液压缓沉。唯一一次升台后静置 30s 并用钢尺扫前后复核四角高度（≤0.5 mm），扫完立刻泄压落底！",
      check: "严禁一边换孔一边抬升；唯一升降步记录扫前/扫后双台高。"
    },
    {
      num: "铁律 03", level: "danger", title: "俯仰正负号拍照铁律 + 归 0° 后全天锁死",
      origin: "源自 2026-12-09 `-6°` 符号踩坑复盘",
      body: "明确口诀：『+ 抬头看山顶，- 低头看坑底/水面』。首站 3 档标定时每转一档必拍【刻度盘近照 + 机身侧影照】双重留证；归零拧入 0° 机械定位孔并复测 3 帧后，全天再也不碰俯仰螺丝！",
      check: "核对首站 3 档角度表（陡崖 0/+12/+24° · 坝坡 -6/0/+12° · 天坑 0/-6/-18°）。"
    },
    {
      num: "铁律 04", level: "warn", title: "CR2 顺向预紧消空回 + 仅 5–6 次关键里程碑",
      origin: "源自 12-25 零误报极简减负设计",
      body: "开机前沿推进方向先预旋 2.00 mm 吃紧丝杠空回记 L0，并在记录表明确勾选「推近雷达(-)」或「拉远雷达(+)」。全程仅在红底高亮的 5–6 个里程碑站拧动（其余站免跑，天然构成零误报纯位姿盲测！）；仅末站反退时采用「超退 0.50 mm 再正进回准」消空回法。",
      check: "每拧一次 CR2 拍一张千分尺微距照并在记录表实拧栏打勾确认。"
    },
    {
      num: "铁律 05", level: "warn", title: "双角反居中 ±10° + 高出水面 ≥8–10 m 杜绝多径",
      origin: "源自 12-16 湿雪 `-0.55 mm` 镜像多径教训",
      body: "初始摆车让 CR1/CR2 落在 90° 有效扇区正中 ±10° 内，即使后续车头偏航 ±15–20° 仍绝不出窗！同时角反严禁贴水面或湿泥摆放（乌龙泉/灵山矿坑湖高出水面 ≥8–10 m，夏家寺水库高出枯水位 ≥3 m），否则镜面多径会诱发亚毫米级幅相失真。",
      check: "试扫首帧检查双角反尖峰信噪比（SNR ≥ 25 dB）与方位角是否居中。"
    },
    {
      num: "铁律 06", level: "info", title: "三级空间基线红线与双侧 50:50 均衡锚点",
      origin: "源自 183 组全组合跨站盲测 + 命题 2 GDOP 定理",
      body: "受 2.7° 方位波束限制：B ≤ 15 cm 为强安全区（锁谷率 96~100%），15–35 cm 为安全过渡区（双侧均衡锚点下 16–25 cm 达 93.8%），B > 35 cm 跨过临界限，B > 50 cm 必失相干（触发软件拒锁告警）。大跨度移动务必走 ≤20 cm 短步并推回 P0 框做 E5 双向空间闭环！",
      check: "摆车保证左右两翼均有刚性裸岩/砌石覆盖，不让锚点偏向单侧。"
    },
    {
      num: "铁律 07", level: "info", title: "百米长距大气 c1·R 必开 & 单库终身免重标定律",
      origin: "源自 Part A2 VIF 诊断 & Part B2 跨尺度定律",
      body: "实测与理论双证：R > 100 m 户外边坡/大坝务必在解算中联合反演线性大气项 c1·R（但切勿开启无约束 c_z·Z 防止 VIF 暴涨至 30！）。得益于 B_max(R) = η·R·Δθ_az，在 180–480 m 真实户外场地单次建库可无偏覆盖 5.5–18 m，全天绝无需中途重标！",
      check: "夏家寺等低高差坡须把坝顶灯柱/防浪墙纳入视场以降低 VIF(tz)。"
    },
    {
      num: "铁律 08", level: "info", title: "每站必采 ≥3 帧 + 地面坡度 ≤1.0° + 异常帧即记",
      origin: "源自 0.48° 编码器跳变审计 & Part A3 倾角边界",
      body: "23100084 约 30% 帧对存在 ±0.48° 编码器起始角刚性跳变，故严禁采单帧（首站基准采 4 帧，其余每站 ≥3 帧）。地面/胶合板找平在 ≤1.0° 内即可完全免倾角仪；若采帧途中闯入行人、过车或强阵风，立即在记录表「现场备注」栏写明废帧号供回室一键剔除。",
      check: "收工前在记录表页点击「导出 Excel (.xlsx)」和「导出 JSON 备份」双保险留存。"
    }
  ];

  const MATLAB_CHEATSHEET = [
    { k: "精确中心载频 E1", v: "fc = 16.85e9 (λ = 17.792 mm)，切勿沿用 16.60 GHz 起跳频（会引入 +1.5% 比例误差）" },
    { k: "物理复场还原", v: "S_phys = complex(double(S)) * meta.ampScale；插值前必沿距离向乘 (-1)^(c-1) 基带解调" },
    { k: "同站堆栈筛点", v: "Stage 1 亚像素配准消除 ±0.48° 编码器跳变，多帧幅值离差 D_A ≤ 0.16–0.18 筛出刚性 PS" },
    { k: "严格 Holdout", v: "将 CR1（含 ±1.2 m 旁瓣环）与 CR2 彻底踢出求解器与标定池，仅用于盲测精度验收" },
    { k: "长距大气与闭环", v: "R > 100 m 开启线性大气 c1·R（关 c_z·Z）；大跨度/多历元启用 E2 重叠掩膜 + E5 双向李群闭环平差" },
    { k: "无缝导入本表", v: "本网页导出的 UTF-8 CSV 可直接用 MATLAB readtable('field_log_*.csv') 自动解析分组时间窗与 CR2 真值！" }
  ];

  function siteReqMode(siteId) {
    if (siteId === "wulongquan_gezishan" || siteId === "wulongquan_main" || siteId === "tudishan_bowl") return "cart_ply";
    if (siteId === "lushui_dam" || siteId === "lingshan_park" || siteId === "hongqi_dam" || siteId === "jiufeng_dam") return "cart_park";
    if (siteId === "xiajiasi_dam" || siteId === "daoguanhe_dam" || siteId === "yuanjisi_dam" || siteId === "sangujing_dam") return "cart_asph";
    if (siteId === "lingshan_west") return "tripod_wild";
    return "tripod_park";
  }

  return {
    CONSTANTS,
    CR2_SCHEDULES,
    SITES,
    EQUIPMENT_CATALOG,
    FIELD_IRON_RULES,
    MATLAB_CHEATSHEET,
    siteReqMode
  };
})();
