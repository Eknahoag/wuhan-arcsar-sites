// Bespoke per-site engineering deployment SVG schematics (5 independent layouts)
window.buildSiteSvg = function(s) {
  const commonDefs = `
    <defs>
      <marker id="arrC" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#38bdf8"/>
      </marker>
      <marker id="arrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#4ade80"/>
      </marker>
      <marker id="arrY" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="#facc15"/>
      </marker>
      <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#00f0ff" stop-opacity="0.04"/>
      </linearGradient>
    </defs>`;

  const drawSUV = (x, y, lbl) => `
    <g transform="translate(${x},${y})">
      <rect x="0" y="24" width="110" height="36" rx="7" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/>
      <polygon points="18,24 34,4 94,4 104,24" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.6"/>
      <line x1="104" y1="8" x2="124" y2="-2" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="62" r="11" fill="#0f172a" stroke="#e2e8f0" stroke-width="2.5"/>
      <circle cx="88" cy="62" r="11" fill="#0f172a" stroke="#e2e8f0" stroke-width="2.5"/>
      <text x="55" y="45" fill="#eff6ff" font-size="11.5" font-weight="700" text-anchor="middle">${lbl}</text>
    </g>`;

  const drawYellowCart = (x, y, withBoard) => `
    <g transform="translate(${x},${y})">
      ${withBoard ? `
        <rect x="-26" y="72" width="136" height="9" rx="2" fill="#d97706" stroke="#fef08a" stroke-width="1.5"/>
        <text x="42" y="96" fill="#fde68a" font-size="11" font-weight="700" text-anchor="middle">2× 1.2m × 18mm 胶合板找平 + 防溜轮楔</text>
      ` : `
        <rect x="-32" y="72" width="150" height="9" rx="2" fill="#334155" stroke="#4ade80" stroke-width="1.5"/>
        <text x="42" y="96" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">光滑柏油硬地 · 0m 直卸免垫板丝滑推行</text>
      `}
      <rect x="8" y="59" width="68" height="7" fill="#eab308" stroke="#fef08a" stroke-width="1.2"/>
      <circle cx="17" cy="69" r="4.5" fill="#111827" stroke="#f8fafc" stroke-width="1.3"/>
      <circle cx="67" cy="69" r="4.5" fill="#111827" stroke="#f8fafc" stroke-width="1.3"/>
      <line x1="17" y1="59" x2="67" y2="25" stroke="#facc15" stroke-width="3"/>
      <line x1="67" y1="59" x2="17" y2="25" stroke="#facc15" stroke-width="3"/>
      <rect x="5" y="18" width="74" height="8" rx="1.5" fill="#eab308" stroke="#fef9c3" stroke-width="1.4"/>
      <rect x="24" y="12" width="36" height="6" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="37" y="-2" width="10" height="14" fill="#e2e8f0" stroke="#0f172a" stroke-width="1"/>
      <rect x="27" y="-12" width="32" height="11" rx="2" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/>
      <rect x="86" y="28" width="74" height="32" rx="5" fill="#0f172a" fill-opacity="0.88" stroke="#facc15" stroke-width="1.1"/>
      <text x="123" y="42" fill="#fef08a" font-size="10.5" font-weight="700" text-anchor="middle">单次液压升</text>
      <text x="123" y="55" fill="#fde68a" font-size="10" font-weight="700" text-anchor="middle">Δz=+3.5cm</text>
    </g>`;

  const drawTripod = (x, y, lblOffsetX = 0) => `
    <g transform="translate(${x},${y})">
      <line x1="34" y1="14" x2="8" y2="76" stroke="#cbd5e1" stroke-width="3"/>
      <line x1="34" y1="14" x2="34" y2="76" stroke="#94a3b8" stroke-width="2.5"/>
      <line x1="34" y1="14" x2="60" y2="76" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="24" y="8" width="20" height="7" rx="1.5" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="29" y="-4" width="10" height="12" fill="#e2e8f0"/>
      <rect x="19" y="-14" width="32" height="11" rx="2" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/>
      <rect x="${-66 + lblOffsetX}" y="82" width="200" height="22" rx="5" fill="#0f172a" fill-opacity="0.88" stroke="#38bdf8" stroke-width="1"/>
      <text x="${34 + lblOffsetX}" y="97" fill="#7dd3fc" font-size="11" font-weight="700" text-anchor="middle">重型三脚架 (地面标点搬站 15~45cm)</text>
    </g>`;

  let profile = "", plan = "";

  if (s.schematicType === "gezishan") {
    profile = `
      <polygon points="0,255 430,255 460,268 570,268 615,212 645,212 695,154 725,154 778,96 812,96 875,54 980,54 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="570,268 615,212 645,212 695,154 725,154 778,96 812,96 875,54 980,54 980,268" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
      ${drawSUV(22, 182, "SUV 车尾供电")}
      <line x1="150" y1="224" x2="225" y2="224" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="187" y="214" fill="#4ade80" font-size="11" font-weight="700" text-anchor="middle">车尾直卸 ≤5m</text>
      ${drawYellowCart(250, 174, true)}
      <polygon points="309,167 630,210 865,56" fill="url(#beamGrad)"/>
      <line x1="309" y1="167" x2="635" y2="210" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="309" y1="167" x2="710" y2="152" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="309" y1="167" x2="795" y2="94" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="309" y1="167" x2="865" y2="56" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="290" y="54" width="248" height="52" rx="8" fill="#082f49" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="414" y="75" fill="#7dd3fc" font-size="12" font-weight="700" text-anchor="middle">斜距 R = 140~320 m · B_max ≈ 7.8 m</text>
      <text x="414" y="94" fill="#e0f2fe" font-size="11" text-anchor="middle">高差 ΔZ = 40~80 m · 3档 0/+12/+24° + c1·R</text>
      <polygon points="710,140 701,154 719,154" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="526" y="132" width="166" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="609" y="147" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR2 测微滑台 (仅拧6次)</text>
      <polygon points="795,82 786,96 804,96" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="646" y="72" width="132" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="712" y="87" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR1 静止参考角反</text>
      <rect x="774" y="178" width="186" height="66" rx="8" fill="#1e293b" stroke="#22c55e" stroke-width="1.6"/>
      <text x="867" y="200" fill="#86efac" font-size="12.5" font-weight="700" text-anchor="middle">0% 植被纯灰岩台阶</text>
      <text x="867" y="218" fill="#cbd5e1" font-size="10.8" text-anchor="middle">中南平盘↔东北崖壁全干燥</text>
      <text x="867" y="234" fill="#fde68a" font-size="10.8" text-anchor="middle">角反居中心±10° · 离水≥10m</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="364" fill="#facc15" font-size="13" font-weight="700">俯视现场作业布局（压实碎石平盘 + 2 块胶合板拼接轨道 · 复刻 12-25 单变量双闭环方案）</text>
      <rect x="44" y="395" width="130" height="82" rx="8" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.8"/>
      <text x="109" y="432" fill="#eff6ff" font-size="12" font-weight="700" text-anchor="middle">SUV 停在雷达背面</text>
      <text x="109" y="450" fill="#bfdbfe" font-size="11" text-anchor="middle">户外电源供电 · 不遮视场</text>
      <rect x="215" y="390" width="185" height="90" fill="#92400e" stroke="#fde68a" stroke-width="2"/>
      <rect x="400" y="390" width="185" height="90" fill="#b45309" stroke="#fde68a" stroke-width="2"/>
      <rect x="235" y="405" width="128" height="60" rx="4" fill="#eab308" stroke="#fff" stroke-width="1.8"/>
      <text x="299" y="430" fill="#0f172a" font-size="11.5" font-weight="800" text-anchor="middle">模块1–2 锁轮不动</text>
      <text x="299" y="448" fill="#0f172a" font-size="10.2" font-weight="700" text-anchor="middle">3档建库+6孔闭环+1次升降</text>
      <rect x="435" y="405" width="128" height="60" rx="4" fill="#eab308" fill-opacity="0.45" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="5,4"/>
      <line x1="368" y1="435" x2="430" y2="435" stroke="#38bdf8" stroke-width="2.5" marker-start="url(#arrC)" marker-end="url(#arrC)"/>
      <text x="499" y="430" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">模块3 胶合板推车</text>
      <text x="499" y="448" fill="#bae6fd" font-size="10.2" text-anchor="middle">偏航+2D闭环+重返框SOP</text>
      <rect x="630" y="390" width="305" height="90" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="646" y="413" fill="#7dd3fc" font-size="12" font-weight="700">关键铁律（源自 12-25 实测经验）</text>
      <text x="646" y="434" fill="#e2e8f0" font-size="11.2">• 沿西岸白路绕湖进场，推车锁刹后静置 1~2 分钟再采</text>
      <text x="646" y="453" fill="#e2e8f0" font-size="11.2">• 板面划 30×30cm P0 框与 L/R 基准十字，收工量尺</text>
      <text x="646" y="472" fill="#fde047" font-size="11.2">• 2人协作：B员驻东北岩台对讲机同步拧 6 次 CR2</text>`;
  } else if (s.schematicType === "wulongquan_main") {
    profile = `
      <polygon points="0,240 385,240 415,278 585,278 620,235 660,235 715,172 750,172 805,108 845,108 910,54 980,54 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="402,262 598,262 585,278 415,278" fill="#0e7490" fill-opacity="0.72" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="500" y="274" fill="#cffafe" font-size="10.5" font-weight="700" text-anchor="middle">平静矿坑湖（前向镜面反射·无近距杂波）</text>
      ${drawSUV(22, 167, "SUV 南岸矿道")}
      ${drawYellowCart(225, 160, true)}
      <polygon points="284,152 645,232 900,56" fill="url(#beamGrad)"/>
      <line x1="284" y1="152" x2="730" y2="170" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="284" y1="152" x2="825" y2="106" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="284" y1="152" x2="905" y2="56" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="290" y="54" width="258" height="54" rx="8" fill="#082f49" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="419" y="75" fill="#7dd3fc" font-size="12" font-weight="700" text-anchor="middle">跨湖斜距 R = 220~450 m</text>
      <text x="419" y="95" fill="#e0f2fe" font-size="11" text-anchor="middle">长距大气 c1·R + 单库半径 B_max ≈ 13 m</text>
      <polygon points="732,158 723,172 741,172" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="520" y="148" width="194" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="617" y="163" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR2 (高出水面 ≥10m 防多径)</text>
      <polygon points="826,94 817,108 835,108" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="680" y="84" width="128" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="744" y="99" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1 静止大角反</text>
      <rect x="765" y="185" width="195" height="58" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.6"/>
      <text x="862" y="208" fill="#6ee7b7" font-size="12.5" font-weight="700" text-anchor="middle">1.2 km 纯白石灰岩断崖</text>
      <text x="862" y="228" fill="#cbd5e1" font-size="11" text-anchor="middle">0% 植被 · 双侧对称 GDOP 极佳</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="364" fill="#6ee7b7" font-size="13" font-weight="700">双岸对讲协作模式（南岸小车全套单变量双闭环 + 北岸高台角反同步盲测）</text>
      <rect x="44" y="388" width="275" height="96" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="60" y="411" fill="#7dd3fc" font-size="12" font-weight="700">① 南岸高台架设区（操作员 A）</text>
      <text x="60" y="432" fill="#e2e8f0" font-size="11.2">• 南岸矿道宽阔平直，铺 2 块 18mm 胶合板卸小车</text>
      <text x="60" y="451" fill="#e2e8f0" font-size="11.2">• 首站 0°/+12°/+24° 建库一次管全程（B_max≈13m）</text>
      <text x="60" y="470" fill="#fde047" font-size="11.2">• 同步验证 c1·R 长距大气与 tz 垂向可分离性</text>
      <rect x="342" y="388" width="285" height="96" rx="8" fill="#141e33" stroke="#facc15" stroke-width="1.4"/>
      <text x="358" y="411" fill="#fef08a" font-size="12" font-weight="700">② 北岸角反控制区（操作员 B 隔湖对讲）</text>
      <text x="358" y="432" fill="#e2e8f0" font-size="11.2">• 绕行环湖路抵达北崖干燥矿道上方一/二级岩台</text>
      <text x="358" y="451" fill="#e2e8f0" font-size="11.2">• 角反务必高出湖面 ≥10 m 杜绝水面镜面多径</text>
      <text x="358" y="470" fill="#86efac" font-size="11.2">• 对讲机口令同步拧 6 次螺旋测微器（跨 λ/2+反退）</text>
      <rect x="650" y="388" width="285" height="96" rx="8" fill="#2a1215" stroke="#f87171" stroke-width="1.4"/>
      <text x="666" y="411" fill="#fca5a5" font-size="12" font-weight="700">③ 准入核验与双站联踩策略</text>
      <text x="666" y="432" fill="#fecaca" font-size="11.2">• 与 ①A 鸽子山仅距 1.5 km，一趟踩点同时看完</text>
      <text x="666" y="451" fill="#fecaca" font-size="11.2">• 随车带武大测绘学院盖章测试函应对矿区门岗</text>
      <text x="666" y="470" fill="#fecaca" font-size="11.2">• 哪一侧入场无阻碍、风速小即优先展开全套实验</text>`;
  } else if (s.schematicType === "lingshan") {
    profile = `
      <polygon points="0,248 165,248 295,254 375,254 415,278 555,278 595,242 630,210 660,210 705,162 735,162 782,118 840,112 965,86 965,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="595,242 630,210 660,210 705,162 735,162 782,118 805,118 805,242" fill="#78716c" stroke="#facc15" stroke-width="2" stroke-dasharray="5,4"/>
      <ellipse cx="836" cy="96" rx="24" ry="15" fill="#15803d" stroke="#4ade80" stroke-width="1.2"/>
      <ellipse cx="882" cy="88" rx="28" ry="17" fill="#166534" stroke="#4ade80" stroke-width="1.2"/>
      <ellipse cx="928" cy="80" rx="26" ry="17" fill="#15803d" stroke="#4ade80" stroke-width="1.2"/>
      <rect x="790" y="44" width="174" height="40" rx="6" fill="#450a0a" stroke="#f87171" stroke-width="1.4"/>
      <text x="877" y="61" fill="#fca5a5" font-size="11" font-weight="700" text-anchor="middle">× 崖顶森林 (R > 270m)</text>
      <text x="877" y="76" fill="#fecaca" font-size="10.2" text-anchor="middle">workMask 截断 + D_A 滤除</text>
      <polygon points="402,264 568,264 555,278 415,278" fill="#0e7490" fill-opacity="0.72" stroke="#38bdf8" stroke-width="1.2"/>
      ${drawSUV(18, 174, "Y081 公路停靠")}
      <line x1="145" y1="228" x2="290" y2="228" stroke="#f87171" stroke-width="2.4" stroke-dasharray="5,4" marker-end="url(#arrY)"/>
      <text x="218" y="218" fill="#fca5a5" font-size="11" font-weight="700" text-anchor="middle">泥土小道 150m 轻装搬运</text>
      <text x="218" y="242" fill="#fecaca" font-size="10.2" text-anchor="middle">× 不带 50kg 黄色小车</text>
      ${drawTripod(306, 178, -28)}
      <polygon points="349,170 620,210 780,118" fill="url(#beamGrad)"/>
      <line x1="349" y1="170" x2="645" y2="208" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="349" y1="170" x2="720" y2="160" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="349" y1="170" x2="782" y2="118" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="298" y="54" width="236" height="52" rx="8" fill="#082f49" stroke="#facc15" stroke-width="1.4"/>
      <text x="416" y="75" fill="#fef08a" font-size="12" font-weight="700" text-anchor="middle">有效裸岩带 R = 160~265 m</text>
      <text x="416" y="94" fill="#e0f2fe" font-size="11" text-anchor="middle">高差 40~65 m · Y081 乡道免审批</text>
      <polygon points="720,148 711,162 729,162" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="526" y="138" width="182" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="617" y="153" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1/CR2 高台 (≥8m防多径)</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="364" fill="#38bdf8" font-size="13" font-weight="700">轻装重型三脚架闭环与跨天复测方案（零门禁保底 · 同步验证 D_A 抗植被掩膜能力）</text>
      <rect x="44" y="388" width="430" height="96" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="60" y="411" fill="#7dd3fc" font-size="12" font-weight="700">① 三脚架地面标桩搬站 + 中轴纯升降</text>
      <text x="60" y="432" fill="#e2e8f0" font-size="11.2">• 南岸干地喷漆 4 个站位标记（0 / 15 / 30 / 45 cm + 偏航闭环）</text>
      <text x="60" y="451" fill="#e2e8f0" font-size="11.2">• 中轴单次抬升 ΔZ=+4.0 cm 实测高差解耦，气泡调平 ≤1.0°</text>
      <text x="60" y="470" fill="#fde047" font-size="11.2">• 撤架离开后重返 P0 框随机架设，验证“无强制对中”单跳直解</text>
      <rect x="498" y="388" width="436" height="96" rx="8" fill="#141e33" stroke="#facc15" stroke-width="1.4"/>
      <text x="514" y="411" fill="#fef08a" font-size="12" font-weight="700">② 算法抗植被与长距大气处理要点</text>
      <text x="514" y="432" fill="#e2e8f0" font-size="11.2">• MATLAB workMask 严格截断 R > 270 m 的崖顶乔木带</text>
      <text x="514" y="451" fill="#e2e8f0" font-size="11.2">• 开启 Stage 1 多帧幅度离差 D_A ≤ 0.18 自动剔除零星灌木</text>
      <text x="514" y="470" fill="#86efac" font-size="11.2">• 西侧有陆上旱道绕水直通北崖岩台布放 CR1/CR2</text>`;
  } else if (s.schematicType === "xiajiasi") {
    profile = `
      <polygon points="0,252 435,252 465,252 540,210 660,152 840,122 980,122 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="465,252 540,210 660,152 840,122 840,136 665,165 548,220 480,258" fill="#94a3b8" stroke="#f8fafc" stroke-width="2"/>
      <rect x="465" y="246" width="515" height="18" fill="#0e7490" fill-opacity="0.55"/>
      <line x1="465" y1="246" x2="980" y2="246" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="865" y="261" fill="#bae6fd" font-size="11" font-weight="700" text-anchor="middle">12月—3月冬季枯水位（砌石护坡大面积出露）</text>
      ${drawSUV(22, 178, "SUV 柏油路直停")}
      <line x1="150" y1="224" x2="215" y2="224" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="182" y="214" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">0m 尾门直卸</text>
      ${drawYellowCart(242, 171, false)}
      <polygon points="301,164 550,208 830,125" fill="url(#beamGrad)"/>
      <line x1="301" y1="164" x2="565" y2="196" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="675" y2="148" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="825" y2="124" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="620,160 611,174 629,174" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="556" y="122" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="613" y="137" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR2 测微角反</text>
      <polygon points="750,125 741,139 759,139" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="698" y="88" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="755" y="103" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR1 静止参考</text>
      <rect x="260" y="54" width="290" height="54" rx="8" fill="#082f49" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="405" y="75" fill="#fde047" font-size="12" font-weight="700" text-anchor="middle">斜视纯干砌块石/混凝土迎水坡 (0% 草皮)</text>
      <text x="405" y="95" fill="#e0f2fe" font-size="11.2" text-anchor="middle">斜距 80~260 m · 出露高差 10~15 m · -6/0/+12°</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="362" fill="#fbbf24" font-size="12.5" font-weight="700">俯视拐角布设：光滑柏油 0m 直推 + 12-25 全套双闭环（严避下游草坡）</text>
      <polygon points="48,480 245,480 465,392 495,402 260,494 48,494" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/>
      <polygon points="245,480 465,392 440,382 225,470" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.2"/>
      <polygon points="260,494 495,402 526,416 295,501" fill="#166534" fill-opacity="0.7" stroke="#f87171" stroke-width="1.5" stroke-dasharray="4,4"/>
      <circle cx="242" cy="484" r="8" fill="#00f0ff" stroke="#fff" stroke-width="2"/>
      <text x="242" y="465" fill="#00f0ff" font-size="11" font-weight="800" text-anchor="middle">★ P0 东南拐角柏油</text>
      <text x="328" y="422" fill="#f8fafc" font-size="11" font-weight="700" transform="rotate(-21 328 422)">迎水纯砌石坡 (√ 扫这里!)</text>
      <text x="380" y="476" fill="#fca5a5" font-size="11" font-weight="700" transform="rotate(-21 380 476)">× 下游草皮坡 (85%草, 避开!)</text>
      <rect x="570" y="384" width="368" height="104" rx="8" fill="#141e33" stroke="#22c55e" stroke-width="1.4"/>
      <text x="586" y="407" fill="#86efac" font-size="12" font-weight="700">全武汉最省力“整台黄色小车”野外首秀场</text>
      <text x="586" y="428" fill="#e2e8f0" font-size="11.2">• 双车道光滑柏油路免带胶合板，直接粉笔画 P0 框与 L/R 点</text>
      <text x="586" y="447" fill="#e2e8f0" font-size="11.2">• 完整跑通刚性 6 孔 + 推车双闭环 + 3m 重返 SOP + 锥筒警示</text>
      <text x="586" y="466" fill="#fde047" font-size="11.2">• 注意：因坡面高差 10~15m，须将坝顶路灯柱/防浪墙一并纳入</text>
      <text x="586" y="482" fill="#fde047" font-size="11.2">  视场增加垂向仰角多样性，避免 VIF(tz) 共线退化</text>`;
  } else if (s.schematicType === "lushui") {
    profile = `
      <polygon points="0,252 435,252 465,274 585,274 615,248 635,248 665,78 790,78 818,248 980,248 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <!-- 49m Pure Concrete Gravity Dam Face & Spillway Piers -->
      <polygon points="645,248 665,78 788,78 815,248" fill="#94a3b8" stroke="#f8fafc" stroke-width="2.2"/>
      <rect x="680" y="94" width="14" height="148" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
      <rect x="712" y="94" width="14" height="148" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
      <rect x="744" y="94" width="14" height="148" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
      <rect x="665" y="64" width="123" height="14" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
      <rect x="448" y="256" width="152" height="18" fill="#0e7490" fill-opacity="0.72" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="524" y="269" fill="#cffafe" font-size="10" font-weight="700" text-anchor="middle">下游泄水河槽</text>
      ${drawSUV(20, 178, "景区P位柏油停车")}
      <line x1="146" y1="224" x2="215" y2="224" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="180" y="214" fill="#86efac" font-size="10.8" font-weight="700" text-anchor="middle">硬化路直推</text>
      ${drawYellowCart(242, 171, false)}
      <polygon points="301,164 648,242 666,78" fill="url(#beamGrad)"/>
      <line x1="301" y1="164" x2="652" y2="220" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="660" y2="152" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="666" y2="82" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="266" y="52" width="290" height="54" rx="8" fill="#082f49" stroke="#06b6d4" stroke-width="1.6"/>
      <text x="411" y="73" fill="#67e8f9" font-size="12" font-weight="700" text-anchor="middle">49 m 纯预制混凝土重力坝 (0% 植被!)</text>
      <text x="411" y="93" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 R=100~310 m · ΔZ 35~49 m · -6/0/+12°</text>
      <polygon points="658,150 649,164 667,164" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="466" y="138" width="174" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="553" y="153" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1/CR2 混凝土侧翼台</text>
      <rect x="812" y="132" width="152" height="66" rx="8" fill="#1e293b" stroke="#06b6d4" stroke-width="1.6"/>
      <text x="888" y="154" fill="#67e8f9" font-size="12" font-weight="700" text-anchor="middle">三峡试验坝标杆</text>
      <text x="888" y="173" fill="#cbd5e1" font-size="10.8" text-anchor="middle">8 孔钢闸门 + 混凝土墩</text>
      <text x="888" y="189" fill="#86efac" font-size="10.8" text-anchor="middle">零草皮 · 零泥路越野</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#67e8f9" font-size="13" font-weight="700">全程京港澳高速 G4 轻松直达 · 三峡试验坝主题公园硬化区全套双闭环布设</text>
      <rect x="44" y="386" width="290" height="98" rx="8" fill="#141e33" stroke="#06b6d4" stroke-width="1.4"/>
      <text x="60" y="409" fill="#67e8f9" font-size="12" font-weight="700">① 西岸柏油停车场 → 观景硬化台</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 下赤壁高速直达景区 P 位，免越野免泥路</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 硬化路直接推行黄色升降小车（免 18mm 胶合板）</text>
      <text x="60" y="468" fill="#fde047" font-size="11.2">• 主视向 Az≈64°，R=100~310m 全立面高相干</text>
      <rect x="352" y="386" width="285" height="98" rx="8" fill="#141e33" stroke="#facc15" stroke-width="1.4"/>
      <text x="368" y="409" fill="#fef08a" font-size="12" font-weight="700">② 为什么远胜武汉本地土石坝？</text>
      <text x="368" y="430" fill="#e2e8f0" font-size="11.2">• 武汉库坝多为草皮土石坝（高差仅 10~20m）</text>
      <text x="368" y="449" fill="#e2e8f0" font-size="11.2">• 陆水大坝是 49m 高纯混凝土重力坝，0% 植被！</text>
      <text x="368" y="468" fill="#86efac" font-size="11.2">• 天然完美验证 3D 高差解耦 + 长距 c1·R 大气</text>
      <rect x="655" y="386" width="283" height="98" rx="8" fill="#141e33" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="671" y="409" fill="#fde68a" font-size="12" font-weight="700">③ 现场沟通与防扰要点</text>
      <text x="671" y="430" fill="#e2e8f0" font-size="11.2">• 选工作日非泄洪时段，避开节假日大客流</text>
      <text x="671" y="449" fill="#e2e8f0" font-size="11.2">• 随车带武大科研测试函向主题公园友好报备</text>
      <text x="671" y="468" fill="#e2e8f0" font-size="11.2">• 角反安放于坝体西侧安全硬地，远离水雾区</text>`;
  } else if (s.schematicType === "daoguanhe") {
    profile = `
      <polygon points="0,252 420,252 460,252 548,195 685,126 865,98 980,98 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="460,252 548,195 685,126 865,98 865,116 692,143 558,208 480,258" fill="#cbd5e1" stroke="#f8fafc" stroke-width="2"/>
      <rect x="460" y="244" width="520" height="18" fill="#0e7490" fill-opacity="0.58"/>
      <line x1="460" y1="244" x2="980" y2="244" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="860" y="259" fill="#bae6fd" font-size="11" font-weight="700" text-anchor="middle">冬季枯水位（宽 45~55 m 迎水块石护坡全出露）</text>
      ${drawSUV(22, 178, "旅游大道柏油停")}
      <line x1="150" y1="224" x2="215" y2="224" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="182" y="214" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">0m 尾门直卸</text>
      ${drawYellowCart(242, 171, false)}
      <polygon points="301,164 550,196 860,102" fill="url(#beamGrad)"/>
      <line x1="301" y1="164" x2="575" y2="180" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="695" y2="124" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="855" y2="100" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="628,144 619,158 637,158" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="562" y="108" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="619" y="123" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR2 测微角反</text>
      <polygon points="768,104 759,118 777,118" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="712" y="68" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="769" y="83" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR1 静止参考</text>
      <rect x="248" y="50" width="302" height="54" rx="8" fill="#082f49" stroke="#3b82f6" stroke-width="1.6"/>
      <text x="399" y="71" fill="#93c5fd" font-size="12" font-weight="700" text-anchor="middle">武汉市内最宽阔纯砌石/混凝土迎水大坡 (0%草)</text>
      <text x="399" y="91" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 90~380 m · 出露高差 15~25 m · -6/0/+12°</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#93c5fd" font-size="13" font-weight="700">新洲道观河主坝西拐角：旅游大道柏油 0m 直推 + 扫南侧「青山秀水」纯砌石坡</text>
      <polygon points="48,424 230,424 515,448 515,460 228,438 48,438" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>
      <polygon points="230,438 515,460 515,484 225,462" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
      <polygon points="230,424 515,448 515,396 230,378" fill="#166534" fill-opacity="0.65" stroke="#f87171" stroke-width="1.5" stroke-dasharray="4,4"/>
      <circle cx="222" cy="431" r="8" fill="#00f0ff" stroke="#fff" stroke-width="2"/>
      <text x="128" y="416" fill="#00f0ff" font-size="11" font-weight="800" text-anchor="middle">★ P0 旅游大道西拐角</text>
      <text x="372" y="476" fill="#0f172a" font-size="11" font-weight="800" text-anchor="middle">迎水纯砌石/混凝土坡 (√ 扫这里! 0%草)</text>
      <text x="372" y="412" fill="#fca5a5" font-size="11" font-weight="700" text-anchor="middle">× 北侧下游草坡 (网格内是草, 避开!)</text>
      <rect x="556" y="384" width="382" height="104" rx="8" fill="#141e33" stroke="#3b82f6" stroke-width="1.4"/>
      <text x="572" y="407" fill="#93c5fd" font-size="12" font-weight="700">武汉市内兼顾“极易直达”与“大面积裸面”的优选</text>
      <text x="572" y="428" fill="#e2e8f0" font-size="11.2">• 全程旅游柏油大道无门岗、小轿车直抵，免胶合板</text>
      <text x="572" y="447" fill="#e2e8f0" font-size="11.2">• 迎水坡高差与斜面宽度均大于夏家寺/三姑井水库</text>
      <text x="572" y="466" fill="#fde047" font-size="11.2">• 旅游大道偶有过车，前后 20m 务必摆反光锥筒！</text>`;
  } else if (s.schematicType === "yuanjisi") {
    profile = `
      <polygon points="0,252 430,252 468,252 545,204 680,145 855,118 980,118 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="468,252 545,204 680,145 855,118 855,134 686,160 554,216 485,258" fill="#e2e8f0" stroke="#ffffff" stroke-width="2.2"/>
      <rect x="468" y="244" width="512" height="18" fill="#0e7490" fill-opacity="0.58"/>
      <line x1="468" y1="244" x2="980" y2="244" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="860" y="259" fill="#bae6fd" font-size="11" font-weight="700" text-anchor="middle">新加固 650 m 纯白混凝土面板迎水坡（0% 草皮）</text>
      ${drawSUV(22, 178, "环湖路西端直停")}
      <line x1="150" y1="224" x2="215" y2="224" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="182" y="214" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">0m 尾门直卸</text>
      ${drawYellowCart(242, 171, false)}
      <polygon points="301,164 550,204 850,120" fill="url(#beamGrad)"/>
      <line x1="301" y1="164" x2="575" y2="188" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="690" y2="142" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="164" x2="848" y2="119" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="622,158 613,172 631,172" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="556" y="120" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="613" y="135" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR2 测微角反</text>
      <polygon points="762,121 753,135 771,135" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="708" y="84" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="765" y="99" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR1 静止参考</text>
      <rect x="252" y="50" width="300" height="54" rx="8" fill="#082f49" stroke="#14b8a6" stroke-width="1.6"/>
      <text x="402" y="71" fill="#5eead4" font-size="12" font-weight="700" text-anchor="middle">黄陂院基寺：新加固纯白混凝土面板 (59 min!)</text>
      <text x="402" y="91" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 80~360 m · 彻底绕开下游鱼塘 · -6/0/+12°</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#5eead4" font-size="13" font-weight="700">反客为主策略：绕开东南下游鱼塘草坡，在西端环湖柏油路斜扫 650m 纯白混凝土迎水坡</text>
      <rect x="44" y="386" width="435" height="98" rx="8" fill="#141e33" stroke="#14b8a6" stroke-width="1.4"/>
      <text x="60" y="409" fill="#5eead4" font-size="12" font-weight="700">① 西端半岛环湖路 0m 推小车方案</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 武大出发 59 min 直抵西端公共环湖路拐角，免垫胶合板</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 2020 后除险加固全新纯白混凝土面板，Ku 强反射极齐整</text>
      <text x="60" y="468" fill="#fde047" font-size="11.2">• 视场纳入东侧混凝土闸房与护栏杆塔增强高程层析</text>
      <rect x="500" y="386" width="438" height="98" rx="8" fill="#141e33" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="516" y="409" fill="#fde68a" font-size="12" font-weight="700">② 水源地文明作业与安全提示</text>
      <text x="516" y="430" fill="#e2e8f0" font-size="11.2">• 严禁驶入水库管理所内部闸室院区，公共路边放锥筒作业</text>
      <text x="516" y="449" fill="#e2e8f0" font-size="11.2">• 属重要饮用水源地，角反底座干净轻放，撤场零垃圾遗留</text>
      <text x="516" y="468" fill="#86efac" font-size="11.2">• workMask 框选北侧混凝土带，完全屏蔽东南鱼塘与草坡</text>`;
  } else if (s.schematicType === "sangujing") {
    profile = `
      <polygon points="0,250 385,250 415,274 615,274 655,212 775,168 915,156 980,156 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="625,256 655,212 775,168 915,156 915,170 780,182 664,224 640,262" fill="#cbd5e1" stroke="#f8fafc" stroke-width="2"/>
      <rect x="400" y="252" width="235" height="22" fill="#0e7490" fill-opacity="0.65" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="518" y="267" fill="#cffafe" font-size="10.5" font-weight="700" text-anchor="middle">90° L 弯平静库水（正交视野开阔）</text>
      ${drawSUV(22, 176, "西堤柏油直停")}
      <line x1="150" y1="222" x2="215" y2="222" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="182" y="212" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">0m 直推小车</text>
      ${drawYellowCart(242, 169, false)}
      <polygon points="301,162 652,212 910,158" fill="url(#beamGrad)"/>
      <line x1="301" y1="162" x2="665" y2="208" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="775" y2="168" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="905" y2="157" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="735,171 726,185 744,185" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="668" y="134" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="725" y="149" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR2 测微角反</text>
      <polygon points="845,148 836,162 854,162" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="792" y="112" width="114" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="849" y="127" fill="#fef08a" font-size="11" font-weight="700" text-anchor="middle">▲ CR1 静止参考</text>
      <rect x="260" y="50" width="306" height="54" rx="8" fill="#082f49" stroke="#22d3ee" stroke-width="1.6"/>
      <text x="413" y="71" fill="#67e8f9" font-size="12" font-weight="700" text-anchor="middle">全武汉最近水库 (53 min) · 45°~65° 非掠射大视角!</text>
      <text x="413" y="91" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 110~380 m · 高差 8~12 m · 近郊小车首秀练手场</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#67e8f9" font-size="13" font-weight="700">俯视 90° L 型直角西堤优势：告别掠射弱回波，近正交直扫 350 m 主坝迎水砌石坡</text>
      <rect x="65" y="384" width="22" height="106" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="65" y="472" width="420" height="18" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="87" y="456" width="398" height="16" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
      <circle cx="76" cy="404" r="8" fill="#00f0ff" stroke="#fff" stroke-width="2"/>
      <line x1="82" y1="408" x2="210" y2="462" stroke="#00f0ff" stroke-width="1.6" stroke-dasharray="5,4"/>
      <line x1="82" y1="408" x2="380" y2="462" stroke="#00f0ff" stroke-width="1.6" stroke-dasharray="5,4"/>
      <text x="155" y="406" fill="#00f0ff" font-size="11" font-weight="800">★ P0 西堤突出柏油路</text>
      <text x="295" y="446" fill="#86efac" font-size="11" font-weight="700" text-anchor="middle">45°~65° 近正交大入射角直扫主坝砌石坡!</text>
      <rect x="526" y="384" width="412" height="104" rx="8" fill="#141e33" stroke="#22d3ee" stroke-width="1.4"/>
      <text x="542" y="407" fill="#67e8f9" font-size="12" font-weight="700">最适合作为「第 1 趟户外黄色小车演练场」</text>
      <text x="542" y="428" fill="#e2e8f0" font-size="11.2">• 距武大仅 53 min，堤顶人少车少、光滑柏油免垫胶合板</text>
      <text x="542" y="447" fill="#e2e8f0" font-size="11.2">• L 型直角视野极佳，极易锁定左右对称刚性锚点（低 GDOP）</text>
      <text x="542" y="466" fill="#fde047" font-size="11.2">• 诚实定位：高差偏矮（8~12m），测高差大戏首选水1/水2/坡1</text>`;
  } else if (s.schematicType === "lingshan_park") {
    profile = `
      <polygon points="0,250 400,250 432,276 588,276 625,228 650,228 692,155 724,155 772,96 845,92 965,78 965,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="625,228 650,228 692,155 724,155 772,96 802,96 802,228" fill="#7c2d12" fill-opacity="0.72" stroke="#facc15" stroke-width="2" stroke-dasharray="5,4"/>
      <ellipse cx="836" cy="78" rx="26" ry="15" fill="#15803d" stroke="#4ade80" stroke-width="1.2"/>
      <ellipse cx="886" cy="72" rx="28" ry="16" fill="#166534" stroke="#4ade80" stroke-width="1.2"/>
      <ellipse cx="934" cy="68" rx="24" ry="15" fill="#15803d" stroke="#4ade80" stroke-width="1.2"/>
      <rect x="786" y="42" width="178" height="38" rx="6" fill="#450a0a" stroke="#f87171" stroke-width="1.4"/>
      <text x="875" y="58" fill="#fca5a5" font-size="10.8" font-weight="700" text-anchor="middle">× 崖顶乔木 (R > 255 m)</text>
      <text x="875" y="73" fill="#fecaca" font-size="10" text-anchor="middle">workMask 截断 + D_A 滤除</text>
      <polygon points="418,260 602,260 588,276 432,276" fill="#0e7490" fill-opacity="0.78" stroke="#38bdf8" stroke-width="1.3"/>
      <text x="510" y="272" fill="#cffafe" font-size="10.2" font-weight="700" text-anchor="middle">翡翠矿坑湖（无近距杂波）</text>
      ${drawSUV(20, 176, "景区北岸P位")}
      <line x1="146" y1="222" x2="215" y2="222" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="180" y="212" fill="#86efac" font-size="10.8" font-weight="700" text-anchor="middle">硬化路直推</text>
      ${drawYellowCart(242, 169, false)}
      <polygon points="301,162 630,224 772,96" fill="url(#beamGrad)"/>
      <line x1="301" y1="162" x2="645" y2="220" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="708" y2="152" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="772" y2="96" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="268" y="48" width="262" height="54" rx="8" fill="#082f49" stroke="#22c55e" stroke-width="1.6"/>
      <text x="399" y="69" fill="#86efac" font-size="12" font-weight="700" text-anchor="middle">35.2 km 景区硬化路直达 · 40~60 m 垂直陡崖</text>
      <text x="399" y="89" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 R = 140~255 m · 0°/+12°/+24° 自标定</text>
      <polygon points="708,142 699,156 717,156" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="524" y="132" width="168" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="608" y="147" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1/CR2 崖脚高台 (≥8m)</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#86efac" font-size="13" font-weight="700">40 km 内最省心方案：公开景区硬化路 + 垂直裸岩峭壁（工作日避人流 + 顺路看西侧野坑）</text>
      <rect x="44" y="386" width="435" height="98" rx="8" fill="#141e33" stroke="#22c55e" stroke-width="1.4"/>
      <text x="60" y="409" fill="#86efac" font-size="12" font-weight="700">① 北岸硬化观景台：小车 / 三脚架双模式</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 武大出发仅 35.2 km / 38 min，全程柏油路直达免越野</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 观景路平整硬化，可与园区沟通推黄色小车（无痕美纹胶带）</text>
      <text x="60" y="468" fill="#fde047" font-size="11.2">• 若不便推小车，切三脚架模式同样 100% 跑通全流程</text>
      <rect x="500" y="386" width="438" height="98" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="516" y="409" fill="#7dd3fc" font-size="12" font-weight="700">② 避坑要点：工作日前往 + 一趟双踩</text>
      <text x="516" y="430" fill="#e2e8f0" font-size="11.2">• 周末露营游客多易挡波束，务必选周一~周五上午前往</text>
      <text x="516" y="449" fill="#e2e8f0" font-size="11.2">• workMask 框选 R = 135~255 m 垂直峭壁，滤除崖顶树林</text>
      <text x="516" y="468" fill="#86efac" font-size="11.2">• 西侧仅 700 m 即为「近4 灵山西侧野坑」，可一趟备选切换</text>`;
  } else if (s.schematicType === "tudishan") {
    profile = `
      <polygon points="0,248 390,248 425,274 565,274 608,224 642,224 692,170 726,170 778,118 812,118 872,70 980,70 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="565,274 608,224 642,224 692,170 726,170 778,118 812,118 872,70 980,70 980,274" fill="#cbd5e1" fill-opacity="0.34" stroke="#f8fafc" stroke-width="2"/>
      <polygon points="415,260 578,260 565,274 425,274" fill="#0e7490" fill-opacity="0.72" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="496" y="271" fill="#cffafe" font-size="10" font-weight="700" text-anchor="middle">坑底小水潭</text>
      ${drawSUV(18, 174, "SUV进南缘平场")}
      <line x1="145" y1="220" x2="215" y2="220" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="180" y="210" fill="#86efac" font-size="10.8" font-weight="700" text-anchor="middle">车尾直卸 ≤10m</text>
      ${drawYellowCart(242, 167, true)}
      <polygon points="301,160 612,222 872,70" fill="url(#beamGrad)"/>
      <line x1="301" y1="160" x2="625" y2="220" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="160" x2="710" y2="168" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="160" x2="795" y2="116" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="160" x2="872" y2="70" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="275" y="48" width="285" height="52" rx="8" fill="#082f49" stroke="#10b981" stroke-width="1.6"/>
      <text x="417" y="69" fill="#6ee7b7" font-size="12" font-weight="700" text-anchor="middle">南缘坑底平场正北仰扫 5~6 级纯白灰岩 (0%草)</text>
      <text x="417" y="89" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 R=120~260m · 高差 35~45m · 0/+12/+24°</text>
      <polygon points="710,156 701,170 719,170" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="526" y="146" width="166" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="609" y="161" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR2 测微滑台 (干岩台)</text>
      <polygon points="795,104 786,118 804,118" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="650" y="94" width="128" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="714" y="109" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1 静止参考</text>
      <rect x="780" y="184" width="180" height="62" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="870" y="206" fill="#fde68a" font-size="12" font-weight="700" text-anchor="middle">先探西口铁门！</text>
      <text x="870" y="225" fill="#cbd5e1" font-size="10.8" text-anchor="middle">沿西南矿车宽道直接开入</text>
      <text x="870" y="240" fill="#fca5a5" font-size="10.8" text-anchor="middle">门锁即放弃，绝不翻山手搬</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#6ee7b7" font-size="13" font-weight="700">Z18 (0.5 m/px) 实路核查：Y045 → 绕池塘北侧水泥村道 → 右转 175 m 林荫便道 + 215 m 发卡矿车土坡</text>
      <rect x="44" y="386" width="435" height="98" rx="8" fill="#141e33" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="60" y="409" fill="#fde68a" font-size="12" font-weight="700">① 严苛准入前置核查（不走果林、不走堵死南路！）</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 铺装止于池塘北弯 (114.18920, 30.28496)；后接 390 m 修复道+土坡</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 西口 (114.19077) 见疑似岗亭/白车，平场见 4–5 辆工程车停放</text>
      <text x="60" y="468" fill="#fca5a5" font-size="11.2">• ★铁律：晴天 SUV 先空车探门禁；受阻/泥泞即改去黄陂柏油水库</text>
      <rect x="500" y="386" width="438" height="98" rx="8" fill="#141e33" stroke="#10b981" stroke-width="1.4"/>
      <text x="516" y="409" fill="#6ee7b7" font-size="12" font-weight="700">② 进场后的纯硬岩高相干布设</text>
      <text x="516" y="430" fill="#e2e8f0" font-size="11.2">• 车尾 ≤10 m 铺 2 块 18mm 胶合板卸黄色小车（或重型三脚架）</text>
      <text x="516" y="449" fill="#e2e8f0" font-size="11.2">• 正北（Az≈4°）跨小潭仰扫 5~6 级 0% 植被纯白灰岩多级台阶</text>
      <text x="516" y="468" fill="#86efac" font-size="11.2">• 沿西侧矿道缓坡步行至北崖干燥一级岩台布放 CR1/CR2</text>`;
  } else if (s.schematicType === "hongqi") {
    profile = `
      <polygon points="0,248 395,248 425,274 605,274 645,198 765,134 915,124 980,124 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="622,254 645,198 765,134 915,124 915,140 770,150 656,210 638,262" fill="#e2e8f0" stroke="#ffffff" stroke-width="2.2"/>
      <!-- Tall concrete intake/gate tower -->
      <rect x="822" y="72" width="22" height="60" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.6"/>
      <rect x="816" y="64" width="34" height="10" rx="2" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>
      <line x1="844" y1="88" x2="915" y2="124" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="412" y="252" width="218" height="22" fill="#0e7490" fill-opacity="0.68" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="521" y="267" fill="#cffafe" font-size="10.5" font-weight="700" text-anchor="middle">凤栖湖开阔水面（0% 树挡 · 正交视场）</text>
      ${drawSUV(16, 174, "郑店中学柏油停")}
      <line x1="142" y1="220" x2="216" y2="220" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5,4" marker-end="url(#arrC)"/>
      <text x="179" y="210" fill="#7dd3fc" font-size="10.5" font-weight="700" text-anchor="middle">绿道平推 155m</text>
      <text x="179" y="236" fill="#86efac" font-size="9.8" text-anchor="middle">(-4% 微下坡免爬!)</text>
      ${drawYellowCart(242, 167, false)}
      <polygon points="301,160 648,198 832,74" fill="url(#beamGrad)"/>
      <line x1="301" y1="160" x2="660" y2="192" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="160" x2="765" y2="134" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="160" x2="832" y2="74" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="738,144 729,158 747,158" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="572" y="132" width="144" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="644" y="147" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR2 迎水混凝土坡</text>
      <polygon points="833,64 824,78 842,78" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="655" y="54" width="154" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="732" y="69" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1 进水塔混凝土台</text>
      <rect x="256" y="48" width="318" height="54" rx="8" fill="#082f49" stroke="#10b981" stroke-width="1.6"/>
      <text x="415" y="69" fill="#6ee7b7" font-size="12" font-weight="700" text-anchor="middle">市区 30km 首选：205m 纯混凝土迎水坝 + 进水塔</text>
      <text x="415" y="89" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 R=75~225m · 高差 15m(+塔) · -6/0/+12°</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#6ee7b7" font-size="13" font-weight="700">为什么选西岸 U 型半岛（而不站南广场）？— 彻底绕开南坡脚密树带 + 西口进场零爬坡！</text>
      <rect x="44" y="386" width="435" height="98" rx="8" fill="#141e33" stroke="#10b981" stroke-width="1.4"/>
      <text x="60" y="409" fill="#6ee7b7" font-size="12" font-weight="700">① 西线平推方案（与坝顶同高 Z=46.9m）</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 停郑店中学东侧双车道柏油路，绝不走东侧 +17.6% 陡坡</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 过西口沿平整环湖硬化绿道微下坡 (-4%) 推小车 155 m 到 P0</text>
      <text x="60" y="468" fill="#fde047" font-size="11.2">• 45°~65° 近正交直扫 205 m 纯混凝土迎水坝 + 东侧进水塔</text>
      <rect x="500" y="386" width="438" height="98" rx="8" fill="#141e33" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="516" y="409" fill="#fde68a" font-size="12" font-weight="700">② 首次踩点必核实 2 件事</text>
      <text x="516" y="430" fill="#e2e8f0" font-size="11.2">• 核实公园西口防车隔离桩间距能否推进 60 cm 宽黄色小车</text>
      <text x="516" y="449" fill="#e2e8f0" font-size="11.2">• 周末露营骑行游客较多，务必选工作日用美纹胶带无痕作业</text>
      <text x="516" y="468" fill="#86efac" font-size="11.2">• 若想把斜距拉远至 180–225 m，再顺平路北推 65 m 即达观景挑台</text>`;
  } else if (s.schematicType === "jiufeng") {
    profile = `
      <polygon points="0,250 388,250 420,274 620,274 655,212 670,148 860,148 885,212 980,212 980,298 0,298" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <!-- 6-bay concrete spillway dam & piers -->
      <rect x="665" y="148" width="195" height="92" fill="#94a3b8" stroke="#f8fafc" stroke-width="2"/>
      <rect x="688" y="158" width="12" height="78" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
      <rect x="720" y="158" width="12" height="78" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
      <rect x="752" y="158" width="12" height="78" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
      <rect x="784" y="158" width="12" height="78" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
      <rect x="816" y="158" width="12" height="78" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
      <rect x="662" y="138" width="202" height="12" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
      <rect x="406" y="252" width="232" height="22" fill="#0e7490" fill-opacity="0.68" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="522" y="267" fill="#cffafe" font-size="10.5" font-weight="700" text-anchor="middle">九峰水库开阔水面（斜距 113~180 m）</text>
      ${drawSUV(18, 176, "堤顶路柏油停")}
      <line x1="145" y1="222" x2="215" y2="222" stroke="#4ade80" stroke-width="2.2" marker-start="url(#arrG)" marker-end="url(#arrG)"/>
      <text x="180" y="212" fill="#86efac" font-size="10.8" font-weight="700" text-anchor="middle">0~15m 直卸</text>
      ${drawYellowCart(242, 169, false)}
      <polygon points="301,162 664,230 666,140" fill="url(#beamGrad)"/>
      <line x1="301" y1="162" x2="668" y2="222" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="740" y2="175" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="301" y1="162" x2="848" y2="142" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <polygon points="694,132 685,146 703,146" fill="#facc15" stroke="#000" stroke-width="1.5"/>
      <rect x="540" y="122" width="132" height="22" rx="5" fill="#1e1b4b" fill-opacity="0.92" stroke="#facc15" stroke-width="1.1"/>
      <text x="606" y="137" fill="#fef08a" font-size="10.8" font-weight="700" text-anchor="middle">▲ CR1/CR2 闸墩台</text>
      <rect x="256" y="48" width="318" height="54" rx="8" fill="#082f49" stroke="#38bdf8" stroke-width="1.6"/>
      <text x="415" y="69" fill="#7dd3fc" font-size="12" font-weight="700" text-anchor="middle">全城最近 20.4 km (28 min) · 六孔纯混凝土溢流闸坝</text>
      <text x="415" y="89" fill="#e0f2fe" font-size="11" text-anchor="middle">斜距 R=113~180m · 坝高 8~10m · 工作日清晨练手场</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="363" fill="#7dd3fc" font-size="13" font-weight="700">光谷半小时极速户外联调定位：上午 8:00 实测、中午回武大跑通 MATLAB 全流程</text>
      <rect x="44" y="386" width="435" height="98" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="60" y="409" fill="#7dd3fc" font-size="12" font-weight="700">① 东岸堤顶路双向柏油直达（免胶合板！）</text>
      <text x="60" y="430" fill="#e2e8f0" font-size="11.2">• 武大出发仅 20.4 km，九峰一路转堤顶路直抵临水湾 P0</text>
      <text x="60" y="449" fill="#e2e8f0" font-size="11.2">• 跨水 113–180 m 45°~55° 直扫 ~95 m 六孔混凝土溢流闸坝</text>
      <text x="60" y="468" fill="#86efac" font-size="11.2">• 最适合先验证逆变电源、推车双闭环与短距跨水重定位流程</text>
      <rect x="500" y="386" width="438" height="98" rx="8" fill="#141e33" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="516" y="409" fill="#fde68a" font-size="12" font-weight="700">② 诚实局限与避坑提醒</text>
      <text x="516" y="430" fill="#e2e8f0" font-size="11.2">• 光谷网红绿道周末人车极多且可能限行，仅限工作日清晨去！</text>
      <text x="516" y="449" fill="#e2e8f0" font-size="11.2">• 若堤顶路入口设卡，停书画路南口沿平滑柏油平推 ~110 m 亦可</text>
      <text x="516" y="468" fill="#fca5a5" font-size="11.2">• 坝高仅 8~10 m，做大高差 3D 解耦主实验请赴凤栖湖/道观河/陆水</text>`;
  } else {
    profile = `
      <polygon points="0,148 370,148 410,196 440,196 480,242 515,242 555,280 630,280 670,238 700,238 740,192 770,192 812,146 842,146 890,98 980,98 980,305 0,305" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <polygon points="630,280 670,238 700,238 740,192 770,192 812,146 842,146 890,98 980,98 980,280" fill="#475569" stroke="#e2e8f0" stroke-width="2"/>
      ${drawSUV(18, 74, "公园广场停车")}
      <line x1="142" y1="128" x2="280" y2="128" stroke="#f87171" stroke-width="2.4" stroke-dasharray="5,4" marker-end="url(#arrY)"/>
      <text x="212" y="117" fill="#fca5a5" font-size="11" font-weight="700" text-anchor="middle">~200m 林间台阶</text>
      <text x="212" y="142" fill="#fecaca" font-size="10.2" text-anchor="middle">× 50kg 小车推不上去</text>
      ${drawTripod(296, 72, -16)}
      <polygon points="340,66 650,278 895,98" fill="url(#beamGrad)"/>
      <line x1="340" y1="66" x2="655" y2="276" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="340" y1="66" x2="755" y2="190" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <line x1="340" y1="66" x2="890" y2="98" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="5,4"/>
      <rect x="442" y="54" width="272" height="54" rx="8" fill="#1e1b4b" stroke="#c084fc" stroke-width="1.5"/>
      <text x="578" y="75" fill="#e9d5ff" font-size="12" font-weight="700" text-anchor="middle">下倾三档 0° / -6° / -18° 俯视百米天坑</text>
      <text x="578" y="95" fill="#cbd5e1" font-size="11" text-anchor="middle">R = 250~650 m · ΔZ >150 m · B_max ≈ 16 m</text>
      <rect x="755" y="205" width="205" height="62" rx="8" fill="#1e293b" stroke="#c084fc" stroke-width="1.6"/>
      <text x="857" y="228" fill="#e9d5ff" font-size="12.5" font-weight="700" text-anchor="middle">15+ 级纯硬岩采矿台阶</text>
      <text x="857" y="248" fill="#cbd5e1" font-size="11" text-anchor="middle">全图连片极高相干 · 无植被争议</text>
      <text x="857" y="262" fill="#cbd5e1" font-size="11" text-anchor="middle">顶刊实测全场景热力图终极标杆</text>`;
    plan = `
      <rect x="22" y="340" width="936" height="165" rx="10" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <text x="38" y="364" fill="#e9d5ff" font-size="13" font-weight="700">观景台轻装三脚架闭环方案 vs 矿区科研合作进车方案</text>
      <rect x="44" y="388" width="435" height="96" rx="8" fill="#141e33" stroke="#c084fc" stroke-width="1.4"/>
      <text x="60" y="411" fill="#e9d5ff" font-size="12" font-weight="700">方案 A：主观景台轻装三脚架（推荐常规操作）</text>
      <text x="60" y="432" fill="#e2e8f0" font-size="11.2">• 2 人扛重型三脚架 + 雷达 + 户外电源步行 200 m 至观景台</text>
      <text x="60" y="451" fill="#e2e8f0" font-size="11.2">• 硬化地面粉笔标点做 0→15→30→45→20→0 闭环 + 中轴升 +5cm</text>
      <text x="60" y="470" fill="#fde047" font-size="11.2">• 观景台东西两翼安全台面布放 CR1/CR2 留出盲测检核</text>
      <rect x="502" y="388" width="432" height="96" rx="8" fill="#141e33" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="518" y="411" fill="#7dd3fc" font-size="12" font-weight="700">方案 B：矿方科研合作进西侧矿道（可用黄色小车）</text>
      <text x="518" y="432" fill="#e2e8f0" font-size="11.2">• 西侧坑缘（30.220°N, 114.902°E）有宽阔硬化矿道直抵崖边</text>
      <text x="518" y="451" fill="#e2e8f0" font-size="11.2">• 若拿到矿方车辆通行许可，可直接载黄色升降小车开展全维实验</text>
      <text x="518" y="470" fill="#86efac" font-size="11.2">• 强推荐同步验证 300~650 m 线性大气 c1·R 与超大高差解耦</text>`;
  }

  return `<svg viewBox="0 0 980 520" xmlns="http://www.w3.org/2000/svg">
    ${commonDefs}
    <rect x="0" y="0" width="980" height="520" fill="#09101f" rx="8"/>
    <text x="24" y="28" fill="#f8fafc" font-size="15.5" font-weight="800">${s.code} ${s.name} — 专属实验布设剖面与俯视图</text>
    <text x="956" y="28" fill="#fde047" font-size="12.5" font-weight="700" text-anchor="end">🚗 武大出发 ${s.driveKm} km · 约 ${s.driveMin} min</text>
    ${profile}
    ${plan}
  </svg>`;
};
