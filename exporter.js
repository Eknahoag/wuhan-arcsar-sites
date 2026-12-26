// Pure-JS Zero-Dependency Authentic .xlsx (OOXML + ZIP Store), UTF-8 BOM .csv, .json, and Markdown Exporter
window.ARCSAR_EXPORTER = (function() {
  const enc = new TextEncoder();

  // Standard IEEE 802.3 CRC-32
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[i] = c >>> 0;
  }
  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
  function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }

  // Build valid ZIP (method 0 STORE, UTF-8 names) from [{ name, data: string }]
  function buildZipBlob(files, mime) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(f => {
      const nameBytes = enc.encode(f.name);
      const dataBytes = enc.encode(f.data);
      const crc = crc32(dataBytes);
      const sz = dataBytes.length;

      const lh = new Uint8Array([
        0x50, 0x4B, 0x03, 0x04, // Local file header signature
        20, 0,                  // Version needed (2.0)
        0x00, 0x08,             // Flags: UTF-8 filename
        0, 0,                   // Compression: 0 (STORE)
        0, 0, 0, 0,             // Mod time/date
        ...u32(crc),
        ...u32(sz),
        ...u32(sz),
        ...u16(nameBytes.length),
        0, 0                    // Extra field len
      ]);
      localParts.push(lh, nameBytes, dataBytes);

      const ch = new Uint8Array([
        0x50, 0x4B, 0x01, 0x02, // Central dir signature
        20, 0,                  // Version made by
        20, 0,                  // Version needed
        0x00, 0x08,             // Flags: UTF-8
        0, 0,                   // Compression: STORE
        0, 0, 0, 0,             // Mod time/date
        ...u32(crc),
        ...u32(sz),
        ...u32(sz),
        ...u16(nameBytes.length),
        0, 0, 0, 0, 0, 0, 0, 0, // Extra, comment, disk, attrs
        0, 0, 0, 0,             // External attrs
        ...u32(offset)
      ]);
      centralParts.push(ch, nameBytes);
      offset += lh.length + nameBytes.length + sz;
    });

    const cdOffset = offset;
    let cdSize = 0;
    centralParts.forEach(p => { cdSize += p.length; });

    const eocd = new Uint8Array([
      0x50, 0x4B, 0x05, 0x06,
      0, 0, 0, 0,
      ...u16(files.length),
      ...u16(files.length),
      ...u32(cdSize),
      ...u32(cdOffset),
      0, 0
    ]);

    return new Blob([...localParts, ...centralParts, eocd], { type: mime });
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
  }

  function colLetter(idx1) {
    let s = "", n = idx1;
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  // Build an OOXML worksheet XML from { colWidths, rows: [{ height, cells: [{ v, s, type, span }] }] }
  function buildSheetXml(spec) {
    const merges = [];
    const colsXml = spec.colWidths && spec.colWidths.length
      ? `<cols>${spec.colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`
      : "";

    const rowsXml = spec.rows.map((row, rIdx) => {
      const rNum = rIdx + 1;
      const htAttr = row.height ? ` ht="${row.height}" customHeight="1"` : "";
      let cPtr = 1;
      const cellsXml = [];

      row.cells.forEach(cell => {
        const span = cell.span || 1;
        const styleId = cell.s || 0;
        const ref = `${colLetter(cPtr)}${rNum}`;
        if (span > 1) {
          merges.push(`${ref}:${colLetter(cPtr + span - 1)}${rNum}`);
        }
        const raw = cell.v;
        const isNum = cell.type === "n" && raw !== "" && raw != null && !Number.isNaN(Number(raw));
        if (isNum) {
          cellsXml.push(`<c r="${ref}" s="${styleId}"><v>${Number(raw)}</v></c>`);
        } else {
          cellsXml.push(`<c r="${ref}" s="${styleId}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(raw)}</t></is></c>`);
        }
        // Styled blank cells inside merged range so borders stay intact
        for (let k = 1; k < span; k++) {
          cellsXml.push(`<c r="${colLetter(cPtr + k)}${rNum}" s="${styleId}"/>`);
        }
        cPtr += span;
      });

      return `<row r="${rNum}"${htAttr}>${cellsXml.join("")}</row>`;
    }).join("");

    const mergeXml = merges.length
      ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>`
      : "";

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  ${colsXml}
  <sheetData>${rowsXml}</sheetData>
  ${mergeXml}
  <pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
  }

  function buildStylesXml() {
    // Style indices:
    // 0: default centered wrap
    // 1: title navy white bold 13pt
    // 2: section banner light-blue dark-navy bold 10.5pt
    // 3: table header dark-blue white bold 9.5pt
    // 4: input highlight pale amber centered
    // 5: CR2 alert soft red dark-red bold centered
    // 6: green ok soft green dark-green bold centered
    // 7: auto formula light slate blue bold centered
    // 8: left wrap normal white
    // 9: center bold light gray label
    // 10: banner amber warning left wrap
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="8">
    <font><sz val="9.5"/><color rgb="FF111827"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="10.5"/><color rgb="FF1E3A8A"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="9.5"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="9.5"/><color rgb="FFB91C1C"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="9.5"/><color rgb="FF15803D"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="9.5"/><color rgb="FF1D4ED8"/><name val="Microsoft YaHei"/></font>
    <font><b/><sz val="9.5"/><color rgb="FF78350F"/><name val="Microsoft YaHei"/></font>
  </fonts>
  <fills count="9">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1B365D"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9E2EC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF2C5282"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="11">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="6" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="7" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="6" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="7" fillId="8" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
  }

  function buildWorkbookBlob(sheets) {
    // sheets: [{ name, spec }]
    const files = [
      {
        name: "[Content_Types].xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}
</Types>`
      },
      {
        name: "_rels/.rels",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
      },
      {
        name: "xl/workbook.xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheets.map((sh, i) => `<sheet name="${xmlEsc(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}
  </sheets>
</workbook>`
      },
      {
        name: "xl/_rels/workbook.xml.rels",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
      },
      { name: "xl/styles.xml", data: buildStylesXml() }
    ];

    sheets.forEach((sh, i) => {
      files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: buildSheetXml(sh.spec) });
    });

    return buildZipBlob(files, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
  }

  // Export full multi-sheet .xlsx for the active site's field logbook + ground marks + packing checklist
  function exportFieldXlsx(payload) {
    const { site, proto, log, computedChalk, checklistRows } = payload;
    const m = log.meta;

    // Sheet 1: Main Recording Sheet
    const s1Rows = [
      { height: 28, cells: [{ v: `${site.code} ${site.name} — Arc-SAR 户外三维重定位外业实验记录表`, s: 1, span: 14 }] },
      { height: 26, cells: [{ v: `中心载频 fc=16.85GHz (λ=17.792mm, λ/4=4.448mm, λ/2=8.896mm) | 方案：${proto.modeBadge} | 首站3档：${proto.pitchAngles.join(" / ")} | 导出时间：${new Date().toLocaleString("zh-CN")}`, s: 10, span: 14 }] },
      { height: 22, cells: [{ v: "一、开机前基础参数、场地坐标与环境登记", s: 2, span: 14 }] },
      { height: 22, cells: [
        { v: "实验日期", s: 9, span: 2 }, { v: m.date || "", s: 4, span: 2 },
        { v: "天气 / 温湿度 / 风速", s: 9, span: 2 }, { v: m.weather || "", s: 4, span: 3 },
        { v: "操作员 A / B", s: 9, span: 2 }, { v: m.operators || "", s: 4, span: 3 }
      ]},
      { height: 22, cells: [
        { v: "承载平台与模式", s: 9, span: 2 }, { v: m.supportMode || "", s: 4, span: 2 },
        { v: "落底台高 H0 (cm)", s: 9, span: 2 }, { v: m.H0 || "", s: 4, type: "n", span: 1 },
        { v: "孔距/步距 (cm)", s: 9, span: 1 }, { v: m.holePitch || "", s: 4, type: "n", span: 1 },
        { v: "底宽 L0-R0 (cm)", s: 9, span: 2 }, { v: m.baseWidth || "", s: 4, type: "n", span: 3 }
      ]},
      { height: 22, cells: [
        { v: "P0 高德坐标 (GCJ-02)", s: 9, span: 2 }, { v: m.p0Coord || `${site.p0[1].toFixed(5)}, ${site.p0[0].toFixed(5)}`, s: 4, span: 2 },
        { v: "CR2 预紧初值 L0 (mm)", s: 9, span: 2 }, { v: m.cr2L0 || "", s: 4, span: 3 },
        { v: "CR2 推进方向", s: 9, span: 2 }, { v: m.cr2Dir === "pull" ? "拉远雷达 (+ΔR)" : "向雷达推近 (-ΔR)", s: 5, span: 3 }
      ]},
      { height: 22, cells: [{ v: "二、双角反外部几何真值登记（严格 Holdout，不入解）", s: 2, span: 14 }] },
      { height: 24, cells: [
        { v: "目标名称", s: 3, span: 2 }, { v: "布设位置与高出水面要求", s: 3, span: 4 },
        { v: "斜距 R (m)", s: 3, span: 2 }, { v: "高差 ΔH (m)", s: 3, span: 2 },
        { v: "激光直读仰角 (°)", s: 3, span: 2 }, { v: "公式换算仰角 (°)", s: 3, span: 2 }
      ]}
    ];

    const calcElev = (r, dh) => {
      const rn = parseFloat(r), dn = parseFloat(dh);
      if (rn > 0 && !Number.isNaN(dn) && Math.abs(dn) <= rn) return (Math.asin(dn / rn) * 180 / Math.PI).toFixed(2);
      return "";
    };
    s1Rows.push(
      { height: 24, cells: [
        { v: "CR1 大角反（全天静止）", s: 9, span: 2 }, { v: "居中心 ±10° 干岩/砌石高台，全天 0.00 mm 虚警基准", s: 8, span: 4 },
        { v: m.cr1R, s: 4, type: "n", span: 2 }, { v: m.cr1DH, s: 4, type: "n", span: 2 },
        { v: m.cr1Elev, s: 4, type: "n", span: 2 }, { v: calcElev(m.cr1R, m.cr1DH), s: 7, type: "n", span: 2 }
      ]},
      { height: 24, cells: [
        { v: "CR2 小角反（测微滑台）", s: 9, span: 2 }, { v: "居中心 ±10° 稳固平整干台，导轨严格对准雷达视线", s: 8, span: 4 },
        { v: m.cr2R, s: 4, type: "n", span: 2 }, { v: m.cr2DH, s: 4, type: "n", span: 2 },
        { v: m.cr2Elev, s: 4, type: "n", span: 2 }, { v: calcElev(m.cr2R, m.cr2DH), s: 7, type: "n", span: 2 }
      ]},
      { height: 22, cells: [{ v: `三、全流程单变量解耦逐站记录表（CR2 档位：${log.crMode === "short" ? "短滑台 6.0mm 备选版" : "标准 9.0mm 跨整周版"}）`, s: 2, span: 14 }] },
      { height: 32, cells: [
        { v: "步号", s: 3 }, { v: "状态代号", s: 3 }, { v: "现场单变量操作步骤", s: 3 }, { v: "车位/孔位", s: 3 },
        { v: "台高/中轴", s: 3 }, { v: "俯仰角", s: 3 }, { v: "CR2目标行程(mm)", s: 3 }, { v: "帧数", s: 3 },
        { v: "完成", s: 3 }, { v: "开始时间/首帧", s: 3 }, { v: "结束时间/末帧", s: 3 }, { v: "CR2实拧确认", s: 3 },
        { v: "实测台高H(cm)", s: 3 }, { v: "地面点号与现场备注", s: 3 }
      ]}
    );

    let totalFrames = 0;
    log.rows.forEach(r => {
      totalFrames += Number(r.frames) || 0;
      const isTurn = r.isTurn;
      s1Rows.push({
        height: 36,
        cells: [
          { v: r.no, s: 9 },
          { v: r.code, s: 9 },
          { v: r.action, s: 8 },
          { v: r.pos, s: 0 },
          { v: r.height, s: r.isH ? 5 : 0 },
          { v: r.pitch, s: r.pitch !== "0°" ? 5 : 0 },
          { v: r.crTargetText, s: isTurn ? 5 : 6 },
          { v: r.frames, s: 0, type: "n" },
          { v: r.done ? "✓" : "", s: r.done ? 6 : 4 },
          { v: r.startTime || "", s: 4 },
          { v: r.endTime || "", s: 4 },
          { v: r.crActual || (isTurn ? "" : "免拧"), s: isTurn ? 4 : 0 },
          { v: r.measH || (r.isH ? "" : "落底"), s: r.isH ? 5 : 0 },
          { v: [r.mark || "", r.note || ""].filter(Boolean).join(" | "), s: 8 }
        ]
      });
    });

    s1Rows.push({
      height: 24,
      cells: [
        { v: `汇总：共 ${log.rows.length} 步，已完成 ${log.rows.filter(r => r.done).length} 步，计划总帧数`, s: 9, span: 7 },
        { v: totalFrames, s: 5, type: "n" },
        { v: "注：推车锁刹后必静置 1–2 分钟释放轮胎应力；异常行人/过车帧号填于最右列", s: 10, span: 6 }
      ]
    });

    // Sheet 2: Ground Marks Auto-Computed Pose Ground Truth
    const s2Rows = [
      { height: 28, cells: [{ v: `${site.code} ${site.shortName} — 收工地面标记统一量尺与自动解算三维基线/偏航真值表`, s: 1, span: 10 }] },
      { height: 22, cells: [{ v: `基准底宽 L0-R0 = ${m.baseWidth || 80} cm | 门控标准：SAFE ≤ 35 cm · CAUTION 35–50 cm · SUPERCRITICAL > 50 cm`, s: 10, span: 10 }] },
      { height: 30, cells: [
        { v: "步号", s: 3 }, { v: "状态代号", s: 3 }, { v: "地面标记点号", s: 3 },
        { v: "右后角侧移 ΔX_R(cm)", s: 3 }, { v: "右后角前移 ΔY_R(cm)", s: 3 }, { v: "左后角前移 ΔY_L(cm)", s: 3 },
        { v: "距P0总基线 B(cm)", s: 3 }, { v: "相对上站单跳(cm)", s: 3 }, { v: "整车偏航真值 ψ(°)", s: 3 }, { v: "自动门控区判定", s: 3 }
      ]}
    ];

    computedChalk.forEach(c => {
      const gateStyle = c.gateLevel === "safe" ? 6 : (c.gateLevel === "warn" ? 10 : (c.gateLevel === "bad" ? 5 : 0));
      s2Rows.push({
        height: 24,
        cells: [
          { v: c.no, s: 9 }, { v: c.code, s: 8 }, { v: c.pt, s: 0 },
          { v: c.dxR, s: 4, type: "n" }, { v: c.dyR, s: 4, type: "n" }, { v: c.dyL, s: 4, type: "n" },
          { v: c.B, s: 7, type: "n" }, { v: c.stepB, s: 7, type: "n" }, { v: c.yaw, s: 7, type: "n" },
          { v: c.gateText, s: gateStyle }
        ]
      });
    });

    // Sheet 3: Equipment Packing Checklist & Field Iron Rules
    const s3Rows = [
      { height: 28, cells: [{ v: `${site.code} ${site.shortName} — 外业设备物品核对清单与 8 条现场铁律`, s: 1, span: 5 }] },
      { height: 24, cells: [{ v: "分类", s: 3 }, { v: "物品名称", s: 3 }, { v: "场地适配", s: 3 }, { v: "核查规格与用途", s: 3 }, { v: "已装车确认", s: 3 }] }
    ];
    checklistRows.forEach(it => {
      s3Rows.push({
        height: 24,
        cells: [
          { v: it.catName, s: 9 },
          { v: it.name, s: 8 },
          { v: it.reqLabel, s: it.reqType === "req" ? 5 : (it.reqType === "skip" ? 0 : 10) },
          { v: it.spec, s: 8 },
          { v: it.checked ? "☑ 已装车" : "□ 待核对", s: it.checked ? 6 : 4 }
        ]
      });
    });
    s3Rows.push({ height: 22, cells: [{ v: "现场防坑 8 条铁律（源自 12-09 / 12-16 / 12-23 / 12-25 实测总结）", s: 2, span: 5 }] });
    window.ARCSAR_PROTOCOLS.FIELD_IRON_RULES.forEach(r => {
      s3Rows.push({
        height: 36,
        cells: [
          { v: r.num, s: r.level === "danger" ? 5 : 9 },
          { v: r.title, s: 9 },
          { v: r.origin, s: 0 },
          { v: r.body, s: 8 },
          { v: r.check, s: 10 }
        ]
      });
    });

    const blob = buildWorkbookBlob([
      { name: "1_实验过程记录表", spec: { colWidths: [7, 15, 48, 17, 12, 8, 20, 7, 7, 13, 13, 13, 13, 24], rows: s1Rows } },
      { name: "2_地面量尺位姿真值", spec: { colWidths: [8, 22, 22, 16, 16, 16, 15, 15, 16, 22], rows: s2Rows } },
      { name: "3_设备清单与铁律", spec: { colWidths: [22, 34, 14, 52, 16], rows: s3Rows } }
    ]);

    const dt = (m.date || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, "");
    triggerDownload(blob, `ArcSAR_${site.shortName}_实验记录表_${dt}.xlsx`);
  }

  // Export clean UTF-8 BOM CSV directly ingestible by MATLAB readtable()
  function exportFieldCsv(payload) {
    const { site, log } = payload;
    const esc = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const headers = [
      "StepNo", "Code", "Module", "Position", "HeightMode", "PitchDeg",
      "CR2_Target_mm", "CR2_IsTurn", "PlannedFrames", "Done",
      "StartTime_Or_Frame", "EndTime_Or_Frame", "CR2_Actual_mm", "Measured_H_cm", "GroundMark", "Notes"
    ];
    const lines = [headers.join(",")];
    log.rows.forEach(r => {
      lines.push([
        r.no, r.code, r.mod, r.pos, r.height, r.pitch,
        r.crTargetVal, r.isTurn ? 1 : 0, r.frames, r.done ? 1 : 0,
        r.startTime || "", r.endTime || "", r.crActual || "", r.measH || "", r.mark || "", r.note || ""
      ].map(esc).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const dt = (log.meta.date || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, "");
    triggerDownload(blob, `ArcSAR_${site.shortName}_MATLAB_Log_${dt}.csv`);
  }

  function exportJson(payload) {
    const { site, log, checklistState } = payload;
    const dump = {
      schema: "wuhan-arcsar-field-workbench-v2",
      exportedAt: new Date().toISOString(),
      siteId: site.id,
      siteName: site.name,
      log,
      checklistState
    };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json;charset=utf-8;" });
    const dt = (log.meta.date || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, "");
    triggerDownload(blob, `ArcSAR_${site.shortName}_Backup_${dt}.json`);
  }

  function exportChecklistMd(site, checklistRows) {
    const lines = [
      `# ${site.code} ${site.name} — Arc-SAR 外业设备物品核对清单`,
      `> 导出时间：${new Date().toLocaleString("zh-CN")} | 驾车：${site.driveKm} km（约 ${site.driveMin} 分钟）`,
      ""
    ];
    let curCat = "";
    checklistRows.forEach(it => {
      if (it.catName !== curCat) {
        curCat = it.catName;
        lines.push(`## ${curCat}`, "");
      }
      lines.push(`- [${it.checked ? "x" : " "}] **${it.name}** \`${it.reqLabel}\` — ${it.spec}`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8;" });
    triggerDownload(blob, `ArcSAR_${site.shortName}_设备清单.md`);
  }

  return {
    buildWorkbookBlob,
    exportFieldXlsx,
    exportFieldCsv,
    exportJson,
    exportChecklistMd
  };
})();
