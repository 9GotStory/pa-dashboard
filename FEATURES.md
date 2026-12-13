# FEATURES — Song Health Data Center เฟส 1 และเฟส 2

> สถานะ: ร่าง v1.1 · 9 ธ.ค. 2569 · คู่กับ [SPEC.md](SPEC.md) v1.1 และ [SCHEMA.md](SCHEMA.md) v1.0 · คำศัพท์ตาม [GLOSSARY.md](GLOSSARY.md) · เฟส 1 คือ Track A–E (F01–F22) เฟส 2 คือ Track F (F23–F29) · หน้าแรกตาม V7.6 คือ Track G (F30–F37) · หน้ารายงานสุขภาพตาม V1.4 คือ Track H (F38–F42) · ประชากรรายหมู่บ้านคือ Track I (F43–F47) · หน้ารายงานตาม V0.4.2 คือ Track J (F48–F64) · รายงานประชากรคือ Track K (F65–F71) · มุมมองที่เพิ่มของหน้ารายงานคือ Track L (F72–F75) · งานดูแลระบบบนหน้า `/sync` คือ Track M (F76–F79) · PA render ตอน build และ PA ปีที่ปิดแล้วคือ Track N (F80–F86) · motion การบอกสถานะ การลดความรกของหน้ารายงาน และ PA ใต้กรอบของ Data Center คือ Track O (F87–F99) · PM2.5 จาก GISTDA คือ Track P (F100–F107) · `impeccable` ร่วมกับ workflow ของ matt คือ Track Q (F108–F109) · หน้าแรกตาม critique คือ Track R (F110–F118)
> รายการงานเรียงตามลำดับที่ต้องทำ แต่ละข้อมีเกณฑ์ตรวจรับที่ทดสอบได้ งานจะถือว่าเสร็จเมื่อผ่านเกณฑ์ ไม่ใช่เมื่อเขียนโค้ดเสร็จ
> ต้นแบบหน้าจอ: R6 อยู่ที่ `docs/reference/song-health-data-center-review-03-epi-real-response-r6.html` (`/reports/{id}` และ `/reports` ก่อน Track H) · V7.6 อยู่ที่ `docs/reference/v7-6/` (หน้าแรกและสีของทุกหน้า, ADR-0012) · V1.4 อยู่ที่ `docs/reference/reports-v1-4/` (`/reports`, ADR-0013) · V0.4.2 อยู่ที่ `docs/reference/report-detail-v0-4-2/` (`/reports/{id}` ตั้งแต่ Track J, ADR-0015) · PM2.5 V0.2 อยู่ที่ `docs/reference/pm25-v0-2/` (ส่วนคุณภาพอากาศของหน้าแรกและ `/reports/pm25`, ADR-0020)

## กติกา

### ขั้นตอนทำงาน (workflow ของ [mattpocock/skills](https://github.com/mattpocock/skills))

- ติดตั้งครั้งเดียว: เปิด plugin "Skills For Real Engineers" (`claude plugin install mattpocock-skills@claude-plugins-official`) แล้วรัน `/setup-matt-pocock-skills` เลือก GitHub Issues เป็น tracker และ label ค่าเริ่มต้น สคริปต์จะเขียน `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md` และส่วน `## Agent skills` ใน `CLAUDE.md`
- เอกสารชุดนี้ (SPEC/SCHEMA/FEATURES + GLOSSARY + ADR) คือผลของขั้น `/grill-with-docs` แล้ว ขั้นต่อไปคือ `/to-spec` → spec issue 1 ใบที่สรุปเป้าหมายและข้อตัดสินใจ (อ้าง ADR ไม่ใส่ path ไฟล์) → `/to-tickets` → issue ต่อ F## ตามหัวข้อด้านล่าง เป็น sub-issue ของ spec issue โดยใส่ "ขึ้นกับ" เป็น blocking relationship ของ GitHub · label ตามค่าเริ่มต้นของ skill คือ `ready-for-agent` ทุกใบ ยกเว้นงานคนทำ (F12, F21, F22) ใช้ `ready-for-human` · ใบที่หยิบได้คือใบที่ blocker ปิดหมดแล้ว (frontier)
- spec issue คือ [#107](https://github.com/9GotStory/pa-dashboard/issues/107) (สร้าง 30 ต.ค. 2569) ticket F## สร้างด้วย `/to-tickets` เป็น sub-issue ของใบนี้ · เมื่อสร้างแล้ว issue คือแหล่งความจริงของสถานะงาน ไฟล์นี้คือแหล่งความจริงของเกณฑ์ตรวจรับ ถ้าสองที่ขัดกันให้แก้ไฟล์นี้ก่อนแล้วอัปเดต issue
- ต่อ ticket: `/implement` ซึ่งเรียก `tdd` และ `code-review` เองตอนจบ (ไม่ต้องสั่งซ้ำ) โดย `tdd` เขียนเทสต์เฉพาะ seam ที่ตกลงใน CODING_STANDARDS §5 และ `code-review` เทียบ `CODING_STANDARDS.md` → `pr` (body มี Summary, Evidence, Merge Danger และ `Closes #<issue>`) · ขั้นที่ต้องมีคนทำเอง (F12 รันกับชีตจริง, F21 ตั้ง Cloudflare, F22 เปิด Pages ใหม่) ใช้ `/wizard` นำทีละขั้นและบันทึกผลใน issue
- ใบที่ grill ใส่เงื่อนไขให้ตัดทิ้งได้ (เช่น "ตัดออกถ้าเส้นเริ่มช้าหรือกระพริบ") ทำ spike ทิ้งระหว่าง grill แล้วให้ผู้ใช้ดูก่อน `/to-tickets` · F94 ทำครบทั้งใบแล้วถูกตัด ทั้งที่ SPEC §9.1 (ชุด feature ของ Motion โหลดทีหลัง และ HTML ไม่ซ่อนส่วนใดเพื่อรอ animation) บอกได้ล่วงหน้าว่าเส้นจะแสดง หาย แล้ววาดใหม่ (retro ของ Track O)
- ข้อที่ spec เขียนว่า "ยังไม่รู้" และฝากให้ ticket ท้าย Track วัด: เมื่อได้ผลวัดที่ขัดกับกฎใน SPEC หรือ SCHEMA ให้ยกให้ผู้ใช้ตัดสินทันทีด้วย `/grill-with-docs` ไม่ฝากไว้ใน comment ของ ticket ตรวจรับ · Track P วัดเวลาที่ GISTDA ปิดค่าของวันได้ตั้งแต่ 4 ธ.ค. 2569 ระหว่าง F102 และรู้ตอนนั้นว่ากฎ rebuild พาค่าจาก 23 ชั่วโมงขึ้นเว็บ แต่ตัดสินเมื่อ 6 ธ.ค. ใน F107 หลัง F103–F106 เสร็จ จึงต้อง deploy GAS อีกรอบ (#407, #408) (retro ของ Track P)
- ใบเอกสารของ Track: ตามหัวข้อ "ใบเอกสารของ Track" ด้านล่าง
- ตอนเริ่ม `/implement` อ่านเกณฑ์ตรวจรับของใบเทียบกันเอง และเทียบกับส่วนของ SPEC และ SCHEMA ที่ใบอ้าง ถ้าขัดกันให้ถามผู้ใช้ก่อนเขียนโค้ด · check ที่โค้ดไม่ผ่าน ให้แก้โค้ดหรือยกให้ผู้ใช้ตัดสิน ไม่แก้ check ให้ตรงกับโค้ด · ข้อตัดสินของผู้ใช้ที่ขัดกับถ้อยคำใน SPEC และข้อเท็จจริงใน SPEC หรือ FEATURES ที่ build พิสูจน์ว่าผิด (จำนวน ขนาด) แก้เอกสารนั้นใน PR เดียวกัน · Track R พบเกณฑ์ที่ขัดกับ SPEC ตอน review หรือตอน merge ใน F112, F113, F114, F116 และ F117 และ F114 กับ F116 แก้ check ให้ตรงกับโค้ด (retro ของ Track R) · F123 พบว่าจุด Tab "ก่อน 13" ของ FEATURES คือ 14 แล้วบันทึกไว้แค่ในความจำ (retro ของ Track S)
- ใบที่ไม่มี seam ใน CODING_STANDARDS §5 (ขนาดตัวอักษร ถ้อยคำ การจัดวาง): ขั้น `tdd` คือ check script ของใบ รันบน `out/` ของ `main` ให้แดงก่อนแก้โค้ด แล้วเขียวหลังแก้ · F125 เขียน check หลังแก้โค้ดแล้ว (retro ของ Track S)
- brief ของ Spec reviewer ใน `code-review` ใส่ส่วนของใบใน FEATURES และส่วนของ SPEC ที่ใบอ้างแบบเต็ม (`npm run doc -- SPEC 9.1`) และให้ reviewer ไล่ทุกประโยคของส่วนนั้นที่ diff แตะ ไม่ใช่เฉพาะ edge case ที่คนเขียนโค้ดเลือก · F123 ส่งประโยค "การกดด้วยเมาส์หรือนิ้วเหมือนเดิม" ของ §9.1 ไปใน brief แต่รายการ edge case มีแค่คีย์บอร์ด และกรอบ focus หลังคลิกตำบลขึ้นเว็บจริง (retro ของ Track S)
- คำถามที่บล็อกเกณฑ์ตรวจรับข้อเดียว: ทำข้อที่ไม่ขึ้นกับคำตอบให้เสร็จก่อนแล้วค่อยถาม · F103 หยุดรอคำตอบเรื่องสเปรดชีต 7 ชั่วโมง 53 นาที ทั้งที่อีก 5 ขั้นไม่ขึ้นกับคำตอบ (retro ของ Track P)
- งานหน้าตาด้วย skill `impeccable` (ขอบเขต คำสั่งที่ใช้ได้และไม่ใช้ ขั้น `audit` ใน `/implement` และโหมดของหน้า) ตาม `docs/agents/impeccable.md` · DESIGN.md เป็นบันทึกที่ได้มาจากโค้ด เมื่อขัดกันให้ถือ SPEC §9 และ ADR (ADR-0021)
- หลังปิด Track แต่ละชุดรัน `/retro` และนำสิ่งที่เรียนรู้มาแก้ไฟล์นี้หรือ ADR ไม่ใช่จำไว้เฉย ๆ
- งานทั้งหมดเป็นรูป expand–contract: Track A–C ขยาย (GAS รับทั้งแบบเก่าและใหม่, ชีตเพิ่ม, snapshot เพิ่ม) · Track D ย้ายผู้ใช้ (เว็บอ่าน snapshot, PA ไป `/pa`) · Track E หด (GitHub Pages เหลือ stub) จึงอย่ารวม ticket ข้าม Track เป็นใบเดียว

### ใบเอกสารของ Track

ใบเอกสาร (F30, F38, F43, F49, F65, F72, F76, F80, F87, F100, F108, F110, F119) ย้ายข้อตัดสินของ grill เข้า SPEC, SCHEMA และ FEATURES ก่อนใบโค้ดของ Track · `/to-tickets` ลอกรายการนี้ใส่ body ของใบ และใบเสร็จเมื่อทุกข้อมีคำตอบ คือแก้แล้ว หรือไม่เกี่ยวพร้อมเหตุผล:

1. SPEC §2 และข้อตัดสินใจใน §15 · บรรทัด "ไม่ทำ" ของ §2 ใน Track ก่อนที่ Track นี้ทำแล้ว (F119 เหลือ "ไม่ทำ: ยอดทั้งอำเภอในแผงตำบล" ใน §2.14 จน reviewer พบ)
2. SCHEMA
3. CODING_STANDARDS §2 และ §4 · §5 แก้แถวของทุก seam ที่ใบลูกสัญญาเทสต์ไว้ ทั้งคอลัมน์ "จับ" และ "ไม่จับ" (F119 เพิ่มเทสต์ของ F120 ในแถว `pm25-live.ts` แต่คอลัมน์ "ไม่จับ" ยังบอกว่าไม่จับการตั้งเวลา 60 นาทีที่ F121 จะเทสต์)
4. แถวใน GLOSSARY ที่ Track ทำให้ไม่จริง
5. หมายเหตุสถานะของ ADR ที่ถูกแทนหรือแก้ พร้อมเลข D ของ ADR ใหม่
6. Docs map ของ CLAUDE.md (`npm run lint` ล้มเมื่อโฟลเดอร์ใต้ `docs/reference/` ไม่มีชื่อในนั้น)
7. path ที่ `dc:compare` ต้องรับ
8. ทุกข้อตัดสินที่กลับกฎเดิม: `rg` หาถ้อยคำเก่าของกฎนั้นทั้ง repo (Track R เหลือถ้อยคำเก่าใน SPEC §3 และ §9.5 จน reviewer พบ)
9. ตัวเลขในเกณฑ์ตรวจรับ (จำนวนจุด Tab จำนวนแถว ขนาด) วัดจาก build ของ `main` หรือเขียนเป็นการเปลี่ยน ("8 → 1") ไม่นับจากโค้ด · ขนาดตัวอักษรใหม่ระบุขั้นใน SPEC §9.1 ไม่ใช่คำอย่าง "บรรทัดเล็ก" (F119 นับจุด Tab จากโค้ดได้ 13 ของจริง 14 · "บรรทัดเล็ก" ของ F122 เป็น 12px จน review ย้ายเป็น 14px ตาม §9.1 และต้องรัน check ทุกตัวใหม่)
10. DESIGN.md ไม่อยู่ในใบเอกสาร: ใบที่เปลี่ยนโค้ดแก้ DESIGN.md เอง เพราะเป็นบันทึกที่ได้จากโค้ด (ADR-0021 · F119 เขียนขนาดของ F125 ไว้ก่อนโค้ด)
11. สิ่งที่ grill แก้ไว้ใน working tree ของ `main` ก่อนมี issue: ใบนี้ commit และใส่เลขของใบในทุกข้อความที่ grill ลงวันที่ไว้ (CODING_STANDARDS §6)
12. ขั้นสุดท้าย: ย้ายเกณฑ์ตรวจรับของใบลูกจาก body ของใบนี้เข้าหัวข้อของแต่ละใบใน FEATURES (`docs/agents/issue-tracker.md`)

F100 เขียนรายการเอง และ reviewer สองตัวพบข้อที่ต้องแก้ 12 ข้อ ส่วนใหญ่เป็นที่ที่รายการไม่มี (retro ของ Track P) · F119 ใช้รายการนี้ตอนที่ยังเป็นบรรทัดเดียว และพลาดข้อ 1, 3, 9 และ 10 (retro ของ Track S)

### กติกาโค้ด

- แตก branch จาก `main` ทีละ ticket (`feat/F01-settings-window` …) แล้ว PR เข้า `main` ส่วน `develop` (Backend v2) ไม่ใช้แล้ว ไม่ต้องแตะ (ADR-0001)
- GAS deploy ด้วย `npm run gas:sync` เมื่อ ticket ฝั่ง GAS ผ่านเกณฑ์ (รวม deploy หลายข้อพร้อมกันได้) เป็น version ใหม่ของ deployment เดิม URL ไม่เปลี่ยน
- โค้ด GAS ของ Data Center อยู่ในไฟล์ใหม่ `src/scripts/dc-*.js` (SPEC §12.4) และทุก ticket ฝั่ง GAS ต้องมีเทสต์ใน `src/scripts/test/` ที่โหลดไฟล์ GAS ด้วย `node:vm` พร้อม stub (รันด้วย `npm test` ซึ่ง F01 ตั้งไว้) · ไฟล์ที่ไม่ใช่ GAS ใต้ `src/scripts/` ต้องอยู่ใน `.claspignore` (SCHEMA §10)
- ห้ามแก้ไฟล์ PA เดิม (รายการทางการใน CODING_STANDARDS §1: ไฟล์ที่มีอยู่ก่อนใต้ `src/components/` และ `src/lib/`) ยกเว้นย้ายไฟล์ใน F13 · ใน `รหัส.js` แก้เฉพาะจุดที่ SPEC §12.4 ระบุ
- โค้ดของ Data Center ใต้ `src/lib/dc/` และ `src/components/dc/` ไม่ import จากไฟล์ PA (CODING_STANDARDS §4) ฟังก์ชันที่ต้องให้ผลเหมือน PA (`formatPct`, `formatThaiDate`) อยู่ใน `src/lib/dc/format.ts` · snippet สำหรับเบราว์เซอร์อยู่ใน `tools/` ไม่ใช่ `src/scripts/`
- ทุก PR ต้อง `npm test`, `npm run lint`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน (CI รัน test และ build ตั้งแต่ F01, lint ตั้งแต่ retro ของ Track A, dc:budget ตั้งแต่ retro ของ Track D และ dc:check ตั้งแต่ retro ของ Track F ทั้งหมดบน Node 24 · `lint` ตรวจวลีที่ GLOSSARY ให้เลี่ยง และ import ของโค้ด Data Center ด้วย · ตั้งแต่ F14 ci.yml รัน prebuild จริง จึงต้องส่ง `NEXT_PUBLIC_GAS_SCRIPT_URL` จาก GitHub secrets เข้า build step และ prebuild จะล้มถ้ายังไม่มีรายงานที่ใช้งานพร้อมข้อมูลปีปัจจุบัน F14 จึงต้องรอ F12)
- ตัวเลขในเกณฑ์ตรวจรับผูกกับ snapshot ที่ระบุวันที่: ticket ที่เขียนตัวเลข (แบบ F48) ตัด fixture ของตารางที่ใช้จาก snapshot นั้นเข้า `src/lib/dc/fixtures/` ใน PR เดียวกัน เพราะ `public/data/` ถูกเขียนทับทุก build · ถ้า build ของ ticket ได้ตัวเลขใหม่กว่า FEATURES/SCHEMA คงตัวเลขเดิมไว้เป็นบันทึกตามวันที่ และบอกความต่างใน PR (retro ของ Track J)
- ลำดับ: Track A → B → C ต้องเสร็จก่อนขึ้นเว็บจริง ส่วน Track D: F13, F17 ทำคู่ขนานได้ตั้งแต่ต้น F15 รอแค่ F01 (ต่อสคริปต์ `npm test`) F14 ขึ้นไปรอ F12 และ Track E ทำท้ายสุด

| Track | งาน | ขึ้นกับ |
|---|---|---|
| A — GAS | F01–F08 | — |
| B — เครื่องมือ sync | F09–F11 | F02, F03, F04, F05, F07 |
| C — ข้อมูล | F12 | A, B |
| D — Frontend | F13–F20 | F13, F17 ไม่ขึ้นกับใคร · F15 ขึ้นกับ F01 · F14 ขึ้นกับ C · ที่เหลือขึ้นกับ F14 |
| E — Hosting | F21, F22 | C, D |

### ดัชนี ticket (เติมเลข issue เมื่อ `/to-tickets` สร้างแล้ว)

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F01 | ตั้งค่า `district_code`, `deploy_hook_url` และ window ปี | — | #108 |
| F02 | บันทึกข้อมูลตามปี เฉพาะอำเภอ | F01 | #109 |
| F03 | ชีตแค็ตตาล็อกและ `save_catalog` | F01 | #110 |
| F04 | `BATCH_ALL`: `meta.years` และ PA/DC units | F02, F03 | #111 |
| F05 | `GET ?action=catalog` | F03 | #112 |
| F06 | `GET ?action=report&id=` | F02, F03 | #113 |
| F07 | `POST rebuild` | F01 | #114 |
| F08 | `setup=dc_seed` (โค้ด) | F03 | #115 |
| F09 | `sync-moph-to-gas.js` | F02, F04, F07 | #116 |
| F10 | snippet export แค็ตตาล็อก + `hdc-catalog.js --from` | F03, F05 | #117 |
| F11 | หน้า `/sync` | F02, F04, F07 | #118 |
| F12 | Backfill 5 ปีและตรวจตัวเลข (คนทำ, `/wizard`) | F06, F08, F09, F10 | #119 |
| F13 | ย้าย PA ไป `/pa` และตัด `basePath` | — | #120 |
| F14 | prebuild snapshot | F12 (และ F05, F06 ผ่าน F12) | #121 |
| F15 | ชั้นคำนวณ `src/lib/dc/` | F01 | #122 |
| F16 | โครงหน้าและธีม | F13, F14 | #123 |
| F17 | ไฟล์ขอบเขตตำบล | — | #124 |
| F18 | หน้าแรก `/` | F14, F15, F16, F17 | #125 |
| F19 | คลังรายงาน `/reports` | F14, F16 | #126 |
| F20 | หน้ารายงาน `/reports/[id]` | F14, F15, F16 | #127 |
| F21 | Cloudflare Pages + Deploy Hook (คนทำ, `/wizard`) | F12, F18, F19, F20 | #128 |
| F22 | หน้า stub บน GitHub Pages (คนทำ, `/wizard`) | F21 | #129 |

---

## Track A — GAS

### F01 ตั้งค่า `district_code`, `deploy_hook_url` และ window ปี

- **ทำ:** ใน `รหัส.js` (ตามรายการ SPEC §12.4): เพิ่ม `district_code` (`^\d{4}$` ไม่มีกฎข้ามฟิลด์ SCHEMA §2.1) และ `deploy_hook_url` ใน `SETTINGS_SCHEMA` · `CONFIG.DISTRICT = "5406"`, `CONFIG.HISTORY_YEARS = 5` · bump `SETTINGS_CACHE_KEY` เป็น `settings_v3` · สร้าง `dc-storage.js` ใส่ `getYearWindow(settings)` และ `sheetNameFor(table, year, settings?)` (F02 เติม `saveTableYear` ในไฟล์เดียวกัน) · เพิ่ม `**/test/**`, `**/hdc-catalog.js`, `**/*.mjs` ใน `.claspignore` (SCHEMA §10) และวาง harness เทสต์ตัวแรกไว้ใน `src/scripts/test/` · `package.json` เพิ่ม `"test": "node --test \"src/scripts/test/**/*.test.js\""` (รูป glob ใช้ได้ตั้งแต่ Node 22 ส่วนรูปโฟลเดอร์ `node --test src/scripts/test/` ใช้ได้แค่ Node 20 ซึ่งหมดอายุ 30 เม.ย. 2569) · `ci.yml` เปลี่ยน `node-version` เป็น `"24"` และเพิ่มขั้น `npm test` ก่อน `npm run build`
- **ตรวจรับ (เทสต์ใน `src/scripts/test/settings.test.js`):**
  1. `settings` ไม่มีคอลัมน์ใหม่ → `district_code = "5406"`, `deploy_hook_url = ""` โดยไม่ error
  2. `district_code = 55` (ไม่ใช่ 4 หลัก) → ใช้ค่าเริ่มต้น `5406` และมี `Logger.log` ว่า `district_code has invalid value` · `district_code = 5501` ผ่าน (ไม่ตรวจจังหวัด)
  3. `deploy_hook_url` ที่ไม่ใช่ URL ของ Cloudflare → ถือเป็นว่าง
  4. `current_year = 2569` → window = `["2565","2566","2567","2568","2569"]`
  5. `sheetNameFor("s_epi1", "2569", settings)` = `s_epi1` · `sheetNameFor("s_epi1", "2567", settings)` = `s_epi1_y2567`
  6. `clasp show-file-status` แสดงเฉพาะ `รหัส.js`, `dc-*.js`, `appsscript.json` ไม่มีไฟล์เทสต์หรือสคริปต์ node
  7. `npm test` บน Node 24 รันเฉพาะไฟล์ `*.test.js` (ไฟล์ stub ใน `src/scripts/test/` ไม่ถูกนับเป็นเทสต์) และ CI ของ PR นี้แสดงขั้น `npm test` ผ่าน

### F02 บันทึกข้อมูลตามปี เฉพาะอำเภอ (`dc-storage.js`)

- **ทำ:** `saveTableYear(tableName, year, rows, { total, force })` ตาม SCHEMA §3.3 ขั้น 1–11 รวมการย้ายปีอัตโนมัติที่กรองอำเภอและไม่ทับข้อมูลใหม่กว่า (SCHEMA §2.5) และ `sync_status` (สร้างชีตเองถ้ายังไม่มี) · ไม่ถือ script lock เอง (`doPost`/`syncAllData` ถือ SCHEMA §3) · `save_kpi_data` ใน `doPost` เรียกฟังก์ชันนี้ · `syncAllData` เรียกฟังก์ชันนี้แทน `saveDataToSheet` เดิมด้วย `force: true` (`saveDataToSheet` เดิมคงไว้แต่ไม่มีใครเรียก ระบุใน comment) · `fetchMophForKpi` ส่ง `limit = 5000` และคืน `total`
- **ตรวจรับ (เทสต์ด้วย stub ของ SpreadsheetApp ที่จำลองชีตในหน่วยความจำ):**
  1. บันทึกปี 2569 (= current_year) 700 แถวทั้งจังหวัด → ชีต `s_x` มีเฉพาะแถว `5406` · response `received = 700`, `count` = จำนวนแถวอำเภอ, `sheet = "s_x"`, `archived = []` · `sync_status` มีแถว (`s_x`, 2569, sheet `s_x`)
  2. บันทึกปี 2568 → ชีต `s_x_y2568` ถูกสร้าง ชีต `s_x` ไม่เปลี่ยน · `sync_status` มี 2 แถว
  3. บันทึกปี 2568 ซ้ำด้วยข้อมูลใหม่ (date_com ใหม่กว่า) → `s_x_y2568` ถูกแทนที่ทั้งชีต
  4. ย้ายปีอัตโนมัติ: `s_x` มีแถว b_year 2569 อยู่ แล้ว `current_year` เปลี่ยนเป็น 2570 และบันทึกปี 2570 → แถว 2569 ไปอยู่ `s_x_y2569`, `s_x` มีแต่ 2570, response `archived = ["2569"]`, `sync_status` ของ 2569 ชี้ sheet `s_x_y2569` · ถ้า `s_x` ยังมีแถว 2569 นอกอำเภอ (ทั้งจังหวัดจากทางบันทึกเดิม) แถวเหล่านั้นถูกทิ้ง `s_x_y2569` มีเฉพาะแถว `5406` และ `row_count` นับเฉพาะแถวนั้น
  4b. เหมือนข้อ 4 แต่ก่อนหน้านั้นมีการ sync ปี 2569 ซ้ำลง `s_x_y2569` ด้วย `date_com` ใหม่กว่า → `s_x_y2569` ไม่ถูกทับ แถวเก่าใน `s_x` ถูกทิ้ง และ `archived = []`
  5. `year = 2560` (นอก window) → error `Year outside window` ไม่แก้ชีต
  6. `total = 2444` แต่ส่งมา 1000 แถว → error `Incomplete data` ไม่แก้ชีต
  7. payload ไม่มี `areacode` → error `No areacode column`
  8. ส่งข้อมูลที่ `date_com` เก่ากว่าที่มี → error `Stale data` · ส่งซ้ำพร้อม `force: true` → บันทึก · `syncAllData` (stub `UrlFetchApp` ตอบข้อมูลที่ `date_com` เก่ากว่า) → บันทึกโดยไม่ error เพราะส่ง `force: true`
  9. header ของปี 2568 ต่างจาก 2569 → แต่ละชีตมี header ของตัวเอง ไม่มีคอลัมน์ว่างปน
  10. หลังเขียน ชีตมีจำนวนแถว = ข้อมูล + 1 (ไม่เหลือแถวว่าง 1,000 แถว)
  11. ไม่มีชีต `sync_status` มาก่อน → ถูกสร้างพร้อม header ในการบันทึกครั้งแรก
  12. stub `LockService` นับการถือ lock: เรียกผ่าน `doPost` ถูกถือครั้งเดียวและปล่อยใน `finally` ส่วนเรียก `saveTableYear` ตรง ๆ ไม่เรียก `tryLock` เลย

### F03 ชีตแค็ตตาล็อกและ `save_catalog` (`dc-catalog.js`)

- **ทำ:** `setup=datacenter` สร้าง `hdc_topics`, `hdc_reports`, `sync_status` + คอลัมน์ `district_code`, `deploy_hook_url` ใน `settings` · `readHdcTopics()`/`readHdcReports()` พร้อม validation และนิยาม "รายงานที่ใช้งาน" · `save_catalog` ตาม SCHEMA §3.4 (ไม่ถือ lock เอง `doPost` ถือ) · `sanitizeHdcId` (trim + `^[A-Za-z0-9_-]{8,64}$` ไม่แปลงตัวพิมพ์) · `dcCleanName` (SCHEMA §3)
- **ตรวจรับ (ใช้ไฟล์ response จริงของหัวข้อวัคซีน 46 แถวเป็น fixture):**
  1. `setup=datacenter` รัน 2 ครั้ง → ครั้งสองตอบ `created: []`, `settings_columns_added: []` และไม่ลบข้อมูลที่มี
  2. `save_catalog` ครั้งแรก → `added: 34, updated: 0, removed: 0, skipped: 0` และทุกแถว `enabled = FALSE`
  3. ติ๊ก `enabled` 1 แถว ใส่ `subgroup` แล้วส่งซ้ำ → `updated: 34` และค่าที่ติ๊กไม่หาย
  4. ส่งรายการที่ตัด 1 รายงานออก → แถวนั้น `catalog_status = removed` แถวยังอยู่
  5. ส่ง `cat_id` ที่ไม่อยู่ใน `hdc_topics` → error `Topic not in hdc_topics`
  6. ส่ง `reports: []` → error `Empty report list` และไม่มีแถวถูกตั้ง `removed`
  7. รายงานที่ `source_table` ไม่ขึ้นต้นด้วย `s_` → นับใน `skipped` ไม่ถูกเพิ่ม
  8. fixture ที่มีรหัส `T81yHkXJY8lk8nGZQqldk` และ `iEds82J3Z67JHB8KLETD_` → ทั้งสองถูกเพิ่ม (ไม่ `skipped`) และ `opendata_id` ในชีตตรงทุกตัวอักษร ไม่ถูกแปลงเป็นตัวพิมพ์เล็ก
  9. fixture ที่ `report_name` มี `<font color=red>…</font>` tab และช่องว่างซ้ำ และ `category_name`/`main_report_name` มีช่องว่างท้าย → ค่าในชีตไม่มีแท็ก ช่องว่างเหลือช่องเดียว ไม่มีช่องว่างหัวท้าย ทั้งใน `hdc_reports` และ `hdc_topics`


### F04 `BATCH_ALL`: `meta.years` และ PA/DC units

- **ทำ:** ใน `รหัส.js`: `getSyncUnits` เดิมเปลี่ยนชื่อเป็น `getPaUnits` · `clearConfigCache` ล้าง `dc_units_v1` ด้วย · `meta.kpi_config` จาก `getSyncUnits` ใหม่ · เพิ่ม `meta.years` · การอ่านและคำนวณ `data` ไม่แตะ — ใน `dc-storage.js`: `getSyncUnits` ใหม่ = PA ∪ DC (DC units มาจาก `readHdcReports()` ใน F03 แคช 60 วินาทีคีย์ `dc_units_v1` ถ้ายังไม่มีชีต = ว่าง) — ใน `dc-catalog.js`: `save_catalog` (F03) ล้าง `dc_units_v1` หลังเขียน (SCHEMA §3.4)
- **ตรวจรับ:**
  1. ก่อนแก้ บันทึก response `BATCH_ALL` ไว้ หลังแก้ response เหมือนเดิมทุกฟิลด์ ยกเว้น `meta.kpi_config` ที่อาจมีรายการ DC เพิ่ม และ `meta.years` ที่เพิ่มใหม่
  2. หลัง F02 ข้อ 1 (ชีตปีปัจจุบันเหลือแถวอำเภอ) ตัวเลข `target/result` ใน `BATCH_ALL` เท่าเดิม
  3. `/` (PA เดิม ก่อน F13) แสดงตัวเลขเท่าเดิม
  4. เรียก `BATCH_ALL` 2 ครั้งติดกัน → ครั้งที่สองไม่อ่านชีต `hdc_reports` (ดูจาก stub ที่นับการอ่าน)

### F05 `GET ?action=catalog` (`dc-catalog.js`)

- **ทำ:** ตาม SCHEMA §3.1 ไม่มีแคช
- **ตรวจรับ:**
  1. response ตรง type `GasCatalog` (SCHEMA §9) ตรวจด้วยสคริปต์เล็ก ๆ ที่อ่าน JSON แล้วเช็กฟิลด์บังคับ
  2. มีเฉพาะรายงานที่ `enabled = TRUE` และหัวข้ออยู่ใน `hdc_topics`
  3. `s_epi2` มี `measure_goals.mmr1 = 95` และ `measure_goals.dtp4 = 90`
  4. `years` ของตารางที่ sync แล้วตรงกับ `sync_status`
  5. ติ๊ก `enabled` เพิ่มแล้วเรียกใหม่ → เห็นทันที (ไม่มีแคช)

### F06 `GET ?action=report&id=` (`dc-report.js`)

- **ทำ:** ตาม SCHEMA §3.2 ตอบ block ต่อปี พร้อม `sheet_rows`/`expected_rows` และถือ script lock ระหว่างอ่าน (`catalog` ใน F05 ก็ถือ lock เช่นกัน)
- **ตรวจรับ:**
  1. `id` ของ fully immunized 1 ปี → ทุก block ทุกแถว `id = 28dd2c79…` และ `areacode` ขึ้นต้น `5406` · `years` เรียงปีน้อยไปมาก
  2. `id` ของ `s_epi2` → ทุกแถว `id = 71e49e4b…` · `id` ของ `s_dental_0_5_cavity_free` (ชีตไม่มีคอลัมน์ `id`) → ได้ทุกแถวของอำเภอ
  3. `id` ที่ไม่เปิด ไม่มี หรือต่างจากที่เก็บแค่ตัวพิมพ์ → error `Unknown report`
  4. `id` ที่ผ่านรูปแบบแต่ยังไม่มีข้อมูล → `years: []`
  5. ตารางที่มี 2 ปีในชีต `s_x` และ `s_x_y2568` → ได้ 2 block header ของใครของมัน และ `sheet_rows = expected_rows` ทั้งสอง
  6. stub ให้ lock ถูกถืออยู่ → ตอบ error `Busy` ไม่ตอบข้อมูลครึ่งเดียว

### F07 `POST rebuild` และการเรียกจาก `syncAllData` (`dc-rebuild.js`)

- **ทำ:** ตาม SCHEMA §3.7 (`requestRebuild` ไม่ถือ lock เอง ผู้เรียกถือ) · `syncAllData` เรียก `requestRebuild("daily sync")` ตอนจบถ้า `okCount > 0` · เมนู `onOpen` เพิ่ม "Rebuild Website" ผ่าน `rebuildWebsiteMenu` ที่ถือ lock
- **ตรวจรับ (เทสต์ด้วย stub ของ UrlFetchApp/PropertiesService):**
  1. `deploy_hook_url` ว่าง → error `Deploy hook not configured` และไม่เรียก fetch
  2. ตั้ง URL แล้วเรียก 5 ครั้ง → สำเร็จทั้ง 5 (`remaining_today` ลดจาก 4 ถึง 0) ครั้งที่ 6 → error `Rebuild quota exceeded` และไม่เรียก fetch
  3. วันถัดไป (เปลี่ยนวันใน stub) → นับใหม่ และคีย์ของวันก่อนถูกลบ
  4. hook ตอบ 500 → error พร้อม status และไม่นับโควตา

### F08 `setup=dc_seed`

- **ทำ:** เขียนโค้ดของ `setup=dc_seed` ที่ใส่คอลัมน์ผู้ดูแลของ 21 รายงานตาม SCHEMA §6 โดยจับคู่ `opendata_id` (การรันกับชีตจริงอยู่ใน F12 เพราะต้องรอ `refresh` จาก F10 ก่อน)
- **ตรวจรับ (เทสต์ด้วย stub ชีต `hdc_reports` ที่มีแถวจาก fixture ของ F03 รวม 21 `opendata_id` ตาม SCHEMA §6):**
  1. ตอบ `applied: 21, not_found: []` และแถว `s_dental_0_5_cavity_free` มี `col_target = "b"`, `col_result = "a"`
  2. ตัดแถว `opendata_id` ออก 1 แถวจาก stub → `applied: 20`, `not_found` มี id นั้น และไม่สร้างแถวใหม่
  3. รัน 2 ครั้งผลเหมือนเดิม และคอลัมน์จาก API (`report_name`, `source_table`, `catalog_status`) ไม่ถูกแตะ
- **ตรวจรับกับชีตจริง (ใน F12):** `?action=catalog` มี 21 รายงานพร้อม `subgroup`/`order`/`goal` ตาม SCHEMA §6

---

## Track B — เครื่องมือ sync

### F09 `src/scripts/sync-moph-to-gas.js`

- **ทำ:** `--year` (ซ้ำได้) · `--backfill` · `--force` · `--no-rebuild` · `limit = 5000` ทุกตาราง · ส่ง `year`, `total`, `force` และหยุดตารางนั้นพร้อมข้อความเมื่อได้แถวน้อยกว่า `total` · POST `rebuild` ตอนจบถ้ามีตารางสำเร็จและไม่ได้ใส่ `--no-rebuild` (SPEC §7.1, §12.2)
- **ตรวจรับ:**
  1. `--only s_aged9 --no-rebuild` และ `--only s_epi_complete --no-rebuild` → log แสดง `received`/`count` และจำนวนแถวที่ดึงได้ = `total` ของ MOPH
  2. `--year 2568 --only s_kpi_dental33 --no-rebuild` → `sync_status` มีแถว (`s_kpi_dental33`, 2568, sheet `s_kpi_dental33_y2568`)
  3. รันโดยไม่ใส่ `--no-rebuild` → log บรรทัดสุดท้ายแสดงผลของ `rebuild` (สั่งแล้ว / ครบโควตา / ไม่ได้ตั้ง hook) · กรณี `Stale data` ทดสอบที่ F02 ข้อ 8 แล้ว ส่วน `--force` แค่ส่ง `force: true` ไปกับ body

### F10 snippet export แค็ตตาล็อก + `src/scripts/hdc-catalog.js` (ใหม่)

- **ทำ:** `tools/hdc-catalog-export.js` snippet สำหรับ DevTools console บนหน้า `https://opendata.moph.go.th` ตาม SPEC §12.3 มีอยู่แล้ว (เขียนตอน grill 30 ต.ค. 2569 เพื่อ export ครั้งแรก F10 ปรับตามผลรีวิวได้) · `hdc-catalog.js find --from <ไฟล์> <table…>` และ `refresh --from <ไฟล์> [--cat <cat_id>]` ไม่เรียก MOPH และไม่ส่ง header ปลอมเป็นเบราว์เซอร์ (ADR-0010) · `refresh` อ่าน `NEXT_PUBLIC_GAS_SCRIPT_URL` จาก env เท่านั้น ไม่มี fallback · `catalog-exports/` อยู่ใน `.gitignore` แล้ว
- **ตรวจรับ:**
  0. `refresh --from <ไฟล์>` โดยไม่ตั้ง env → exit 1 พร้อมข้อความบอกชื่อ env · `find` ทำงานได้โดยไม่มี env
  1. รัน snippet ในเบราว์เซอร์ → ได้ไฟล์ที่ `categories` ครบตามจำนวน ณ วันรัน (29 ต.ค. 2569 มี 51) และ `reports` มี key ครบทุก `cat_id` ที่ไม่อยู่ใน `errors` · หัวข้อวัคซีนมี 46 แถว · ถ้าได้ 429 ระหว่างทาง snippet รอแล้วลองใหม่ ไม่ต้องรันใหม่ทั้งหมด
  2. `find --from <ไฟล์>` กับ 18 ตาราง → พิมพ์ `cat_id`/`category_name`/`opendata_id`/`report_name` ครบทุกตาราง และ `cat_id`/`opendata_id` ตรงกับ SCHEMA §6 (ยืนยันกับ export 30 ต.ค. 2569 แล้ว ถ้า export ใหม่ไม่ตรง ต้องแก้ SCHEMA ก่อนทำ F08)
  3. `refresh --from <ไฟล์>` หลังใส่ 6 หัวข้อใน `hdc_topics` → สรุปต่อหัวข้อ `added/updated/removed/skipped` และ `hdc_topics.report_count` ถูกเติมตรงกับตารางใน SCHEMA §6
  4. ไฟล์ที่ไม่มี key ของหัวข้อหนึ่ง (หรือหัวข้อนั้นอยู่ใน `errors`) → `refresh` ข้ามหัวข้อนั้นพร้อมข้อความ ไม่ POST `reports: []` · ไฟล์ที่ไม่มี `exported_at` → exit 1

### F11 หน้า `/sync`

- **ทำ:** ตัวเลือกปีจาก `meta.years` ของ `BATCH_ALL` (เพิ่มใน F04) · ส่ง `year`, `total` และ `limit = 5000` · retry เมื่อ MOPH ตอบ 429/5xx (ของเดิม retry เฉพาะ network error) · ถ้า GAS ตอบ `Stale data` แสดงเป็น warning (การบันทึกทับใช้สคริปต์ node `--force`) · POST `rebuild` ตอนจบถ้ามีตารางสำเร็จ และแสดงผล · login ด้วย PIN คงเดิม
- **ตรวจรับ:**
  1. เลือกปี 2568 แล้ว sync 1 ตาราง → `sync_status` มีแถวปีนั้น
  2. ไม่เลือกปี → ค่าเริ่มต้นเป็น `current_year` และผลเหมือน sync แบบเดิม
  3. sync เสร็จ → log แสดงผล `rebuild` และ Cloudflare เริ่ม build (ตรวจได้หลัง F21)

---

## Track C — ข้อมูล

### F12 Backfill 5 ปีและตรวจตัวเลข

- **ทำ:** ตามขั้น 3–8 ใน SPEC §13: รัน snippet export ในเบราว์เซอร์ → `find --from` → ใส่ `hdc_topics` → `refresh --from` → `dc_seed` → `--backfill --no-rebuild` → sync ปีปัจจุบัน → `verify-all.js`
- **ตรวจรับ:**
  1. `sync_status` มีครบ 18 ตาราง × ทุกปีที่ HDC มีข้อมูลใน window (บางตารางอาจไม่มีปีเก่า ให้บันทึกไว้ว่าตารางไหนเริ่มปีไหน: คือบรรทัด `– <ตาราง> <ปี>: no data in HDC` ใน log ของ `--backfill` ซึ่งไม่นับเป็นล้ม `--backfill` จึงยัง exit 0) และมีชีต `_y` ตรงกับ `sync_status.sheet`
  2. `verify-all.js` ในวันเดียวกับ sync: KPI แบบรายปีและ EPI ตรงกับ `/pa` (สคริปต์ใช้ปี 2569 คงที่และรวม 4 ไตรมาสเสมอ KPI รายไตรมาสจึงไม่ต้องตรง ถ้า `current_year` เปลี่ยนแล้ว แก้ค่าในสคริปต์ก่อน)
  3. ค่ารายปีระดับอำเภอจาก `?action=report` ของ KPI แบบรายปี (เช่น `s_dm_screen`) คำนวณด้วยมือหรือสคริปต์แล้วตรงกับ PA
  4. บันทึกเวลาที่ `syncAllData` ใช้ต่อรอบจาก `system_logs` (SUCCESS แรกถึงสุดท้าย) ถ้าเกิน 4 นาที เปิด issue ตาม SPEC §14

---

## Track D — Frontend

### F13 ย้าย PA ไป `/pa` และตัด `basePath`

- **ทำ:** ย้าย `src/app/page.tsx` → `src/app/pa/page.tsx`, `loading.tsx` → `pa/loading.tsx`, เพิ่ม `pa/layout.tsx` (metadata เดิม) · `src/app/(dc)/page.tsx` ใหม่เป็นหน้าชั่วคราว (ชื่อระบบ + ลิงก์ไป `/pa`) จนกว่า F18 · ลบ `basePath`/`isProd` ใน `next.config.ts` · metadata root เป็นของ Data Center และ `<html lang="th">` · `deploy.yml` เหลือ trigger `workflow_dispatch` เท่านั้น (หยุด deploy อัตโนมัติขึ้น GitHub Pages จนกว่า F22 เพราะ build ไม่มี `basePath` แล้ว) · `package.json` เปลี่ยน `start` จาก `next start` เป็น `npx serve@latest out` (Next.js 16 ไม่ให้ใช้ `next start` กับ `output: 'export'`)
- **ตรวจรับ:**
  1. `npm run build` ผ่าน และ `out/pa.html` มีอยู่
  2. `grep -r "/pa-dashboard" out/` ไม่พบ
  3. `npm start` แล้วเปิด `/pa` และ `/pa?cat=สร้างเสริมภูมิคุ้มกันโรค` → หน้าตาและตัวเลขเหมือน production ปัจจุบัน แท็บเปิดถูก ยกเว้นรูปตัวอักษรไทยของข้อความเนื้อหาที่เปลี่ยนตาม `<html lang="th">` (SPEC §11) · ตัวเลขและข้อความตรวจด้วย `npm run pa:snapshot -- prod` (production) กับ `PA_URL=http://localhost:3000/pa npm run pa:snapshot -- f13-local` แล้ว `npm run pa:compare -- prod f13-local` ต้องได้ "PA unchanged"
  4. `git diff --stat` ไม่มีไฟล์ใน `src/components` หรือ `src/lib` เปลี่ยน (นอกจาก rename)
  5. หลัง merge ไม่มี workflow run ของ `deploy.yml` เกิดขึ้นเอง และ `https://9gotstory.github.io/pa-dashboard/` ยังเป็น PA เวอร์ชันก่อนหน้า

### F14 prebuild snapshot (`src/scripts/build-snapshot.mjs`)

- **ทำ:** ตาม SPEC §6.2 และ SCHEMA §7: ดึง catalog + report ทุกตัวทีละคำขอ (retry `Busy` ทุก 20 วินาทีไม่เกิน 5 นาที, error อื่น 3 ครั้ง) → เรียงตาม SPEC §5.4 และตัดกลุ่ม/หัวข้อ/หมวดว่าง → ตรวจความครบ (`sheet_rows = expected_rows`, ปีปัจจุบันมีแถว, ทุกปีใน `report.years` มี block ใน `years` เพราะ `?action=report` ข้ามปีที่ชีตหายไป SCHEMA §3.2) → เขียน `public/data/meta.json`, `catalog.json`, `reports/{id}.json` → ตรวจขนาด → ล้มดัง ๆ · ต้องมี env `NEXT_PUBLIC_GAS_SCRIPT_URL` ไม่มี URL สำรอง · `package.json`: `"prebuild"` และ `"snapshot"` = `node --env-file-if-exists=.env.local src/scripts/build-snapshot.mjs` (บนเครื่องอ่าน URL จาก `.env.local` ส่วน CI และ Cloudflare ตั้ง env เอง ค่าที่ตั้งไว้ชนะค่าในไฟล์) · `.gitignore` เพิ่ม `public/data/` · `ci.yml` ส่ง `NEXT_PUBLIC_GAS_SCRIPT_URL` จาก secrets เข้า build step · `src/lib/dc/snapshot.ts` (อ่านไฟล์ด้วย `fs` สำหรับ server component)
- **ขึ้นกับ:** F12 (prebuild ล้มถ้าไม่มีรายงานที่ใช้งานพร้อมข้อมูลปีปัจจุบัน จึงต้องมี seed + sync แล้ว) ซึ่งครอบ F05, F06
- **ตรวจรับ:**
  1. `npm run snapshot` → ไฟล์ครบตามจำนวนรายงานที่ใช้งาน และ `catalog.json` เรียงหัวข้อวัคซีนเป็น กลุ่มอายุ 1 → 2 → 3 → 5 ปี โดยในกลุ่ม `s_epi1` มาก่อน fully immunized
  2. ไม่ตั้ง env → exit 1 ทันที · ชี้ env ไป URL ที่ตอบ error → exit 1 และไม่เขียนไฟล์ใด ๆ (ไม่มีไฟล์ครึ่ง ๆ กลาง ๆ)
  3. จำลองรายงานหนึ่งตัวดึงไม่ได้, block ที่ `sheet_rows ≠ expected_rows` หรือ `years` ที่ขาดปีซึ่ง `report.years` มี (ใช้ stub server) → exit 1 · stub ตอบ `Busy` 2 ครั้งแล้วสำเร็จ → ผ่านโดยรอระหว่างนั้น · ตอบ `Busy` ตลอด → exit 1 เมื่อครบเวลา (ช่วงรอและเพดานตั้งผ่าน env ในเทสต์ได้)
  4. ขนาดไฟล์ทุกไฟล์ไม่เกิน SPEC §6.1 (เกิน = exit 1, ถึง 80% = เตือน) และ script พิมพ์ไฟล์ที่ใหญ่ที่สุด
  5. `npm run build` รัน prebuild เองและผ่าน · `git status` ไม่เห็น `public/data/` · CI ของ PR นี้ผ่านโดยใช้ secret

### F15 ชั้นคำนวณ (`src/lib/dc/types.ts`, `values.ts`, `client.ts`)

- **ทำ:** type ตาม SCHEMA §9 · `values.ts` ตาม SCHEMA §4 ทั้งหมด ทำงานบน `DcYearBlock` (ตรวจกลุ่มคอลัมน์ต่อ block, measure, เป้าหมาย/ผลงานต่อแถว, รวม, จัดกลุ่มพื้นที่/หน่วย, แนวโน้ม, ผ่านเกณฑ์, วันที่ข้อมูล) · `format.ts`: `formatPct` สำเนาจาก PA และ `formatThaiDate` เขียนใหม่ให้ผลเหมือน PA โดยไม่ import ไฟล์ PA และรับ `""` ได้โดยไม่ throw (`max_date_com` ของ block ที่ไม่มีแถว, SCHEMA §3.2) · `client.ts` โหลด `/data/reports/{id}.json` พร้อม cache ในหน่วยความจำ · เทสต์ `values.test.ts`, `format.test.ts` ด้วย `node:test` รันผ่าน `npx tsx --test src/lib/dc/*.test.ts` และต่อท้ายสคริปต์ `npm test` ด้วย `&& tsx --test src/lib/dc/*.test.ts` ให้ CI รันด้วย (devDependencies ใหม่ของ Data Center มี 2 ตัว: `tsx` ที่นี่ และ `@types/leaflet` ใน F18 นอกจาก `playwright-core` ของ `pa-check.mjs` และ `dc-check.mjs` ตาม CODING_STANDARDS §3)
- **ตรวจรับ (เทสต์):**
  1. header จริงของทั้ง 18 ตาราง (ตาม SCHEMA §4.1) → ตรวจพบกลุ่มคอลัมน์ตรงตารางนั้นทุกตัว และ `s_dm_screen`/`s_aged9` ไม่ถูกมองเป็นรายไตรมาส
  2. `s_epi1` → measure 20 รายการ `s_epi2` → 6 รายการ และ `dtp_hb3` แสดงเป็น `DTP-HB3`
  3. แถว 3 แถว target 10/20/0 result 5/10/0 → `T=30, R=15, pct=50` และแถว target 0 ทั้งหมด → `pct = null`
  4. `OVERRIDE` (`b`/`a`) ชนะ `ANNUAL` และ `M_B` ของ measure ที่เลือกชนะ `ANNUAL`
  5. `pct = 89.999` กับ `goal = 90` → ไม่ผ่าน (เทียบก่อนปัด)
  6. 2 block ปีที่ header ต่างกัน → แนวโน้มได้ค่าของแต่ละปีถูกต้อง และ measure ที่ไม่มีในปีหนึ่งได้ `null` ไม่ใช่ 0
  7. `formatPct(89.585)` = `"89.58"` (ปัดแบบ `toFixed` เหมือน PA) และ `formatThaiDate` กับ `date_com` 12 หลักและ 14 หลัก (`s_epi1`) ให้ข้อความเดียวกับที่ PA แสดงสำหรับค่าเดียวกัน

### F16 โครงหน้าและธีม Data Center

- **ทำ:** `src/components/dc/Masthead.tsx` (masthead + เมนู หน้าแรก · คลังรายงาน · PA Dashboard) · `Footer.tsx` (อ่าน `meta.json` ตอน build) · token สีจาก R6 ใน `globals.css` ภายใต้ `@theme` (ชื่อ `--color-dc-*` ไม่ชนกับ `brand-*` ของ PA) · route group `src/app/(dc)/layout.tsx` ห่อเฉพาะ `/`, `/reports`, `/reports/[id]` ส่วน `/pa` และ `/sync` อยู่นอก group · หน้าชั่วคราว `/reports` และ `/reports/[id]` (หัวเรื่อง + ข้อความสั้น, `[id]` จาก `generateStaticParams` ของ `catalog.json` + `dynamicParams = false`) จนกว่า F19/F20 · ลิงก์ข้ามไปเนื้อหาหลัก และ focus ไปที่ `<h1>` ของหน้าใหม่หลังเปลี่ยนหน้าในเบราว์เซอร์ (`HeadingFocus.tsx`, CODING_STANDARDS §4) · `src/scripts/dc-check.mjs` (`npm run dc:check`, CODING_STANDARDS §5) หลัง `npm run build` เปิดทุกหน้า HTML ของ `/`, `/reports`, `/reports/[id]` ใน `out/` ด้วย `playwright-core` ที่ความกว้าง 360px แล้ว exit 1 พร้อมชื่อหน้าและสิ่งที่ผิดเมื่อพบ: request ไป `script.google.com`, control ที่ไม่มี label, `<table>` ที่ไม่มี `<caption>`, `<svg>` ที่ไม่ได้ตั้ง `aria-hidden="true"` แต่ไม่มี `role="img"` + `aria-label`, scroll แนวนอนระดับหน้า, คำว่า "จำลอง"/"ตัวอย่าง" หรือ error ในหน้า (กฎ CODING_STANDARDS §4)
- **ขึ้นกับ:** F13, F14 (footer อ่าน `meta.json` ผ่าน `snapshot.ts` ของ F14)
- **ตรวจรับ:**
  1. `/pa` และ `/sync` ไม่มี masthead ของ Data Center และ class ของ PA ไม่เปลี่ยน
  2. `/`, `/reports`, `/reports/{id}` มี masthead และ footer แสดงผลได้ที่ความกว้าง 360px โดยไม่มี scroll แนวนอนระดับหน้า (ตารางเลื่อนได้ภายในกรอบของตัวเองตาม SPEC §9.1)
  3. footer แสดงเวลาที่ build ตรงกับ `meta.json`
  4. `npm run dc:check` ผ่านกับ build นี้ และล้ม (exit 1 พร้อมชื่อหน้า) เมื่อจงใจทำผิดทีละกฎ แล้วคืนโค้ดกลับ

### F17 ไฟล์ขอบเขตตำบล

- **ทำ:** ดาวน์โหลดตาม SCHEMA §8 เก็บ `public/geo/song-tambon.geojson` + บันทึกวันที่และ URL ที่ใช้ใน `public/geo/README.md`
- **ตรวจรับ:**
  1. 8 features และ `ADMIN_ID3` = `540601`–`540608` ครบ ไม่ซ้ำ
  2. ไฟล์ < 500 KB
  3. วาดบน Leaflet แล้วรูปร่างอยู่ในกรอบอำเภอสอง (ไม่มี polygon หลุดไปจังหวัดอื่น)

### F18 หน้าแรก `/`

- **ทำ:** ตาม SPEC §9.2 · หน้าเป็น server component อ่าน `catalog.json`/`meta.json` ตอน build แล้วส่ง `areas`/`hospitals` เป็น props ให้ `src/components/dc/DistrictExplorer.tsx` (`'use client'`) ซึ่งเป็นตัวเรียก `next/dynamic(() => import('./DistrictMap'), { ssr: false })` (Next.js ไม่ให้ใช้ `ssr: false` ใน server component โดยตรง) · `DistrictMap.tsx` ใช้ Leaflet อ่าน `/geo/song-tambon.geojson` · เพิ่ม `leaflet@1.9.4` เป็น dependency และ `@types/leaflet` เป็น devDependency · เลือกตำบล (คลิกแผนที่หรือปุ่ม) แสดงรายชื่อหน่วยบริการ · การ์ดหัวข้อ · วันที่ข้อมูลล่าสุด · ที่มาของข้อมูล · footer ของ F16 เพิ่มวันที่ข้อมูลล่าสุด (`meta.latest_date_com` ผ่าน `formatThaiDate`) และวันที่ดาวน์โหลดไฟล์ขอบเขต (SCHEMA §8)
- **ขึ้นกับ:** F14, F15 (`formatThaiDate`), F16, F17
- **ตรวจรับ:**
  1. แผนที่แสดง 8 ตำบลเป็นสีและชื่อตรง `areas` คลิกตำบลแล้วแผงด้านข้างเปลี่ยนตาม
  2. ตำบลบ้านหนุน (`540601`) แสดงหน่วยบริการตามค่า `tambon_id` ในชีต `hospitals` ณ วันทดสอบ (ข้อมูล 29 ต.ค. 2569 คือ "บ้านหนุน" และ "สอง" — ถ้า รพ.สอง ควรอยู่ตำบลอื่น ให้แก้ที่ชีต ไม่ใช่ที่โค้ด)
  3. การ์ดหัวข้อมีจำนวนรายงานเท่ากับใน `catalog.json` และลิงก์ไป `/reports?cat=…`
  4. ไม่มีคำว่า "จำลอง" หรือ "ตัวอย่าง" ในหน้า
  5. บล็อก `tile.openstreetmap.org` → หน้ายังใช้งานได้ เลือกตำบลด้วยปุ่มได้
  6. หน้าแรกไม่มี network request ไปที่ `script.google.com` เลย (ดูใน DevTools)
  7. Lighthouse mobile ตามวิธีวัดใน SPEC §9.6 (บล็อก tile ของแผนที่): LCP < 2.5 วินาที และ JS ของหน้า (ไม่รวม chunk ของ Leaflet) < 150 KB gzip
  8. footer ทุกหน้าของ Data Center แสดงวันที่ข้อมูลล่าสุดตรงกับ `meta.latest_date_com` และวันที่ดาวน์โหลดไฟล์ขอบเขตตาม `public/geo/README.md`

### F19 คลังรายงาน `/reports`

- **ทำ:** ตาม SPEC §9.3 · server component ส่ง `catalog.json` ให้ client component กรอง/ค้นหา/แบ่งหน้า · สถานะใน URL (`main`, `cat`, `q`, `page`, `size`) · ห่อ `useSearchParams` ด้วย `<Suspense>`
- **ขึ้นกับ:** F14, F16
- **ตรวจรับ:**
  1. `/reports?cat=4df36051…` เปิดมาเลือกหัวข้อวัคซีนและแสดง 8 รายงานใน 4 กลุ่ม เรียง กลุ่มอายุ 1 → 2 → 3 → 5 ปี และในกลุ่ม `s_epi1` มาก่อน fully immunized
  2. ค้นหา `s_epi_complete` → 4 รายงาน · ค้นหา "กลุ่มอายุ 2 ปี" → 2 รายงาน
  3. รายงานที่ยังไม่มี `years` แสดง "ยังไม่มีข้อมูล"
  4. กด back จากหน้ารายงานแล้วตัวกรองและหน้าเดิมยังอยู่ (มาจาก URL)
  5. หน้านี้ไม่มี network request ไปที่ `script.google.com`

### F20 หน้ารายงาน `/reports/[id]`

- **ทำ:** ตาม SPEC §9.4 ทั้งหมดสำหรับ `coverage` · `generateStaticParams` จาก `catalog.json` + `dynamicParams = false` · โครงหน้า pre-render จาก catalog ส่วนตัวเลขโหลด `/data/reports/{id}.json` ด้วย `client.ts` · กราฟ SVG 3 แบบใน `src/components/dc/charts/` · CSV · พิมพ์ (CSS `@media print`) · "เกี่ยวกับรายงานนี้" · รายงานที่เกี่ยวข้อง · fallback สำหรับ `report_type` อื่น
- **ขึ้นกับ:** F14, F15, F16
- **ตรวจรับ:**
  1. `out/reports/` มีไฟล์ HTML ครบตามจำนวนรายงานที่ใช้งาน และ `/reports/ไม่มีจริง` ได้ 404
  2. fully immunized 1 ปี ปี 2569 ทั้งอำเภอ: ค่า `T/R/pct` ตรงกับที่คำนวณจากชีตโดยตรง (สคริปต์หรือสูตรใน Sheets) และตรงกับ PA (`s_epi_complete__1y`)
  3. `s_epi2` เลือก measure `mmr1` → เกณฑ์แสดง 95 · เลือก `pcv4` → เกณฑ์ 90 (`goal`)
  4. `s_dental_0_5_cavity_free` ใช้ `b`/`a` และตัวเลือกช่วงเวลามีแค่ "ทั้งปี"
  5. `s_kpi_anc12` มีตัวเลือกไตรมาส และ `s_epi_complete` มีตัวเลือกเดือน ต.ค.–ก.ย.
  6. เปลี่ยนตัวกรองแล้ว URL เปลี่ยน และเปิด URL นั้นในแท็บใหม่ได้ผลเดียวกัน · เปลี่ยนตัวกรองไม่เกิด network request ใหม่ (JSON โหลดครั้งเดียว)
  7. CSV เปิดใน Excel แล้วภาษาไทยถูก (BOM) ค่าที่ขึ้นต้นด้วย `=` ถูกกันสูตร ชื่อไฟล์ตาม SPEC §9.4
  8. เปิดด้วย URL `?year=2560` (ปีที่ไม่มีข้อมูล) → แสดง "ไม่มีข้อมูลปี … ในระบบ" ไม่ใช่ 0%
  9. `report_type` ว่าง → แสดงข้อความยังไม่รองรับ พร้อมลิงก์ HDC ไม่ crash
  10. เปลี่ยนตัวกรองบนมือถือระดับกลาง → ผลขึ้นภายใน 100 ms (วัดด้วย Performance panel)

---

## Track E — Hosting

### F21 Cloudflare Pages + Deploy Hook

- **ทำ:** สร้างโปรเจกต์ต่อ repo ตาม SPEC §12.5 · ตั้ง env · ปิด preview · สร้าง Deploy Hook แล้วใส่ใน `settings.deploy_hook_url` · ใช้ `<project>.pages.dev` (D6)
- **ตรวจรับ:** ขั้น 11–12 ใน SPEC §13 · push ไป branch อื่นที่ไม่ใช่ `main` ไม่ทำให้เกิด deployment · ตั้งใจทำให้ prebuild ล้ม (เช่น env ผิด) แล้ว deploy ล้มโดยเว็บเดิมยังอยู่

### F22 หน้า stub บน GitHub Pages

- **ทำ:** `legacy-redirect/index.html` + `404.html` และแก้ `deploy.yml` ตาม SPEC §12.6
- **ตรวจรับ:** ขั้น 13 ใน SPEC §13 · ปิด JavaScript แล้วหน้า stub ยังมีลิงก์ไปโดเมนใหม่ · `deploy.yml` ไม่มีขั้น `npm`

---

## เฟส 2 — Track F: ประชากรทะเบียนราษฎรบนหน้าแรก

- spec issue คือ [#172](https://github.com/9GotStory/pa-dashboard/issues/172) (6 พ.ย. 2569) ticket F23–F29 เป็น sub-issue ของใบนี้ และ "ขึ้นกับ" เป็น blocking relationship ของ GitHub · ขอบเขตใน SPEC §2.3 และเหตุผลใน ADR-0011
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · โค้ด GAS อยู่ในไฟล์ใหม่ `src/scripts/dc-population.js` · ไฟล์ห้ามแก้แก้ได้เฉพาะทางแยกใน `doGet`/`doPost` (SPEC §12.4) และการวาง component ในหน้า `/sync` (SPEC §12.1)
- ticket ฝั่งโค้ด (F24, F27) ไม่บันทึกกับ GAS จริง เพราะ GAS จริงมี action ใหม่หลัง deploy ในใบคนทำ (F25, F29) ซึ่งใช้ `/wizard` และ deploy ตาม `docs/agents/gas-deploy.md` (version ใหม่ของ deployment เดิม)
- F26 ต้องรอ F25 เพราะ CI รัน prebuild กับ GAS จริง ซึ่งต้องมี `?action=registry_population` ก่อน · หลังปิด F29 รัน `/retro` ของ Track F

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F23 | เอกสารเฟส 2: ประชากรทะเบียนราษฎรใน SPEC, SCHEMA และ FEATURES | — | #173 |
| F24 | อัปโหลดไฟล์ `stat_t` ในหน้า `/sync` (ประชากรและบ้าน) | F23 | #174 |
| F25 | deploy GAS และอัปโหลดประชากรย้อนหลัง 2564–2568 (คนทำ, `/wizard`) | F24 | #175 |
| F26 | ประชากรและบ้านบนหน้าแรก | F25 | #176 |
| F27 | อัปโหลดไฟล์อายุในหน้า `/sync` | F24 | #177 |
| F28 | พีระมิดประชากรบนหน้าแรก | F26 | #178 |
| F29 | deploy GAS อัปโหลดไฟล์อายุย้อนหลัง และตรวจตัวเลขทั้งหน้า (คนทำ, `/wizard`) | F27, F28 | #179 |

### F23 เอกสารเฟส 2

- **ทำ:** แก้ SPEC, SCHEMA และ FEATURES ให้ตรงกับ #172 และ ADR-0011 ใน branch `docs/phase2-population` ซึ่งมี ADR-0011 และหมวด "ประชากร" ของ GLOSSARY แล้ว รวมถึงจุดใน CODING_STANDARDS ที่โค้ดของเฟส 2 ต้องใช้ (ผู้ถือ script lock, component ที่เรียก GAS ได้, seam ของ `population.ts`) แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC §2.3 เป็นขอบเขตเฟส 2 และแถว "ข้อมูลประชากรบนหน้าแรก" ใน §2.2 ชี้ไป §2.3 / ADR-0011
  2. SPEC §6.1 มีแถว `population.json`: เป้าหมาย < 100 KB เก็บแถวประชากรทุกปี และแถวอายุเฉพาะปีล่าสุดที่มีแถวประชากร
  3. SPEC §9.1 ไม่บอกว่าทุกตัวเลขมาจาก HDC และระบุว่าประชากรมาจากกรมการปกครอง · §9.2 อธิบายช่องสรุป แผงพื้นที่ ตาราง พีระมิด ป้าย และกรณีไม่มีข้อมูล
  4. SPEC §12.1 อนุญาตให้หน้า `/sync` วาง component อัปโหลดประชากรหลัง login · §12.4 อนุญาตทางแยกไป `save_registry_population` ใน `doPost` และ `registry_population` ใน `doGet`
  5. SCHEMA มีชีตใหม่ทั้งใน §1 และ §2.6–2.7 (คอลัมน์ ลำดับ ชนิด กติกาแทนที่ตาม `yymm`) สัญญา §3.8–3.9 `population.json` ใน §7 type ใน §9 และตัวเลขอ้างอิงปี 2568 ใน §11.4
  6. FEATURES มีส่วนนี้พร้อมเกณฑ์ตรวจรับของ F24–F29 ที่ตรงกับ issue และ "งานที่รอเฟส 2" ตัดเรื่องประชากรบนหน้าแรกออกแล้วเพิ่มรายชื่อหมู่บ้าน แนวโน้มหลายปี และความเคลื่อนไหวประชากร
  7. `npm run lint` ผ่าน (รวมการตรวจคำที่ GLOSSARY ให้เลี่ยง) และ PR merge แล้ว

### F24 อัปโหลดไฟล์ `stat_t` ในหน้า `/sync` (ประชากรและบ้าน)

- **ทำ:**
  - `src/lib/dc/population.ts`: อ่านและตรวจ `stat_t` ตาม SCHEMA §11.1–11.2 · เทสต์ `population.test.ts` กับ fixture ใน `src/lib/dc/fixtures/` ที่ตัดจากไฟล์จริงปี 2568: BOM, บรรทัดทั้งประเทศ, บรรทัดจังหวัด, บรรทัดของอำเภอสองและเทศบาลตำบลสอง และบรรทัดของอำเภออื่นและเทศบาลอื่น
  - `src/components/dc/RegistryPopulationUpload.tsx` วางในหน้า `/sync` หลัง login (SPEC §12.1): ส่วน "ประชากรทะเบียนราษฎร (กรมการปกครอง)" มีคำแนะนำ ลิงก์ stat.bora และปีที่มีในชีตแล้ว · อ่าน `district_code` จาก `/data/catalog.json` (SCHEMA §11.2) จึงตรวจไฟล์ได้ก่อน GAS จริงมี action ใหม่ · เลือก `stat_t{yy}.txt` ได้หลายไฟล์ ผ่านแล้วแสดงสรุปก่อนบันทึกต่อปี (ปี, จำนวนแถว, ยอดรวม) · ยืนยันแล้ว POST `kind: population` ทีละปี ตอนจบ POST `rebuild` ครั้งเดียวถ้ามีปีใดสำเร็จ แล้วแสดงผลรายไฟล์กับผลของ `rebuild`
  - GAS `src/scripts/dc-population.js`: POST `save_registry_population` ตาม SCHEMA §3.8 ใบนี้รับเฉพาะ `kind: population` (`age` ตอบ `Unknown kind` จนถึง F27) และ GET `?action=registry_population` ตาม §3.9 ซึ่งคืนแถวของทั้งสองชีตแล้ว · `รหัส.js` เพิ่มเฉพาะทางแยกใน `doGet`/`doPost` · เทสต์ใน `src/scripts/test/`
  - ไม่บันทึกกับ GAS จริง (GAS จริงมี action นี้หลัง F25)
- **ขึ้นกับ:** F23 (SPEC §12.1, §12.4 ต้องอนุญาตการแก้ไฟล์ห้ามแก้ก่อน)
- **ตรวจรับ:**
  1. ในเครื่อง เลือก `stat_t68.txt` จริงจาก stat.bora แล้วสรุปก่อนบันทึกแสดงปี 2568 จำนวน 10 แถว รวม 46,527 คน (ชาย 22,475 หญิง 24,052) และบ้าน 20,101 (ไม่ต้องกดบันทึก)
  2. ไฟล์ที่ผิดข้อใดข้อหนึ่งต่อไปนี้ถูกปฏิเสธพร้อมเหตุผลภาษาไทย และไม่มีคำขอไป GAS: ไม่มีแถวของ `district_code` · `yymm` ไม่ใช่เดือน 12 หรือไม่เท่ากันทั้งไฟล์ · ผลรวมแถวตำบลไม่เท่าแถวยอดรวมของสำนักทะเบียน
  3. harness `node:vm`: `kind: population` บันทึก 10 แถวตรงตามที่ส่ง สร้างชีตพร้อม header ครั้งแรก และอัปโหลด `yymm` เดิมซ้ำแทนที่เฉพาะปีนั้นโดยปีอื่นไม่เปลี่ยน · stub `LockService` นับว่าถูกถือครั้งเดียวต่อคำขอ
  4. harness: คำขอที่ผิดกฎข้อ 1–10 ในตาราง SCHEMA §3.8 (รวม `yymm` ของปีที่ยังไม่สิ้นสุด) ได้ error ตามข้อความในตาราง โดยไม่มีการเขียนชีต (ข้อ 11–14 อยู่ใน F27) และไม่มีคำขอใดเขียนชีตอื่นนอกจาก `registry_population` ได้ แม้คำขอจะใส่ชื่อชีตหรือ `tableName` มา
  5. harness: GET คืนปีที่มีเรียงตามปี คืน `{ years: [] }` เมื่อยังไม่มีชีต และตอบ `Busy` เมื่อ lock ถูกถือ
  6. `node:test`: ฟังก์ชันอ่านและตรวจ `stat_t` ใช้ fixture ที่ตัดจากไฟล์จริงปี 2568 ได้แก่ BOM, แถวทั้งประเทศ, แถวอำเภอสองและเทศบาลตำบลสอง และแถวอำเภออื่น ค่าคาดหวังมาจากแถวยอดรวมในไฟล์ (`5406` 40,389 และ `5489` 6,138) และยอดที่จังหวัดประกาศ (SCHEMA §11.4)
  7. PA ไม่เปลี่ยน: เทสต์เดิมผ่านทั้งหมด และชีตใหม่ไม่อยู่ใน PA units, sync units หรือ `BATCH_ALL`
  8. `npm run lint`, `npm test`, `npm run build` และ `npm run dc:budget` ผ่าน

### F25 deploy GAS และอัปโหลดประชากรย้อนหลัง 2564–2568 (คนทำ, `/wizard`)

- **ทำ:** ทีละขั้นด้วย `/wizard` และบันทึกผลใน issue: (1) deploy GAS ของ F24 ตาม `docs/agents/gas-deploy.md`: `npm run gas:sync` จาก `main` ซึ่ง push แล้ว redeploy deployment เดิมเป็น version ใหม่ (`gas:deploy` อย่างเดียวไม่ push โค้ดใหม่) ห้ามสร้าง deployment ใหม่ เพราะ PA ฝัง URL ของ web app ไว้ (2) ตรวจว่า PA เหมือนเดิมทั้งก่อนและหลัง deploy (3) ดาวน์โหลด `stat_t64`–`stat_t68` จาก stat.bora แล้วอัปโหลดในหน้า `/sync` ในรอบเดียว
- **ขึ้นกับ:** F24 · ใบนี้ทำให้ GAS จริงมี `?action=registry_population` และข้อมูลจริง ซึ่ง prebuild ของ F26 ต้องใช้
- **ตรวจรับ:**
  1. deploy เป็น version ใหม่ของ deployment เดิม URL ไม่เปลี่ยน และบันทึกเลข version กับวิธี rollback ใน issue
  2. PA ก่อนและหลัง deploy เหมือนกัน (`pa:snapshot` แล้ว `pa:compare`)
  3. อัปโหลด `stat_t` ปี 2564–2568 ครบ 5 ปีในรอบเดียว `rebuild` ถูกสั่งครั้งเดียว และส่วนอัปโหลดแสดงครบ 5 ปีในรายการปีที่มีแล้ว
  4. ชีต `registry_population` มี 50 แถว (ปีละ 10 แถว) สุ่มตรวจอย่างน้อยปีละ 1 แถวเทียบไฟล์ต้นทางแล้วตรงทุกคอลัมน์
  5. ยอดรวมรายปีตรงกับไฟล์ต้นทาง: 2564 = 48,645 · 2565 = 48,175 · 2566 = 47,636 · 2567 = 47,053 · 2568 = 46,527 (บ้าน 20,101)
  6. GET `?action=registry_population` บน GAS จริงคืนครบ 5 ปี

### F26 ประชากรและบ้านบนหน้าแรก

- **ทำ:**
  - prebuild (`build-snapshot.mjs`): GET `?action=registry_population` ด้วยกติกา retry และ `Busy` เดิม แล้วเขียน `population.json` ตาม SCHEMA §7 (แถวประชากรทุกปี แถวอายุเฉพาะปีล่าสุดที่มีแถวประชากร) · ไม่มีข้อมูลไม่ล้ม · ล้มดัง ๆ เมื่อ GET ล้มหรือคำตอบผิดรูป · ตรวจขนาดตาม SPEC §6.1
  - `snapshot.ts` อ่าน `population.json` · `population.ts` คำนวณปีที่แสดง ยอดรายตำบล และยอดทั้งอำเภอตาม SCHEMA §11.3 · type ตาม SCHEMA §9
  - หน้าแรกตาม SPEC §9.2 (server component อ่าน snapshot ตอน build แล้วส่งค่าที่คำนวณแล้วให้ client): ช่องสรุป 4 ช่องพร้อมป้าย "ทะเบียนราษฎร ณ 31 ธ.ค. {ปี} · กรมการปกครอง" · แผงพื้นที่เพิ่มประชากร ชาย/หญิง และบ้าน ทั้งภาพรวมอำเภอและตำบล · ตารางรายตำบล (ลำดับ ตำบล ชาย หญิง รวม บ้าน และปุ่ม "ดูข้อมูล") มี `<caption>` และแถวรวมทั้งอำเภอ บนมือถือเป็นรายการแบบกดขยาย · แผนที่ ปุ่มตำบล และปุ่ม "ดูข้อมูล" ใช้พื้นที่ที่เลือกร่วมกัน · ที่มาของข้อมูลเพิ่มกรมการปกครอง (stat.bora) · ไม่มีข้อมูล → เหมือนเฟส 1
- **ขึ้นกับ:** F25 (CI รัน prebuild กับ GAS จริง)
- **ตรวจรับ:**
  1. หลัง F25 รัน `npm run build` แล้วหน้าแรกแสดง 46,527 คน (ชาย 22,475 หญิง 24,052) พร้อมป้าย "ทะเบียนราษฎร ณ 31 ธ.ค. 2568 · กรมการปกครอง"
  2. ตารางรายตำบลรวมส่วนเทศบาลแล้ว: บ้านหนุน 7,399 คน 3,499 บ้าน (4,536 + 2,863 คนตามไฟล์) · บ้านกลาง 6,686 คน 3,335 บ้าน (3,411 + 3,275) · แถวรวมทั้งอำเภอ 46,527 คน 20,101 บ้าน
  3. กด "ดูข้อมูล" ของตำบลใดแล้วแผนที่และแผงพื้นที่เลือกตำบลนั้น แผงแสดงประชากร ชาย/หญิง และบ้านของตำบล และ "ดูภาพรวมอำเภอ" กลับไปที่ยอดอำเภอ
  4. ที่ความกว้าง 360px ตารางเป็นรายการแบบกดขยาย หน้าไม่ scroll แนวนอน และ `npm run dc:check` ผ่าน
  5. `population.json` ไม่มีปี → หน้าแรกเหมือนเฟส 1 (ไม่มีช่องประชากรและตาราง) และ build ไม่ล้ม
  6. prebuild กับ stub server: มีข้อมูล · ไม่มีข้อมูล (ไม่ล้ม) · `Busy` แล้วสำเร็จ · error, คำตอบผิดรูป และไฟล์เกินเป้า (exit 1 ทุกกรณี) · การเลือกแถวอายุเฉพาะปีล่าสุดที่มีแถวประชากร
  7. `node:test`: การคำนวณรายตำบล ยอดอำเภอ และปีที่แสดง ใช้แถวจริงปี 2568 และค่าคาดหวังจากแถวยอดรวมในไฟล์กับยอดที่จังหวัดประกาศ (SCHEMA §11.4)
  8. หน้าแรกไม่มี network request ไป `script.google.com` และ JavaScript ของหน้า < 150 KB gzip
  9. `npm run lint`, `npm test`, `npm run build` และ `npm run dc:budget` ผ่าน

### F27 อัปโหลดไฟล์อายุในหน้า `/sync`

- **ทำ:**
  - `population.ts`: อ่านไฟล์อายุ อ่านปีและจังหวัดจากชื่อไฟล์ (อ่านได้แม้เบราว์เซอร์เติมเลขต่อท้ายชื่อ) จับคู่บล็อกกับสำนักทะเบียนและจับคู่ชื่อตำบลภายในบล็อก ตรวจยอดข้ามไฟล์ทั้งระดับตำบลและระดับบล็อก และสูตรของ stat.bora แยกชายหญิง ตาม SCHEMA §11.1–11.2 · fixture เพิ่มบรรทัดจริงปี 2568 ของบล็อกอำเภอสองและเทศบาลตำบลสอง และบล็อกที่มี "ตำบลน้ำชำ" ทั้งในอำเภอเมืองแพร่และอำเภอสูงเม่น
  - ส่วนอัปโหลด: รับไฟล์อายุคู่กับ `stat_t` ของปีเดียวกันในชุดเดียวกัน แสดงสรุปก่อนบันทึก แล้วบันทึก `population` ก่อน `age` ของปีเดียวกัน
  - GAS: `save_registry_population` รับ `kind: age` ตาม SCHEMA §3.8 (ข้อ 10–13) แล้วเขียน `registry_population_age` แทนที่เฉพาะ `yymm` · `kind: population` ตรวจข้อ 14 · GET ของ F24 คืนแถวอายุโดยไม่ต้องแก้
  - ไม่บันทึกกับ GAS จริง (F29)
- **ขึ้นกับ:** F24
- **ตรวจรับ:**
  1. ในเครื่อง เลือก `stat_t68.txt` กับ `6812cc54.txt` จริงพร้อมกัน แล้วสรุปก่อนบันทึกแสดงปี 2568 มีแถวอายุครบ 10 แถวที่จับคู่ได้ และยอดตรงกับ `stat_t` (ไม่ต้องกดบันทึก)
  2. กรณีต่อไปนี้ถูกปฏิเสธพร้อมเหตุผลภาษาไทย และไม่มีคำขอไป GAS: ไฟล์อายุที่ไม่มี `stat_t` ของปีเดียวกันในชุดที่เลือก · ไฟล์ของจังหวัดอื่น · ชื่อไฟล์ที่อ่านปีไม่ได้หรือไม่ใช่เดือน 12 · ยอดไม่ตรงกับ `stat_t`
  3. `node:test`: การอ่านไฟล์อายุ การจับคู่บล็อกและชื่อตำบล (รวม "ตำบลน้ำชำ" ที่ซ้ำในเมืองแพร่และสูงเม่น) และการตรวจยอดข้ามไฟล์ ใช้ fixture ที่ตัดจากไฟล์จริงปี 2568
  4. harness `node:vm`: `kind: age` บันทึกและแทนที่เฉพาะ `yymm` สร้างชีตพร้อม header ครั้งแรก และปฏิเสธเมื่อไม่มีแถว `population` ของปีนั้น, ชุดตำบลต่างกัน และยอดไม่ตรง · กฎข้ออื่นของ `age` ใน SCHEMA §3.8 ได้ error ตามข้อความในตาราง
  5. harness: `kind: population` ปฏิเสธเมื่อยอดไม่ตรงกับแถวอายุที่มีอยู่ และ GET คืนแถวอายุของปีที่มี
  6. PA ไม่เปลี่ยน และ `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` ผ่าน

### F28 พีระมิดประชากรบนหน้าแรก

- **ทำ:** ตาม SPEC §9.2 ใต้ตารางรายตำบล พีระมิดของพื้นที่ที่เลือก (ไม่เลือก = ทั้งอำเภอ): 17 ช่วงอายุ ชายซ้าย หญิงขวา SVG ไม่เพิ่มไลบรารี มี `role="img"` และ `aria-label` · หัวบอกพื้นที่ ปี และจำนวนกับร้อยละอายุ 60 ปีขึ้นไป · ใต้พีระมิดบอกประชากรที่ไม่แยกอายุแยกตามประเภท · `population.ts` คำนวณช่วงอายุ อายุ 60 ปีขึ้นไป และประชากรที่ไม่แยกอายุต่อพื้นที่ตาม SCHEMA §11.3 จากแถวอายุใน `population.json` ซึ่งเป็นปีเดียวกับตาราง · ปีล่าสุดไม่มีแถวอายุ → ซ่อนเฉพาะพีระมิด · ก่อน F29 ชีตจริงยังไม่มีแถวอายุ จึงตรวจหน้าเว็บด้วย `population.json` ที่ทำจาก fixture: วางทับใน `public/data/` หลัง prebuild แล้ว `npx next build` ซึ่งไม่ดึง snapshot ซ้ำ
- **ขึ้นกับ:** F26
- **ตรวจรับ:**
  1. ด้วย snapshot ที่มีแถวอายุปี 2568 (fixture หรือหลัง F29) พีระมิดของอำเภอแสดง 17 ช่วงอายุ อายุ 60 ปีขึ้นไป 13,487 คน และใต้พีระมิดบอกว่าไม่รวม 165 คน (ไม่ใช่สัญชาติไทย 81 · ทะเบียนบ้านกลาง 75 · ระหว่างการย้าย 9)
  2. เลือกตำบลจากแผนที่ ปุ่มตำบล หรือ "ดูข้อมูล" แล้วพีระมิดเปลี่ยนเป็นของตำบลนั้น และ "ดูภาพรวมอำเภอ" กลับเป็นของอำเภอ
  3. ปีล่าสุดไม่มีแถวอายุ → ซ่อนเฉพาะพีระมิด ส่วนตารางและช่องสรุปยังอยู่
  4. `node:test`: ช่วงอายุ อายุ 60 ปีขึ้นไป และประชากรที่ไม่แยกอายุ ของอำเภอและตำบล ใช้แถวจริงปี 2568 และค่าคาดหวังจากตัวเลขอ้างอิงใน SCHEMA §11.4 กับคอลัมน์ท้ายแถวและยอดรวมในไฟล์
  5. `npm run dc:check` ผ่าน (พีระมิดมี `role="img"` + `aria-label` และหน้าไม่ scroll แนวนอนที่ 360px) และ `npm run dc:budget` ผ่าน
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F29 deploy GAS อัปโหลดไฟล์อายุย้อนหลัง และตรวจตัวเลขทั้งหน้า (คนทำ, `/wizard`)

- **ทำ:** ทีละขั้นด้วย `/wizard` และบันทึกผลใน issue: (1) deploy GAS ของ F27 ตาม `docs/agents/gas-deploy.md` (`npm run gas:sync` จาก `main` เป็น version ใหม่ของ deployment เดิม) ห้ามสร้าง deployment ใหม่ (2) ตรวจว่า PA เหมือนเดิมทั้งก่อนและหลัง deploy (3) ดาวน์โหลดไฟล์อายุ `{yy}12cc54.txt` ปี 2564–2568 จาก stat.bora แล้วอัปโหลดในหน้า `/sync` โดยเลือกคู่กับ `stat_t` ของปีเดียวกัน (แถวประชากรถูกแทนที่ด้วยตัวเลขเดิม) (4) ตรวจหน้าแรกบนเว็บจริงทั้งหน้า
- **ขึ้นกับ:** F27, F28
- **ตรวจรับ:**
  1. deploy เป็น version ใหม่ของ deployment เดิม URL ไม่เปลี่ยน และบันทึกเลข version กับวิธี rollback ใน issue
  2. PA ก่อนและหลัง deploy เหมือนกัน (`pa:snapshot` แล้ว `pa:compare`)
  3. อัปโหลดไฟล์อายุปี 2564–2568 ครบ `rebuild` ถูกสั่งครั้งเดียว และชีต `registry_population_age` มี 50 แถว
  4. บน https://songhealth-dc.pages.dev/ : ยอดรวม 46,527 ตรงกับยอดที่จังหวัดประกาศ · ตารางรายตำบลตรงกับ stat.bora (บวกส่วนเทศบาลแล้ว) · พีระมิดของอำเภอแสดงอายุ 60 ปีขึ้นไป 13,487 คน และไม่รวม 165 คน
  5. สำหรับอำเภอและอย่างน้อย 2 ตำบล (รวมบ้านหนุน) ผลรวมของพีระมิด + ประชากรที่ไม่แยกอายุ = ยอดรวมของพื้นที่นั้น
  6. Lighthouse mobile ตามวิธีใน SPEC §9.6 ได้ LCP < 2.5 วินาที
  7. issue นี้มีบันทึกผลครบทุกข้อ

---

## Track G: หน้าแรกตาม V7.6

- ไม่มี spec issue: เหตุผลอยู่ใน ADR-0012 ขอบเขตใน SPEC §2.4 และสัญญาของหน้าใน SPEC §9.1–9.2 · `docs/reference/v7-6/design.md` เป็นแบบอ้างอิงด้านหน้าตา เมื่อขัดกับ SPEC ให้ถือ SPEC · ticket F30–F37 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ทุกใบเป็นงาน frontend ไม่แตะ GAS ไฟล์ snapshot type ใน SCHEMA §9 และไฟล์ PA · ใบโค้ด (F31–F36) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ใบที่เปลี่ยน JavaScript หรือส่วนบนของหน้าแรก (F32–F35) วัด LCP บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 · ใบที่แก้ `dc:check` แก้คำอธิบายใน CODING_STANDARDS §5 ใน PR เดียวกัน
- `main` ขึ้นเว็บทุกครั้งที่ merge ระหว่าง Track หน้าแรกจึงมีทั้งส่วนใหม่และส่วนที่ยังเป็นแบบเดิมได้ แต่ทุกส่วนต้องใช้งานได้และผ่าน `dc:check` · ส่วนที่ใบใดแก้ใช้แต่ token ชื่อใหม่ (SPEC §9.1)
- ลำดับ: F31 ก่อน → F32 กับ F33 ทำคู่ขนานได้ → F34 และ F35 หลัง F33 ทำทีละใบ ไม่คู่ขนาน เพราะแก้ `DistrictExplorer.tsx` เดียวกัน (GitHub ไม่มี relation ระหว่าง #202 กับ #203 ให้เริ่มใบที่สองหลังใบแรก merge) → F36 หลัง F32 → F37 หลังทุกใบ · หลังปิด F37 รัน `/retro` ของ Track G

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F30 | เอกสาร Track G: หน้าแรกตาม V7.6 ใน SPEC และ FEATURES | — | #198 |
| F31 | design token และกรอบหน้าตาม V7.6 | F30 | #199 |
| F32 | Hero และภาพรวมประชากรบนหน้าแรก | F31 | #200 |
| F33 | ข้อมูลพื้นที่: แผนที่ ตัวเลือกตำบล และหน่วยบริการตามตำบลที่ตั้ง | F31 | #201 |
| F34 | เปรียบเทียบประชากรรายตำบล: กราฟแท่งและตาราง | F33 | #202 |
| F35 | โครงสร้างประชากร: พีระมิดและสรุปอายุ 60 ปีขึ้นไป | F33 | #203 |
| F36 | รายงานตามหัวข้อและที่มาของข้อมูลบนหน้าแรก | F32 | #204 |
| F37 | ตรวจรับหน้าแรกตาม V7.6 บนเว็บจริง | F32, F34, F35, F36 | #205 |

### F30 เอกสาร Track G

- **ทำ:** ใน branch `docs/v7-6-design` ซึ่งมีต้นแบบ V7.6 ใน `docs/reference/v7-6/`, ADR-0012, GLOSSARY (V7.6, ตำบลที่ตั้ง, R6) และบรรทัดใน Docs map ของ CLAUDE.md แล้ว: SPEC §2.4 (ขอบเขต), §9.1–9.2 (สัญญาของกรอบหน้าและหน้าแรก จุดที่ต่างจาก design.md), §9.6 (วัด LCP ก่อนขึ้นเว็บ), D11 · ส่วนนี้ของ FEATURES · กติกาสีและ icon ใน CODING_STANDARDS §4 · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC มีขอบเขต Track G และ §9.1–9.2 ตรงกับ ADR-0012 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. SPEC ระบุว่า §9.1–9.2 เป็นสัญญาของหน้าแรก design.md เป็นแบบอ้างอิงด้านหน้าตา และระบุจุดที่ต่างจาก design.md
  3. FEATURES มีส่วน Track G ดัชนี F30–F37 พร้อมเลข issue และเกณฑ์ตรวจรับที่ทดสอบได้ของ F31–F37
  4. การตรวจรับใช้ด่านเดิม (`npm test`, `lint`, `build`, `dc:budget`, `dc:check`, LCP ตาม SPEC §9.6) และ `dc:check` ตรวจ horizontal overflow ของหน้าแรกที่ 320, 390, 768, 1440 และ 1920px (F31)
  5. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยง) และ PR merge แล้ว

### F31 design token และกรอบหน้าตาม V7.6

- **ทำ:**
  - `globals.css`: token ชื่อใหม่ 12 ตัวตาม SPEC §9.1 ปรับค่าที่ไม่ผ่าน WCAG AA · ชื่อเก่าของ R6 ชี้ไปที่ token ใหม่ที่ใกล้ที่สุด พร้อม comment ว่าเป็นขั้นขยายของ ADR-0012 · ตัดสิน `dc-gold` และ `dc-teal` เป็นรายตัวแล้วบันทึกเหตุผลใน PR · วงแหวน focus เป็น `dc-brand-accent`
  - `Masthead.tsx`, `MainNav.tsx` และ `Footer.tsx` ตาม SPEC §9.1 ใช้แต่ชื่อใหม่ · layout ของ `(dc)` กว้างไม่เกิน 1320px และพื้นหน้าเป็น `dc-canvas` · วันที่ดาวน์โหลดขอบเขตตำบลออกจาก Footer ไปอยู่บรรทัดขอบเขตตำบลในส่วนที่มาของข้อมูลของหน้าแรก (วันที่ข้อมูล HDC ยังอยู่ในป้ายหัวหน้าจนถึง F32) และ `public/geo/README.md` ชี้ไปที่ใหม่ของค่านี้
  - `dc-check.mjs`: เปิดหน้าแรกเพิ่มที่ความกว้าง 320, 390, 768, 1440 และ 1920px แล้ว exit 1 พร้อมความกว้างเมื่อหน้า scroll แนวนอน (กฎอื่นยังตรวจที่ 360px)
- **ขึ้นกับ:** F30
- **ตรวจรับ:**
  1. `/`, `/reports` และ `/reports/{id}` เป็นโทนเขียว · diff ไม่มีไฟล์ของ `/reports` และ `/reports/{id}` (`src/app/(dc)/reports/`, `ReportLibrary.tsx`, `CoverageReport.tsx`, `src/components/dc/charts/`) และโครงหน้า ข้อความ และพฤติกรรมของสองหน้านี้เหมือนเดิม ยกเว้น Masthead และ Footer
  2. ทุกคู่สีข้อความกับพื้นที่ใช้จริงผ่าน WCAG AA และแท่ง `dc-pyramid-male` / `dc-pyramid-female` ได้อย่างน้อย 3:1 กับพื้น (บันทึกอัตราส่วนใน PR)
  3. Masthead sticky เป็นแถบขาวแถบเดียว มี 3 ลิงก์ `aria-current` ถูกต้องเหมือนเดิม เป้ากดสูงอย่างน้อย 44px ไม่มีเมนู anchor หรือแฮมเบอร์เกอร์ และที่ 320px ลิงก์ทั้งสามมองเห็นโดยไม่ต้องกดอะไร
  4. Footer ทุกหน้ามีแค่ชื่อเว็บกับหน่วยงาน · ส่วนที่มาของข้อมูลของหน้าแรกมีวันที่ดาวน์โหลดขอบเขตตำบลตรงกับ `public/geo/README.md`
  5. หน้าพิมพ์ของ `/reports/{id}` (print preview) มีชื่อเว็บ ไม่มีเมนู และ Masthead ไม่ทับเนื้อหา
  6. `npm run dc:check` ผ่าน และล้ม (exit 1 พร้อมความกว้าง) เมื่อจงใจให้ส่วนหนึ่งของหน้าแรกกว้างเกินจอที่ 320px แล้วคืนโค้ดกลับ
  7. `/pa` หน้าตาไม่เปลี่ยน และ `/sync` เปลี่ยนเฉพาะส่วนอัปโหลดประชากร ซึ่งเป็นโทนเขียวตาม Data Center เพราะ `RegistryPopulationUpload.tsx` ใช้ `dc-*` (ตัดสินตอนทำ F31 10 พ.ย. 2569): diff ไม่มีไฟล์ PA และ `globals.css` เปลี่ยนเฉพาะ token `dc-*` และกฎ focus ของ `.dc`
  8. `npm run lint`, `npm test`, `npm run build` และ `npm run dc:budget` ผ่าน

### F32 Hero และภาพรวมประชากรบนหน้าแรก

- **ทำ:** ส่วน Hero และภาพรวมประชากรตาม SPEC §9.2 แทนหัวเรื่อง "ข้อมูลพื้นฐานอำเภอสอง" ป้ายวันที่ข้อมูลล่าสุด และช่องสรุปเดิม · วันที่ข้อมูล HDC ย้ายไปบรรทัด HDC Open Data ในส่วนที่มาของข้อมูล · ส่วนข้อมูลพื้นที่และส่วนประชากรรายตำบลมี `id` และ `scroll-margin-top` ให้ปุ่มและลิงก์ของ Hero (F34 คง `id` ของส่วนเปรียบเทียบไว้) · `dc:check` เทียบตัวเลขของภาพรวมประชากรแทนช่องสรุป
- **ขึ้นกับ:** F31
- **ตรวจรับ:**
  1. Hero มีปุ่มเต็มปุ่มเดียว "สำรวจข้อมูลพื้นที่" และลิงก์ข้อความ "เปรียบเทียบประชากร" ทั้งสองพาไปยังส่วนที่ถูกต้อง หัวเรื่องของส่วนปลายทางไม่ถูก Masthead บัง และเมื่อตั้ง `prefers-reduced-motion` หน้าไม่เลื่อนแบบนุ่มนวล
  2. ที่ 320 × 568px และ 390 × 844px หัวเรื่องและปุ่มของ Hero อยู่ในจอแรกโดยไม่ต้องเลื่อน
  3. ภาพรวมประชากรแสดงตัวเลขจาก `population.json` ปีล่าสุด (ปี 2568: 46,527 คน ชาย 22,475 หญิง 24,052 และ 8 ตำบล) พร้อมป้าย "ทะเบียนราษฎร ณ 31 ธ.ค. 2568 · กรมการปกครอง" ครั้งเดียวในส่วนนี้ ไม่มีคำว่า KPI และไม่มีตัวเลขใดเป็นปุ่มหรือลิงก์
  4. วันที่ข้อมูล HDC แสดงครั้งเดียวบนหน้า ในส่วนที่มาของข้อมูล
  5. `population.json` ไม่มีปี (วางทับใน `public/data/` แล้ว `npx next build`) → มี Hero แต่ไม่มีลิงก์รองและแถบประชากร มีเขตการปกครอง 8 ตำบล และ build ไม่ล้ม
  6. LCP ของหน้าแรกวัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6: ค่ากลางของ branch ช้ากว่าของ `main` ไม่เกิน 10% และบันทึกค่ากลางของทั้งสองใน PR
  7. `npm run dc:check` ผ่านที่ทุกความกว้าง และล้ม (exit 1 พร้อมชื่อพื้นที่) เมื่อจงใจให้ตัวเลขในภาพรวมประชากรไม่ตรงกับแถวรวมทั้งอำเภอ แล้วคืนโค้ดกลับ
  8. `npm run lint`, `npm test`, `npm run build` และ `npm run dc:budget` ผ่าน

### F33 ข้อมูลพื้นที่: แผนที่ ตัวเลือกตำบล และหน่วยบริการตามตำบลที่ตั้ง

- **ทำ:** ส่วนข้อมูลพื้นที่ตาม SPEC §9.2: สี polygon จาก token · `<select>` แทนแถวปุ่มตำบล · ปุ่มข้อความ "ล้างการเลือก" แทน "ดูภาพรวมอำเภอ" · แผงตำบลแบบแถวเรียบ ใช้คำว่า "ตั้งอยู่ใน" · ตำบลที่เลือกเป็นค่ากลางค่าเดียวเป็นรหัสตำบล (SPEC §9.2 "ตำบลที่เลือก") ตารางและพีระมิดที่ยังเป็นแบบเดิมอ่านค่านี้ และปุ่ม "ดูข้อมูล" ของตารางเดิมยังตั้งค่านี้ได้จนถึง F34 · `dc:check` เลือกตำบลด้วย `<select>` แทนปุ่ม
- **ขึ้นกับ:** F31
- **ตรวจรับ:**
  1. เลือกตำบลจาก polygon หรือ `<select>` แล้วทั้งสองตรงกัน แผงแสดงชื่อตำบล ประชากร ชาย/หญิง และบ้านของตำบลนั้นจาก `population.json` และหน่วยบริการที่ `tambon_id` เป็นตำบลนั้นใน `catalog.json` ของ build (เช่น บ้านหนุน `540601`)
  2. ไม่เลือกตำบล → แผงแสดงยอดทั้งอำเภอ 8 ตำบล และจำนวนหน่วยบริการเท่ากับใน `catalog.json` ไม่แสดงรายชื่อหน่วยบริการทั้งอำเภอ · แผงไม่มีคำว่า "รับผิดชอบ"
  3. "ล้างการเลือก" กลับเป็นทั้งอำเภอทุกส่วนที่ตามตำบลที่เลือก (แผง แผนที่ `<select>` ตาราง และพีระมิด)
  4. บล็อก `tile.openstreetmap.org` และ `/geo/song-tambon.geojson` → `<select>` ยังเลือกตำบลได้ และแผงเปลี่ยนตาม
  5. polygon ใช้คีย์บอร์ดได้: Tab ไปถึงทุกตำบล Enter หรือ Space เลือก และ screen reader อ่านชื่อตำบลกับสถานะเลือก (เดิม polygon ซ่อนจาก screen reader และใช้แถวปุ่มตำบลแทน ตัดสิน 10 พ.ย. 2569)
  6. `npm run dc:check` (แก้ให้ตรงกับ `<select>` แทนปุ่มตำบล) ผ่าน และ `npm run dc:budget` ผ่าน
  7. LCP ของหน้าแรกวัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ผ่าน และบันทึกค่ากลางใน PR
  8. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F34 เปรียบเทียบประชากรรายตำบล: กราฟแท่งและตาราง

- **ทำ:** ส่วนเปรียบเทียบตาม SPEC §9.2 แทนตารางประชากรรายตำบลและรายการแบบกดขยายเดิม · กราฟแท่งแนวนอนวาดด้วย SVG หรือ HTML ไม่เพิ่มไลบรารี · segmented control กราฟ ↔ ตาราง และตัวเรียง · กดแท่งหรือแถวแล้วตั้งตำบลที่เลือกของ F33 · `dc:check` เทียบตัวเลขข้างแท่งกับตารางด้วย
- **ขึ้นกับ:** F33
- **ตรวจรับ:**
  1. กราฟและตารางแสดงยอดรายตำบลที่รวมส่วนเทศบาลแล้ว (ปี 2568: บ้านหนุน 7,399 คน 3,499 บ้าน · บ้านกลาง 6,686 คน 3,335 บ้าน · แถวรวมทั้งอำเภอ 46,527 คน 20,101 บ้าน) และตารางมี `<caption>`
  2. ค่าเริ่มต้นเป็นกราฟเรียงตามรหัสตำบล · เรียงตามจำนวนประชากรได้ เตาปูน · ห้วยหม้าย · บ้านหนุน · บ้านกลาง · หัวเมือง · สะเอียบ · ทุ่งน้าว · แดนชุมพล (ปี 2568) · กราฟกับตารางแสดงทีละแบบ
  3. กดแท่ง แถว `<select>` หรือ polygon แล้วทุกส่วนเลือกตำบลเดียวกัน ส่วนที่เลือกเด่นขึ้นในกราฟและตาราง และ "ล้างการเลือก" กลับเป็นทั้งอำเภอ
  4. ตัวสลับและตัวเรียงบอกสถานะด้วย `aria-pressed` หรือเทียบเท่า และใช้คีย์บอร์ดได้
  5. ที่ 320px ตารางเลื่อนแนวนอนภายในกรอบของมันพร้อมข้อความบอกว่าเลื่อนได้ หน้าไม่ scroll แนวนอน
  6. `npm run dc:check` (แก้ให้ตรงกับกราฟและตารางใหม่) ผ่าน และล้ม (exit 1 พร้อมชื่อพื้นที่) เมื่อจงใจให้ตัวเลขข้างแท่งของตำบลหนึ่งไม่ตรงกับตาราง แล้วคืนโค้ดกลับ
  7. `npm run dc:budget`, `npm run lint`, `npm test` และ `npm run build` ผ่าน
  8. LCP ของหน้าแรกวัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ผ่าน และบันทึกค่ากลางใน PR

### F35 โครงสร้างประชากร: พีระมิดและสรุปอายุ 60 ปีขึ้นไป

- **ทำ:** ส่วนโครงสร้างประชากรตาม SPEC §9.2 แทนพีระมิด SVG เดิม: แถวช่วงอายุเป็น `<button>` ตัวเลขชายหญิงข้างแท่ง สรุปอายุ 60 ปีขึ้นไป และป้ายขอบเขตที่อ่านตำบลที่เลือกของ F33 · ตัวเลขทั้งหมดจาก `HomePopulation` ที่คำนวณแล้ว (SCHEMA §9, §11.3) ไม่คำนวณใหม่ใน component · `dc:check` เทียบผลรวมของแถวช่วงอายุใหม่
- **ขึ้นกับ:** F33
- **ตรวจรับ:**
  1. ทั้งอำเภอปี 2568: 17 ช่วงอายุ อายุ 60 ปีขึ้นไป 13,487 คน ร้อยละ 29.09 ของ 46,362 คนที่แยกอายุได้ และบอกว่าไม่รวม 165 คน (ไม่ใช่สัญชาติไทย 81 · ทะเบียนบ้านกลาง 75 · ระหว่างการย้าย 9)
  2. ตัวเลขชาย/หญิงของทุกช่วงอายุมองเห็นโดยไม่ hover ที่ทุกความกว้างตั้งแต่ 320px และเป็นสีข้อความ ไม่ใช่สีแท่ง
  3. เลือกตำบลจากส่วนใดก็ได้แล้วพีระมิด สรุป และป้ายขอบเขตเปลี่ยนเป็นของตำบลนั้น ล้างการเลือกแล้วกลับเป็นทั้งอำเภอ
  4. แถวช่วงอายุเลือกได้ด้วยคีย์บอร์ดและการแตะ แสดงยอดรวมกับร้อยละในที่เดียวกันโดยไม่เปิด modal และชื่อสำหรับ screen reader บอกช่วงอายุ ชาย หญิง และขอบเขต
  5. ปีล่าสุดไม่มีแถวอายุ (`population.json` ที่ไม่มีแถวอายุวางทับแล้ว `npx next build`) → ไม่มีส่วนนี้ ส่วนอื่นยังอยู่
  6. `npm run dc:check` (แก้ให้ตรงกับพีระมิดใหม่) ผ่าน: ผลรวมแถวช่วงอายุ + ประชากรที่ไม่แยกอายุ = ประชากรทั้งหมดในแผง ของอำเภอและทุกตำบล · `npm run dc:budget` ผ่าน
  7. `npm run lint`, `npm test` และ `npm run build` ผ่าน
  8. LCP ของหน้าแรกวัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ผ่าน และบันทึกค่ากลางใน PR

### F36 รายงานตามหัวข้อและที่มาของข้อมูลบนหน้าแรก

- **ทำ:** สองส่วนท้ายของหน้าแรกตาม SPEC §9.2 · icon จาก `lucide-react` (import ทีละตัว) หนึ่งตัวต่อหัวข้อ เลือกตาม `cat_id` และหัวข้อที่ไม่มีใน map ได้ icon กลาง · ที่มาของข้อมูลแบบกระชับครบทุกบรรทัดของ SPEC §9.2
- **ขึ้นกับ:** F32 (ย้ายวันที่ข้อมูล HDC เข้าส่วนที่มาแล้ว)
- **ตรวจรับ:**
  1. ทุกแถวลิงก์ไป `/reports?cat={cat_id}` ของหัวข้อที่มีอยู่จริงใน `catalog.json` และจำนวนรายงานตรงกับคลังรายงาน · ไม่มีเลข 01–06 และไม่มี emoji
  2. แต่ละแถวเป็น `<a>` เดียว ไม่มีปุ่มซ้อน เป้ากดสูงอย่างน้อย 44px มี hover และ focus-visible · "ดูรายงานทั้งหมด" เป็นลิงก์ข้อความ
  3. หัวข้อที่ไม่มีใน map ของ icon (แก้ `catalog.json` ด้วยมือแล้ว `npx next build`) ได้ icon กลาง และ build ไม่ล้ม
  4. ที่มาของข้อมูลมี HDC Open Data พร้อมวันที่ข้อมูลล่าสุด ประชากรจากกรมการปกครอง ขอบเขตตำบล MOPH GIS พร้อมวันที่ดาวน์โหลด OpenStreetMap และเวลาที่ build · วันที่ข้อมูล HDC ปรากฏครั้งเดียวบนหน้า
  5. ไม่มีข้อมูลประชากร → ที่มาของข้อมูลไม่มีบรรทัดประชากร
  6. `npm run dc:check` และ `npm run dc:budget` ผ่าน
  7. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F37 ตรวจรับหน้าแรกตาม V7.6 บนเว็บจริง

- **ทำ:** หลังใบอื่นของ Track G merge แล้ว ตรวจหน้าแรกทั้งหน้าบน https://songhealth-dc.pages.dev/ และบันทึกผลใน issue: LCP ตาม SPEC §9.6 · ภาพหน้าจอ 5 ความกว้าง · เช็กลิสต์ข้อที่ใช้กับเราจาก design.md §9 (ไม่รวมข้อตำบลที่รับผิดชอบและหมู่บ้าน) · เทียบตัวเลขทั้งหน้ากับ `population.json` ของ build ที่ขึ้นเว็บ · งานตรวจและบันทึก ไม่แก้โค้ด สิ่งที่ไม่ผ่านเปิดเป็น issue ใหม่
- **ขึ้นกับ:** F32, F34, F35, F36
- **ตรวจรับ:**
  1. LCP มือถือ < 2.5 วินาที ตามคำสั่งใน SPEC §9.6 (บันทึกค่าทั้ง 3 รอบ)
  2. ภาพหน้าจอที่ 320, 390, 768, 1440 และ 1920px แนบใน issue และไม่มี horizontal overflow
  3. เช็กลิสต์ทุกข้อมีผล ผ่าน / ไม่ผ่าน / ไม่เกี่ยว พร้อมเหตุผล ข้อที่ดูด้วยตา (เช่น ไม่มีกรอบซ้อนหรือป้ายตกแต่ง) มีภาพประกอบ
  4. ตัวเลขทุกส่วน (ภาพรวมประชากร แผงตำบล ส่วนเปรียบเทียบ พีระมิด) ตรงกับ `population.json` และเลือกตำบลจากแผนที่ `<select>` กราฟ และตารางแล้วทุกส่วนตรงกัน
  5. โค้ดของหน้าแรก (`src/app/(dc)/page.tsx` และ component ที่หน้าแรกใช้) ไม่มีชื่อสีเก่าของ R6 ตามรายการใน SPEC §9.1 (`dc-canvas` เป็นชื่อใหม่ด้วย จึงไม่นับ)
  6. ข้อที่ไม่ผ่านมี issue ติดตาม หรือ issue นี้ปิดเมื่อผ่านทุกข้อ หลังปิดใบนี้รัน `/retro` ของ Track G

---

## Track H: หน้ารายงานสุขภาพตาม V1.4

- ไม่มี spec issue: เหตุผลอยู่ใน ADR-0013 ขอบเขตใน SPEC §2.5 และสัญญาของหน้าใน SPEC §9.3 · `docs/reference/reports-v1-4/` เป็นแบบอ้างอิงด้านหน้าตา เมื่อขัดกับ SPEC ให้ถือ SPEC · ticket F38–F42 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ทุกใบเป็นงาน frontend ไม่แตะ GAS ไฟล์ snapshot และไฟล์ PA · type ใน SCHEMA §9 เปลี่ยนเฉพาะ `LibraryQuery` และ `LibraryList` (F40) · ใบโค้ด (F39–F41) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ใบที่เปลี่ยนส่วนบนหรือ JavaScript ของ `/reports` (F39, F40, F41) วัด LCP ของ `/reports` บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 · ใบที่แก้ `dc:check` ตรวจว่าคำอธิบายใน CODING_STANDARDS §5 ตรงกับที่ทำ
- `main` ขึ้นเว็บทุกครั้งที่ merge ระหว่าง Track หน้า `/reports` จึงมีทั้งส่วนใหม่และส่วนที่ยังเป็นแบบเดิมได้ แต่ทุกส่วนต้องใช้งานได้และผ่าน `dc:check` · ส่วนที่ใบใดแก้ใช้แต่ token ชื่อใหม่ (SPEC §9.1) และหลัง F41 ไฟล์ของ `/reports` ไม่มีชื่อเก่าเหลือ
- ลำดับ: F38 ก่อน → F39 กับ F40 ทำคู่ขนานได้ (ทั้งสองแก้ `src/app/(dc)/reports/page.tsx` ใบที่ merge ทีหลัง rebase บน `main` ก่อน) → F41 หลัง F40 เพราะแก้ `ReportLibrary.tsx` เดียวกัน → F42 หลัง F39 และ F41 · หลังปิด F42 รัน `/retro` ของ Track H

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F38 | เอกสาร Track H: หน้ารายงานสุขภาพตาม V1.4 ใน SPEC, SCHEMA และ FEATURES | — | #218 |
| F39 | ชื่อ "รายงานสุขภาพ" และ Hero ของหน้า `/reports` | F38 | #219 |
| F40 | รายการรายงานและตัวเลือกหมวด/หัวข้อตาม V1.4 | F38 | #220 |
| F41 | ค้นหารายงานตาม V1.4 | F40 | #221 |
| F42 | ตรวจรับหน้ารายงานสุขภาพตาม V1.4 บนเว็บจริง | F39, F41 | #222 |

ตัวเลขในเกณฑ์ตรวจรับมาจากแค็ตตาล็อก ณ 4 พ.ย. 2569 (`src/lib/dc/fixtures/catalog-20261104.ts`: 2 หมวด 6 หัวข้อ 21 รายงาน 14 รายงานในส่งเสริมป้องกัน) ซึ่งเทสต์ใช้ ส่วนการตรวจบนหน้าที่ build แล้วเทียบกับ `catalog.json` ของ build นั้น

### F38 เอกสาร Track H

- **ทำ:** ใน branch `docs/reports-v1-4-design` ซึ่งมีต้นแบบ V1.4 ใน `docs/reference/reports-v1-4/`, ADR-0013, GLOSSARY (รายงานสุขภาพ, V1.4, R6) และบรรทัดใน Docs map ของ CLAUDE.md แล้ว: SPEC §2.5 (ขอบเขต), §9.1 (ชื่อเมนูและขั้นหดของ token), §9.3 (สัญญาของ `/reports` และจุดที่ต่างจาก V1.4), §9.6 (LCP ของ `/reports`), D12 · SCHEMA §9 `LibraryQuery` และ `LibraryList` · ส่วนนี้ของ FEATURES · คำอธิบาย `dc:check` ใน CODING_STANDARDS §5 ที่เพิ่มตั้งแต่ F40 · ชื่อหน้าใน SPEC, SCHEMA, README และส่วนที่ยังใช้อยู่ของ FEATURES เป็น "รายงานสุขภาพ" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC มีขอบเขต Track H และ §9.1, §9.3, §9.6 ตรงกับ ADR-0013 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. SPEC ระบุว่า §9.3 เป็นสัญญาของ `/reports` V1.4 เป็นแบบอ้างอิงด้านหน้าตา และระบุจุดที่ต่างจาก V1.4
  3. SCHEMA §9 `LibraryQuery` ไม่มี `page`/`size`
  4. FEATURES มีส่วน Track H ดัชนี F38–F42 พร้อมเลข issue และเกณฑ์ตรวจรับที่ทดสอบได้ของ F39–F42
  5. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F39 ชื่อ "รายงานสุขภาพ" และ Hero ของหน้า `/reports`

- **ทำ:** ชื่อหน้า "รายงานสุขภาพ" ใน `MainNav.tsx`, `<title>` ของ `/reports`, breadcrumb ของ `/reports/{id}` และข้อความใต้ "รายงานตามหัวข้อ" บนหน้าแรก (SPEC §2.5) · Hero ของ `/reports` ตาม SPEC §9.3 แทนหัวเรื่องและคำอธิบายเดิม ใช้แต่ token ชื่อใหม่ · ไม่เปลี่ยนรายการ ตัวเลือก (F40) และการค้นหา (F41)
- **ขึ้นกับ:** F38
- **ตรวจรับ:**
  1. ข้อความที่ผู้ใช้เห็นบน `/`, `/reports` และ `/reports/{id}` (รวม `<title>` และ `aria-label`) ไม่มีชื่อหน้าเดิมที่ GLOSSARY ให้เลี่ยง (ค้นใน `out/` หลัง build) · เมนู "รายงานสุขภาพ" มี `aria-current` บน `/reports` และ `/reports/{id}`
  2. `/reports` มี `<h1>` เดียวคือ "รายงานสุขภาพ." จุดท้ายสี `dc-brand-accent` และ focus ย้ายไปที่ `<h1>` นี้หลังเปลี่ยนหน้ามาจากหน้าอื่นในเบราว์เซอร์ · ไม่มีป้ายภาษาอังกฤษเหนือชื่อหน้า
  3. ภาพของ Hero เป็น SVG inline ที่ `aria-hidden="true"` ไม่มีที่ 320 และ 390px และมีที่ 768 และ 1440px พร้อมข้อความ "ค้นพบข้อมูลได้ง่ายในที่เดียว"
  4. ไฟล์ที่ใบนี้เพิ่มหรือแก้ไม่มี hex ดิบและไม่มี token ชื่อเก่าของ R6 (SPEC §9.1)
  5. LCP ของ `/reports` วัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6: ค่ากลางของ branch ช้ากว่าของ `main` ไม่เกิน 10% และบันทึกค่ากลางของทั้งสองใน PR
  6. `npm run dc:check`, `npm run dc:budget`, `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F40 รายการรายงานและตัวเลือกหมวด/หัวข้อตาม V1.4

- **ทำ:**
  - `values.ts`: query ของ `/reports` เป็น `LibraryQuery` ตาม SCHEMA §9 (ไม่มี `page`/`size`) และฟังก์ชันที่คืน `LibraryList` ของทุกรายงานที่ตรง ไม่แบ่งหน้า · URL ที่เขียนกลับไม่มี `page`/`size` · `types.ts` ตาม SCHEMA §9
  - `ReportLibrary.tsx` และ `src/app/(dc)/reports/page.tsx`: ส่วนตัวเลือกหมวดและหัวข้อ หัวผลลัพธ์ และรายการตาม SPEC §9.3 แทนตารางและการแบ่งหน้าเดิม · HTML ที่ build ออกมามีลิงก์ของทุกรายงาน (fallback ของ `<Suspense>` เป็นรายการเต็มแทนข้อความ "กำลังโหลด") · เลือกหมวดหรือหัวข้อ push history และ focus หัวผลลัพธ์ · ช่องค้นหาเดิมยังใช้งานได้จนถึง F41 · ส่วนที่แก้ใช้แต่ token ชื่อใหม่
  - `dc-check.mjs`: เปิด `/reports` เพิ่มที่ 320, 390, 768, 1440 และ 1920px แล้ว exit 1 พร้อมความกว้างเมื่อหน้า scroll แนวนอน · อ่าน `out/reports.html` ตามที่ build ออกมา (ไม่รัน JavaScript) แล้ว exit 1 พร้อม `opendata_id` เมื่อไม่มีลิงก์ `/reports/{opendata_id}` ของรายงานใดใน `catalog.json` · ตรงกับคำอธิบายใน CODING_STANDARDS §5
- **ขึ้นกับ:** F38
- **ตรวจรับ:**
  1. เทสต์ใน `values.test.ts` บนแค็ตตาล็อก ณ 4 พ.ย. 2569: ไม่มี query → ทั้ง 21 รายงานในรายการเดียว · `?cat=` ของการสร้างเสริมภูมิคุ้มกันโรค → 8 รายงานใน 4 กลุ่ม เรียงกลุ่มอายุ 1 → 2 → 3 → 5 ปี · `?main=` ของ Service Plan → 4 และ 3 รายงานใน 2 หัวข้อ · `main` กับ `cat` พร้อมกัน → `cat` ชนะ · `?page=3&size=20` → `LibraryQuery` เดียวกับไม่มีสองค่านี้และได้ 21 รายงาน · `main`/`cat` ที่ไม่มีใน catalog → ไม่ได้เลือก · `LibraryQuery` → URL → `LibraryQuery` เดิม และ URL ไม่มี `page`/`size`
  2. `out/reports.html` (ก่อนรัน JavaScript) มีลิงก์ `/reports/{opendata_id}` ครบทุกรายงานใน `catalog.json` และไม่มีข้อความ "กำลังโหลด" · `npm run dc:check` ล้มพร้อม `opendata_id` เมื่อจงใจลบลิงก์หนึ่งออกจาก `out/reports.html` แล้วผ่านเมื่อ build ใหม่
  3. แถวรายงานเป็นลิงก์เดียวมีชื่อกับลูกศร ไม่มีปีล่าสุดและ `source_table` · รายงานที่ `years` ว่างแสดง "ยังไม่มีข้อมูล" และรายงานที่ `catalog_status = removed` แสดง "HDC ไม่แสดงรายงานนี้แล้ว" (ทดสอบด้วยการแก้ `public/data/catalog.json` ในเครื่องแล้ว `npx next build` ไม่ commit)
  4. ที่ 1440px แถบซ้ายมี "รายงานทั้งหมด" แล้วทุกหมวด และทุกหัวข้อเยื้องใต้หมวดตาม `catalog.json` จำนวนแสดงเฉพาะที่ "รายงานทั้งหมด" และรายการที่เลือก · ที่ 390px มี `<select>` ที่มี label แทนแถบซ้าย และมีตัวเลือก "ทั้งหมดในหมวด …" ของทุกหมวด
  5. เลือกหัวข้อแล้ว URL เป็น `?cat=…` หัวผลลัพธ์เป็นชื่อหัวข้อพร้อม "N รายงาน" และได้ focus · กด back กลับรายการก่อนเลือก forward ได้หัวข้อเดิม refresh ได้รายการเดิม · ลิงก์ "รายงานตามหัวข้อ" บนหน้าแรกเปิดหัวข้อนั้น · `/reports?page=2&size=20` ได้ทุกรายงานใน `catalog.json`
  6. เป้ากดของแถบซ้าย `<select>` และแถวสูงอย่างน้อย 44px · ชื่อหัวข้อที่ยาวที่สุด (Service Plan สาขาโรคไม่ติดต่อ) ตัดบรรทัดที่ 320px · `npm run dc:check` ผ่านที่ทั้ง 5 ความกว้าง
  7. LCP ของ `/reports` วัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6: ค่ากลางของ branch ช้ากว่าของ `main` ไม่เกิน 10% และบันทึกค่ากลางของทั้งสองใน PR
  8. `npm run dc:budget`, `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F41 ค้นหารายงานตาม V1.4

- **ทำ:** ช่องค้นหา การค้นหา `<mark>` ข้อความเรื่องข้อมูลอ้างอิง และผลว่างตาม SPEC §9.3 · ฟังก์ชันค้นหาและแบ่งชื่อรายงานเป็นส่วนที่ตรงกับไม่ตรงอยู่ใน `values.ts` (ฟังก์ชันล้วน) · พิมพ์หรือล้างคำค้นใช้ `replaceState` · หลังใบนี้ไฟล์ของ `/reports` (`src/app/(dc)/reports/page.tsx`, `ReportLibrary.tsx` และ component ที่หน้านี้ใช้เฉพาะ) ไม่มี token ชื่อเก่าของ R6
- **ขึ้นกับ:** F40
- **ตรวจรับ:**
  1. เทสต์ใน `values.test.ts` บนแค็ตตาล็อก ณ 4 พ.ย. 2569: "เบาหวาน" → 2 รายงาน (`s_dm_screen`, `s_ncd_screen_repleate1`) · `s_epi_complete` → 4 รายงาน และบอกว่ามีรายงานที่ตรงเพราะข้อมูลอ้างอิงอย่างเดียว · "กลุ่มอายุ 2 ปี" (ชื่อกลุ่ม) → 2 รายงาน · "ส่งเสริมป้องกัน" (ชื่อหมวด) → 14 รายงาน · "service plan" (ชื่อหัวข้อ ไม่สนตัวพิมพ์) → 7 รายงาน และไม่บอกเรื่องข้อมูลอ้างอิง · `s_epi_complete` ในหัวข้ออนามัยแม่และเด็ก → 0 รายงาน · ส่วนที่ตรงของชื่อรายงานแบ่งได้ถูกที่ทั้งภาษาไทยและตัวพิมพ์ใหญ่เล็ก
  2. พิมพ์ `<img src=x onerror=alert(1)>` และ `<script>` ในช่องค้นหา → แสดงเป็นข้อความ ไม่มี element ใหม่ในหน้าและไม่มี dialog · ไม่มี `dangerouslySetInnerHTML` ในไฟล์ของ `/reports`
  3. บนหน้าที่ build แล้ว เลือกหัวข้ออนามัยแม่และเด็กแล้วค้น `s_epi_complete` → "ไม่พบรายงานที่ตรงกับการค้นหา" · "ค้นหาทุกหัวข้อ" → รายงานของ `s_epi_complete` ทุกตัวใน `catalog.json` URL เหลือ `?q=s_epi_complete` · "แสดงรายงานทั้งหมด" → ทุกรายงาน URL ไม่มี query · ไม่เลือกหมวดหรือหัวข้อแล้วค้นคำที่ไม่ตรงอะไร หรือเลือกหัวข้อแล้วค้นคำที่ไม่ตรงรายงานใดในทุกหัวข้อ → ไม่มีปุ่ม "ค้นหาทุกหัวข้อ"
  4. พิมพ์คำค้นแล้ว history ไม่เพิ่ม (back ไปหน้าก่อนหน้า `/reports`) · ปุ่ม × ล้างคำค้นแล้วได้รายการตามหมวดหรือหัวข้อที่เลือก
  5. ไฟล์ของ `/reports` ไม่มี token ชื่อเก่าตามรายการใน SPEC §9.1 (`dc-canvas` เป็นชื่อใหม่ด้วย จึงไม่นับ)
  6. LCP ของ `/reports` วัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6: ค่ากลางของ branch ช้ากว่าของ `main` ไม่เกิน 10% และบันทึกค่ากลางของทั้งสองใน PR
  7. `npm run dc:check`, `npm run dc:budget`, `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F42 ตรวจรับหน้ารายงานสุขภาพตาม V1.4 บนเว็บจริง

- **ทำ:** หลังใบอื่นของ Track H merge แล้ว ตรวจ `/reports` ทั้งหน้าบน https://songhealth-dc.pages.dev/reports และบันทึกผลใน issue: LCP ตาม SPEC §9.6 · ภาพหน้าจอ 5 ความกว้าง · เช็กลิสต์ §5 ของ handoff V1.4 ข้อที่ใช้กับเรา (ไม่รวมข้อที่ ADR-0013 และ SPEC §9.3 ตัดสินต่างไว้) · back/forward/refresh และลิงก์บนเว็บจริง · จำนวนเทียบกับ `catalog.json` ของ build ที่ขึ้นเว็บ · งานตรวจและบันทึก ไม่แก้โค้ด สิ่งที่ไม่ผ่านเปิดเป็น issue ใหม่
- **ขึ้นกับ:** F39, F41
- **ตรวจรับ:**
  1. LCP มือถือของ `/reports` < 2.5 วินาที ตามคำสั่งใน SPEC §9.6 (บันทึกค่าทั้ง 3 รอบ)
  2. ภาพหน้าจอ `/reports` ที่ 320, 390, 768, 1440 และ 1920px แนบใน issue และไม่มี horizontal overflow
  3. เช็กลิสต์ทุกข้อมีผล ผ่าน / ไม่ผ่าน / ไม่เกี่ยว พร้อมเหตุผล ข้อที่ดูด้วยตามีภาพประกอบ
  4. บนเว็บจริง: back/forward/refresh หลังเลือกหัวข้อและหลังค้นหาได้รายการตาม URL · ทุกลิงก์ของ "รายงานตามหัวข้อ" บนหน้าแรกเปิดหัวข้อที่ถูกต้อง · `/reports?page=2&size=20` ได้รายการเต็ม · เปิดรายงานจากรายการแล้วกด back ได้รายการและคำค้นเดิม
  5. จำนวนหมวด หัวข้อ และรายงานบนหน้าตรงกับ `catalog.json` ของ build ที่ขึ้นเว็บ (`https://songhealth-dc.pages.dev/data/catalog.json`)
  6. ข้อที่ไม่ผ่านมี issue ติดตาม หรือ issue นี้ปิดเมื่อผ่านทุกข้อ หลังปิดใบนี้รัน `/retro` ของ Track H

---

## Track I: ประชากรรายหมู่บ้าน

- ไม่มี spec issue: เหตุผลอยู่ใน ADR-0014 ขอบเขตใน SPEC §2.6 แผงตำบลใน SPEC §9.2 และสัญญาข้อมูลใน SCHEMA §2.8, §3.8–3.9, §7, §9, §11 · ticket F43–F47 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · โค้ด GAS อยู่ใน `src/scripts/dc-population.js` เดิม ทางแยกใน `doGet`/`doPost` และการวาง component ในหน้า `/sync` มีแล้วตั้งแต่ Track F (SPEC §12.1, §12.4) จึงคาดว่าไม่ต้องแก้ไฟล์ห้ามแก้ · ใบโค้ด (F44, F46) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · F46 เปลี่ยนหน้าแรก จึงวัด LCP บนเครื่องเทียบกับ `main` ตาม SPEC §9.6
- expand–contract: F44 ขยาย (GAS รับ `kind: village` และ GET คืน `village` ส่วน prebuild บน `main` สร้างปีของ `population.json` จาก `population` กับ `age` เท่านั้น จึงไม่สนใจคีย์ที่เกินมา) → F45 deploy GAS และอัปโหลดย้อนหลัง → F46 ให้ prebuild บังคับ `village` ซึ่งต้อง merge หลัง GAS จริงคืน `village` เพราะ CI รัน prebuild กับ GAS จริง (ADR-0014) · F44 ไม่บันทึกกับ GAS จริง ตรวจด้วย `npm run dc:sync-local`
- ลำดับ: F43 → F44 → F45 → F46 → F47 ทีละใบ · หลังปิด F47 รัน `/retro` ของ Track I

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F43 | เอกสาร Track I: ประชากรรายหมู่บ้านใน SPEC, SCHEMA และ FEATURES | — | #230 |
| F44 | อัปโหลดไฟล์ `stat_m` ในหน้า `/sync` (ประชากร บ้าน และหมู่บ้าน) | F43 | #231 |
| F45 | deploy GAS และอัปโหลด `stat_m` ย้อนหลัง 2564–2568 (คนทำ, `/wizard`) | F44 | #232 |
| F46 | รายการหมู่บ้านในแผงตำบลบนหน้าแรก | F45 | #233 |
| F47 | ตรวจรับประชากรรายหมู่บ้านบนเว็บจริง | F46 | #234 |

ตัวเลขในเกณฑ์ตรวจรับมาจาก SCHEMA §11.4 (ไฟล์ของ stat.bora ปี 2568 ตรวจ 11 พ.ย. 2569) ซึ่งเทสต์ใช้เป็นค่าคาดหวัง ส่วนการตรวจบนหน้าที่ build แล้วเทียบกับ `population.json` ของ build นั้น

### F43 เอกสาร Track I

- **ทำ:** ใน branch `feat/F43-village-docs` นำสิ่งที่ทำไว้ระหว่าง grill (GLOSSARY "หมู่บ้าน" และ "ไม่ระบุหมู่", ADR-0014 และบรรทัดสถานะของ ADR-0011) เข้า branch แล้วแก้: SPEC §2.3, §2.6 (ขอบเขต), §6.1–6.2, §9.2 (แผงตำบล), §12.1, §14, D13 · SCHEMA §1, §2.6, §2.8, §3.8–3.9, §7, §9, §11 · ส่วนนี้ของ FEATURES และลบรายชื่อหมู่บ้านออกจาก "งานที่รอเฟส 2" · รายชื่อชีตประชากรใน CODING_STANDARDS §1 · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC มีขอบเขต Track I, §9.2 และ D13 ตรงกับ ADR-0014 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. SCHEMA มี §2.8 และ §3.8, §3.9, §7, §9, §11 ครอบ `stat_m` และแถวหมู่บ้านครบ พร้อมตัวเลขอ้างอิงที่ระบุที่มา
  3. FEATURES มีส่วน Track I ดัชนี F43–F47 พร้อมเลข issue และเกณฑ์ตรวจรับที่ทดสอบได้ของ F44–F47 · ข้อ "รายชื่อหมู่บ้านในแผงตำบล" ออกจากงานที่รอเฟส 2
  4. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F44 อัปโหลดไฟล์ `stat_m` ในหน้า `/sync` (ประชากร บ้าน และหมู่บ้าน)

- **ทำ:**
  - `population.ts`: อ่านและตรวจ `stat_m` ตาม SCHEMA §11.1–11.2 แทน `stat_t` ได้แถวตำบล (§2.6) และแถวหมู่บ้าน (§2.8) · ปฏิเสธ `stat_t` พร้อมเหตุผลที่บอกให้ใช้ `stat_m` · ไฟล์อายุจับคู่กับ `stat_m` ของปีเดียวกัน · `types.ts` เพิ่ม `RegistryPopulationVillageRow` และ `villages` ของ `RegistryFileRead` ตาม SCHEMA §9 (`RegistryPopulationYear.village` เพิ่มใน F46 พร้อม prebuild) · fixture ตัดจาก `stat_m68.txt` จริง: BOM, บรรทัดทั้งประเทศ จังหวัด และยอดรวมของ `5406` กับ `5489`, บรรทัดตำบลและหมู่บ้านทั้งหมดของอำเภอสอง (รวมไม่ระบุหมู่) และบรรทัดของอำเภออื่น
  - `RegistryPopulationUpload.tsx`: คำแนะนำชี้เมนูระดับหมู่บ้านของ stat.bora (SCHEMA §11.1) · สรุปก่อนบันทึกมีจำนวนหมู่บ้าน · POST `population` ก่อน `village` และ `age` ของปีเดียวกัน และไม่ส่งสองชนิดนั้นถ้า `population` ไม่สำเร็จ (SPEC §12.1)
  - GAS `dc-population.js`: `save_registry_population` รับ `kind: village` ตาม SCHEMA §3.8 เขียนได้เฉพาะ `registry_population_village` และสร้างชีตพร้อม header เมื่อบันทึกครั้งแรก · GET `?action=registry_population` คืน `village` ของทุกปี (§3.9) · เทสต์ใน `src/scripts/test/`
  - ไม่บันทึกกับ GAS จริง (GAS จริงได้โค้ดนี้ใน F45) · prebuild และหน้าแรกยังไม่อ่าน `village` (F46)
- **ขึ้นกับ:** F43
- **ตรวจรับ:**
  1. ใน `npm run dc:sync-local` เลือก `stat_m68.txt` จริง แล้วสรุปก่อนบันทึกแสดงปี 2568 จำนวน 10 แถว รวม 46,527 คน (ชาย 22,475 หญิง 24,052) บ้าน 20,101 และ 85 หมู่บ้าน · กดบันทึกแล้ว harness มี 10 แถวตำบลและ 94 แถวหมู่บ้าน · เลือก `stat_m68.txt` กับ `6812cc54.txt` ในชุดเดียวกันแล้วไฟล์อายุผ่านและบันทึกได้
  2. กรณีต่อไปนี้ถูกปฏิเสธพร้อมเหตุผลภาษาไทย และไม่มีคำขอไป GAS: `stat_t68.txt` (เหตุผลบอกให้ใช้ `stat_m68.txt`) · ไฟล์อายุที่ไม่มี `stat_m` ของปีเดียวกันในชุดที่เลือก · `stat_m` ที่ผิด SCHEMA §11.2 ข้อ 5 ข้อใดข้อหนึ่ง: ผลรวมหมู่บ้านต่อ (สำนักทะเบียน, ตำบล) ไม่เท่าบรรทัดตำบล · บรรทัดตำบลของอำเภอที่ไม่มีบรรทัดหมู่บ้าน · รหัสหมู่บ้านที่ไม่ใช่ตัวเลข 8 หลักหรือ 6 หลักแรกไม่ตรงกับรหัสตำบล · (สำนักทะเบียน, รหัสหมู่บ้าน) ซ้ำ · `stat_m` ที่ผิด SCHEMA §11.2 ข้อ 1–4 (เหมือนที่เคยตรวจ `stat_t`: ไม่มีแถวของ `district_code`, `yymm` ไม่ใช่เดือน 12 หรือไม่เท่ากันทั้งไฟล์, ผลรวมแถวตำบลไม่เท่าแถวยอดรวมของสำนักทะเบียน)
  3. `node:test`: การอ่านและตรวจ `stat_m` ใช้ fixture ที่ตัดจากไฟล์จริงปี 2568 ได้ 10 แถวตำบลและ 94 แถวหมู่บ้าน 85 รหัสหมู่บ้าน ค่าคาดหวังจาก SCHEMA §11.4 (เช่น หมู่ 4 ศรีมูลเรือง `5406` 192 คน และ `5489` 839 คน · ไม่ระบุหมู่ของบ้านกลาง `5406` 0 คน 1 บ้าน และ `5489` 14 คน 2 บ้าน) ไม่คำนวณซ้ำด้วยสูตรเดียวกับโค้ด · กรณีปฏิเสธของข้อ 2 มีเทสต์ทุกกรณี อย่างน้อย `stat_m` ที่ผลรวมหมู่บ้านไม่เท่าบรรทัดตำบล ไฟล์ชื่อ `stat_t` และไฟล์อายุที่ไม่มี `stat_m` ปีเดียวกันในชุด
  4. harness `node:vm`: `kind: village` บันทึก 94 แถวตรงตามที่ส่ง สร้างชีตพร้อม header ครั้งแรก และอัปโหลด `yymm` เดิมซ้ำแทนที่เฉพาะปีนั้นโดยปีอื่นไม่เปลี่ยน · ทุกข้อของ SCHEMA §3.8 ที่ใช้กับ `village` (ข้อ 1–10, 12, 15) มีเคสที่ไม่ผ่านแล้วได้ error ตามข้อความในตาราง โดยไม่มีการเขียนชีต · คำขอที่ใส่ชื่อชีตหรือ `tableName` มาเขียนได้แค่ชีตตาม `kind` · stub `LockService` นับว่าถูกถือครั้งเดียวต่อคำขอ
  5. harness: GET คืน `village` ของทุกปีเรียงตามลำดับในชีต และ `[]` เมื่อยังไม่มีชีตหรือปีนั้นไม่มีแถวหมู่บ้าน · `kind: population` ที่ตัวเลขต่างจากแถวหมู่บ้านที่มีอยู่ยังบันทึกได้ (SCHEMA §3.8 ไม่มีคู่ของข้อ 14)
  6. ไฟล์ใหม่ที่ node อ่านอย่างเดียวอยู่ใน `.claspignore` · ไฟล์ห้ามแก้แก้เฉพาะจุดที่ SPEC §12.1 และ §12.4 อนุญาต (ทางแยกมีแล้ว จึงคาดว่าไม่ต้องแก้) · PA ไม่เปลี่ยน: เทสต์เดิมผ่าน และชีตใหม่ไม่อยู่ใน PA units, sync units หรือ `BATCH_ALL`
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F45 deploy GAS และอัปโหลด `stat_m` ย้อนหลัง 2564–2568 (คนทำ, `/wizard`)

- **ทำ:** ทีละขั้นด้วย `/wizard` และบันทึกผลใน issue: (1) deploy GAS ของ F44 จาก `main` ด้วย `npm run gas:sync` ตาม `docs/agents/gas-deploy.md` (version ใหม่ของ deployment เดิม) ห้ามสร้าง deployment ใหม่ เพราะ PA ฝัง URL ของ web app ไว้ (2) ตรวจว่า PA เหมือนเดิมทั้งก่อนและหลัง deploy (3) ดาวน์โหลด `stat_m64`–`stat_m68` (URL ใน SCHEMA §11.1 ไฟล์ละราว 18 MB) แล้วอัปโหลดในหน้า `/sync` ทีละปีหรือทีละสองสามไฟล์ ไม่ต้องอัปโหลดไฟล์อายุซ้ำ เพราะแถวตำบลถูกแทนที่ด้วยตัวเลขเดิม จึงผ่าน SCHEMA §3.8 ข้อ 14 · ทุกรอบที่มีไฟล์สำเร็จสั่ง `rebuild` หนึ่งครั้ง และโควตาคือ 5 ครั้งต่อวัน (SPEC §6.3) อัปโหลดทีละปี 5 รอบในวันเดียวจึงใช้โควตาหมด และ `rebuild` ของ `syncAllData` วันนั้นถูกปฏิเสธ แนะนำ 2–3 รอบ
- **ขึ้นกับ:** F44 · ใบนี้ทำให้ GAS จริงคืน `village` พร้อมข้อมูลจริง ซึ่ง prebuild ของ F46 ต้องใช้
- **ตรวจรับ:**
  1. deploy เป็น version ใหม่ของ deployment เดิม URL ไม่เปลี่ยน และบันทึกเลข version กับวิธี rollback ใน issue
  2. PA ก่อนและหลัง deploy เหมือนกัน (`pa:snapshot` แล้ว `pa:compare`)
  3. อัปโหลด `stat_m` ปี 2564–2568 ครบ 5 ปี และส่วนอัปโหลดแสดงครบ 5 ปีในรายการปีที่มีแล้ว
  4. `registry_population_village` มี 470 แถว (ปีละ 94) สุ่มตรวจอย่างน้อยปีละ 1 แถวเทียบไฟล์ต้นทางแล้วตรงทุกคอลัมน์ · `registry_population` ยังมี 50 แถวและยอดรวมรายปีเท่าเดิม (SCHEMA §11.4) · `registry_population_age` ยังมี 50 แถวและไม่เปลี่ยน
  5. GET `?action=registry_population` บน GAS จริงคืน `village` ครบ 5 ปี ปีละ 94 แถว
  6. build ของ `main` หลัง deploy ยังผ่าน และหน้าแรกบนเว็บจริงไม่เปลี่ยน (ตัวเลขเท่าก่อน deploy)
  7. issue นี้มีบันทึกผลครบทุกข้อ

### F46 รายการหมู่บ้านในแผงตำบลบนหน้าแรก

- **ทำ:**
  - prebuild (`build-snapshot.mjs`): บังคับให้ทุกปีในคำตอบมี `village` เป็น array และแถวครบคอลัมน์ของ SCHEMA §2.8 · `population.json` มีแถวหมู่บ้านเฉพาะปีสุดท้าย ปีอื่น `[]` · ล้มดัง ๆ เมื่อแถวหมู่บ้านของปีที่แสดงไม่ตรงกับแถวตำบลตาม SCHEMA §7 · ตรวจขนาดตาม SPEC §6.1
  - `types.ts`: `RegistryPopulationYear.village`, `VillagePopulation`, `AreaVillages` และ `AreaPopulation.villages` ตาม SCHEMA §9 · `population.ts` คำนวณหมู่บ้านต่อพื้นที่ตาม SCHEMA §11.3 (รวมตามรหัสหมู่บ้านข้ามสำนักทะเบียน หมู่ที่ = 2 หลักท้าย `…00` = ไม่ระบุหมู่)
  - แผงตำบลใน `DistrictExplorer.tsx` ตาม SPEC §9.2: ต่อจากหน่วยบริการ หัว "หมู่บ้าน N หมู่" แล้วรายการที่กางไว้ตลอด แต่ละแถวเป็น หมู่ที่ + ชื่อ | คน | บ้าน เรียงตามหมู่ที่ · "ไม่ระบุหมู่" อยู่ท้ายและไม่นับใน N · ระดับอำเภอบรรทัดสรุปเป็น "8 ตำบล · 85 หมู่บ้าน · หน่วยบริการ 17 แห่ง" ไม่มีรายการ · ปีที่แสดงไม่มีแถวหมู่บ้าน → ซ่อนทั้งรายการและจำนวนหมู่บ้าน · ตัวเลขทั้งหมดจาก `HomePopulation` ไม่คำนวณใหม่ใน component · ส่วนที่แก้ใช้แต่ token ชื่อใหม่ (SPEC §9.1)
- **ขึ้นกับ:** F45 (CI รัน prebuild กับ GAS จริง ซึ่งต้องคืน `village` ก่อน)
- **ตรวจรับ:**
  1. `node:test` ของการรวม ใช้แถวจริงปี 2568 และค่าคาดหวังจาก SCHEMA §11.4: บ้านหนุน 11 หมู่ และหมู่ 4 ศรีมูลเรือง 1,031 คน 538 บ้าน · บ้านกลาง 12 หมู่ และ "ไม่ระบุหมู่" 14 คน 3 บ้านเป็นรายการสุดท้าย · ทั้งอำเภอ 85 หมู่ · ผลรวมรายการของทุกตำบลเท่ายอดตำบล · ปีที่ไม่มีแถวหมู่บ้านได้ `villages = null` ทุกพื้นที่
  2. prebuild กับ stub server: คำตอบที่ปีใดไม่มี `village` และปีที่แสดงที่ยอดหมู่บ้านไม่ตรงแถวตำบล ทำให้ exit 1 พร้อมปี ชีต และ (`rcode`, `tt`) · ปีที่แสดงที่ไม่มีแถวหมู่บ้านผ่าน · ปีอื่นใน `population.json` มี `village: []`
  3. `population.json` ไม่เกินเป้า < 100 KB ของ SPEC §6.1 (ราว 62 KB ตาม SCHEMA §7) และบันทึกขนาดจริงใน PR
  4. บนหน้าที่ build แล้ว: เลือกบ้านกลาง → "หมู่บ้าน 12 หมู่" มี 13 แถว แถวสุดท้ายเป็น "ไม่ระบุหมู่" 14 คน 3 บ้าน · ไม่เลือกตำบล → "8 ตำบล · 85 หมู่บ้าน · หน่วยบริการ 17 แห่ง" ไม่มีรายการหมู่บ้าน · `population.json` ที่ปีสุดท้ายไม่มีแถวหมู่บ้าน (วางทับใน `public/data/` แล้ว `npx next build`) → ไม่มีรายการและจำนวนหมู่บ้าน ส่วนอื่นเหมือนเดิม และ build ไม่ล้ม
  5. หน้าแรกไม่ scroll แนวนอนที่ 5 ความกว้าง (`npm run dc:check`) · แถว "หมู่ 17 ห้วยหม้ายหล่ายห้วย" ซึ่งชื่อยาวที่สุด (SCHEMA §11.4) ไม่ล้นแผงที่ 320px
  6. LCP ของหน้าแรกวัดบนเครื่องเทียบกับ `main` ตาม SPEC §9.6: ค่ากลางของ branch ช้ากว่าของ `main` ไม่เกิน 10% และบันทึกค่ากลางของทั้งสองใน PR
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F47 ตรวจรับประชากรรายหมู่บ้านบนเว็บจริง

- **ทำ:** หลัง F46 ขึ้นเว็บ ตรวจรายการหมู่บ้านในแผงตำบลบน https://songhealth-dc.pages.dev/ แล้วบันทึกผลใน issue ตามวิธีใน `docs/agents/page-checks.md` (เริ่มจากสคริปต์ตรวจของ F42) · งานตรวจและบันทึก ไม่แก้โค้ด สิ่งที่ไม่ผ่านเปิดเป็น issue ใหม่
- **ขึ้นกับ:** F46
- **ตรวจรับ:**
  1. ระบุ build ที่ตรวจ (`meta.json.built_at` และ commit) และรอ check-run "Cloudflare Pages" ของ commit นั้นก่อนตรวจ
  2. ทั้ง 8 ตำบล: จำนวนหมู่และทุกแถว (หมู่ที่ ชื่อ คน บ้าน) ตรงกับ `stat_m` ของปีที่แสดงหลังรวมข้ามสำนักทะเบียน · ผลรวมรายการเท่ายอดตำบลบนแผง · บ้านกลางมี "ไม่ระบุหมู่" 14 คน 3 บ้านเป็นแถวท้าย · ระดับอำเภอแสดง "85 หมู่บ้าน" (ตัวเลขปี 2568)
  3. ภาพหน้าจอแผงตำบลที่ 320, 390, 768, 1440 และ 1920px แนบใน issue ไม่มี horizontal overflow ระดับหน้า และเทียบกับแผงก่อน F46
  4. เลือกตำบลจากแผนที่ `<select>` และแถวเปรียบเทียบ ได้รายการหมู่บ้านเดียวกัน · "ล้างการเลือก" กลับเป็นระดับอำเภอ
  5. LCP มือถือของหน้าแรกบนเว็บจริง < 2.5 วินาที ตามคำสั่งใน SPEC §9.6 (บันทึกค่าทั้ง 3 รอบ)
  6. ข้อที่ไม่ผ่านมี issue ติดตาม หรือ issue นี้ปิดเมื่อผ่านทุกข้อ หลังปิดใบนี้รัน `/retro` ของ Track I

---

## Track J: หน้ารายงานตาม V0.4.2

- ไม่มี spec issue: เหตุผลอยู่ใน ADR-0015 ขอบเขตใน SPEC §2.7 สัญญาของหน้าใน SPEC §9.4 และความหมายของคอลัมน์ใน SCHEMA §4.6 · `docs/reference/report-detail-v0-4-2/` เป็นแบบอ้างอิงด้านหน้าตา เมื่อขัดกับ SPEC ให้ถือ SPEC · ticket F48–F64 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub · #258 (`s_ht_screen_follow` ไม่มี block ปี 2567) อยู่นอก Track
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ทุกใบเป็นงาน frontend ไม่แตะ GAS ไฟล์ PA และรูปแบบ snapshot · type ใน SCHEMA §9 เปลี่ยนเฉพาะ `ReportQuery` · ใบโค้ด (F50–F63) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ใบที่เปลี่ยน JavaScript ของ `/reports/{id}` (F50–F62) วัด LCP บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 · ใบที่แก้ `dc:check` หรือ `dc:budget` ตรวจว่าคำอธิบายใน CODING_STANDARDS §5 ตรงกับที่ทำ
- ชั้นข้อมูลของแต่ละหน้ามีเทสต์ใน `src/lib/dc/tables/` (SPEC §9.5) ด้วย fixture ที่ตัดจาก snapshot จริง · ค่าคาดหวังคัดลอกจาก SCHEMA §4.6 ไม่คำนวณซ้ำด้วยสูตรเดียวกับโค้ด (CODING_STANDARDS §5)
- expand–contract (ADR-0015): F50 ใช้กติกาข้อมูลใหม่กับหน้าเดิมทันที → F51 แยกชิ้นส่วนร่วม (หน้าเว็บไม่เปลี่ยน) → F52 ตัวเลือกหน้าและหน้าแรกของตาราง ตารางที่ยังไม่มีหน้าใช้ `CoverageReport` ต่อ ไม่มีรายงานหายจากเว็บระหว่าง Track → F53–F61 ทีละหน้า → F62 ลบ `CoverageReport` และเปิดกติการายงานที่รอวิเคราะห์ → F63 ลบชื่อสีของ R6
- `main` ขึ้นเว็บทุกครั้งที่ merge หน้ารายงานระหว่าง Track จึงมีทั้งหน้าใหม่และหน้าเดิมได้ แต่ทุกหน้าต้องใช้งานได้และผ่าน `dc:check` · ส่วนที่ใบใดแก้ใช้แต่ token ชื่อใหม่ (SPEC §9.1)
- ลำดับ: F48 → F49 → F50 → F51 → F52 → F53, F54, F56, F58, F59, F60, F61 ทำคู่ขนานได้ (ทุกใบเพิ่มตารางใน `src/lib/dc/tables/index.ts` ใบที่ merge ทีหลัง rebase บน `main` ก่อน) · F55 และ F57 หลัง F54 เพราะใช้ส่วนเปิดดูรายละเอียดของ F54 → F62 หลัง F53–F61 → F63 → F64 · หลังปิด F64 รัน `/retro` ของ Track J

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F48 | การวิเคราะห์ตาราง 18 ตาราง (SCHEMA §4.6) | — | #241 |
| F49 | เอกสาร Track J: SPEC §9.4, ADR-0015, ต้นแบบ V0.4.2 และ FEATURES | F48 | #242 |
| F50 | รายการและช่วงเวลาที่ว่างทั้งปี และเกณฑ์รายรายการ | F49 | #243 |
| F51 | แยกชิ้นส่วนร่วมออกจาก `CoverageReport` (หน้าเว็บไม่เปลี่ยน) | F50 | #244 |
| F52 | หน้า ANC: `s_kpi_anc12` และ `s_anc5` ตาม ANC V0.2 | F51 | #245 |
| F53 | หน้าพัฒนาการเด็ก: `s_kpi_childdev4` และ `s_kpi_childdev2` รายหน่วยบริการ | F52 | #246 |
| F54 | หน้า EPI1: `s_epi1` ตาม EPI1 V0.4.2 | F52 | #247 |
| F55 | หน้า EPI อายุ 2, 3, 5 ปี: `s_epi2`, `s_epi3` และ `s_epi5` | F54 | #248 |
| F56 | หน้าครบตามเกณฑ์: `s_epi_complete` (4 รายงาน) | F52 | #249 |
| F57 | หน้า AGED9: `s_aged9` ตาม AGED9 V0.4.2 | F54 | #250 |
| F58 | หน้าคัดกรองเบาหวานและความดัน: `s_dm_screen` และ `s_ht_screen` | F52 | #251 |
| F59 | หน้าติดตามยืนยันวินิจฉัย: `s_ncd_screen_repleate1` และ `s_ht_screen_follow` | F52 | #252 |
| F60 | หน้านมแม่และทันตกรรมรายปี: `s_kpi_food`, `s_kpi_dental28` และ `s_kpi_dental33` | F52 | #253 |
| F61 | หน้าฟันดีไม่มีผุ: `s_dental_0_5_cavity_free` | F52 | #254 |
| F62 | ลบ `CoverageReport` และไม่แสดงรายงานที่รอวิเคราะห์ | F53–F61 | #255 |
| F63 | ลบชื่อสี R6 ออก (ขั้นหดของ ADR-0012) | F62 | #256 |
| F64 | ตรวจรับหน้ารายงานตาม V0.4.2 บนเว็บจริง (คนทำ, `/wizard`) | F63 | #257 |

ตัวเลขในเกณฑ์ตรวจรับเป็นยอดทั้งอำเภอปี 2569 รูป `เป้าหมาย/ผลงาน` จาก SCHEMA §4.6 (snapshot build 11 พ.ย. 2569 ตรวจ 12 พ.ย. 2569) ซึ่งเทสต์ใช้เป็นค่าคาดหวัง ร้อยละในวงเล็บคำนวณจากยอดนั้นปัดทศนิยม 2 ตำแหน่ง ส่วนการตรวจบนหน้าที่ build แล้วเทียบกับ `reports/{id}.json` ของ build นั้น · เกณฑ์ของรายงานมาจาก `catalog.json` ณ 11 พ.ย. 2569

### F48 การวิเคราะห์ตาราง

- **ทำ:** ความหมายของทุกคอลัมน์ใน 18 ตารางต้นทาง (ยืนยันแล้วจาก `report_schema` หรือหน้า HDC ใน Chrome, หรืออนุมานพร้อมเหตุผล) รูปแถว ความผิดปกติ คำถามค้าง และยอดอ้างอิงปี 2569 ใน SCHEMA §4.6 · GLOSSARY ที่แก้ระหว่าง grill (V0.4.2, R6, การวิเคราะห์ตาราง, รายงานที่รอวิเคราะห์, ยืนยันแล้ว / อนุมาน, ด้าน) · งานเอกสารล้วน · merge แล้วเป็น #259
- **ตรวจรับ:**
  1. ทุกคอลัมน์ของทั้ง 18 ตารางที่ไม่ใช่ `id`/`hospcode`/`areacode`/`date_com`/`b_year` อยู่ใน SCHEMA §4.6 พร้อมระบุว่ายืนยันแล้ว (ที่มา) หรืออนุมาน (เหตุผลจากตัวเลข)
  2. คอลัมน์ที่ต้องยืนยันเป็นพิเศษทุกตัวมีผลการเปิดหน้า HDC บันทึกไว้
  3. ยอดอ้างอิงปี 2569 ของทุกตารางตรงกับ snapshot ที่ตรวจ และระบุวันที่ตรวจ
  4. `npm run lint` ผ่าน และ PR merge แล้ว

### F49 เอกสาร Track J

- **ทำ:** ต้นแบบ V0.4.2 (notes, HTML 4 ไฟล์ และภาพ) ใน `docs/reference/report-detail-v0-4-2/` และบรรทัดใน Docs map ของ CLAUDE.md · ADR-0015 และบรรทัดสถานะของ ADR-0008, ADR-0012, ADR-0013 · SPEC §2.7 (ขอบเขต), §5.2 (การขึ้นเว็บของรายงาน), §9.1 (ขั้นหดของ token), §9.4 (สัญญาของหน้า แนวทางรายตาราง และจุดที่ต่างจาก V0.4.2), §9.5, §9.6, D14 · SCHEMA §4.2–4.4, §4.6.9–4.6.10 (ร้อยละของตารางติดตามยืนยันวินิจฉัย) และ `ReportQuery` ใน §9 ให้ตรงกับ SPEC §9.4 · ส่วนนี้ของ FEATURES · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ขึ้นกับ:** F48
- **ตรวจรับ:**
  1. `docs/reference/report-detail-v0-4-2/` มีต้นแบบครบ และ ADR-0015 ครอบทุกข้อตัดสินพร้อมทางเลือกที่ไม่เลือก
  2. SPEC §9.4 มีกติกาทุกข้อและแนวทางรายตารางที่ตรงกับผล F48 ไม่ขัดกับ GLOSSARY และ SCHEMA
  3. FEATURES มีส่วน Track J ดัชนี F48–F64 พร้อมเลข issue และเกณฑ์ตรวจรับที่ทดสอบได้ของ F50–F64 (ตัวเลขอ้างอิงจาก SCHEMA §4.6)
  4. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F50 รายการและช่วงเวลาที่ว่างทั้งปี และเกณฑ์รายรายการ

- **ทำ:** กติกาข้อมูลของ SPEC §9.4 ใช้กับหน้าเดิม (`CoverageReport`) ทันที ก่อนแยกหน้ารายตาราง:
  - `values.ts`: รายการหรือตัวชี้วัดที่ผลงานรวมทั้งอำเภอของปีเป็น 0 = ไม่มีข้อมูลปีนั้น (ร้อยละ ผลงาน และผลประเมินเป็น "—" ไม่ลงจุดในแนวโน้ม) · รายการที่ว่างทุกปีไม่อยู่ในรายการ · ระดับช่วงเวลาที่คอลัมน์ว่างทั้งอำเภอทั้งปีไม่อยู่ในตัวเลือก (SCHEMA §4.2–4.3) · `goalFor` ของตารางหลายรายการคืน `measure_goals[measure]` หรือ `null` ไม่ถอยไปใช้ `goal` (SCHEMA §4.4)
  - `CoverageReport.tsx`: "—" แทนร้อยละและผลประเมินของปีที่ไม่มีข้อมูล · "ไม่มีเกณฑ์" แทนเกณฑ์และป้ายผ่านหรือไม่ผ่านของรายการที่ไม่มีเกณฑ์ · ส่วนที่แก้ใช้แต่ token ชื่อใหม่
- **ขึ้นกับ:** F49
- **ตรวจรับ:**
  1. เทสต์ใน `values.test.ts` ใช้ fixture ที่ตัดจาก snapshot จริง: `s_epi1` ปี 2568 รายการ `dtp2` ไม่มีข้อมูล (ไม่ใช่ 0) · ปี 2569 `mmr` 181/174 · `s_epi2` ไม่มี `pcv4` ในรายการ และ `mmr2` ปี 2565–2567 ไม่มีข้อมูล · `s_kpi_food` ไม่มีระดับไตรมาส · `s_aged9` ปี 2565 ไม่มีข้อมูล (เป้าหมายมีแต่ผลงานว่างทั้งอำเภอ) · `pcv1` ของ `s_epi1` ไม่มีเกณฑ์ ส่วน `mmr` เกณฑ์ 95 · ตำบลที่ผลงานเป็น 0 ในปีที่อำเภอมีข้อมูลได้ 0 ไม่ใช่ไม่มีข้อมูล
  2. แนวโน้มของ `dtp2` ของ `s_epi1` มีจุดเฉพาะปี 2569 และของ `mmr2` ของ `s_epi2` เฉพาะปี 2568–2569
  3. บนหน้าที่ build แล้ว: `s_epi1` ปี 2568 `dtp2` แสดง "—" ไม่ใช่ "0.00%" หรือไม่ผ่าน · `pcv1` ปี 2569 แสดง 0.55% พร้อม "ไม่มีเกณฑ์" ไม่มีป้ายผ่านหรือไม่ผ่าน · ตัวเลือกรายการของ `s_epi2` ไม่มี `PCV4` · ตัวเลือกช่วงเวลาของ `s_kpi_food` มีแค่ทั้งปี
  4. ลิงก์เก่า `?period=q1` ของ `s_kpi_food` และ `?measure=pcv4` ของ `s_epi2` ไม่ทำให้หน้าพัง ได้ค่าเริ่มต้นตามกติกาเดิมของ URL (ทั้งปี และรายการแรก)
  5. LCP ของ `/reports/{id}` บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ช้ากว่าไม่เกิน 10% และบันทึกใน PR
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F51 แยกชิ้นส่วนร่วมออกจาก `CoverageReport` (หน้าเว็บไม่เปลี่ยน)

- **ทำ:** prefactor ก่อนทำหน้ารายตาราง (ADR-0015): แยกส่วนของหน้ารายงานปัจจุบันเป็นชิ้นส่วนร่วมใน `src/components/dc/report/` (SPEC §9.5) แล้วให้ `CoverageReport` ประกอบจากชิ้นส่วนเหล่านั้น **หน้าเว็บไม่เปลี่ยน**
  - ชิ้นส่วนร่วม: โหลด snapshot ของรายงานและสถานะโหลด/ผิดพลาด · ตัวกรองและ URL (เลือกช่องที่ใช้ได้ เช่น ไม่มีตัวกรองพื้นที่) · ตัวเลขสรุป · แท่งรายหน่วย แนวโน้ม และรายช่วงเวลา · ตารางพร้อมแถวรวม · CSV (BOM, CRLF, กันสูตร, ชื่อไฟล์) และพิมพ์ · สถานะ "ไม่มีข้อมูลปี … ในระบบ"
  - interface ของแต่ละชิ้นเล็กพอให้หน้ารายตารางเลือกใช้เฉพาะที่ต้องการ · ส่วนที่แก้ใช้แต่ token ชื่อใหม่
- **ขึ้นกับ:** F50
- **ตรวจรับ:**
  1. ภาพหน้าจอของ `s_kpi_anc12` (`1c1b8e24…`), `s_epi1` (`c88658f4…`) และ `s_aged9` (`aa86b13e…`) ที่ 390 และ 1440px เหมือนก่อนแก้ (ส่วนที่ย้ายไปชื่อสีใหม่ได้ค่าเดิม เพราะชื่อเก่าชี้ token ใหม่อยู่แล้ว SPEC §9.1) · CSV ที่ดาวน์โหลดของทั้งสามรายงานเหมือนเดิมไบต์ต่อไบต์
  2. เทสต์ CSV (กันสูตร, BOM, CRLF, ชื่อไฟล์) ทดสอบผ่าน interface ของชิ้นส่วน CSV
  3. JavaScript ที่ `/reports/{id}` โหลดเพิ่มไม่เกิน 2 KB (gzip) จากของ `main` (วิธีนับของ `dc:budget`) และบันทึกทั้งสองค่าใน PR · LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F52 หน้า ANC: `s_kpi_anc12` และ `s_anc5` ตาม ANC V0.2

- **ทำ:** หน้ารายตารางชิ้นแรกที่ผ่านทุกชั้น (SPEC §9.4 แถว ANC, ADR-0015)
  - `src/lib/dc/tables/index.ts`: ตารางที่มีหน้า (`s_kpi_anc12`, `s_anc5` → ANC) · ตัวเลือกหน้าใน `src/components/dc/tables/` เป็น Client Component ที่โหลดหน้าตาม `source_table` ด้วย `next/dynamic` · `[id]/page.tsx` ใช้ตัวเลือกหน้า · ตารางที่ยังไม่มีหน้าใช้ `CoverageReport` ต่อ ซึ่งก็โหลดผ่านตัวเลือกหน้าแบบ dynamic
  - ชั้นข้อมูล `src/lib/dc/tables/anc.ts` + เทสต์ · `npm test` รวมเทสต์ใน `src/lib/dc/tables/` · CODING_STANDARDS §5 นับชั้นข้อมูลเป็น seam เดียวกับ `values.ts`
  - ชั้นแสดงผลตาม ANC V0.2: ตัวเลขสรุป 4 ช่อง · แท่งร้อยละรายตำบลหรือรายหน่วยบริการคู่กับตาราง · แนวโน้ม · เป้าหมาย/ผลงานรายไตรมาส · แนวโน้มบนมือถือเป็นรายการ ปี + แถบ + ร้อยละ (ชิ้นส่วนร่วม ทุกหน้าใช้)
  - เกี่ยวกับรายงานนี้: วิธีคำนวณของตาราง ANC (ความหมายของเป้าหมายและผลงานจาก SCHEMA §4.6.2)
  - `dc-budget.mjs`: งบ JavaScript ของทุก `/reports/{id}` ตาม SPEC §9.6 · `dc-budget.mjs` หรือ `dc-check.mjs` (ถ้าต้องดูคำขอจริงในเบราว์เซอร์) ล้มพร้อม `opendata_id` เมื่อรายงานโหลด chunk ของหน้าตารางอื่น · `dc-check.mjs`: เปิดรายงานของทุกตารางใน `tables/index.ts` ที่ 320, 390, 768, 1440 และ 1920px แล้วล้มพร้อมความกว้างเมื่อหน้า scroll แนวนอน · ทั้งสองตรงกับคำอธิบายใน CODING_STANDARDS §5
- **ขึ้นกับ:** F51
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล: `s_kpi_anc12` ทั้งอำเภอ 84/66 (78.57%) เกณฑ์ 75 ผ่าน · ไตรมาส 22/20, 17/14, 23/19, 22/13 และผลรวมไตรมาสเท่าทั้งปี · `s_anc5` 82/60 (73.17%) เกณฑ์ 75 ไม่ผ่าน · ไตรมาส 22/20, 15/12, 23/17, 22/11
  2. `npm run dc:budget` แสดง JavaScript ของทุก `/reports/{id}` ไม่เกินงบ · ด่านที่ตรวจ chunk ล้มเมื่อจงใจให้รายงานของตารางอื่นโหลด chunk ของหน้า ANC (เช่น import หน้า ANC แบบตรงในตัวเลือกหน้า) แล้วผ่านเมื่อแก้กลับ
  3. ไม่ scroll แนวนอนที่ 320–1920px (`npm run dc:check`) · แนวโน้มที่ 390px เป็นรายการปีที่อ่านร้อยละได้โดยไม่ต้อง hover · ที่ 1440px เป็นกราฟเส้นพร้อมเส้นเกณฑ์
  4. ลิงก์ที่แชร์ `?year=2568&area=…&period=q2&by=hosp` เปิดได้ผลตาม URL · "แสดงผล" push history แล้ว back ได้ผลก่อนหน้า
  5. LCP ของ `/reports/1c1b8e24aff59258a806f122e264031e` และ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` บนเครื่องช้ากว่า `main` ไม่เกิน 10% บันทึกใน PR (SPEC §9.6)
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F53 หน้าพัฒนาการเด็ก: `s_kpi_childdev4` และ `s_kpi_childdev2` รายหน่วยบริการ

- **ทำ:** หน้าของตาราง 1 แถวต่อหน่วยบริการ (SPEC §9.4): ไม่มีตัวกรองพื้นที่และกราฟรายตำบล · แท่งและตารางรายหน่วยบริการ · ทั้งปี = ผลรวม 4 ไตรมาส · รายไตรมาส · แนวโน้ม · วิธีคำนวณบอก B/A ของแต่ละตาราง (SCHEMA §4.6.3) · ข้อจำกัด: ทั้งปีต่างจาก PA (SCHEMA §4.3) และไตรมาส 4 ต่ำกว่าไตรมาสอื่นทุกปีซึ่งยังไม่รู้สาเหตุ (ร้อยละของ childdev4, เป้าหมายของ childdev2: SCHEMA §4.6.3)
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล: `s_kpi_childdev4` 1,083/861 (79.50%) เกณฑ์ 87 ไม่ผ่าน ไตรมาส 286/276, 297/264, 258/218, 242/103 · `s_kpi_childdev2` 906/168 (18.54%) เกณฑ์ 20 ไม่ผ่าน (ผ่านเมื่อ ≥ 20) ไตรมาส 278/57, 279/48, 228/37, 121/26 · ทั้งปีเท่าผลรวม 4 ไตรมาส · รายหน่วยบริการมี 17 หน่วย
  2. หน้าไม่มีตัวกรองพื้นที่และช่องเปรียบเทียบตาม · `?area=540601&by=area` ไม่ทำให้หน้าพัง ได้ทั้งอำเภอรายหน่วยบริการ
  3. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F54 หน้า EPI1: `s_epi1` ตาม EPI1 V0.4.2

- **ทำ:** หน้าของ `s_epi1` (SPEC §9.4 แถว `s_epi1`, `s_epi2`)
  - ภาพรวม: ตาราง "ภาพรวมการได้รับวัคซีน" (ชื่อรายการเป็นปุ่ม เป้าหมาย ผลงาน แถบร้อยละ เกณฑ์ ผลประเมิน) ตามลำดับ header · ช่องค้นหาบอก "พบ N จาก M" และสถานะไม่พบ · ปีที่รายการไม่มีข้อมูล "—" · ไม่มีเกณฑ์ → "ไม่มีเกณฑ์"
  - เปิดดูรายละเอียดรายการ: ตัวเลขสรุป · แท่งรายตำบลหรือรายหน่วยบริการคู่กับตาราง · แนวโน้ม · เป้าหมาย/ผลงานรายเดือน หรือรายไตรมาสจากผลรวม 3 เดือน (SCHEMA §4.3) · ปิดแล้วกลับภาพรวม
  - ส่วนเปิดดูรายละเอียดเป็นชิ้นส่วนร่วม (F55, F57 ใช้ต่อ): ปุ่มจริง · `aria-expanded`/`aria-controls` · ย้ายโฟกัสไปหัวข้อรายละเอียดโดยไม่มีกรอบ · ปิดแล้วลบค่าจาก URL และคืนโฟกัสที่หัวข้อภาพรวม · สถานะอยู่ใน `?measure=` (`ReportQuery` ตาม SCHEMA §9)
  - CSV: ภาพรวม = ตารางรายการ · เปิดรายละเอียด = ตารางรายหน่วยของรายการนั้น ชื่อไฟล์เติม `-{measure}`
  - ข้อจำกัด: การจับคู่คอลัมน์ภายในกลุ่มที่ตัวเลขเท่ากันเป็นอนุมาน (SCHEMA §4.6.4)
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล: ปี 2569 ครบ 20 รายการเป้าหมาย 181 · `mmr` 181/174 (96.13%) เกณฑ์ 95 ผ่าน · `pcv1` 181/1 (0.55%) ไม่มีเกณฑ์ · ปี 2568 `dtp2` ไม่มีข้อมูล และมีข้อมูล 10 รายการ · ไตรมาส 1 ของ `mmr` เท่าผลรวม ต.ค.–ธ.ค. · ผลรวม 4 ไตรมาสเท่าทั้งปี
  2. ค้นหา "MMR" ได้ "พบ 1 จาก 20" · คำที่ไม่ตรงได้ "พบ 0 จาก 20" พร้อมสถานะไม่พบ
  3. เลือก MMR ด้วยคีย์บอร์ด (Tab แล้ว Enter และ Space) เปิดรายละเอียดและ `aria-expanded="true"` · ปิดแล้วโฟกัสอยู่ที่หัวข้อภาพรวมและ URL ไม่มี `measure` · `/reports/c88658f4d09acb8c76e6c06ffb58ebaf?measure=mmr` เปิดรายละเอียด MMR ตรง ๆ · back หลังเปิดรายละเอียดกลับภาพรวม
  4. เปลี่ยนปี ตำบล เดือนหรือไตรมาสแล้วตัวเลขเปลี่ยนตาม · ช่วงที่เป้าหมายเป็น 0 แสดง "—" ไม่ใช่ "—%"
  5. CSV ภาพรวมมี 20 แถวรายการ · CSV ของรายละเอียด MMR ชื่อ `SHDC-s_epi1-c88658f4-2569-mmr.csv`
  6. ไม่ scroll แนวนอนที่ 320–1920px ทั้งภาพรวมและเปิดรายละเอียด · LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F55 หน้า EPI อายุ 2, 3, 5 ปี: `s_epi2`, `s_epi3` และ `s_epi5`

- **ทำ:** หน้าของ `s_epi2`, `s_epi3` และ `s_epi5` (SPEC §9.4) ใช้ส่วนเปิดดูรายละเอียดของ F54 · `s_epi2`: ตารางภาพรวมแบบ EPI1 ไม่มีช่องค้นหา · `s_epi3`, `s_epi5`: 2 รายการเป็นการ์ดคู่ (ชื่อรายการ ร้อยละ เกณฑ์ ผลประเมิน) การ์ดเป็นปุ่มที่เปิดรายละเอียดแบบ EPI1 · `?measure=` และ CSV แบบ F54
- **ขึ้นกับ:** F54
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: `s_epi2` เป้าหมาย 205 รายการ `dtp4` 192 (93.66%), `opv4` 188, `je2` 190, `mmr1` 192, `mmr2` 191 ไม่มี `pcv4` · เกณฑ์ `dtp4`/`opv4`/`je2` 90 และ `mmr1`/`mmr2` 95 · `mmr2` ปี 2565–2567 ไม่มีข้อมูล · `s_epi3` 226: `je3` 207 (91.59%), `mmr2` 215 (95.13%) เกณฑ์ 90 ทั้งคู่ · `s_epi5` 260: `dtp5` 245 (94.23%), `opv5` 242 (93.08%) เกณฑ์ 90 ทั้งคู่
  2. การ์ดของ `s_epi3`/`s_epi5` เปิดรายละเอียดด้วยคีย์บอร์ดได้ มี `aria-expanded` · `?measure=je3` ของ `s_epi3` เปิดตรง ๆ · ปิดแล้วโฟกัสกลับหัวข้อภาพรวม
  3. ไม่ scroll แนวนอนที่ 320–1920px · LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F56 หน้าครบตามเกณฑ์: `s_epi_complete` (4 รายงาน)

- **ทำ:** หน้าของ `s_epi_complete` ใช้ร่วมกันทั้ง 4 รายงาน (อายุ 1, 2, 3, 5 ปี) ข้อความตาม `catalog.json` (SPEC §9.4): ตัวเลขสรุป · แท่งรายตำบลหรือรายหน่วยบริการคู่กับตาราง · แนวโน้ม · เป้าหมาย/ผลงานรายเดือน (`M_A`) · วิธีคำนวณบอกรายการวัคซีนที่นับของอายุนั้น (SCHEMA §4.6.5) · ข้อจำกัด: ปี 2569 ของอายุ 2, 3, 5 ปีลดลงทั้งจังหวัดแบบเดียวกัน และนิยามของปีก่อนยังไม่ได้ยืนยัน ไม่อธิบายเกินที่ยืนยันได้
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: 1 ปี 181/142 (78.45%) · 2 ปี 205/72 (35.12%) · 3 ปี 228/28 (12.28%) · 5 ปี 262/26 (9.92%) เกณฑ์ 90 ไม่ผ่านทุกอายุ · ผลรวม 12 เดือนเท่าทั้งปี · แนวโน้มของ 1 ปีปี 2565 259/196 และ 2568 217/184 (ตาราง SCHEMA §4.6.5)
  2. ทั้ง 4 รายงานโหลด chunk เดียวกัน (ด่านที่ตรวจ chunk ของ F52) โดยชื่อ ป้าย และรายงานที่เกี่ยวข้องตรงกับรายงานนั้น · แถวของรายงานหนึ่งไม่ปนกับอีกรายงาน (ยอดตรงกับ `opendata_id` ของหน้า)
  3. ไม่ scroll แนวนอนที่ 320–1920px · LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F57 หน้า AGED9: `s_aged9` ตาม AGED9 V0.4.2

- **ทำ:** หน้าของ `s_aged9` (SPEC §9.4) ใช้ส่วนเปิดดูรายละเอียดของ F54
  - ความครอบคลุม: ตัวเลขสรุป · แท่งรายตำบลหรือรายหน่วยบริการคู่กับตาราง · แนวโน้ม · ปี 2565 "—" (ผลงานว่างทั้งปี)
  - "ผลการคัดกรองทั้ง 9 ด้าน": จำนวนรายการ (`result1`–`result9`) ต่อด้าน ชื่อด้านตาม SCHEMA §4.6.7 เป็นปุ่ม · เปิดรายละเอียดด้าน: บริบท ปี/พื้นที่ คำเตือนว่าเป็น **จำนวนรายการ ไม่ใช่จำนวนผู้มีความเสี่ยง** และแท่งคู่กับตารางจำนวนรายหน่วย · `?domain=1`–`9` (`ReportQuery.domain`)
  - ไม่ใช้คอลัมน์ย่อย `_1`/`_2`/`_3` (ด้าน 1 และ 6 รวมไม่เท่าผลของด้าน) ข้อนี้และคำถามค้างเรื่อง `target` อยู่ในข้อจำกัด · ไม่มีข้อมูลหรือไม่มีเป้าหมาย → "—" ไม่ตีความว่าไม่ผ่าน
  - CSV: ภาพรวม = ความครอบคลุมรายหน่วยตามด้วยจำนวน 9 ด้าน · เปิดรายละเอียด = รายหน่วยของด้านนั้น ชื่อไฟล์เติม `-domain{n}`
- **ขึ้นกับ:** F54
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: 12,188/11,992 (98.39%) เกณฑ์ 80 ผ่าน · ด้าน 1–9: 12,041 · 12,040 · 12,039 · 12,047 · 12,040 · 11,970 · 12,023 · 12,040 · 12,004 · ปี 2565 ความครอบคลุมไม่มีข้อมูล และด้าน 9 ปี 2565 ไม่มีข้อมูล
  2. เปิดและปิดด้านสุขภาพช่องปากด้วยคีย์บอร์ด · โฟกัสกลับหัวข้อภาพรวมและ URL ไม่มี `domain` · `?domain=8` เปิดตรง ๆ · `?domain=12` ได้ภาพรวม
  3. เปลี่ยนปีหรือตำบลแล้วตัวเลขและหน่วยเปรียบเทียบปรับตาม: ทั้งอำเภอเลือกเปรียบเทียบรายตำบลหรือรายหน่วยบริการได้ เลือกตำบลแล้วเป็นรายหน่วยบริการเท่านั้น (SPEC §9.4 ตัวกรอง) · ไม่มีตัวเลขรายด้านที่แสดงเป็นร้อยละ
  4. CSV ภาพรวมมีความครอบคลุมและ 9 ด้าน · CSV ของด้าน 8 ชื่อ `SHDC-s_aged9-aa86b13e-2569-domain8.csv`
  5. ไม่ scroll แนวนอนที่ 320–1920px ทั้งภาพรวมและเปิดรายละเอียด · LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F58 หน้าคัดกรองเบาหวานและความดัน: `s_dm_screen` และ `s_ht_screen`

- **ทำ:** หน้าของ `s_dm_screen` และ `s_ht_screen` (SPEC §9.4): ความครอบคลุมทั้งปี (ตัวเลขสรุป แท่งคู่กับตาราง แนวโน้ม) · **ร้อยละสะสมรายไตรมาส** = ผลงานสะสมถึงไตรมาสนั้น ÷ เป้าหมายทั้งปี × 100 ของพื้นที่ที่เลือก พร้อมเส้นเกณฑ์ · วิธีคำนวณบอกว่าเป็นร้อยละสะสม · ไม่มีตัวเลือกช่วงเวลา
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: `s_dm_screen` 20,306/18,528 (91.24%) เกณฑ์ 90 ผ่าน ผลงานไตรมาส 7,919 · 10,265 · 215 · 129 ร้อยละสะสม 39.00 · 89.55 · 90.61 · 91.24 · `s_ht_screen` 15,306/14,358 (93.81%) เกณฑ์ 90 ผ่าน ผลงานไตรมาส 6,397 · 7,740 · 117 · 104 ร้อยละสะสม 41.79 · 92.36 · 93.13 · 93.81 · ผลงานสะสมไตรมาส 4 เท่าผลงานทั้งปี
  2. หน้าไม่มีตัวเลือกช่วงเวลา · `?period=q2` ไม่ทำให้หน้าพัง ได้ทั้งปี
  3. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F59 หน้าติดตามยืนยันวินิจฉัย: `s_ncd_screen_repleate1` และ `s_ht_screen_follow`

- **ทำ:** หน้าของตาราง 1 แถวต่อหน่วยบริการ (SPEC §9.4): ตัวเลขสรุป · แท่งและตารางรายหน่วยบริการ · รายไตรมาส (`s_ncd_screen_repleate1` `Q_B`, `s_ht_screen_follow` `Q_C`) · แนวโน้ม · ร้อยละ = `result` ÷ `target` (ADR-0015) · `s_ht_screen_follow`: จำนวนตามวิธีวัด HBPM (`r1`) และ OBPM (`r2`) ของช่วงเวลาที่เลือก พร้อมหมายเหตุว่าคนหนึ่งวัดได้ทั้งสองวิธี ผลรวมจึงเกินผลงาน · ข้อจำกัด: กราฟบนหน้า HDC ใช้กลุ่มไตรมาส 1–3 (`_13`) ร้อยละจึงต่างเล็กน้อย และ B ของไตรมาส 3–4 น้อยเพราะการคัดกรองอยู่ในไตรมาส 1–2 (อนุมาน) · ไม่แสดงคอลัมน์ `_13`, `non_follow*`, `over*`
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: `s_ncd_screen_repleate1` 192/188 (97.92%) เกณฑ์ 70 ผ่าน ไตรมาส 139/137, 52/51, 0/0, 1/0 · `s_ht_screen_follow` 1,215/1,202 (98.93%) เกณฑ์ 80 ผ่าน ไตรมาส 739/733, 470/465, 3/3, 3/1 · HBPM 1,172 OBPM 811 · ทั้งปีเท่าผลรวมไตรมาส · ไตรมาส 3 ของ `s_ncd_screen_repleate1` (เป้าหมาย 0) แสดง "—"
  2. หน้าไม่มีตัวกรองพื้นที่ · `s_ht_screen_follow` ปี 2567 (ไม่มี block, #258) แสดง "ไม่มีข้อมูลปี 2567 ในระบบ" เมื่อเปิดด้วย `?year=2567` และแนวโน้มไม่มีจุดปีนั้น
  3. หน้าไม่มีตัวเลข `target_13`, `result_13`, `non_follow*` หรือ `over*` · ข้อจำกัดบอกร้อยละแบบกลุ่มไตรมาส 1–3 ของ HDC
  4. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F60 หน้านมแม่และทันตกรรมรายปี: `s_kpi_food`, `s_kpi_dental28` และ `s_kpi_dental33`

- **ทำ:** หน้าตัวชี้วัดเดียวรายปี (SPEC §9.4): ตัวเลขสรุป · แท่งคู่กับตาราง · แนวโน้ม · ไม่มีตัวเลือกช่วงเวลา · `s_kpi_food`: จำนวนที่ตอบว่ากินนมแม่อย่างเดียวตามเดือนอายุ 1–6 (`r1`–`r6`) เป็นจำนวน พร้อมหมายเหตุว่าเด็กคนหนึ่งนับได้หลายเดือนอายุ ผลรวมจึงเกินผลงาน · `s_kpi_dental33`: ปี 2566 ที่ลดลงแสดงตามข้อมูล คำถามค้างอยู่ในข้อจำกัด
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: `s_kpi_food` 109/91 (83.49%) เกณฑ์ 50 ผ่าน `r1`–`r6` 10 · 7 · 77 · 18 · 60 · 15 · `s_kpi_dental28` 274/105 (38.32%) เกณฑ์ 25 ผ่าน · `s_kpi_dental33` 12,193/6,986 (57.30%) เกณฑ์ 50 ผ่าน และปี 2566 11,167/1,645 (14.73%)
  2. หน้าไม่มีตัวเลือกไตรมาสหรือเดือน · `r1`–`r6` ไม่มีร้อยละ
  3. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F61 หน้าฟันดีไม่มีผุ: `s_dental_0_5_cavity_free`

- **ทำ:** หน้าของ `s_dental_0_5_cavity_free` (SPEC §9.4): ข้อมูลปีเดียว · กรวย เด็ก 0–5 ปี (`c`) → ตรวจช่องปาก (`b`) → ฟันดีไม่มีผุ (`a`) พร้อมร้อยละตรวจช่องปาก `b` ÷ `c` และร้อยละฟันดีไม่มีผุ `a` ÷ `b` ที่เทียบเกณฑ์ · แท่งร้อยละฟันดีไม่มีผุคู่กับตาราง `c`/`b`/`a` · ไม่มีแนวโน้ม
- **ขึ้นกับ:** F52
- **ตรวจรับ:**
  1. เทสต์ชั้นข้อมูล ปี 2569: `c` 1,361 · `b` 954 · `a` 795 · ฟันดีไม่มีผุ 83.33% เกณฑ์ 80 ผ่าน · ตรวจช่องปาก 70.10% · `a ≤ b ≤ c` ทุกตำบล
  2. ไม่มีกราฟแนวโน้ม และไม่มีข้อความชวนให้เข้าใจว่ามีหลายปี · ตัวเลือกปีมีปีเดียว
  3. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F62 ลบ `CoverageReport` และไม่แสดงรายงานที่รอวิเคราะห์

- **ทำ:** ขั้นหดของ ADR-0015: ทุกตารางต้นทางมีหน้าของตัวเองแล้ว
  - ลบ `CoverageReport` ข้อความ "ยังไม่รองรับรูปแบบรายงานนี้" และฟังก์ชันใน `values.ts` ที่เหลือแค่หน้านั้นใช้ · `ReportQuery.measure` ไม่มีค่าเริ่มต้นแบบรายการแรกอีก (SCHEMA §9)
  - รายงานที่รอวิเคราะห์ (`source_table` ไม่อยู่ใน `tables/index.ts`) ไม่อยู่ใน `/reports` ไม่มีหน้า `/reports/{id}` ไม่อยู่ในรายงานที่เกี่ยวข้องและลิงก์บนหน้าแรก (SPEC §5.2) · build และ `npm run dc:check` เตือนชื่อรายงานและตารางต้นทาง (เตือน ไม่ล้ม)
  - แก้คำอธิบายใน CODING_STANDARDS §5 ให้ตรงกับที่ทำ
- **ขึ้นกับ:** F53, F54, F55, F56, F57, F58, F59, F60, F61
- **ตรวจรับ:**
  1. ไม่มีโค้ดอ้าง `CoverageReport` เหลือใน `src/` · ทั้ง 21 รายงานใน `catalog.json` ยังมีหน้าใน `out/reports/` และเปิดได้
  2. เทสต์: catalog ที่มีรายงานจากตารางต้นทางที่ไม่มีหน้า → รายงานนั้นไม่อยู่ในรายการของ `/reports` ไม่อยู่ใน `generateStaticParams` และรายงานที่เกี่ยวข้อง และมีคำเตือนที่ระบุชื่อรายงานกับตารางต้นทาง
  3. ทดลองเปิดรายงานที่ตารางไม่มีหน้า (แก้ `public/data/catalog.json` ในเครื่องแล้ว `npx next build` ไม่ commit) → build ผ่านพร้อมคำเตือน `npm run dc:check` เตือนแต่ไม่ล้ม และ `out/reports.html` ไม่มีลิงก์ของรายงานนั้น
  4. LCP บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F63 ลบชื่อสี R6 ออก (ขั้นหดของ ADR-0012)

- **ทำ:** ลบ `dc-blue`, `dc-blue-dark`, `dc-blue-light`, `dc-ink`, `dc-muted`, `dc-border`, `dc-navy`, `dc-teal` ออกจาก `globals.css` (ชื่อเก่าที่ยังเหลือหลัง Track G, SPEC §9.1) · เปลี่ยนทุกไฟล์ที่ยังใช้ (หน้าแรก, `/reports`, `/reports/{id}`, `/sync` และกราฟ) เป็นชื่อ V7.6 ที่ชื่อเก่าชี้อยู่ · เปลี่ยนชื่ออย่างเดียว หน้าตาไม่เปลี่ยน · ไม่ลบ `dc-gold` ซึ่งมีค่าสีของตัวเองใน `globals.css` ไม่ได้ชี้ token อื่น และ `dc-canvas` ซึ่งเป็นชื่อใหม่ด้วย (SPEC §9.1) · แก้ CODING_STANDARDS §4 ที่บอกว่าชื่อเก่าเป็น alias ที่ตั้งใจไว้จนถึงขั้นหด ให้ตรงกับที่ลบแล้ว
- **ขึ้นกับ:** F62
- **ตรวจรับ:**
  1. ไม่มี class หรือ CSS variable ที่อ้างชื่อเก่าทั้ง 8 ชื่อเหลือใน `src/` (ค้นด้วย regex ที่ไม่ชนชื่อใหม่ เช่น `dc-border-subtle`) · CODING_STANDARDS §4 ไม่บอกว่ามีชื่อเก่าเป็น alias แล้ว
  2. ภาพหน้าจอของ `/`, `/reports`, รายงานของ `s_kpi_anc12`, `s_epi1`, `s_aged9` และ `/sync` ที่ 390 และ 1440px เหมือนก่อนแก้ทุกพิกเซล
  3. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F64 ตรวจรับหน้ารายงานตาม V0.4.2 บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** หลัง F63 ขึ้น Cloudflare Pages ตรวจทุกหน้ารายงานบน https://songhealth-dc.pages.dev ทีละขั้นด้วย `/wizard` และบันทึกผลใน issue ตามวิธีใน `docs/agents/page-checks.md` · งานตรวจและบันทึก ไม่แก้โค้ด สิ่งที่ไม่ผ่านเปิดเป็น issue ใหม่
- **ขึ้นกับ:** F63
- **ตรวจรับ:**
  1. ระบุ build ที่ตรวจ (`meta.json.built_at` และ commit) และรอ check-run "Cloudflare Pages" ของ commit นั้นก่อนตรวจ
  2. ทั้ง 21 รายงานเปิดได้ที่ 390 และ 1440px ไม่มี error ใน console และไม่ scroll แนวนอน · ตัวเลขทั้งอำเภอของปีล่าสุดตรงกับ `https://songhealth-dc.pages.dev/data/reports/{id}.json` ของ build นั้น
  3. จุดตรวจหลัก: MMR ปี 2569 = 181/174 · AGED9 เป้าหมาย 12,188 · ตาราง 1 แถวต่อหน่วยบริการทั้ง 4 ไม่มีตัวกรองพื้นที่ · `s_epi1` ปี 2568 `dtp2` "—" · PCV "ไม่มีเกณฑ์" · `s_kpi_food` ไม่มีตัวเลือกไตรมาส
  4. การเข้าถึงบน Chrome เดสก์ท็อปและมือถือ: คีย์บอร์ดเปิด/ปิดรายละเอียดของ EPI1 และ AGED9 · โฟกัสกลับหัวข้อภาพรวม · ลิงก์ `?measure=mmr` และ `?domain=8` เปิดรายละเอียดตรง ๆ
  5. ด่านที่ตรวจ chunk (F52) ของ commit นั้นผ่าน และใน DevTools ของรายงานสองตารางที่ต่างกัน แต่ละรายงานโหลดเฉพาะ chunk ของตารางตัวเอง · LCP มือถือของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` บนเว็บจริง < 2.5 วินาทีตามคำสั่งใน SPEC §9.6 (บันทึกค่าทั้ง 3 รอบ)
  6. CSV ของ EPI1 (ภาพรวมและรายละเอียด) และ AGED9 เปิดใน Excel ได้ภาษาไทยถูก
  7. ข้อที่ไม่ผ่านมี issue ติดตาม หรือ issue นี้ปิดเมื่อผ่านทุกข้อ หลังปิดใบนี้รัน `/retro` ของ Track J

---

## Track K: รายงานประชากร

- ไม่มี spec issue: เหตุผลอยู่ใน ADR-0016 ขอบเขตใน SPEC §2.8 แค็ตตาล็อกใน SPEC §5.6 สัญญาของหน้าใน SPEC §9.4.1 และสัญญาข้อมูลใน SCHEMA §7, §9, §11.5–11.6 · ไม่มีต้นแบบหน้าจอใหม่ ใช้กรอบหน้าและชิ้นส่วนร่วมของ V0.4.2 กับพีระมิดของหน้าแรก · ticket F65–F71 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ทุกใบเป็นงาน frontend และ prebuild ไม่แตะ GAS ชีต `/sync` และไฟล์ PA · ใบโค้ด (F66–F70) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ใบที่เปลี่ยน JavaScript ของหน้ารายงานหรือหน้าแรกวัด LCP บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 · ใบที่แก้ `dc:check` หรือ `dc:budget` ตรวจว่าคำอธิบายใน CODING_STANDARDS §5 ตรงกับที่ทำ
- ชั้นข้อมูลมีเทสต์ใน `src/lib/dc/population-report.test.ts` (SPEC §9.5) ด้วย fixture ที่ตัดจาก snapshot จริง · ค่าคาดหวังคัดลอกจาก SCHEMA §11.6 ไม่คำนวณซ้ำด้วยสูตรเดียวกับโค้ด (CODING_STANDARDS §5) · type เพิ่มทีละใบตามที่ใบนั้นใช้ (SCHEMA §9)
- ลำดับ: F65 → F66 → F67 → F68 → F69 → F70 → F71 ทีละใบ · F66 แยกกรอบหน้าก่อน (หน้าเว็บไม่เปลี่ยน) แล้ว F67 เป็นเส้นทางแรกตั้งแต่ข้อมูลถึงหน้า ใบหลังจากนั้นเพิ่มทีละระดับหรือทีละส่วน · `main` ขึ้นเว็บทุกครั้งที่ merge รายงานประชากรระหว่าง Track จึงมีแค่บางส่วนได้ แต่ต้องใช้งานได้และผ่าน `dc:check` · หลังปิด F71 รัน `/retro` ของ Track K
- CI รัน prebuild กับ GAS จริง: ตั้งแต่ F67 prebuild ตรวจแถวอายุและแถวหมู่บ้านกับแถวประชากรทุกปี (SCHEMA §7) ปี 2564–2568 ในชีต ณ 13 พ.ย. 2569 มีครบ ปีละ 10 · 10 · 94 แถว (ADR-0016)

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F65 | เอกสาร Track K: รายงานประชากรใน SPEC, SCHEMA และ FEATURES | — | #280 |
| F66 | แยกกรอบหน้ารายงานออกจาก HDC (หน้าเว็บไม่เปลี่ยน) | F65 | #281 |
| F67 | รายงานประชากร: เส้นทางแรก ทั้งอำเภอ | F66 | #282 |
| F68 | รายงานประชากร: ระดับตำบลและเปรียบเทียบหน่วยย่อย | F67 | #283 |
| F69 | รายงานประชากร: ระดับหมู่บ้าน | F68 | #284 |
| F70 | รายงานประชากร: โครงสร้างอายุ | F69 | #285 |
| F71 | ตรวจรับรายงานประชากรบนเว็บจริง | F70 | #286 |

ตัวเลขในเกณฑ์ตรวจรับมาจาก SCHEMA §11.6 (ไฟล์ของ stat.bora ปี 2564–2568 ตรวจ 13 พ.ย. 2569) ซึ่งเทสต์ใช้เป็นค่าคาดหวัง ส่วนการตรวจบนหน้าที่ build แล้วเทียบกับ `reports/population.json` ของ build นั้น

### F65 เอกสาร Track K

- **ทำ:** ใน branch `feat/F65-population-report-docs` นำสิ่งที่ทำไว้ระหว่าง grill (GLOSSARY "รายงาน", "ประชากรทะเบียนราษฎร", "รายงานประชากร" และ "ปีข้อมูล" กับ ADR-0016) เข้า branch แล้วแก้: SPEC §2.3, §2.8 (ขอบเขต), §3, §4 (route และเหตุผลที่เป็น segment คงที่), §5.4, §5.6, §6.1–6.2, §9.1–9.3, §9.4.1 (สัญญาของหน้า), §9.5, §9.6, D15 · SCHEMA §7, §9, §11.5–11.6 · ส่วนนี้ของ FEATURES และลบแนวโน้มประชากรหลายปีออกจาก "งานที่รอเฟส 2" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC, SCHEMA และ FEATURES ตรงกับ ADR-0016 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. ตัวเลขอ้างอิงใน SCHEMA §11.6 ระบุที่มา (ไฟล์ของ stat.bora หรือชีต ณ วันที่ตรวจ)
  3. FEATURES มีดัชนี F65–F71 พร้อมเลข issue และเกณฑ์ตรวจรับของ F66–F71
  4. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F66 แยกกรอบหน้ารายงานออกจาก HDC (หน้าเว็บไม่เปลี่ยน)

- **ทำ:** prefactor แบบ F51 ก่อนมีรายงานที่ไม่ได้มาจาก HDC: กรอบหน้าใน `src/app/(dc)/reports/[id]/page.tsx` ฝังของ HDC ไว้ (ป้าย `source_table` และ "HDC ไม่แสดงรายงานนี้แล้ว" ใน hero, บรรทัด "ข้อมูลจาก HDC Open Data", รหัสรายงาน ตารางต้นทาง และลิงก์ HDC กับ HDC Open Data ใน "เกี่ยวกับรายงานนี้") แยกเป็นชิ้นส่วนร่วมใน `src/components/dc/report/` ได้แก่ breadcrumb, hero และโครงของ "เกี่ยวกับรายงานนี้" (แหล่งข้อมูล วิธีคำนวณ ข้อจำกัด) ให้ส่วนของ HDC เป็นค่าที่รายงานส่งเข้ามา แล้ว `[id]/page.tsx` ประกอบจากชิ้นส่วนเหล่านั้น · รายงานประชากร (F67) จึงใช้กรอบเดียวกันได้โดยไม่ต้องคัดลอก (ชิ้นส่วนร่วมของหน้ารายงานอยู่ที่เดียว CODING_STANDARDS §4) · **หน้าเว็บไม่เปลี่ยน**
- **ขึ้นกับ:** F65
- **ตรวจรับ:**
  1. HTML ที่ build ได้ของทั้ง 21 หน้า `/reports/{id}` เหมือนบน `main` ทุกไบต์ (เทียบ `out/` ของสอง build จาก `public/data/` ชุดเดียวกัน) หรือบันทึกใน PR ว่าต่างตรงไหนและเพราะอะไร เช่น ชื่อไฟล์ chunk ที่เปลี่ยนเพราะโค้ดย้ายที่
  2. JavaScript ของ `/reports/{id}` ไม่โตเกินงบ (SPEC §9.6) และบันทึกค่าของ branch กับ `main` ใน PR · LCP ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` บนเครื่องช้ากว่า `main` ไม่เกิน 10%
  3. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F67 รายงานประชากร: เส้นทางแรก ทั้งอำเภอ

- **ทำ:** เส้นทางแรกของรายงานประชากรตั้งแต่ข้อมูลถึงหน้า (ADR-0016):
  - **prebuild** (`build-snapshot.mjs`): เขียน `reports/population.json` จากคำตอบเดียวกับ `population.json` ตาม SCHEMA §7 · ตรวจแถวอายุและแถวหมู่บ้านกับแถวประชากรทุกปี ไม่ตรงให้ exit 1 พร้อมปีและชีต · ปีที่ไม่มีแถวอายุหรือแถวหมู่บ้านผ่าน · ไม่มีปีเลยเขียน `{ "years": [] }` ไม่ล้ม · ตรวจขนาดตาม SPEC §6.1 · `population.json` ไม่เปลี่ยน
  - **ชั้นข้อมูล:** `population-report.ts` + เทสต์ (SPEC §9.5): `POPULATION_REPORT` (SPEC §5.6), `PopulationQuery` (`year`), ตัวเลขสรุปทั้งอำเภอพร้อมการเปลี่ยนแปลงจากปีก่อน และแนวโน้ม ตาม SCHEMA §11.5 · `types.ts` เพิ่ม type ที่ใบนี้ใช้ตาม SCHEMA §9
  - **`/reports`:** หมวด "ข้อมูลประชากร" หัวข้อ "ประชากรทะเบียนราษฎร" เป็นหมวดแรกทั้งในแถบซ้าย `<select>` และรายการ · `?main=population` และ `?cat=population` · ค้นด้วย "ประชากร", "ทะเบียนราษฎร", "หมู่บ้าน" หรือ "ผู้สูงอายุ" แล้วเจอ · `reports/population.json` ไม่มีปีแสดง "ยังไม่มีข้อมูล" (SPEC §9.3)
  - **หน้าแรก:** ส่วน "รายงานตามหัวข้อ" มีแถวของหัวข้อนี้เป็นแถวแรก (SPEC §9.2) ส่วนประชากรอื่นของหน้าแรกไม่เปลี่ยน
  - **`/reports/population`** (`src/app/(dc)/reports/population/page.tsx`, SPEC §4, §9.4.1): กรอบหน้าจาก F66 (breadcrumb รายงานสุขภาพ / ข้อมูลประชากร / ประชากรทะเบียนราษฎร และ hero) · ตัวกรองปีข้อมูล ("ณ 31 ธ.ค. {ปี}" ค่าเริ่มต้นปีล่าสุด, `?year=` ที่ไม่มีแสดง "ไม่มีข้อมูลปี … ในระบบ") · ตัวเลขสรุปทั้งอำเภอ (ประชากร ชาย หญิง บ้าน) พร้อมการเปลี่ยนแปลงจากปีก่อนเป็นจำนวนและร้อยละ · แนวโน้มรายปีของประชากรและบ้าน (เดสก์ท็อปกราฟเส้น มือถือรายการ) · เกี่ยวกับรายงานนี้ตาม SPEC §9.4.1 · ไม่มีรายงานที่เกี่ยวข้อง · ไม่มีข้อมูลประชากรเลยแสดงสถานะไม่มีข้อมูลและ build ไม่ล้ม
  - `/reports` และหน้าแรกรับรายงานที่ไม่ใช่ `DcReport` (ไม่มี `opendata_id`, `source_table`, `years`): ใบนี้ออกแบบรูปของรายการใน `LibraryList` และแถวหัวข้อของหน้าแรก แล้วแก้ SCHEMA §9 ใน PR เดียวกัน
  - `dc:check` เปิด `/reports/population` ที่ 5 ความกว้าง และนับลิงก์ของรายงานนี้ใน `out/reports.html` · `dc:budget` ตรวจงบ JavaScript ของหน้านี้ (SPEC §9.6) · ด่าน chunk ของ F52 ไม่ใช้กับหน้านี้ · แก้คำอธิบายใน CODING_STANDARDS §5 ให้ตรง ทั้งด่านหน้าเว็บและตาราง seam (`population-report.ts` และโมดูลรวมยอดที่แยกจาก `population.ts` ใช้ `node:test` ค่าคาดหวังจาก SCHEMA §11.6 แบบที่ F52 เพิ่ม `tables/`)
- **ขึ้นกับ:** F66
- **ตรวจรับ:**
  1. prebuild กับ stub server: แถวอายุหรือแถวหมู่บ้านของปีใดก็ได้ (ไม่ใช่แค่ปีล่าสุด) ที่ไม่ตรงแถวประชากรทำให้ exit 1 พร้อมปีและชีต และไม่เขียนไฟล์ใด · ปีที่ไม่มีแถวอายุหรือแถวหมู่บ้านผ่าน · ไม่มีปีเลยไม่ล้ม · `population.json` ของคำตอบเดิมเหมือนก่อนแก้ทุกไบต์
  2. `node:test` ของชั้นข้อมูลใช้ค่าคาดหวังจาก SCHEMA §11.6: ยอดรวมรายปี 2564–2568 (48,645 · 48,175 · 47,636 · 47,053 · 46,527) · ปี 2568 เปลี่ยนจากปีก่อน −526 คน (−1.12%) และบ้าน +158 (+0.79%) · ปี 2564 ไม่มีการเปลี่ยนแปลง (ไม่มีปีก่อน) · fixture ที่ตัดปี 2566 ออก: ปี 2567 ไม่มีการเปลี่ยนแปลงจากปีก่อน · `?year=2570` ได้ "ไม่มีข้อมูลปี 2570 ในระบบ"
  3. ขนาด `reports/population.json` อยู่ในงบของ SPEC §6.1 (ราว 256 KB ตาม SCHEMA §7) และบันทึกขนาดจริงใน PR
  4. บนหน้าที่ build แล้ว: `/reports` มีรายงานนี้เป็นหมวดแรกและค้นเจอทั้ง 4 คำ · หน้าแรกมีแถวหัวข้อนี้เป็นแถวแรก · `reports/population.json` ที่ไม่มีปี (วางทับใน `public/data/` แล้ว `npx next build`) → `/reports` แสดง "ยังไม่มีข้อมูล" หน้ารายงานแสดงสถานะไม่มีข้อมูล และ build ไม่ล้ม
  5. ไม่มี horizontal overflow ระดับหน้าที่ 5 ความกว้าง (`dc:check`)
  6. LCP ของ `/reports/population` และของหน้าแรกบนเครื่องตาม SPEC §9.6 (`/reports/population` ยังไม่มีบน `main` จึงเทียบกับ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` ของ `main`) และบันทึกค่ากลางใน PR
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F68 รายงานประชากร: ระดับตำบลและเปรียบเทียบหน่วยย่อย

- **ทำ:** (SPEC §9.4.1, SCHEMA §11.5)
  - **ตัวกรองพื้นที่:** ทั้งอำเภอ หรือหนึ่งใน 8 ตำบล (`?area=` รหัส 6 หลัก) ตัวเลขสรุปและแนวโน้มตามพื้นที่ที่เลือก · ตำบลมีบรรทัด "ร้อยละ x ของอำเภอ" ของปีที่เลือก · ยอดรายตำบลรวมข้ามสำนักทะเบียน
  - **เปรียบเทียบหน่วยย่อย:** ทั้งอำเภอได้ตำบล × ปี ตำบลได้หมู่บ้าน × ปี (หมู่ที่ + ชื่อ) · แท่งของปีที่เลือกคู่กับตาราง ที่มีคอลัมน์เปลี่ยนแปลงจากปีแรกถึงปีที่เลือก · เรียงตามรหัส ตามจำนวน หรือตามการเปลี่ยนแปลง ลำดับคงที่
  - **กติกาหมู่บ้านข้ามปี:** รหัส 8 หลัก ชื่อตามปีที่เลือก · ปีที่ไม่มีแถวแสดง "—" ไม่ใช่ 0 · การเปลี่ยนแปลงนับจากปีแรกที่หมู่นั้นมีแถว และมีหมายเหตุใต้ตารางเมื่อมีหมู่ที่ไม่ครบทุกปี · "ไม่ระบุหมู่" อยู่ท้าย ไม่มีแท่ง และไม่นับเป็นหมู่บ้าน
  - **CSV:** ตารางหน่วย × ปีที่แสดงอยู่ บรรทัดหัวมีชื่อรายงาน พื้นที่ ปีข้อมูล และแหล่งข้อมูล · BOM, CRLF และกันสูตรตามกติกาเดิม · ชื่อไฟล์ `SHDC-population-{ปีข้อมูล}-{รหัสพื้นที่}.csv` · ใช้ `csv.ts` ร่วมกับรายงานอื่น ไม่เขียนกติกาซ้ำ
- **ขึ้นกับ:** F67
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลใช้ค่าคาดหวังจาก SCHEMA §11.6: บ้านหนุน 7,399 คน (15.90% ของอำเภอ ปี 2568) และ 2564 → 2568 −478 (−6.07%) · ตำบล × ปีครบ 8 ตำบล 5 ปี · เรียงตามการเปลี่ยนแปลงแล้วลำดับคงที่ · บ้านกลางมี 12 หมู่ และ "ไม่ระบุหมู่" 14 คนเป็นแถวท้ายทุกการเรียง · fixture ที่ตัดแถวของหมู่หนึ่งออกบางปี: ปีนั้นได้ `null` ("—") การเปลี่ยนแปลงนับจากปีแรกที่มีแถว และ `partial` เป็นจริง
  2. เทสต์ CSV: บรรทัดหัว ชื่อไฟล์ (`SHDC-population-2568-5406.csv`, `SHDC-population-2568-540601.csv`) และการกันสูตร
  3. บนหน้าที่ build แล้ว: `?area=` ที่ไม่มีอยู่ได้ทั้งอำเภอโดยหน้าไม่พัง · ตารางเลื่อนแนวนอนภายในกรอบ และไม่มี horizontal overflow ระดับหน้า (`dc:check`)
  4. LCP ของ `/reports/population` บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ช้ากว่าไม่เกิน 10% และบันทึกใน PR
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F69 รายงานประชากร: ระดับหมู่บ้าน

- **ทำ:** (SPEC §9.4.1, SCHEMA §11.5)
  - **ตัวกรอง:** หลังเลือกตำบล มี `<select>` ช่องที่สองให้เลือกหมู่บ้านของตำบลนั้น ("หมู่ 4 ศรีมูลเรือง") · `?area=` รับรหัส 8 หลัก · "ไม่ระบุหมู่" เลือกไม่ได้
  - **ตัวเลขสรุปของหมู่:** ประชากร ชาย หญิง บ้าน พร้อมการเปลี่ยนแปลงจากปีก่อน และ "ร้อยละ x ของตำบล" · รวมข้ามสำนักทะเบียน
  - **แนวโน้มของหมู่:** รายปี ปีที่หมู่ไม่มีแถวไม่ลงจุด
  - **CSV:** แถวรายปีของหมู่ (ปี ชาย หญิง รวม บ้าน)
  - **สิ่งที่ไม่มีที่ระดับนี้:** ไม่มีส่วนเปรียบเทียบ (ไม่มีหน่วยย่อยกว่านี้) · มีข้อความบอกว่าไฟล์อายุของกรมการปกครองมีแค่ระดับตำบล จึงไม่มีโครงสร้างอายุของหมู่บ้าน
- **ขึ้นกับ:** F68
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลใช้ค่าคาดหวังจาก SCHEMA §11.6: หมู่ 4 ศรีมูลเรือง ปี 2568 1,031 คน 538 บ้าน (192 + 839 คนจากสองสำนักทะเบียน) 13.93% ของบ้านหนุน และเปลี่ยนจากปีก่อน −3 คน (−0.29%) · ยอดรายปี 2564–2568 (1,092 · 1,069 · 1,064 · 1,034 · 1,031) · ตัวเลือกหมู่บ้านของบ้านกลางมี 12 หมู่ ไม่มีไม่ระบุหมู่ · fixture ที่ตัดแถวของหมู่ออกปีหนึ่ง: แนวโน้มปีนั้นเป็น `null` และปีถัดไปไม่มีการเปลี่ยนแปลงจากปีก่อน
  2. `?area=` รหัส 8 หลักที่ไม่มีอยู่ (เช่น `54060199`) หรือเป็นของ "ไม่ระบุหมู่" (`54060200`) ได้ตำบลของรหัสนั้น · `99999999` ได้ทั้งอำเภอ · หน้าไม่พัง
  3. ชื่อหมู่บ้านที่ยาวที่สุด ("หมู่ 17 ห้วยหม้ายหล่ายห้วย") ไม่ล้นที่ 320px ทั้งใน `<select>` ตัวเลขสรุป และตารางของตำบล · ไม่มี horizontal overflow ระดับหน้า (`dc:check`)
  4. เทสต์ CSV ของหมู่: บรรทัดหัว แถวรายปี และชื่อไฟล์ `SHDC-population-2568-54060104.csv`
  5. LCP ของ `/reports/population` บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ช้ากว่าไม่เกิน 10% และบันทึกใน PR
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F70 รายงานประชากร: โครงสร้างอายุ

- **ทำ:** ส่วนโครงสร้างอายุและประชากรที่ไม่แยกอายุ ระดับอำเภอและตำบล (SPEC §9.4.1, SCHEMA §11.5):
  - พีระมิดของปีที่เลือก 17 ช่วงอายุ ตามรูปแบบของหน้าแรก พร้อมเส้นขอบของปีข้อมูลแรกที่มีแถวอายุซ้อน ให้เห็นการเปลี่ยนรูป · ใช้ `PopulationPyramid` ของหน้าแรกโดยขยาย ไม่คัดลอก
  - แนวโน้มร้อยละอายุ 60 ปีขึ้นไปรายปี ตัวหารเป็นผู้ที่แยกอายุได้ เหมือนหน้าแรก
  - ตาราง ช่วงอายุ × ปี
  - อัตราส่วนเพศ และร้อยละของวัยเด็ก (0–14) วัยทำงาน (15–59) และวัยสูงอายุ (60 ปีขึ้นไป) ของปีที่เลือก
  - ประชากรที่ไม่แยกอายุแยกตามประเภทของปีที่เลือก ไม่แสดงประเภทที่เป็น 0
  - CSV ระดับอำเภอและตำบลต่อตาราง ช่วงอายุ × ปี ไว้ท้ายตารางหน่วยย่อย
  - ปีที่ไม่มีแถวอายุบอกว่า "ไม่มีข้อมูลอายุของปีนี้" และไม่ลงจุดในแนวโน้ม · ระดับหมู่บ้านใช้ข้อความของ F69
- **ขึ้นกับ:** F69
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลใช้ค่าคาดหวังจาก SCHEMA §11.6: ปี 2568 ทั้งอำเภอ อายุ 60 ปีขึ้นไป 13,487 คน (29.09%) · ร้อยละรายปี 2564–2568 (24.31 · 25.44 · 26.56 · 27.92 · 29.09) · อัตราส่วนเพศ 2568 = 93.18 · วัยเด็ก วัยทำงาน วัยสูงอายุ 2568 = 11.06 · 59.85 · 29.09 · ช่วงอายุ 0–4 ปี 2564 = 1,679 และ 2568 = 1,328 · `first` เป็นปี 2564 · ประชากรที่ไม่แยกอายุ 165 คน (ไม่ใช่สัญชาติไทย 81 · ทะเบียนบ้านกลาง 75 · ระหว่างการย้าย 9 · เกิดปีจันทรคติ 0 ไม่แสดง)
  2. fixture ที่ไม่มีแถวอายุบางปี: ปีนั้นได้ `null` ในแนวโน้มและตาราง และเมื่อเป็นปีที่เลือก หน้าแสดง "ไม่มีข้อมูลอายุของปีนี้" ไม่ใช่ศูนย์ · fixture ที่ไม่มีแถวอายุปีแรก: `first` เป็นปีถัดไปที่มีแถว
  3. แถวช่วงอายุและกราฟเข้าถึงได้ตามกติกาของ SPEC §9.2 และ §9.4 (`<button>`, ชื่อสำหรับ screen reader, `role="img"` + `aria-label`, `<caption>`) · เส้นขอบปีแรกมีคำอธิบายเป็นข้อความ ไม่ใช้สีอย่างเดียว
  4. หน้าแรกไม่เปลี่ยน (ถ้าแก้ `PopulationPyramid`: ภาพหน้าจอส่วนโครงสร้างประชากรที่ 390 และ 1440px เหมือนก่อนแก้)
  5. ไม่มี horizontal overflow ระดับหน้าที่ 5 ความกว้าง (`dc:check`)
  6. LCP ของ `/reports/population` บนเครื่องเทียบกับ `main` ตาม SPEC §9.6 ช้ากว่าไม่เกิน 10% และบันทึกใน PR (ถ้าแก้ `PopulationPyramid` วัด `/` ด้วย)
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F71 ตรวจรับรายงานประชากรบนเว็บจริง

- **ทำ:** หลัง F70 ขึ้นเว็บ ตรวจรายงานประชากรบน https://songhealth-dc.pages.dev/reports/population แล้วบันทึกผลใน issue ตามวิธีใน `docs/agents/page-checks.md` (แบบ F47) · งานตรวจและบันทึก ไม่แก้โค้ด สิ่งที่ไม่ผ่านเปิดเป็น issue ใหม่
- **ขึ้นกับ:** F70
- **ตรวจรับ:**
  1. ระบุ build ที่ตรวจ (`meta.json.built_at` และ commit) และรอ check-run "Cloudflare Pages" ของ commit นั้นก่อนตรวจ
  2. ทุกปีที่อัปโหลด: ยอดทั้งอำเภอ ทั้ง 8 ตำบล และทุกหมู่บ้าน (คน บ้าน) ตรงกับ `stat_m` ของปีนั้นหลังรวมข้ามสำนักทะเบียน · พีระมิดและอายุ 60 ปีขึ้นไปตรงกับไฟล์อายุ · ตัวเลขของ SCHEMA §11.6 ตรงกับหน้า
  3. `/reports` มีรายงานนี้เป็นหมวดแรกและค้นเจอ · หน้าแรกมีแถวหัวข้อนี้ และส่วนประชากรอื่นของหน้าแรกยังเป็นปีล่าสุด
  4. ภาพหน้าจอที่ 320, 390, 768, 1440 และ 1920px ทั้งสามระดับพื้นที่ แนบใน issue · ไม่มี horizontal overflow ระดับหน้า
  5. CSV ทั้งสามระดับเปิดใน Excel ได้ภาษาไทยถูกต้อง
  6. LCP มือถือของ `/reports/population` และของหน้าแรกบนเว็บจริง < 2.5 วินาที ตามคำสั่งใน SPEC §9.6 (บันทึกค่าทั้ง 3 รอบ)
  7. ข้อที่ไม่ผ่านมี issue ติดตาม หรือ issue นี้ปิดเมื่อผ่านทุกข้อ · หลังปิดใบนี้รัน `/retro` ของ Track K

---

## Track L: มุมมองที่เพิ่มของหน้ารายงาน

- ไม่มี spec issue และไม่มี ADR (ทุกข้อย้อนกลับได้ง่าย): มาจาก grill 14 พ.ย. 2569 ที่ไล่ดูว่าหน้ารายงานแสดงข้อมูลที่มีครบทุกมุมมองหรือยัง · ขอบเขตใน SPEC §2.9 สัญญาของหน้าใน SPEC §9.4 (ข้อ "การเรียง", "การเปลี่ยนแปลงจากปีก่อน" และแถว `s_kpi_food`) ค่าอ้างอิงใน SCHEMA §4.6.5–4.6.6 type ใน SCHEMA §9 · คำศัพท์ใน GLOSSARY ("การเปลี่ยนแปลงจากปีก่อน", "จุดร้อยละ", "ร้อยละสอบถาม") · ไม่มีต้นแบบหน้าจอใหม่ ใช้ชิ้นส่วนร่วมของ V0.4.2 · ticket F72–F75 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ทุกใบเป็นงาน frontend ของ `/reports/{id}` ไม่แตะ prebuild, snapshot, GAS ชีต `/sync` และไฟล์ PA · ใบโค้ด (F73–F75) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ทุกใบโค้ดเปลี่ยน JavaScript ของหน้ารายงาน จึงวัด LCP บนเครื่องเทียบกับ `main` ตาม SPEC §9.6
- ชั้นข้อมูลมีเทสต์คู่กับไฟล์ใน `src/lib/dc/` (`tables/*.test.ts` หรือ `values.test.ts`, SPEC §9.5) ด้วย fixture ที่ตัดจาก snapshot 14 พ.ย. 2569 · ค่าคาดหวังคัดลอกจาก SCHEMA §4.6 ไม่คำนวณซ้ำด้วยสูตรเดียวกับโค้ด (CODING_STANDARDS §5) · type เพิ่มทีละใบตามที่ใบนั้นใช้ (SCHEMA §9)
- ลำดับ: F72 ก่อน แล้ว F73, F74 และ F75 ขึ้นกับ F72 อย่างเดียว ทำลำดับใดก็ได้ แต่ทีละใบ เพราะแก้ชิ้นส่วนร่วมของหน้ารายงานชุดเดียวกัน · `main` ขึ้นเว็บทุกครั้งที่ merge · ไม่มีใบตรวจบนเว็บจริงแยก (ต่างจาก F64, F71): หลังใบที่ merge สุดท้ายขึ้นเว็บ (รอ check-run "Cloudflare Pages" ของ commit นั้น) วัด LCP มือถือบนเว็บจริงตาม SPEC §9.6 ด้วย `npm run dc:lcp -- --live /reports/c88658f4d09acb8c76e6c06ffb58ebaf /reports/4164a7c49fcb2b8c3ccca67dcdf28bd0` ค่ากลาง < 2.5 วินาที และบันทึกผลใน issue ของใบนั้น ก่อนรัน `/retro` ของ Track L

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F72 | เอกสาร Track L: เรียงตารางเปรียบเทียบ การเปลี่ยนแปลงจากปีก่อน และร้อยละสอบถามใน SPEC, SCHEMA และ FEATURES | — | #300 |
| F73 | เรียงตารางเปรียบเทียบของหน้ารายงาน | F72 | #301 |
| F74 | การเปลี่ยนแปลงจากปีก่อนบนตัวเลขสรุป | F72 | #302 |
| F75 | ร้อยละสอบถามของรายงานนมแม่ (`s_kpi_food`) | F72 | #303 |

ตัวเลขในเกณฑ์ตรวจรับมาจาก snapshot 14 พ.ย. 2569 (SCHEMA §4.6.5–4.6.6) ซึ่งเทสต์ใช้เป็นค่าคาดหวัง ส่วนการตรวจบนหน้าที่ build แล้วเทียบกับ `reports/{id}.json` ของ build นั้น

### F72 เอกสาร Track L

- **ทำ:** ใน branch `feat/F72-track-l-docs` นำ GLOSSARY ที่แก้ไว้ระหว่าง grill ("การเปลี่ยนแปลงจากปีก่อน", "จุดร้อยละ", "ร้อยละสอบถาม") เข้า branch แล้วแก้: SPEC §2.9 (ขอบเขต), §9.4 (การเรียง การเปลี่ยนแปลงจากปีก่อน ร้อยละสอบถาม และ CSV) · SCHEMA §4.6.5–4.6.6 (ค่าอ้างอิง และ `total` แสดงเป็นร้อยละสอบถาม), §9 (`ReportSort`, `ReportChange`) · ส่วนนี้ของ FEATURES และ "งานที่รอเฟส 2" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC, SCHEMA และ FEATURES ตรงกับข้อตัดสินใจของ grill 14 พ.ย. 2569 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. FEATURES มีดัชนี F72–F75 พร้อมเลข issue และเกณฑ์ตรวจรับของ F73–F75
  3. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F73 เรียงตารางเปรียบเทียบของหน้ารายงาน

- **ทำ:** ผู้ใช้เรียงหน่วยในส่วนเปรียบเทียบได้ (SPEC §9.4 "การเรียง"):
  - **ชั้นข้อมูล:** ฟังก์ชันเรียงหน่วยตาม `ReportSort` (SCHEMA §9) ใน `src/lib/dc/` พร้อมเทสต์ ตามรหัสได้ลำดับเดิม ตามค่าจากมากไปน้อย ค่าว่างท้าย ค่าเท่ากันเรียงตามรหัส · แถวรวมไม่อยู่ในการเรียง · กติกาเดียวกับส่วนเปรียบเทียบของรายงานประชากร (SCHEMA §11.5)
  - **หน้า:** segmented control "เรียงราย{ตำบล|หน่วยบริการ}ตาม" ตัวเดียวเหนือแท่งและตารางของแต่ละส่วนเปรียบเทียบ ทั้งสองเรียงตามกัน · ร้อยละรายตำบลหรือรายหน่วยบริการของทุกหน้าตัวชี้วัด และวัคซีนรายการตอนเปิดดูรายละเอียด: รหัส / "ร้อยละ" · จำนวนรายด้านของ AGED9: รหัส / "จำนวน" · ฟันดีไม่มีผุ: รหัส / "ร้อยละฟันดีไม่มีผุ" · ตาราง "ภาพรวมการได้รับวัคซีน" ไม่เปลี่ยน
  - การเรียงคงอยู่เมื่อกด "แสดงผล" หรือเปิดรายการหรือด้านอื่น · ไม่อยู่ใน URL · CSV เรียงตามรหัสเหมือนเดิม
- **ขึ้นกับ:** F72
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูล: เรียงตามร้อยละจากมากไปน้อย ค่าว่างอยู่ท้าย ค่าเท่ากันเรียงตามรหัส · เรียงตามรหัสได้ลำดับเดิม
  2. บนหน้าที่ build แล้ว ทั้งสามแบบเรียงได้ แท่งกับตารางเรียงตรงกัน แถวรวมอยู่ล่างสุด · กด "แสดงผล" และเปิดรายการวัคซีนหรือด้านอื่นแล้วการเรียงยังอยู่ · CSV ของหน้าที่เรียงตามร้อยละยังเรียงตามรหัส · ตาราง "ภาพรวมการได้รับวัคซีน" คงลำดับตาม header
  3. control ใช้คีย์บอร์ดได้ บอกตัวที่เลือกด้วย `aria-pressed` เป้ากดสูงอย่างน้อย 44px
  4. ไม่มี horizontal overflow ระดับหน้าที่ 5 ความกว้าง (`dc:check`)
  5. JavaScript ของ `/reports/{id}` อยู่ในงบ (SPEC §9.6) · LCP ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` บนเครื่องช้ากว่า `main` ไม่เกิน 10% บันทึกใน PR
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F74 การเปลี่ยนแปลงจากปีก่อนบนตัวเลขสรุป

- **ทำ:** ตัวเลขสรุปบอกการเปลี่ยนแปลงจากปีก่อน (SPEC §9.4 "การเปลี่ยนแปลงจากปีก่อน", GLOSSARY):
  - **prefactor ก่อน:** ตัวจัดรูปแบบการเปลี่ยนแปลงของรายงานประชากร (`changeText`) เป็นชิ้นส่วนร่วมของหน้ารายงาน หน้ารายงานประชากรยังแสดงเหมือนเดิม
  - **ชั้นข้อมูล:** `ReportChange` (SCHEMA §9) ของตัวเลขสรุป: ปีงบประมาณ Y − 1 เท่านั้น พื้นที่ ช่วงเวลา และรายการเดียวกับตัวกรอง · null เมื่อปีก่อนไม่มี block, เมื่อผลงานทั้งอำเภอของปีก่อนว่างทั้งปี (ของรายการหรือช่วงเวลานั้น) หรือเมื่อปีที่เลือกไม่มีข้อมูล · `points` null เมื่อร้อยละของปีใดปีหนึ่งเป็น null
  - **หน้า:** บรรทัดเล็กใต้ค่าของเป้าหมายและผลงาน เช่น "−31 (−12.50%) จากปี 2567" และร้อยละ เช่น "+10.60 จุดร้อยละ จากปี 2567" · ช่องเกณฑ์ไม่มี · มีแค่เครื่องหมาย + หรือ − ไม่ใช้สี ไม่บอกว่าดีขึ้นหรือแย่ลง · ปีที่ผิดปกติแสดงตามข้อมูล
  - อยู่ในทุกหน้าที่มีตัวเลขสรุป รวมตอนเปิดดูรายละเอียดวัคซีนรายการ · ไม่มีในตาราง "ภาพรวมการได้รับวัคซีน" ตัวการ์ดของการ์ดคู่ รายละเอียดด้านของ AGED9 และฟันดีไม่มีผุ
- **ขึ้นกับ:** F72
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลด้วย fixture ที่ตัดจาก snapshot 14 พ.ย. 2569 ค่าคาดหวังจาก SCHEMA §4.6.5 (ปีที่ไม่มีบรรทัด: §4.6.1 และ §4.6.7): `s_epi_complete` อายุ 1 ปี ปี 2568 ทั้งอำเภอ (217/184 เทียบ 248/184 ของปี 2567) ได้เป้าหมาย −31 (−12.50%), ผลงาน 0 (0.00%), ร้อยละ +10.60 จุดร้อยละ · `s_aged9` ปี 2566 ไม่มีการเปลี่ยนแปลง (ปี 2565 ผลงานว่างทั้งอำเภอ) · `s_ht_screen_follow` ปี 2568 ไม่มีการเปลี่ยนแปลง (ไม่มีปี 2567) · ปี 2565 ไม่มีการเปลี่ยนแปลง (ไม่มีปีก่อนใน snapshot) · ค่าเดิมเป็น 0 ได้ร้อยละการเปลี่ยนแปลง null ("—")
  2. หน้ารายงานประชากรแสดงการเปลี่ยนแปลงเหมือนก่อนแก้ (เทสต์เดิมผ่าน)
  3. บนหน้าที่ build แล้ว บรรทัดขึ้นตามตัวกรอง (พื้นที่ ช่วงเวลา และรายการวัคซีนที่เปิด) และไม่มีบรรทัดในหน้าหรือส่วนที่ไม่มีตัวเลขสรุป
  4. ไม่มี horizontal overflow ระดับหน้าที่ 5 ความกว้าง (`dc:check`)
  5. JavaScript ของ `/reports/{id}` อยู่ในงบ (SPEC §9.6) · LCP ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` บนเครื่องช้ากว่า `main` ไม่เกิน 10% บันทึกใน PR
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F75 ร้อยละสอบถามของรายงานนมแม่ (`s_kpi_food`)

- **ทำ:** หน้านมแม่บอกร้อยละสอบถาม (GLOSSARY, SPEC §9.4 แถว `s_kpi_food`, SCHEMA §4.6.6):
  - **ชั้นข้อมูล:** `total` และ `target` ของพื้นที่ที่เลือกกับร้อยละสอบถาม `target` ÷ `total` × 100 รวมก่อนหาร · `total` เป็น 0 → ร้อยละ null · ปีที่ผลงานทั้งอำเภอว่างทั้งปีไม่มีค่านี้ · รายงานทันตกรรมที่ใช้หน้าเดียวกันไม่มีค่านี้
  - **หน้า:** แผงคู่กับแผง "ตอบว่ากินนมแม่อย่างเดียวตามเดือนอายุ": เด็กอายุครบ 6 เดือน, ถูกสอบถาม และร้อยละสอบถาม · ไม่มีเกณฑ์ ป้ายผ่านหรือไม่ผ่าน แนวโน้ม และการเปลี่ยนแปลงจากปีก่อน · `total` เป็น 0 → ร้อยละสอบถาม "—" จำนวนแสดงตามจริง
  - **CSV:** ตารางรายหน่วยเพิ่มคอลัมน์ "เด็กอายุครบ 6 เดือน" (`total`) และ "ร้อยละสอบถาม" ของแต่ละหน่วยและแถวรวม · CSV ของรายงานทันตกรรมไม่เปลี่ยน
- **ขึ้นกับ:** F72
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลด้วย fixture ที่ตัดจาก snapshot 14 พ.ย. 2569 ค่าคาดหวังจาก SCHEMA §4.6.6: ปี 2568 ทั้งอำเภอ เด็กอายุครบ 6 เดือน 208, ถูกสอบถาม 112, ร้อยละสอบถาม 53.85 · พื้นที่ที่ `total` เป็น 0 (ไม่มีใน snapshot จึงแก้ fixture) ได้ร้อยละ null ("—") · รายงานทันตกรรมไม่มีค่านี้
  2. บนหน้าที่ build แล้ว แผงขึ้นในหน้านมแม่ตามพื้นที่ที่เลือก ไม่ขึ้นในหน้าทันตกรรม · CSV ของหน้านมแม่มีสองคอลัมน์ใหม่ CSV ของหน้าทันตกรรมไม่เปลี่ยน
  3. ไม่มี horizontal overflow ระดับหน้าที่ 5 ความกว้าง (`dc:check`)
  4. JavaScript ของ `/reports/{id}` อยู่ในงบ (SPEC §9.6) · LCP ของ `/reports/4164a7c49fcb2b8c3ccca67dcdf28bd0` บนเครื่องช้ากว่า `main` ไม่เกิน 10% บันทึกใน PR
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

## Track M: งานดูแลระบบบนหน้า `/sync`

- ไม่มี spec issue และไม่มี ADR ใหม่: มาจาก grill 15 พ.ย. 2569 ซึ่งหยิบสองข้อจาก "งานที่รอเฟส 2" · ขอบเขตใน SPEC §2.10 สัญญาของหน้าใน SPEC §12.1 (การรีเฟรชแค็ตตาล็อกใน §5.3 และ §12.3) สัญญาของ GET ใหม่ใน SCHEMA §3.10 type ใน SCHEMA §9 · ผลทดสอบ CORS ใน ADR-0010 · คำศัพท์ใน GLOSSARY ("รีเฟรชแค็ตตาล็อก", "วันที่ข้อมูล") · ไม่มีต้นแบบหน้าจอ ส่วนใหม่ใช้รูปแบบเดียวกับส่วนอัปโหลดประชากร · ticket F76–F79 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) · ไม่แตะหน้าของ `(dc)`, snapshot และชีต จึงไม่วัด LCP · `src/app/sync/page.tsx` เป็นไฟล์ PA (CODING_STANDARDS §1) แก้ได้เฉพาะที่ SPEC §12.1 อนุญาต · ใบโค้ด (F77, F78) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` และแตะ `src/lib/dc/` จึงรัน `npm run dc:compare` ตามกติกา (ผลที่คาดคือทุกหน้ารายงานเหมือน `main`)
- ชั้นข้อมูลมีเทสต์คู่กับไฟล์ใน `src/lib/dc/` (SPEC §9.5, seam ใน CODING_STANDARDS §5) · component และหน้า `/sync` ไม่มีเทสต์อัตโนมัติ ตรวจด้วยมือผ่าน `npm run dc:sync-local` ซึ่งไม่แตะ GAS จริง · type เพิ่มทีละใบตามที่ใบนั้นใช้ (SCHEMA §9)
- ลำดับ: F76 ก่อน แล้ว F77 และ F78 ขึ้นกับ F76 อย่างเดียว ทำลำดับใดก็ได้ แต่ทีละใบ เพราะแก้ `src/app/sync/page.tsx` และ harness ของ `dc:sync-local` ชุดเดียวกัน · F79 ขึ้นกับ F77 และ F78 เป็นงานคน (`ready-for-human`) ทำผ่าน `/wizard` · `main` ขึ้นเว็บทุกครั้งที่ merge: ระหว่าง F77 merge ถึง F79 deploy GAS หน้า `/sync` บนเว็บจริงแสดง "โหลดวันที่ไม่ได้" ซึ่งเป็นทางที่ตั้งใจ และ sync ได้ตามปกติ · ปุ่มของ F78 ใช้ได้บนเว็บจริงทันทีที่ merge เพราะไม่ต้องแก้ GAS · หลังปิด F79 รัน `/retro` ของ Track M

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F76 | เอกสาร Track M: ปุ่มรีเฟรชแค็ตตาล็อกและวันที่ข้อมูลของปีที่เลือกบน `/sync` ใน SPEC, SCHEMA, ADR-0010 และ FEATURES | — | #311 |
| F77 | วันที่ข้อมูลของปีที่เลือกบน `/sync` | F76 | #312 |
| F78 | ปุ่มรีเฟรชแค็ตตาล็อกบน `/sync` | F76 | #313 |
| F79 | deploy GAS และตรวจรับ `/sync` บนเว็บจริง (คนทำ, `/wizard`) | F77, F78 | #314 |

### F76 เอกสาร Track M

- **ทำ:** ใน branch `feat/F76-track-m-docs` นำ GLOSSARY ที่แก้ไว้ระหว่าง grill ("รีเฟรชแค็ตตาล็อก", "วันที่ข้อมูล") เข้า branch แล้วแก้: SPEC §2.2 (ลบแถวปุ่มรีเฟรชแค็ตตาล็อก), §2.10 (ขอบเขต), §3, §4, §5.3, §8, §9.5, §12.1 (วันที่ข้อมูลของปีที่เลือก และส่วนแค็ตตาล็อก HDC), §12.3, §12.4, §14, D9 · SCHEMA §1, §2.4, §3 (ลำดับของ `doGet` และผู้ถือ lock), §3.10, §5, §9 · ADR-0010 ("ผลที่ตามมา": ผลทดสอบ CORS 15 พ.ย. 2569) · CODING_STANDARDS §2, §4 และ §5 (seam ของชั้นข้อมูลใหม่) · ส่วนนี้ของ FEATURES และ "งานที่รอเฟส 2" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC, SCHEMA, ADR-0010 และ FEATURES ตรงกับข้อตัดสินใจของ grill 15 พ.ย. 2569 ทุกข้อ ไม่ขัดกับ GLOSSARY
  2. FEATURES มีดัชนี F76–F79 พร้อมเลข issue และเกณฑ์ตรวจรับของ F77–F79 · สองข้อของ `/sync` ออกจาก "งานที่รอเฟส 2"
  3. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F77 วันที่ข้อมูลของปีที่เลือกบน `/sync`

- **ทำ:** ผู้ดูแลเลือกปีบนหน้า `/sync` แล้วเห็นวันที่ข้อมูลของแต่ละตารางในปีนั้น (SPEC §12.1 "วันที่ข้อมูลของปีที่เลือก"):
  - **GAS:** GET `?action=sync_status` ตาม SCHEMA §3.10 ใน `src/scripts/dc-storage.js` และทางแยกใน `doGet` ของ `รหัส.js` (SPEC §12.4) พร้อมเทสต์ใน `src/scripts/test/` · ใช้บนเว็บจริงได้หลัง deploy ใน F79
  - **ชั้นข้อมูล:** `src/lib/dc/sync-status.ts` พร้อมเทสต์ (SPEC §9.5) และ type `SyncStatusRow`, `GasSyncStatus` (SCHEMA §9)
  - **หน้า:** แหล่งของวันที่เปลี่ยนจาก `meta.lastUpdatedMap` เป็น GET นี้ ทุกปีรวมถึงปีปัจจุบัน เรียกตอน login และหลัง sync จบเท่านั้น · ข้อความและสีตาม SPEC §12.1 · ไม่แก้ส่วนอื่นของหน้า
  - **harness:** `dc:sync-local` seed `sync_status` ของตารางหนึ่งตัวสองปี (ปีปัจจุบันและปีย้อนหลังหนึ่งปี) ให้ดูการเปลี่ยนปีได้ทันที
- **ขึ้นกับ:** F76
- **ตรวจรับ:**
  1. เทสต์ GAS: GET คืนทุกแถวใน window ครบทุกคอลัมน์ และไม่คืนแถวนอก window · ยังไม่มีชีตได้ `rows: []` · ถือ lock ครั้งเดียวต่อคำขอ และได้ `Busy` เมื่อถือ lock ไม่ได้
  2. `node:test` ของชั้นข้อมูล: เลือกค่าตาม (ตาราง, ปี) · กรณีไม่มีแถว · สีตามอายุของปีปัจจุบัน (≤ 2 วัน, ≤ 7 วัน, เกินนั้น) กับสีเทาของปีย้อนหลัง · `date_com` ทั้ง 12 และ 14 หลัก
  3. บน `dc:sync-local`: เปลี่ยนปีแล้ววันที่เปลี่ยนตาม โดยไม่มีคำขอไป GAS ตอนเปลี่ยนปี (แท็บ Network) · ปีที่ไม่มีแถวแสดง "ไม่มีข้อมูลปีนี้ในชีต" · หลัง sync จบวันที่โหลดใหม่ · GAS ที่ไม่รู้จัก action นี้ทำให้วันที่แสดง "โหลดวันที่ไม่ได้" มีบรรทัด warn ใน console log และยัง sync ได้
  4. diff ของ `src/app/sync/page.tsx` อยู่ในขอบเขตที่ SPEC §12.1 อนุญาตเท่านั้น
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน · `npm run dc:compare` ไม่มีหน้ารายงานที่ต่างจาก `main`

### F78 ปุ่มรีเฟรชแค็ตตาล็อกบน `/sync`

- **ทำ:** ผู้ดูแลรีเฟรชแค็ตตาล็อกจากหน้า `/sync` ด้วยปุ่มเดียว ไม่ต้องรัน snippet แล้วสั่ง `hdc-catalog.js refresh` (SPEC §5.3, §12.1 "ส่วนแค็ตตาล็อก HDC"):
  - **ชั้นข้อมูล:** `src/lib/dc/catalog-refresh.ts` ที่รับ `fetch`, URL ของ GAS และตัวรอเข้ามา พร้อมเทสต์ด้วย stub (SPEC §9.5, CODING_STANDARDS §5) และ type ของผลรายหัวข้อกับผลสรุป (SCHEMA §9)
  - **component:** `src/components/dc/CatalogRefresh.tsx` วางใต้ console log และเหนือส่วนอัปโหลดประชากร · `src/app/sync/page.tsx` แก้แค่ import และวาง component
  - **harness:** `dc:sync-local` seed `hdc_topics` 2–3 หัวข้อจริงจากตารางของ SCHEMA §6 · ปุ่มเรียก API แค็ตตาล็อกของ MOPH จริงแบบ GET อ่านอย่างเดียว ส่วน `save_catalog` ลงที่ harness ในหน่วยความจำ
  - **GAS:** ไม่แก้และไม่ต้อง deploy เพราะ `?action=catalog` และ `save_catalog` มีอยู่แล้ว
- **ขึ้นกับ:** F76
- **ตรวจรับ:**
  1. `node:test` ของชั้นข้อมูลด้วย stub: ลำดับหัวข้อตาม `hdc_topics` · ได้ 429 หรือ 5xx แล้วลองใหม่จนสำเร็จ · หัวข้อที่ล้มครบทุกรอบหรือได้ array ว่างถูกข้ามพร้อมเหตุผล และไม่มี POST ของหัวข้อนั้น · error ของ `save_catalog` นับเป็นล้มพร้อมข้อความของ GAS · `?action=catalog` ล้มแล้วไม่มีคำขอไป MOPH · ผลสรุปตอนจบนับบันทึก ข้าม และล้มถูก
  2. บน `dc:sync-local` กดปุ่มแล้วหัวข้อที่ seed ไว้ถูกบันทึกใน `hdc_reports` ของ harness พร้อมผลรายหัวข้อและผลสรุป · ระหว่างรีเฟรชปิดเฉพาะปุ่มของตัวเอง ส่วน sync และอัปโหลดประชากรยังกดได้ · ไม่มีหน้ายืนยันและไม่มี POST `rebuild` · ถ้า API ไม่ยอมรับ CORS จากต้นทาง `http://localhost` ให้บันทึกใน PR พร้อมข้อความที่หน้าแสดง และย้ายข้อนี้ไปตรวจบนเว็บจริงใน F79
  3. diff ของ `src/app/sync/page.tsx` เป็นแค่ import และการวาง component
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน · `npm run dc:compare` ไม่มีหน้ารายงานที่ต่างจาก `main`

### F79 deploy GAS และตรวจรับ `/sync` บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** นำ GET `?action=sync_status` ของ F77 ขึ้น GAS จริง แล้วตรวจรับทั้งสองเรื่องของ Track M บน `/sync` ของเว็บจริง เป็นงานคนเพราะเขียนเข้า production ที่ใช้ร่วมกับ PA:
  - **deploy GAS:** ตาม `docs/agents/gas-deploy.md` ใน session ใหม่ จาก `main` หลัง F77 merge: `pa:snapshot` before → `npm run gas:sync` (redeploy deployment เดิม ห้ามสร้าง deployment ใหม่) → `pa:snapshot` after → `pa:compare`
  - **วันที่ข้อมูล:** login `/sync` บนเว็บจริงแล้วเปลี่ยนปี เทียบกับ `sync_status` ใน PA-Data ซึ่งอ่านด้วย Sheets MCP แบบอ่านอย่างเดียว
  - **ปุ่มรีเฟรชแค็ตตาล็อก:** ผู้ดูแลกดเองหนึ่งครั้ง ปุ่มไม่สั่ง rebuild จึงไม่มีอะไรเปลี่ยนบนเว็บจนกว่าจะ rebuild ครั้งถัดไป
- **ขึ้นกับ:** F77, F78
- **ตรวจรับ:**
  1. `pa:compare` exit 0 หรือทุกแถวที่ต่างอธิบายได้ตาม `gas-deploy.md` · บันทึกเลข version ใหม่และวิธี rollback ใน issue
  2. บนเว็บจริง วันที่ข้อมูลของอย่างน้อยสองปีตรงกับ `max_date_com` ใน `sync_status`
  3. บนเว็บจริง กดรีเฟรชแค็ตตาล็อกแล้วได้ผลรายหัวข้อและผลสรุป ทุกหัวข้อใน `hdc_topics` ถูกบันทึกหรือข้ามพร้อมเหตุผล · `hdc_topics.last_refreshed_at` เป็นวันที่กด · คอลัมน์ที่ผู้ดูแลกรอกใน `hdc_reports` (SPEC §5.3) เหมือนก่อนกด
  4. บันทึกผลทั้งหมดใน issue นี้ ก่อนรัน `/retro` ของ Track M

## Track N: PA render ตอน build และ PA ปีที่ปิดแล้ว

- ไม่มี spec issue: ข้อตัดสินใจของ grill 16 พ.ย. 2569 อยู่ใน ADR-0017 และ body ของ F80 (#319) ซึ่งหยิบข้อ "ย้าย PA มาอ่าน snapshot" จาก "งานที่รอเฟส 2" · ขอบเขตใน SPEC §2.11 ไฟล์และโครงหน้าใน SPEC §4 ("PA ตั้งแต่ Track N") snapshot ของ PA ใน SPEC §6 และ SCHEMA §7 ขั้นแช่แข็งปีใน SPEC §7 และ `docs/agents/gas-deploy.md` ("Changing `current_year`") งบ LCP ใน SPEC §9.6 สิ่งที่เปลี่ยนโดยตั้งใจใน SPEC §11 · คำศัพท์ใน GLOSSARY ("PA ปีที่ปิดแล้ว") · ไม่มีต้นแบบหน้าจอ ป้ายและแถวลิงก์ปีใช้สไตล์ของ PA ที่มีอยู่ · ticket F80–F86 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) ยกเว้นข้อนี้: แก้ไฟล์ PA ได้แค่ `src/app/pa/page.tsx` และ `src/lib/useKPIData.ts` (CODING_STANDARDS §1) ถ้าต้องแก้ component ของ PA หรือไฟล์ PA อื่นให้หยุดถาม · GAS ไม่แก้และไม่ deploy · ใบที่เปลี่ยน `/pa` ตรวจด้วย `pa:compare` ระหว่าง production กับ build ของ branch ด้วย snapshot วันเดียวกัน (`pa:snapshot` สองครั้ง ครั้งหนึ่ง `PA_URL` ชี้ไป build ในเครื่อง, `docs/agents/gas-deploy.md`) ผลที่คาดคือ "PA unchanged" · ใบโค้ด (F81–F85) ผ่านด่านเดิมทุกใบ: `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` · ไม่แตะ `src/lib/dc/` และ `src/components/dc/` จึงไม่ต้อง `dc:compare`
- ลำดับ: F80 ก่อน · F81 และ F82 ขึ้นกับ F80 อย่างเดียว ทำคู่ขนานได้เพราะคนละไฟล์ · F83 ขึ้นกับ F81 และ F82 · F84 ขึ้นกับ F80 อย่างเดียว · F85 ขึ้นกับ F83 · F86 ขึ้นกับ F83 และ F84 เป็นงานคน (`ready-for-human`) ทำผ่าน `/wizard` · `main` ขึ้นเว็บทุกครั้งที่ merge: F81 และ F82 ไม่เปลี่ยนหน้าเว็บ แต่ตั้งแต่ F82 build ล้มทั้งเว็บเมื่อดึง snapshot ของ PA ไม่ได้ (SPEC §6.2) · F83 เปลี่ยน `/pa` บนเว็บจริงทันทีที่ merge จึงเก็บภาพก่อนของ F86 ก่อน merge F83 · หลังปิด F85 และ F86 รัน `/retro` ของ Track N
- นอก Track: เปลี่ยนปีปัจจุบันเป็น 2570 และแช่แข็ง PA ปีที่ปิดแล้ว 2569 ([#326](https://github.com/9GotStory/pa-dashboard/issues/326), `ready-for-human`, ขึ้นกับ F80) รอข้อมูลปี 2570 บน HDC (ตรวจ 16 พ.ย. 2569 ยังไม่มี) ทำตามขั้นเปลี่ยนปีงบใน SPEC §7 และ `docs/agents/gas-deploy.md` "Changing `current_year`" ไม่ว่า F85 จะเสร็จหรือยัง ถ้าข้ามขั้นแช่แข็ง registry ของปี 2569 จะหายและสร้างคืนไม่ได้

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F80 | เอกสาร Track N: PA render ตอน build แล้วดึงสดต่อ และ PA ปีที่ปิดแล้ว ใน SPEC, SCHEMA, CODING_STANDARDS, ADR-0017 และ FEATURES | — | #319 |
| F81 | แยกการประมวลผลของ PA เป็นฟังก์ชันล้วน (หน้าเว็บไม่เปลี่ยน) | F80 | #320 |
| F82 | prebuild เขียน snapshot ของ PA | F80 | #321 |
| F83 | `/pa` render ตอน build แล้วดึง GAS สดต่อ | F81, F82 | #322 |
| F84 | `dc:lcp --live` วัด `/pa` ด้วย | F80 | #323 |
| F85 | PA ปีที่ปิดแล้ว: หน้า `/pa/{ปี}` และลิงก์ปีงบประมาณ | F83 | #324 |
| F86 | ตรวจรับ `/pa` บนเว็บจริง (คนทำ, `/wizard`) | F83, F84 | #325 |

### F80 เอกสาร Track N

- **ทำ:** ใน branch `feat/F80-track-n-docs` นำ GLOSSARY ("PA ปีที่ปิดแล้ว") และ ADR-0017 ที่เขียนไว้ระหว่าง grill เข้า branch แล้วแก้: SPEC §2.2 (ลบแถว "ย้าย PA มาอ่าน snapshot"), §2.11 (ขอบเขต), §3, §4 (route `/pa/[year]`, ไฟล์ของฟังก์ชันประมวลผล, โครงหน้า, `?cat=`), §6.1–6.2 (snapshot ของ PA), §7 (ขั้นแช่แข็งปี), §8, §9.6 (งบ LCP ของ `/pa`), §11, D16 · SCHEMA §7 (`pa.json` และไฟล์ปีที่ปิดแล้ว) · CODING_STANDARDS §1 (ข้อยกเว้นสองไฟล์ และเลิกใช้ `PA_DASHBOARD_CACHE_V4`), §5 (seam ของฟังก์ชันประมวลผลและของ prebuild ส่วน PA) · หมายเหตุใน ADR-0003 และ ADR-0006 · README (แถว `NEXT_PUBLIC_GAS_SCRIPT_URL`) · `docs/agents/gas-deploy.md` ("Changing `current_year`") · ส่วนนี้ของ FEATURES และ "งานที่รอเฟส 2" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด · GLOSSARY ไม่แก้นิยาม "PA" และ "snapshot" เพราะยังเป็นจริงจนกว่าโค้ดจะเปลี่ยน (F82 แก้ "snapshot" เมื่อมี `pa.json` F83 แก้ "PA")
- **ตรวจรับ:**
  1. SPEC, SCHEMA, CODING_STANDARDS, ADR และ FEATURES ตรงกับข้อตัดสินใจของ grill 16 พ.ย. 2569 (body ของ #319) ทุกข้อ ไม่ขัดกับ GLOSSARY และ ADR-0017
  2. FEATURES มีดัชนี F80–F86 พร้อมเลข issue และเกณฑ์ตรวจรับของ F81–F86 · #326 อ้างขั้นแช่แข็งปีใน SPEC §7
  3. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F81 แยกการประมวลผลของ PA เป็นฟังก์ชันล้วน (หน้าเว็บไม่เปลี่ยน)

- **ทำ:** prefactor ของ ADR-0017 พฤติกรรมของหน้า `/pa` ไม่เปลี่ยน:
  - **ฟังก์ชัน:** `src/lib/pa/process.ts` ตาม SPEC §4 ("ฟังก์ชันประมวลผล") รับ snapshot ของ PA ในรูปของ SCHEMA §7 แล้วคืน `KPISummary[]` ที่เรียงแล้ว, hospital map, tambon map และวันที่ข้อมูลที่จัดรูปแล้ว · ย้ายโค้ดจาก `useKPIData.ts` โดยผลไม่เปลี่ยน รวมคู่เดิม `kpi_master`, `kpi_epi` เมื่อไม่มี `meta.registry`
  - **hook:** ดึงเหมือนเดิม (`fetchWithRetry`, สองจังหวะ, abort) แล้วประกอบ response ทั้งห้าเป็นรูปของ SCHEMA §7 ส่งให้ฟังก์ชัน · localStorage `PA_DASHBOARD_CACHE_V4` ยังใช้จนถึง F83
  - **เทสต์:** `src/lib/pa/process.test.ts` กับ fixture ที่ตัดจาก response จริงใน `src/lib/pa/fixtures/` (seam ใน CODING_STANDARDS §5) · เพิ่ม glob ของ `src/lib/pa/` ใน `npm test` และ `!src/lib/pa/` ใน `.prettierignore` ให้ Prettier ตรวจไฟล์ใหม่
  - แก้ไฟล์ PA ได้เฉพาะ `src/lib/useKPIData.ts`
- **ขึ้นกับ:** F80
- **ตรวจรับ:**
  1. `node:test` ของฟังก์ชันอยู่ใน `npm test` และผ่าน ครอบคลุม registry ที่มีและไม่มี `meta.registry`, `target_months`, ตัวชี้วัดรายไตรมาสตาม `current_quarter`, `date_com` 12 และ 14 หลัก และการเรียงตามหมวด · ค่าคาดหวังมาจากชีตหรือจากหน้า production ไม่คำนวณซ้ำด้วยสูตรเดียวกับโค้ด
  2. `pa:compare` ระหว่าง production กับ build ของ branch ได้ "PA unchanged"
  3. diff ของไฟล์ PA มีแค่ `src/lib/useKPIData.ts`
  4. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F82 prebuild เขียน snapshot ของ PA

- **ทำ:** `src/scripts/build-snapshot.mjs` เขียน `public/data/pa.json` (SPEC §6.1–6.2, SCHEMA §7):
  - GET `BATCH_ALL`, `hospitals`, `tambon_master` แล้ว `?sheet={แท็บ}` ของทุกแท็บใน `meta.registry` เก็บ response แบบไม่แปลง · retry `Busy` และ error อื่นด้วยกติกาเดียวกับ `catalog`/`report`
  - ตรวจโครงตาม SCHEMA §7 ก่อนเขียน: ไม่มี `meta.registry` ล้ม ไม่ใช้คู่เดิมแทน (SPEC §6.2) · ไม่ผ่านหรือเกินงบขนาด build ล้มพร้อมข้อความบอกวิธีแก้ และไม่เขียนไฟล์ใดครึ่งเดียว
  - หน้า `/pa` ยังไม่ใช้ไฟล์นี้ (F83) · ไม่แก้ GAS และไม่แก้ไฟล์ PA
  - GLOSSARY: เพิ่ม `pa.json` ในนิยาม "snapshot"
- **ขึ้นกับ:** F80
- **ตรวจรับ:**
  1. เทสต์ของ prebuild กับ stub HTTP server (CODING_STANDARDS §5): สำเร็จ (ไฟล์มี response ทั้งห้าในรูปของ SCHEMA §7 และ `registry` ตาม `meta.registry`), `Busy` แล้วสำเร็จ, `Busy` ตลอด, error, `BATCH_ALL` ไม่มี `meta.registry`, แท็บ registry ไม่ใช่ array, ไฟล์เกินงบ · ทุกกรณีที่ล้มไม่มี `pa.json` ค้าง
  2. `npm run snapshot` กับ GAS จริง (GET อย่างเดียว) ได้ `pa.json` ที่มี response ทั้งห้า ขนาดอยู่ในงบของ SPEC §6.1 บันทึกขนาดใน PR
  3. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F83 `/pa` render ตอน build แล้วดึง GAS สดต่อ

- **ทำ:** ผู้ชมเปิด `/pa` แล้วเห็นตัวเลขทันทีจาก HTML แบบเดียวกับหน้า Data Center แล้วตัวเลขอัปเดตเป็นข้อมูลสดเมื่อได้มา (SPEC §4 "PA ตั้งแต่ Track N", §11):
  - **ตอน build:** `page.tsx` อ่าน `pa.json` ผ่าน `src/lib/pa/snapshot.ts` เรียกฟังก์ชันประมวลผล (F81) แล้วส่งผลรวมแถวดิบที่ modal ใช้เป็น props ให้ส่วน client ของหน้า (เนื้อหาเดิมของ `page.tsx` ในไฟล์ใหม่ใน `src/app/pa/`)
  - **hook:** เริ่มจากผลของ build แทนหน้า skeleton และ localStorage แล้วดึง GAS สดในพื้นหลังผ่านฟังก์ชันเดียวกันและแทนที่เงียบ ๆ · GAS ล้มแล้วแสดงข้อมูลของ build ต่อ ไม่แสดง error · เลิกอ่านและเขียน `PA_DASHBOARD_CACHE_V4`
  - **`?cat=`:** อ่านหลัง hydrate ไม่ใช้ `<Suspense>` + `useSearchParams`
  - **Prettier:** ไฟล์ใหม่ใน `src/app/pa/` ที่รับเนื้อหาเดิมของ `page.tsx` ไม่อยู่ใน `.prettierignore` จึงถูกตรวจ format ด้วย (CODING_STANDARDS §5) diff ของการย้ายจึงมี format ที่เปลี่ยนปนอยู่ บอกไว้ใน PR
  - **เอกสาร:** GLOSSARY แก้นิยาม "PA" (ไม่ได้เรียก GAS สดตอนโหลดแรกแล้ว และแก้ได้สองไฟล์ตาม ADR-0017) · README แก้บรรทัด "ข้อมูลที่หน้าเว็บอ่าน" และแผนภาพที่บอกว่า PA เรียก GAS ทุกครั้งที่เปิดหน้า
  - แก้ไฟล์ PA ได้เฉพาะ `src/app/pa/page.tsx` และ `src/lib/useKPIData.ts` ถ้าต้องแก้ component ของ PA ให้หยุดถาม
- **ขึ้นกับ:** F81, F82
- **ตรวจรับ:**
  1. HTML ของ `/pa` ใน `out/` มีตัวเลขของตัวชี้วัดตั้งแต่ก่อนรัน JavaScript และไม่มี hydration error ใน console ทั้งที่มีและไม่มี `?cat=`
  2. บล็อก `script.google.com` แล้วเปิด `/pa`: ตัวเลขของ build ยังแสดงอยู่ ไม่มีข้อความ error · ไม่บล็อก: มีคำขอไป GAS หลังหน้าแสดงแล้ว และตัวเลขเปลี่ยนเป็นข้อมูลสดได้ (ตรวจด้วย `pa.json` บนเครื่องที่แก้ตัวเลขหนึ่งช่องแล้ว `npx next build`)
  3. ไม่มีการอ่านหรือเขียน localStorage คีย์ `PA_DASHBOARD_CACHE_V4`
  4. `/pa?cat=สร้างเสริมภูมิคุ้มกันโรค` จบที่แท็บนั้น
  5. `pa:compare` ระหว่าง production กับ build ของ branch ด้วย snapshot วันเดียวกันได้ "PA unchanged"
  6. `npm run dc:lcp -- /pa`: ค่ากลางของ branch น้อยกว่าของ `main` (SPEC §9.6) และ element ของ LCP ไม่เลื่อนไปตอนข้อมูลสดมาถึง บันทึกตัวเลขใน PR
  7. diff ของไฟล์ PA อยู่แค่สองไฟล์ที่ ADR-0017 อนุญาต (รวมไฟล์ใหม่ใน `src/app/pa/` ที่รับเนื้อหาเดิมของ `page.tsx`)
  8. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F84 `dc:lcp --live` วัด `/pa` ด้วย

- **ทำ:** `npm run dc:lcp -- --live` ที่ไม่ระบุหน้าวัด `/` และ `/pa` ด้วยงบ < 2.5 วินาทีเดียวกัน (SPEC §9.6) เพื่อให้ F86 ตรวจรับ `/pa` บนเว็บจริงได้ด้วยคำสั่งเดียว · เปลี่ยนเฉพาะโหมด `--live` โหมดเทียบ build กับ `main` คงเดิม · แก้ CODING_STANDARDS §5 แถว `dc-lcp.mjs` และ `docs/agents/page-checks.md` ให้ตรงกับที่ทำ
- **ขึ้นกับ:** F80
- **ตรวจรับ:**
  1. เทสต์ของฟังก์ชันที่ export (`roundOrder`, `overLiveBudget`) ครอบคลุม `/pa` ในลำดับหน้าและงบ
  2. รัน `npm run dc:lcp -- --live` แล้วได้ผลของ `/` และ `/pa` ในตาราง · ถ้า `/pa` ยังเกินงบเพราะ F83 ยังไม่ขึ้นเว็บ บันทึกตัวเลขใน PR เป็นค่าก่อนหน้า
  3. `npm run lint` และ `npm test` ผ่าน

### F85 PA ปีที่ปิดแล้ว: หน้า `/pa/{ปี}` และลิงก์ปีงบประมาณ

- **ทำ:** ผู้ชมเปิดผลงาน PA ของปีที่ปิดแล้วได้ที่ `/pa/{ปี}` และสลับปีได้จากหัวหน้า PA (SPEC §4 "ปีที่ปิดแล้ว", SCHEMA §7, GLOSSARY "PA ปีที่ปิดแล้ว"):
  - **route:** `src/app/pa/[year]/page.tsx` build หนึ่งหน้าต่อไฟล์ใน `data/pa-years/` ผ่านฟังก์ชันประมวลผลเดียวกับ `/pa` ไม่ดึง GAS · `dynamicParams = false` · ชื่อไฟล์ไม่ตรง `BATCH_ALL.meta.current_year` ในไฟล์ build ล้มพร้อมชื่อไฟล์
  - **หน้า:** เหมือน `/pa` เพิ่มป้ายบอกว่าเป็นผลงานปีงบประมาณนั้นที่ปิดแล้ว พร้อมวันที่ข้อมูล · แถวลิงก์ปีงบประมาณที่หัวหน้า PA ทั้ง `/pa` และ `/pa/{ปี}` ตามกฎใน SPEC §4 · `?cat=` ใช้ได้ทุกปี
  - **fixture:** ยังไม่มีไฟล์ของปีจริงจนกว่าจะแช่แข็งปี 2569 (#326) ใบนี้ตรวจด้วย `pa.json` ของวันที่ทำ ที่เปลี่ยน `BATCH_ALL.meta.current_year` เป็นปีก่อนปีปัจจุบันและตั้งชื่อไฟล์ตามนั้น (ปีที่ปิดแล้วที่เท่าปีปัจจุบันไม่อยู่ในแถวลิงก์ SPEC §4) วางใน `data/pa-years/` บนเครื่องเท่านั้น ไม่ commit (SCHEMA §7)
  - แก้ไฟล์ PA ได้เฉพาะ `src/app/pa/page.tsx` และ `src/lib/useKPIData.ts` ถ้าต้องแก้ component ของ PA ให้หยุดถาม
- **ขึ้นกับ:** F83
- **ตรวจรับ:**
  1. ไม่มีไฟล์ปีที่ปิดแล้ว: build ผ่าน (`out/` ไม่มี `/pa/_` SPEC §4) ไม่มีแถวลิงก์ปี และ `pa:compare` ระหว่าง production กับ build ของ branch ได้ "PA unchanged"
  2. มีไฟล์ fixture หนึ่งปี: `/pa/{ปี}` แสดงตัวเลขจาก HTML ไม่มีคำขอไป `script.google.com` มีป้ายปีที่ปิดแล้วพร้อมวันที่ข้อมูล และลิงก์ปีไปมาได้ทั้งสองทาง · `/pa/{ปี}?cat=สร้างเสริมภูมิคุ้มกันโรค` จบที่แท็บนั้น · ปีอื่นเป็น 404 · ไฟล์ที่ชื่อไม่ตรงปีในไฟล์ทำให้ build ล้มพร้อมชื่อไฟล์
  3. `pa:compare` ระหว่าง `/pa` ของ build ที่มี fixture กับ `/pa/{ปี}`: ทุกช่องของตัวชี้วัดตรงกันทั้งสองแท็บ ข้อความที่ต่างมาจากป้ายเท่านั้น อธิบายใน PR (`pa:compare` exit 1 เพราะบรรทัดข้อความเลื่อน `docs/agents/gas-deploy.md` "Changing `current_year`")
  4. diff ของไฟล์ PA อยู่แค่สองไฟล์ที่ ADR-0017 อนุญาต (รวมไฟล์ใหม่ใน `src/app/pa/` ของ F83)
  5. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F86 ตรวจรับ `/pa` บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** ตรวจรับ `/pa` ที่ render ตอน build บนเว็บจริง หลัง F83 merge (merge แล้วขึ้นเว็บเอง) และ F84 merge · เป็นงานคนเพราะวัดและเทียบกับ production:
  - ก่อน merge F83: `pa:snapshot` ของ production เก็บไว้เป็นภาพก่อน
  - หลังเว็บ build เสร็จ (รอ check-run "Cloudflare Pages" ของ commit นั้น): `pa:snapshot` อีกครั้ง แล้ว `pa:compare` · ถ้ามี sync เกิดระหว่างสองภาพ `pa:compare` ไม่นับแถวที่ต่างแค่ `date_com` ที่ใหม่ขึ้น (`docs/agents/gas-deploy.md`)
  - `npm run dc:lcp -- --live` ดูผลของ `/pa`
  - เปิด `/pa` บนมือถือจริงหนึ่งครั้ง ดูว่าตัวเลขขึ้นทันทีและไม่มีหน้า skeleton
- **ขึ้นกับ:** F83, F84
- **ตรวจรับ:**
  1. `pa:compare` exit 0 หรือทุกแถวที่ต่างอธิบายได้
  2. LCP ของ `/pa` บนเว็บจริง < 2.5 วินาที (SPEC §9.6) ถ้าไม่ผ่าน บันทึกตัวเลขและสาเหตุแล้วเปิด issue ตาม
  3. บันทึกผลทั้งหมดใน issue นี้ ก่อนรัน `/retro` ของ Track N (หลัง F85 ปิดด้วย)

## Track O: motion การบอกสถานะ การลดความรกของหน้ารายงาน และ PA ใต้กรอบของ Data Center

- ไม่มี spec issue: ข้อตัดสินใจของ grill 23 พ.ย. 2569 อยู่ใน ADR-0018 (motion และงบ JavaScript), ADR-0019 (PA) และ body ของ F87 (#352) · ขอบเขตใน SPEC §2.12 · สัญญาใน SPEC §9.1 (ขนาดตัวอักษร, motion, สถานะของ control, การบอกสถานะ, PA ใต้ Masthead), §9.4 และ §9.4.1 (การลดความรก), §9.6 (งบของ Track O, LCP ของ Track O), §11 (สิ่งที่ Track O เปลี่ยนโดยตั้งใจ), §12.1 (การบอกสถานะของส่วนอัปโหลดประชากรและปุ่มรีเฟรชแค็ตตาล็อกบน `/sync`) · กติกาโค้ดใน CODING_STANDARDS §1 (ข้อยกเว้นของ ADR-0019) และ §4 (motion) · คำศัพท์ใน GLOSSARY ("ผู้ชม", แถว "PA") · ไม่มีต้นแบบหน้าจอใหม่ V7.6, V1.4 และ V0.4.2 ยังเป็นแบบอ้างอิง Track O เป็นชั้นขัดเกลาบนแบบเหล่านั้น · ticket F87–F99 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) และเพิ่มข้อเหล่านี้:
  - **ด่าน:** ใบโค้ด (F88–F98) ผ่าน `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ทุกใบ · ใบที่แตะ `src/components/dc/` หรือ `src/lib/dc/` รัน `npm run dc:compare` ก่อน `code-review` ผลที่คาดของแต่ละใบอยู่ในเกณฑ์ของใบนั้น · ใบที่เปลี่ยนสิ่งที่ `dc:check` หรือ `dc:budget` ตรวจ แก้ CODING_STANDARDS §5 แถว "หน้าเว็บ" และ `docs/agents/page-checks.md` ให้ตรงกับที่ทำ
  - **LCP:** ตาม SPEC §9.6 "LCP ของ Track O" · ใบที่แตะ `/pa` วัด `npm run dc:lcp -- /pa` ทุกใบ
  - **ตรวจรับหน้าตา:** PR ไม่มี preview ของ Cloudflare Pages จึงทุกใบที่เปลี่ยนหน้าตาแนบภาพก่อนและหลังที่ 1280px กับ 390px ใน PR · ใบที่มี motion (F90–F94) ผู้ใช้เปิด build บนเครื่อง (`npx serve@latest out`) ดูก่อนสั่ง merge · การตรวจลดการเคลื่อนไหวใช้ Playwright ที่ตั้ง `prefers-reduced-motion: reduce`
  - **ไฟล์ frozen:** F95 และ F96 แก้เฉพาะไฟล์ที่ไม่ frozen · F97 ไม่แก้ไฟล์ component ของ PA · F98 แก้ไฟล์ component ของ PA ได้เฉพาะ class ของสีและ transition (CODING_STANDARDS §1) · ทุกใบที่แตะ `/pa` ได้ "PA unchanged" จาก `pa:compare` ระหว่าง production กับ build ของ branch ด้วย snapshot วันเดียวกัน (`docs/agents/gas-deploy.md`)
  - **หยุดถาม:** F90 ถ้า Next.js แยกชุด feature ของ Motion ออกจาก JavaScript ที่ HTML โหลดไม่ได้ (ไม่ขยายงบเอง ADR-0018) · F98 ถ้าการเปลี่ยนสีต้องแก้ class อื่นนอกจากสีและ transition
  - GAS ชีต และ snapshot ไม่แก้ ไม่ deploy GAS
- ลำดับ: F87 ก่อน · F88 แล้ว F89 (ลดความรก แล้วตัวอักษร เพราะ F89 วัดข้อความที่ F88 ตัดแล้ว) · F90 ขึ้นกับ F87 (ฐานของ Motion) · F91 ขึ้นกับ F90 · F92 ขึ้นกับ F88 และ F90 · F93 และ F94 ขึ้นกับ F90 · F95 ขึ้นกับ F90 · F96 ขึ้นกับ F87 อย่างเดียว · F97 ขึ้นกับ F92, F93 และ F95 (Masthead และ Footer นิ่งแล้ว) · F98 ขึ้นกับ F97 · F99 เป็นงานคน (`ready-for-human`) ทำผ่าน `/wizard` หลังทุกใบ merge · ใบที่แตะไฟล์ชุดเดียวกันทำทีละใบ (F88, F89, F91, F92 แตะชิ้นส่วนร่วมของหน้ารายงาน) · `main` ขึ้นเว็บทุกครั้งที่ merge แต่ละใบจึงต้องสมบูรณ์ในตัว · F97 เปลี่ยน `/pa` บนเว็บจริงทันทีที่ merge จึงเก็บ `pa:snapshot` ของ production ไว้เป็นภาพก่อนของ F99 ก่อน merge F97 · F94 ปิดโดยไม่ทำ: ผู้ใช้ตัดออก 24 พ.ย. 2569 (SPEC §9.1) · หลังปิด F99 รัน `/retro` ของ Track O

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F87 | เอกสาร Track O: motion การบอกสถานะ การลดความรกของหน้ารายงาน และ PA ใต้กรอบของ Data Center ใน SPEC, CODING_STANDARDS, ADR-0018, ADR-0019 และ FEATURES | — | #352 |
| F88 | ลดความรกของหน้ารายงานและรายงานประชากร | F87 | #353 |
| F89 | ขนาดตัวอักษรขั้นต่ำ 12px ของ Data Center | F88 | #354 |
| F90 | ฐานของ Motion และสถานะ hover กับกดของ control ร่วม | F87 | #355 |
| F91 | หน้ารายงานตอบการกด: แสดงผล ดาวน์โหลด CSV และตอนรอโหลด | F90 | #356 |
| F92 | แท่งกราฟและส่วนที่พับได้ของหน้ารายงานเคลื่อนไหว | F88, F90 | #357 |
| F93 | หน้าแรกบอกสิ่งที่เปลี่ยนเมื่อเลือกตำบล | F90 | #358 |
| F94 | เส้นของภาพใน Hero วาดหนึ่งครั้ง | F90 | #359 |
| F95 | เก็บรายละเอียดของ Data Center: เป้ากด สถานะ และตัวอักษร | F90 | #360 |
| F96 | การบอกสถานะของส่วนอัปโหลดประชากรและปุ่มรีเฟรชแค็ตตาล็อกบน `/sync` | F87 | #361 |
| F97 | PA อยู่ใต้ Masthead และ Footer | F92, F93, F95 | #362 |
| F98 | สีของ PA เป็นโทน Data Center | F97 | #363 |
| F99 | ตรวจรับ Track O บนเว็บจริง (คนทำ, `/wizard`) | F89, F91, F92, F93, F94, F95, F96, F98 | #364 |

### F87 เอกสาร Track O

- **ทำ:** ใน branch `feat/F87-track-o-docs` นำ ADR-0018, ADR-0019 และ GLOSSARY ("ผู้ชม" และแถว "PA") ที่เขียนไว้ระหว่าง grill เข้า branch แล้วแก้: SPEC §2.12 (ขอบเขต), §4 (PA ใต้ Masthead), §9.1, §9.4, §9.4.1, §9.6, §11, §12.1, D17, D18 · CODING_STANDARDS §1 (ข้อยกเว้นของ ADR-0019) และ §4 (แพ็กเกจ `motion` และกติกาการใช้) · หมายเหตุใน ADR-0012, ADR-0013, ADR-0015 และ ADR-0017 · ส่วนนี้ของ FEATURES · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC, CODING_STANDARDS, ADR และ FEATURES ตรงกับข้อตัดสินใจของ grill 23 พ.ย. 2569 (body ของ #352) ทุกข้อ ไม่ขัดกับ GLOSSARY, ADR-0018 และ ADR-0019
  2. FEATURES มีดัชนี F87–F99 พร้อมเลข issue และเกณฑ์ตรวจรับของ F88–F99
  3. `npm run lint` ผ่าน (ไม่มีวลีที่ GLOSSARY ให้เลี่ยงในบรรทัดที่เพิ่ม) และ PR merge แล้ว

### F88 ลดความรกของหน้ารายงานและรายงานประชากร

- **ทำ:** ผู้ชมที่เปิดหน้ารายงานอ่านชื่อรายงานและผลได้โดยไม่ต้องผ่านรหัสและข้อความซ้ำ ตาม SPEC §9.4 "การลดความรก" และ §9.4.1 · ใช้กับหน้ารายงานทุกแบบและรายงานประชากร เพราะใช้ชิ้นส่วนร่วมชุดเดียวกัน (`ReportHero`, `ReportAbout` ใน `src/components/dc/report/`):
  - **ส่วนหัว:** ไม่มีป้าย `source_table` และชื่อหัวข้อเหนือชื่อรายงาน ใต้ชื่อรายงานเหลือที่มาของข้อมูล หมวด หัวข้อ และกลุ่มอยู่ใน breadcrumb ที่เดียว
  - **"เกี่ยวกับรายงานนี้":** เห็นตลอดคือที่มาพร้อมลิงก์ วันที่ข้อมูลล่าสุด และปีที่มีในระบบ · วิธีคำนวณ ข้อจำกัด และรหัสอ้างอิงพับไว้ กดจึงกาง · กางเองตอนพิมพ์ · ใบนี้ยังไม่ใส่ animation (F92)
  - **ประโยคกำกับใต้หัวข้อ:** ตัดประโยคที่บอกสิ่งที่เห็นอยู่แล้ว คงประโยคที่บอกการกระทำซึ่งมองไม่ออกจากหน้าจอ
  - **รายงานที่เกี่ยวข้อง:** การ์ดไม่แสดงรหัสตารางต้นทาง
  - ตาราง ตัวเลข ตัวกรอง และ CSV คงเดิม
- **ขึ้นกับ:** F87
- **ตรวจรับ:**
  1. หน้ารายงานทุกแบบและรายงานประชากรตรงกับสี่ข้อข้างบน ที่ 320px, 390px และ 1280px
  2. ส่วนที่พับใช้ได้ด้วยคีย์บอร์ด บอกสถานะกางหรือหุบแก่ screen reader เปิดอ่านได้แม้ปิด JavaScript และกางครบในหน้าพิมพ์
  3. `dc:compare` ทุกหน้ารายงาน: CSV เหมือน `main` ทุกหน้า ส่วนข้อความและ HTML ต่างเฉพาะจุดที่ใบนี้ขอ PR ระบุทุกหน้าที่ไม่ `same`
  4. PR ระบุประโยคกำกับทุกประโยคว่าตัดหรือคง พร้อมเหตุผลของประโยคที่คง
  5. `npm run dc:lcp` ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` และ `/reports/population` ช้ากว่า `main` ไม่เกิน 10% (SPEC §9.6)
  6. PR มีภาพก่อนและหลังที่ 1280px กับ 390px ของหน้า EPI หน้ารายงานอีกหนึ่งแบบ และรายงานประชากร
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F89 ขนาดตัวอักษรขั้นต่ำ 12px ของ Data Center

- **ทำ:** ผู้ชมอ่านข้อความบนทุกหน้าของ Data Center ได้โดยไม่ต้องเพ่ง: ไม่มีตัวอักษรเล็กกว่า 12px และข้อความอธิบายเป็น 14px ตามนิยามใน SPEC §9.1 "ขนาดตัวอักษร" · ตัวเลขในตารางขนาดเดิม · ฟอนต์และสีไม่เปลี่ยน · ครอบหน้าแรก `/reports` หน้ารายงานทุกแบบ และรายงานประชากร · ข้อความของ Leaflet บนแผนที่ไม่นับ
  - **ด่าน:** กฎใหม่ใน `dc:check` ล้มเมื่อหน้าของ Data Center มีข้อความของเว็บที่แสดงเล็กกว่า 12px (นับข้อความใน SVG หลังย่อตาม `viewBox`) ที่ความกว้างที่ `dc:check` เปิด พร้อมชื่อหน้า ความกว้าง และข้อความ · อธิบายกฎไว้ที่ฟังก์ชันของมันและแก้ CODING_STANDARDS §5
  - ถ้าป้ายใน SVG ของกราฟใดขยายเป็น 12px ไม่ได้โดยไม่เปลี่ยนโครงกราฟ (เช่น ต้องเปลี่ยน `viewBox` หรือจัดคอลัมน์ใหม่) ให้หยุดถาม เพราะโครงหน้าไม่เปลี่ยน (SPEC §2.12)
- **ขึ้นกับ:** F88
- **ตรวจรับ:**
  1. `dc:check` ล้มเมื่อหน้าของ Data Center มีข้อความของเว็บที่เล็กกว่า 12px และผ่านบน branch · PR แสดงว่ากฎนี้ล้มกับ `main`
  2. ข้อความอธิบายตามนิยามของ SPEC §9.1 เป็น 14px ทุกหน้า · ตัวเลขในตารางขนาดเท่า `main`
  3. ทุกหน้าไม่เลื่อนแนวนอนตั้งแต่ 320px และตารางยังเลื่อนภายในกรอบของตัวเอง
  4. `dc:compare` ทุกหน้ารายงาน: ข้อความและ CSV เหมือน `main` HTML ต่างเฉพาะ class ของขนาดตัวอักษร
  5. `npm run dc:lcp` ของหน้าที่ส่วนบนเปลี่ยน ช้ากว่า `main` ไม่เกิน 10%
  6. PR มีภาพก่อนและหลังที่ 1280px กับ 390px ของหน้าแรก `/reports` หน้า EPI และรายงานประชากร
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F90 ฐานของ Motion และสถานะ hover กับกดของ control ร่วม

- **ทำ:** ฐานของ motion ตาม ADR-0018 และผลแรกที่ผู้ชมเห็น: ปุ่ม ลิงก์ และแถวที่กดได้บนทุกหน้าของ Data Center เปลี่ยนสีแบบต่อเนื่องตอน hover และ focus และยุบเล็กน้อยตอนกด (SPEC §9.1 "motion", "สถานะของ control"):
  - ติดตั้งแพ็กเกจ `motion` เป็น dependency ใหม่ตัวเดียว (CODING_STANDARDS §4) · Data Center ใช้ `m` ใต้ `LazyMotion` แบบ `strict` · ชุด `domAnimation` โหลดด้วย dynamic import · อ่านเอกสารของ Motion ผ่าน Context7 ก่อนเขียน (CLAUDE.md)
  - ค่า duration และ easing ของทั้งเว็บกำหนดที่เดียว · ผู้ชมที่ตั้งลดการเคลื่อนไหวไม่เห็นการยุบ
  - Masthead และ Footer ไม่พึ่ง Motion เพราะ F97 นำไปใช้กับ PA ซึ่งไม่ใช้ Motion สถานะกดของลิงก์ใน Masthead และ Footer จึงเป็นสีด้วย Tailwind ไม่ยุบ (SPEC §9.1)
  - **ด่าน:** `dc:budget` ใช้งบ 170 KB กับหน้าของ Data Center และล้มเมื่อชุด feature อยู่ใน JavaScript ที่ HTML โหลด · ESLint ห้ามโค้ดของ Data Center import component `motion` เต็ม และห้ามโค้ดของ PA import แพ็กเกจ `motion` · แก้ SPEC §9.6 ถ้าตัวเลขจริงต่างจากที่ประเมิน และ CODING_STANDARDS §5
  - **หยุดถามผู้ใช้** ถ้า Next.js แยกชุด feature ออกจาก JavaScript ที่ HTML โหลดไม่ได้ ไม่ขยายงบเอง (ADR-0018)
- **ขึ้นกับ:** F87
- **ตรวจรับ:**
  1. `dc:budget` ใช้งบ 170 KB กับหน้าของ Data Center และล้มเมื่อชุด feature ของ Motion อยู่ใน JavaScript ที่ HTML โหลด · PR บันทึกตัวเลขก่อนและหลังของทุกหน้า
  2. `npm run lint` ล้มเมื่อโค้ดของ Data Center import component `motion` เต็ม และเมื่อโค้ดของ PA import แพ็กเกจ `motion`
  3. control ทุกชนิดของ Data Center (ปุ่มหลัก ปุ่มรอง ปุ่มสลับ ลิงก์ แถวและแท่งที่กดได้) มีสถานะ hover, focus และกด · PR ระบุชนิดที่ครอบ
  4. เปิดด้วย `prefers-reduced-motion: reduce` แล้วไม่มีการยุบตอนกด (ตรวจด้วย Playwright)
  5. ปิด JavaScript แล้วเนื้อหาของทุกหน้ายังมองเห็นครบ
  6. `npm run dc:lcp` ของ `/`, `/reports`, `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` และ `/reports/population` ช้ากว่า `main` ไม่เกิน 10%
  7. `dc:compare` ทุกหน้ารายงาน: ข้อความและ CSV เหมือน `main`
  8. ผู้ใช้เปิด build บนเครื่องดูจังหวะของ motion ก่อนสั่ง merge
  9. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F91 หน้ารายงานตอบการกด: แสดงผล ดาวน์โหลด CSV และตอนรอโหลด

- **ทำ:** ผู้ชมที่กดบนหน้ารายงานรู้ทันทีว่าเกิดอะไรขึ้น (SPEC §9.1 "motion", "การบอกสถานะ") · ใช้กับหน้ารายงานทุกแบบและรายงานประชากร:
  - **แสดงผล:** ผลรายงานจางเข้า และหน้าเลื่อนจนหัวข้อ "ผลรายงาน" อยู่ใต้ Masthead ไม่ถูกบัง · ตัวกรองไม่เปลี่ยนก็เลื่อนไปที่ผลเหมือนกัน · การย้าย focus และข้อความที่ screen reader อ่านเหมือนเดิม
  - **ดาวน์โหลด CSV:** ปุ่มขึ้น "ดาวน์โหลดแล้ว" 2 วินาทีแล้วกลับเป็นชื่อเดิม ความกว้างของปุ่มไม่ขยับ และ screen reader ได้ยินข้อความนี้
  - **ตอนรอโหลด:** ข้อความ "กำลังโหลด…" กับโครงสีเทาที่จางเข้าออก (นิ่งเมื่อลดการเคลื่อนไหว) อยู่ในกล่องที่สูงเท่าจอ หน้าจึงไม่ขยับเมื่อข้อมูลมา (เดิม "สูงเท่าเนื้อหาจริง" ซึ่งไม่มีค่าเดียวที่ใช้ได้ทุกรายงาน ผู้ใช้เลือกความสูงเท่าจอใน F91, SPEC §9.1 "การบอกสถานะ")
  - ผู้ชมที่ตั้งลดการเคลื่อนไหวเห็นการจางได้ แต่หน้าไม่เลื่อนแบบนุ่ม
- **ขึ้นกับ:** F90
- **ตรวจรับ:**
  1. สามข้อข้างบนทำงานบนหน้ารายงานทุกแบบและรายงานประชากร ที่ 390px และ 1280px (ตรวจด้วย Playwright)
  2. CLS ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` และ `/reports/population` ในผลของ Lighthouse ไม่เกินของ `main`
  3. การย้าย focus ไปหัวข้อหลังกดแสดงผล และ live region ทำงานเหมือน `main`
  4. เปิดด้วย `prefers-reduced-motion: reduce` แล้วหน้าไม่เลื่อนแบบนุ่ม
  5. `dc:compare` ทุกหน้ารายงาน: ข้อความและ CSV เหมือน `main` ในสถานะที่เปิดหน้า
  6. `npm run dc:lcp` ของสองหน้าข้างบนช้ากว่า `main` ไม่เกิน 10%
  7. ผู้ใช้เปิด build บนเครื่องดูก่อนสั่ง merge
  8. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F92 แท่งกราฟและส่วนที่พับได้ของหน้ารายงานเคลื่อนไหว

- **ทำ:** ผู้ชมเห็นว่าข้อมูลส่วนไหนเปลี่ยนเมื่อเปลี่ยนตัวกรองของหน้ารายงาน และส่วนที่พับได้เปิดปิดแบบต่อเนื่อง (SPEC §9.1 "motion"):
  - **แท่งกราฟ:** แท่งของหน้ารายงานทุกแบบและรายงานประชากรเลื่อนจากค่าเดิมไปค่าใหม่เมื่อผลรายงานเปลี่ยน · ตอนเปิดหน้าแท่งอยู่ที่ค่าจริงตั้งแต่ HTML ที่ build ไม่วิ่งขึ้นจากศูนย์
  - **ส่วนที่พับได้:** "เกี่ยวกับรายงานนี้" (F88) และรายละเอียดกางและหุบแบบต่อเนื่อง · หน้าพิมพ์ยังกางครบ
  - ผู้ชมที่ตั้งลดการเคลื่อนไหวเห็นค่าใหม่และการกางหุบทันที ไม่มีการเคลื่อนที่ · ตัวเลขข้างแท่งเปลี่ยนเป็นค่าใหม่ทันที ไม่วิ่งนับ
- **ขึ้นกับ:** F88, F90
- **ตรวจรับ:**
  1. เปลี่ยนตัวกรองแล้วแท่งเลื่อนไปค่าใหม่ บนหน้ารายงานทุกแบบที่มีแท่งและรายงานประชากร · PR ระบุกราฟที่ครอบ
  2. ปิด JavaScript แล้วแท่งอยู่ที่ค่าจริง และส่วนที่พับยังเปิดอ่านได้
  3. เปิดด้วย `prefers-reduced-motion: reduce` แล้วไม่มีการเคลื่อนที่ของแท่งและส่วนที่พับ (ตรวจด้วย Playwright)
  4. ความกว้างของแท่งหลัง animation จบตรงกับของ `main` ทุกแท่ง
  5. `dc:compare` ทุกหน้ารายงาน: ข้อความและ CSV เหมือน `main`
  6. `npm run dc:lcp` ของ `/reports/c88658f4d09acb8c76e6c06ffb58ebaf` และ `/reports/population` ช้ากว่า `main` ไม่เกิน 10%
  7. ผู้ใช้เปิด build บนเครื่องดูก่อนสั่ง merge
  8. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F93 หน้าแรกบอกสิ่งที่เปลี่ยนเมื่อเลือกตำบล

- **ทำ:** ผู้ชมที่เลือกตำบลบนหน้าแรก จากแผนที่หรือจากรายการ เห็นว่าส่วนไหนของหน้าเปลี่ยนตาม (SPEC §9.1 "motion", §9.2):
  - แท่งเปรียบเทียบประชากรรายตำบลและแท่งของพีระมิดเลื่อนจากค่าเดิมไปค่าใหม่ รวมถึงตอนสลับการเรียง · ตอนเปิดหน้าแท่งอยู่ที่ค่าจริงตั้งแต่ HTML ที่ build
  - แผงข้อมูลของตำบลและบรรทัดขอบเขตของพีระมิดมีสิ่งบอกที่มองเห็นว่าเปลี่ยน คู่กับข้อความที่ screen reader อ่านอยู่แล้ว
  - ข้อความ "กำลังโหลดแผนที่…" จางออกเมื่อแผนที่มา
  - ผู้ชมที่ตั้งลดการเคลื่อนไหวเห็นค่าใหม่ทันที ไม่มีการเคลื่อนที่ · ตัวเลขเปลี่ยนเป็นค่าใหม่ทันที ไม่วิ่งนับ
  - ตอนสลับการเรียง แถวไม่เลื่อนสลับตำแหน่ง (ไม่มี animation ของ layout, SPEC §9.1) เฉพาะความยาวแท่งที่เลื่อน
- **ขึ้นกับ:** F90
- **ตรวจรับ:**
  1. เลือกตำบลจากแผนที่ จากรายการ และกดล้างการเลือก แล้วแท่งทั้งสองส่วนเลื่อนไปค่าใหม่ ที่ 390px และ 1280px (ตรวจด้วย Playwright)
  2. ปิด JavaScript แล้วแท่งอยู่ที่ค่าจริงของทั้งอำเภอ
  3. เปิดด้วย `prefers-reduced-motion: reduce` แล้วไม่มีการเคลื่อนที่
  4. การเลือกด้วยคีย์บอร์ดและข้อความของ screen reader ทำงานเหมือน `main`
  5. `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10% และ element ของ LCP ยังเป็นข้อความใน Hero
  6. ผู้ใช้เปิด build บนเครื่องดูก่อนสั่ง merge
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F94 เส้นของภาพใน Hero วาดหนึ่งครั้ง

- **ทำ:** เส้นของภาพใน Hero หน้าแรกวาดตัวเองหนึ่งครั้งตอนเปิดหน้า ราว 0.6 วินาที เป็นจุดเดียวของเว็บที่เคลื่อนไหวเองโดยผู้ชมไม่ได้กด (ADR-0018, SPEC §9.1) · ข้อความใน Hero ไม่ขยับ · `reducedMotion="user"` ไม่ปิดการวาดเส้น จึงเช็กการตั้งค่าของผู้ชมเอง (CODING_STANDARDS §4)
  - **ใบนี้ตัดออกได้:** ถ้าทำด้วย Motion แล้วเส้นเริ่มวาดช้าจนสังเกตได้หรือกระพริบ ให้ปิดใบนี้โดยไม่ทำ ไม่เขียน CSS เองแทน · ผู้ใช้เป็นคนตัดสินจาก build บนเครื่อง
- **ขึ้นกับ:** F90
- **ผล:** ตัดออก 24 พ.ย. 2569 (#359): HTML มีเส้นครบ แล้วเส้นหายและวาดใหม่เมื่อชุด feature ของ Motion โหลดเสร็จ ช่วงจากภาพแรกบนจอถึงเริ่มวาดมีค่ากลาง 192 ms และ 1,277 ms ที่ CPU ช้าลง 4 เท่า · ผู้ใช้ดู build บนเครื่องแล้วตัดออก · แก้ SPEC §9.1, D17, ADR-0018 และ CODING_STANDARDS §4 ให้ตรง ไม่มีโค้ด
- **ตรวจรับ:**
  1. เปิดหน้าแรกแล้วเส้นวาดหนึ่งครั้ง ไม่เล่นซ้ำเมื่อเลื่อนหน้าหรือเลือกตำบล
  2. ปิด JavaScript แล้วเส้นแสดงครบ
  3. เปิดด้วย `prefers-reduced-motion: reduce` แล้วเส้นแสดงครบทันที ไม่วาด
  4. `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10% และ element ของ LCP ยังเป็นข้อความใน Hero
  5. ผู้ใช้เปิด build บนเครื่องดูที่มือถือและจอกว้าง แล้วตัดสินว่าคงไว้หรือตัดออก · ผลบันทึกใน issue · ถ้าตัดออก แก้ SPEC §9.1 รายการ motion และ ADR-0018 ให้ตรง
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F95 เก็บรายละเอียดของ Data Center: เป้ากด สถานะ และตัวอักษร

- **ทำ:** เก็บรายละเอียดที่ผู้ชมรู้สึกได้บนทุกหน้าของ Data Center เฉพาะไฟล์ที่ไม่ frozen ตาม SPEC §9.1 "สถานะของ control":
  - **เป้ากด:** ทุกเป้ากดอย่างน้อย 24×24px และ control บนจอสัมผัสสูงอย่างน้อย 44px ยกเว้นลิงก์ในประโยคและข้อความของ Leaflet · จอสัมผัสไม่หน่วงการแตะ
  - **สถานะตรงกัน:** แถวที่เลือกไม่เสียสีตอน hover · เมนูหมวดของ `/reports` มี hover · ปุ่มและแถวที่ใช้ไม่ได้ดูต่างจากที่ใช้ได้
  - **ตัวอักษร:** หัวข้อขึ้นบรรทัดสมดุล · ใช้ `…` แทนจุดสามจุด · ตัวเลขที่เทียบกันใช้ `tabular-nums` · ตารางที่เลื่อนแนวนอนได้มีสิ่งบอกทุกตาราง
  - **จุดเริ่ม:** ผลตรวจโค้ดของ grill 23 พ.ย. 2569 เทียบกับ Web Interface Guidelines (176 ข้อ อ่านโค้ดทุกไฟล์ `.tsx` ใต้ `src/app/` และ `src/components/` ไม่ได้รัน) อยู่ใน `.wizard/track-o/wig-audit.md` ของเครื่องที่ทำ grill (ไม่อยู่ใน repo) สรุปข้อที่อยู่ในใบนี้ข้างล่าง · ตรวจแต่ละข้อกับโค้ดปัจจุบันก่อนแก้ เพราะ F88–F93 เปลี่ยนไฟล์เหล่านี้แล้ว และข้อที่ต้องวัดจริง (ขนาดเป้ากดที่อนุมานจากขนาดตัวอักษร) วัดด้วย Playwright
    - เป้ากดต่ำกว่า 44px: `Segmented` ที่ไม่ใช่ `tall` 40px (ส่วนเปรียบเทียบของหน้าแรก และการเรียงของรายงานประชากร) · แถวช่วงอายุของพีระมิด 28px · ตัวกรองและ "แสดงผล" ของหน้ารายงาน HDC 40px (ของรายงานประชากร 44px) · "ดาวน์โหลด CSV" "พิมพ์รายงาน" "ปิดรายละเอียด" และช่องค้นหาวัคซีน 40px · ปุ่มชื่อวัคซีนในตาราง EPI ราว 21px · ลิงก์ breadcrumb ราว 20px · "ลองอีกครั้ง" ราว 23px · ปุ่มซูมของ Leaflet 30×30px บนจอสัมผัส · ไม่มี `touch-action: manipulation`
    - สถานะไม่ตรงกัน: hover ของแถวหรือการ์ดที่เปิดอยู่ทับสีที่เลือก (ด้านของ AGED9 การ์ดและแถววัคซีนของ EPI) · แถวแท่งที่ `disabled` ของส่วนเปรียบเทียบหน้าแรกดูเหมือนแถวที่ใช้ได้และยังได้ hover · "ดาวน์โหลด CSV" ที่ใช้ไม่ได้เป็นแค่ `opacity-50` ยังได้ hover · แถวหมวดในแถบซ้ายของ `/reports` ไม่มี hover · แถวรายงานของ `/reports` เปลี่ยนสีทันทีแต่ลูกศรเลื่อน 150 ms · "ล้างการเลือก" กดได้ทั้งที่ไม่มีอะไรให้ล้าง · หัวข้อที่ได้ focus จากโปรแกรมบางที่ซ่อนวงแหวน (`focus:outline-none`) บางที่ไม่ซ่อน
    - ตัวอักษร: placeholder ของช่องค้นหาใน `/reports` ใช้ "..." · ไม่มี `text-balance` ทั้ง repo (ที่เห็นชัดคือ `<h1>` ของหน้ารายงาน) · ตัวเลขที่เปลี่ยนในที่ไม่มี `tabular-nums` (จำนวนที่พบของช่องค้นหาวัคซีน บรรทัดผลงานของแถววัคซีนบนมือถือ เกณฑ์ของการ์ดและหน้าฟันดีไม่มีผุ ยอดรวมของช่วงอายุบนพีระมิด) · ตารางที่เลื่อนได้ของหน้ารายงานไม่มีข้อความ "ปัดตารางซ้ายหรือขวา" ที่หน้าแรกและรายงานประชากรมี และสามที่ที่มีซ่อนที่ความกว้างต่างกัน
  - ปุ่มซูมของ Leaflet ถ้าทำให้สูง 44px ต้องเขียน CSS นอก token (CODING_STANDARDS §4) ให้หยุดถามก่อน
- **ขึ้นกับ:** F90
- **ตรวจรับ:**
  1. วัดด้วย Playwright ที่ 390px และ 1280px บนหน้าแรก `/reports` หน้ารายงานทุกแบบ และรายงานประชากร: ไม่มีเป้ากดเล็กกว่า 24×24px นอกข้อยกเว้น และ control ที่ 390px สูงอย่างน้อย 44px · PR บันทึกจำนวนก่อนและหลัง
  2. สถานะสามข้อข้างบนตรงกันทุกหน้า · PR ระบุจุดที่แก้
  3. ข้อของตัวอักษรครบทุกหน้า
  4. ทุกหน้าไม่เลื่อนแนวนอนตั้งแต่ 320px
  5. `dc:compare` ทุกหน้ารายงาน: CSV เหมือน `main` ข้อความต่างเฉพาะ `…`
  6. PR มีภาพก่อนและหลังที่ 1280px กับ 390px ของจุดที่เปลี่ยน
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F96 การบอกสถานะของส่วนอัปโหลดประชากรและปุ่มรีเฟรชแค็ตตาล็อกบน `/sync`

- **ทำ:** ผู้ดูแลที่ใช้ส่วนอัปโหลดประชากรและปุ่มรีเฟรชแค็ตตาล็อกบนหน้า `/sync` รู้ตลอดว่างานไปถึงไหน (SPEC §12.1 "การบอกสถานะของส่วนอัปโหลดประชากรและปุ่มรีเฟรชแค็ตตาล็อก") · แก้เฉพาะ `src/components/dc/RegistryPopulationUpload.tsx` และ `src/components/dc/CatalogRefresh.tsx` (และชั้นข้อมูลใน `src/lib/dc/` ถ้าต้องนับความคืบหน้า พร้อมเทสต์) · `src/app/sync/page.tsx` เป็นไฟล์ frozen ไม่แก้ · ไม่ใช้ Motion:
  - **อัปโหลดประชากร:** ระหว่างบันทึก แถวของไฟล์ที่กำลังบันทึกบอกสถานะนั้น · เมื่อจบมีบรรทัดสรุปว่าบันทึกกี่ไฟล์และล้มกี่ไฟล์
  - **รีเฟรชแค็ตตาล็อก:** ระหว่างทำบอกว่าทำไปกี่หัวข้อจากทั้งหมด · ข้อความ "หยุด" บอกขั้นถัดไปที่ผู้ดูแลทำได้
  - ออกจากหน้าระหว่างบันทึกหรือรีเฟรชมีคำเตือนของเบราว์เซอร์
  - ตัวเลขในสองส่วนนี้ใช้ `tabular-nums`
  - ลองด้วย `npm run dc:sync-local` เท่านั้น ไม่ POST ไป GAS ของ production
- **ขึ้นกับ:** F87
- **ตรวจรับ:**
  1. บน `dc:sync-local`: อัปโหลดหลายไฟล์แล้วเห็นแถวที่กำลังบันทึกและบรรทัดสรุปเมื่อจบ ทั้งกรณีสำเร็จทั้งหมดและกรณีมีไฟล์ล้ม (ตรวจด้วย Playwright)
  2. บน `dc:sync-local`: กดรีเฟรชแค็ตตาล็อกแล้วเห็นจำนวนหัวข้อที่ทำไปจากทั้งหมด และข้อความ "หยุด" บอกขั้นถัดไป
  3. ข้อความสถานะทุกข้อไปถึง screen reader และ focus ไม่ถูกย้าย
  4. diff ไม่มีไฟล์ frozen (CODING_STANDARDS §1)
  5. PR มีภาพก่อนและหลังของสองส่วนนี้
  6. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F97 PA อยู่ใต้ Masthead และ Footer

- **ทำ:** ผู้ชมที่เปิด PA เห็นกรอบหน้าเดียวกับ Data Center และกลับหน้าแรกหรือรายงานสุขภาพได้: `/pa` และ `/pa/{ปี}` อยู่ใต้ Masthead และ Footer (ADR-0019, SPEC §4, §9.1 "PA ใต้ Masthead"):
  - เมนู "PA Dashboard" ใน Masthead เป็นหน้าปัจจุบันบน `/pa` และทุก `/pa/{ปี}` · ลิงก์ข้ามไปเนื้อหาหลักใช้ได้
  - หัวหน้า PA เดิม (ชื่อ บรรทัด "อัปเดตล่าสุด" ปีงบประมาณ) อยู่ใต้ Masthead ตามเดิม
  - ไฟล์ component ของ PA ไม่แก้ในใบนี้ · สีของ PA ยังเป็นชุดเดิม (F98) · PA ไม่ใช้ Motion
  - **เอกสาร:** SPEC §4 และ GLOSSARY แถว "PA" ถ้าโครงไฟล์ต่างจากที่เขียน
- **ขึ้นกับ:** F92, F93, F95
- **ตรวจรับ:**
  1. `/pa` และ `/pa/{ปี}` มี Masthead และ Footer ที่ 320px, 390px และ 1280px ไม่เลื่อนแนวนอน และ Masthead ไม่บังส่วนหัวของตารางที่ sticky
  2. `pa:compare` ระหว่าง production กับ build ของ branch ได้ "PA unchanged"
  3. `npm run dc:lcp -- /pa` ช้ากว่า `main` ไม่เกิน 10% · `dc:budget` ส่วนของ `/pa` (ไม่ preload ฟอนต์ ไม่ซ่อนเนื้อหารอ Suspense) ผ่าน
  4. diff ไม่มีไฟล์ component ของ PA และไม่มีการ import แพ็กเกจ `motion` ในโค้ดที่ `/pa` โหลด
  5. หน้าของ Data Center ไม่เปลี่ยน: `dc:compare` ทุกหน้า `same`
  6. PR มีภาพก่อนและหลังที่ 1280px กับ 390px ของ `/pa` และ `/pa/{ปี}` หนึ่งปี
  7. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F98 สีของ PA เป็นโทน Data Center

- **ทำ:** PA ใช้โทนสีเดียวกับ Data Center ผู้ชมที่ข้ามไปมาระหว่างสองส่วนจึงเห็นเว็บเดียวกัน (ADR-0019, SPEC §9.1 "PA ใต้ Masthead", §11):
  - เปลี่ยนค่าสีผ่าน token ทั้งเว็บ · สีที่บอกผ่านเกณฑ์ (เขียว) และไม่ผ่านเกณฑ์ (แดง) คงความหมายเดิม
  - ในไฟล์ component ของ PA แก้ได้เฉพาะ class ของสีและ transition (CODING_STANDARDS §1) · `transition-all` 7 จุดระบุ property ที่เปลี่ยนจริง
  - สีของ `/sync` เปลี่ยนตาม token โดยไม่แก้ไฟล์ของ `/sync`
  - เงาของการ์ด มุมโค้ง ป้ายอังกฤษ และการจัดวางของ PA คงเดิม · token `dc-*` ของ Data Center ไม่เปลี่ยน
- **ขึ้นกับ:** F97
- **ตรวจรับ:**
  1. คู่สีที่ PA และ `/sync` ใช้จริงผ่าน WCAG AA (ข้อความ 4.5:1 ข้อความตัวใหญ่และส่วนกราฟิก 3:1) · PR บันทึกอัตราส่วนของทุกคู่
  2. เซลล์ผ่านเกณฑ์และไม่ผ่านเกณฑ์ยังแยกกันได้ และไม่พึ่งสีอย่างเดียวมากกว่าที่เป็นอยู่
  3. diff ของไฟล์ component ของ PA มีเฉพาะ class ของสีและ transition · ไม่มี `transition-all` เหลือในโค้ดที่ `/pa` โหลด (`src/app/sync/page.tsx` เป็นไฟล์ frozen ไม่นับ)
  4. `pa:compare` ระหว่าง production กับ build ของ branch ได้ "PA unchanged"
  5. `npm run dc:lcp -- /pa` ช้ากว่า `main` ไม่เกิน 10%
  6. หน้าของ Data Center ไม่เปลี่ยน: `dc:compare` ทุกหน้า `same`
  7. PR มีภาพก่อนและหลังที่ 1280px กับ 390px ของ `/pa` (ตาราง การ์ด ตัวกรอง และหน้าต่างรายละเอียด) และหน้าเข้าสู่ระบบของ `/sync`
  8. `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ผ่าน

### F99 ตรวจรับ Track O บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** ตรวจรับ Track O บนเว็บจริงหลังทุกใบ merge และ Cloudflare Pages deploy แล้ว · งานคน ทำผ่าน `/wizard` และบันทึกผลใน issue นี้ (`docs/agents/page-checks.md` "On the live site") · ภาพก่อนของ `pa:compare` คือ `pa:snapshot` ของ production ก่อน merge F97
- **ขึ้นกับ:** F89, F91, F92, F93, F94, F95, F96, F98
- **ตรวจรับ:**
  1. `npm run dc:lcp -- --live / /pa /reports /reports/c88658f4d09acb8c76e6c06ffb58ebaf /reports/population`: ค่ากลางของทุกหน้าต่ำกว่า 2.5 วินาที และ `built_at` ไม่เปลี่ยนระหว่างวัด
  2. ผู้ใช้เปิดเว็บจริงบนมือถือและจอกว้าง แล้วยืนยัน motion ทุกข้อของ SPEC §9.1: ยุบตอนกด ผลรายงานจางเข้าและเลื่อนไปที่ผล แท่งเลื่อนไปค่าใหม่ และส่วนที่พับกางหุบ (เส้นใน Hero ตัดออกใน F94)
  3. ตั้งลดการเคลื่อนไหวในเครื่องแล้วไม่มีการเคลื่อนที่บนหน้าใด
  4. หน้ารายงานหนึ่งแบบและรายงานประชากรตรงกับการลดความรกของ SPEC §9.4 และพิมพ์แล้วส่วนที่พับกางครบ
  5. `/pa` มี Masthead และ Footer สีเป็นโทน Data Center และ `pa:compare` กับภาพก่อน Track O ได้ "PA unchanged" ในส่วนตัวเลข
  6. ทุกหน้าไม่เลื่อนแนวนอนที่ 320px
  7. บันทึกผลพร้อมภาพใน issue นี้ แล้วรัน `/retro` ของ Track O

## Track P: PM2.5 จาก GISTDA บนหน้าแรกและในรายงานสุขภาพ

- spec issue [#390](https://github.com/9GotStory/pa-dashboard/issues/390) (grill 3 ธ.ค. 2569) · เหตุผลใน ADR-0020 · ขอบเขตใน SPEC §2.13 · สัญญาใน SPEC §3, §4, §5.7, §6, §8, §9.1 (สีของระดับคุณภาพอากาศ), §9.2 (ส่วนคุณภาพอากาศ), §9.3, §9.4.2 (`/reports/pm25`), §9.5, §9.6 (Track P), §12.4 · ชีต endpoint การเก็บ ระดับ การคำนวณ และตัวเลขอ้างอิงใน SCHEMA §2.9, §3.11, §7, §9, §12 · กติกาโค้ดใน CODING_STANDARDS §4 (เว็บภายนอก, สีของระดับ) และ §5 · คำศัพท์ใน GLOSSARY ("GISTDA", "PM2.5 V0.2" และหมวด "คุณภาพอากาศ") · ต้นแบบ PM2.5 V0.2 ใน `docs/reference/pm25-v0-2/` · ticket F100–F107 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) และเพิ่มข้อเหล่านี้:
  - **ด่าน:** ใบโค้ด (F101, F103–F106) ผ่าน `npm run lint`, `npm test` และ `npm run build` ทุกใบ · ใบหน้าเว็บ (F103–F106) ผ่าน `npm run dc:budget` และ `npm run dc:check` ด้วย และรัน `npm run dc:compare` ก่อน `code-review` · ใบที่เพิ่มไฟล์เทสต์เพิ่มชื่อในตาราง CODING_STANDARDS §5 · ใบที่เปลี่ยนสิ่งที่ `dc:check` หรือ `dc:budget` ตรวจ แก้ CODING_STANDARDS §5 แถว "หน้าเว็บ" และ `docs/agents/page-checks.md` ให้ตรงกับที่ทำ
  - **ค่าคาดหวัง:** มาจาก SCHEMA §12.5 และ ticket นับซ้ำด้วยสูตรในสเปรดชีต (`ROUND`, `COUNTIF`) จาก fixture ที่ตัดจาก CSV ของ GISTDA แล้วบันทึกวิธีนับใน PR ไม่คำนวณด้วยสูตรเดียวกับโค้ด
  - **GAS:** F101 ไม่รัน `gas:push`, `gas:sync` หรือ `setup=` บน production · F102 เป็นใบเดียวที่ deploy GAS และรัน `setup=pm25` ตาม `docs/agents/gas-deploy.md` (redeploy deployment เดิม ไม่สร้างใหม่) · `รหัส.js` แก้เฉพาะสองจุดของ SPEC §12.4
  - **ตรวจรับหน้าตา:** ใบที่เปลี่ยนหน้าตาแนบภาพที่ 1280px กับ 390px วางคู่กับภาพของต้นแบบ PM2.5 V0.2 ใน PR
  - **LCP:** ตาม SPEC §9.6 "Track P"
- ลำดับ: F100 ก่อน · F101 ขึ้นกับ F100 · F102 (`ready-for-human` ทำผ่าน `/wizard`) ขึ้นกับ F101 · F103 ขึ้นกับ F102 เพราะ prebuild ของ CI และ Cloudflare Pages เรียก GAS ตัวจริง ถ้า `?action=pm25` ยังไม่ deploy build จะล้มดัง ๆ (SCHEMA §3.11) · F104 และ F105 ขึ้นกับ F103 · F106 ขึ้นกับ F105 · F107 (`ready-for-human`) ขึ้นกับ F102, F104 และ F106 · `main` ขึ้นเว็บทุกครั้งที่ merge แต่ละใบจึงต้องสมบูรณ์ในตัว · หลังปิด F107 รัน `/retro` ของ Track P

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F100 | เอกสาร Track P: PM2.5 จาก GISTDA ใน SPEC, SCHEMA, CODING_STANDARDS และ FEATURES | — | #391 |
| F101 | GAS เก็บ PM2.5 รายวันจาก GISTDA ทุกชั่วโมง | F100 | #392 |
| F102 | deploy GAS และเปิดการเก็บ PM2.5 (คนทำ, `/wizard`) | F101 | #393 |
| F103 | รายงาน PM2.5 รายวัน: snapshot ตัวเลขด้านบน ปฏิทินฝุ่น และ CSV | F102 | #394 |
| F104 | รายงาน PM2.5 รายวัน: เทียบทุกปี วันที่เกินมาตรฐานสะสม รายเดือน และรายตำบล | F103 | #395 |
| F105 | หน้าแรก: ส่วนคุณภาพอากาศพร้อมแนวโน้ม PM2.5 รายวัน 30 วัน | F103 | #396 |
| F106 | หน้าแรก: ค่าเฉลี่ย 24 ชั่วโมงล่าสุดที่ดึงสดจาก GISTDA | F105 | #397 |
| F107 | ตรวจรับ Track P บนเว็บจริง (คนทำ, `/wizard`) | F102, F104, F106 | #398 |

### F100 เอกสาร Track P

- **ทำ:** ใน branch `feat/F100-pm25-docs` นำ ADR-0020 และ GLOSSARY ("GISTDA", แถว stat.bora และหมวด "คุณภาพอากาศ") ที่เขียนไว้ระหว่าง grill เข้า branch แล้วแก้: SPEC §2.3, §2.13 (ขอบเขต), §3, §4, §5.4, §5.7, §6.1–6.3, §8, §9.1, §9.2, §9.3, §9.4.2, §9.5, §9.6, §12.4, §14, D19 · SCHEMA §1, §2.9, §3, §3.6, §3.7, §3.11, §7, §9, §12 · CODING_STANDARDS §4 และ §5 · หมายเหตุใน ADR-0006, ADR-0012 และ ADR-0016 · GLOSSARY แถว "PM2.5 V0.2" และแถว "รายงาน", "snapshot", "รายงานประชากร" กับ "การเปลี่ยนแปลงจากปีก่อน" ให้ครอบรายงาน PM2.5 · ย้ายต้นแบบ V0.2 (ไฟล์ HTML และภาพ 4 ภาพ) จาก `.wizard/pm25/` ไป `docs/reference/pm25-v0-2/` พร้อม notes ที่บอกว่าเป็นแบบอ้างอิงด้านหน้าตา ไม่ใช่แหล่งข้อมูล · ส่วนนี้ของ FEATURES · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. SPEC, SCHEMA, CODING_STANDARDS และ FEATURES ตรงกับ #390 และ ADR-0020 ทุกข้อ ไม่ขัดกับ GLOSSARY · SPEC §12.4 มีสองจุดของ `รหัส.js`
  2. FEATURES มีดัชนี F100–F107 พร้อมเลข issue และเกณฑ์ตรวจรับของ F101–F107
  3. ต้นแบบและภาพ 4 ภาพอยู่ใน `docs/reference/pm25-v0-2/` พร้อมหมายเหตุว่าไม่ใช่แหล่งข้อมูล
  4. ADR-0020 และ GLOSSARY ที่ commit ตรงกับผลของ grill
  5. `npm run lint` ผ่าน และ PR merge แล้ว

### F101 GAS เก็บ PM2.5 รายวันจาก GISTDA ทุกชั่วโมง

- **ทำ:** หลัง deploy และรัน `setup=pm25` ครั้งเดียว ชีต `pm25_daily` เติม PM2.5 รายวันของอำเภอสองและ 8 ตำบลเองตั้งแต่ 1 ม.ค. 2567 ภายใน 3 รอบแรก และสดตามทุกชั่วโมง ค่าของเมื่อวานทำให้เว็บ rebuild วันละครั้ง ส่วน sync ของ HDC ทำงานเหมือนเดิมแม้ GISTDA ล่ม · ตาม SCHEMA §2.9, §3.6, §3.11 และ §12.2:
  - ไฟล์ใหม่ `src/scripts/dc-pm25.js`: `syncPm25` (trigger รายชั่วโมง), handler ของ `?action=pm25` และ `setup=pm25` · `รหัส.js` แก้เฉพาะสองจุดของ SPEC §12.4
  - ทุกรอบ: ถือ script lock แบบรอสั้น ไม่ได้ก็ข้ามรอบเงียบ → เติมเดือนที่จบแล้วตั้งแต่ ม.ค. 2567 ซึ่งยังไม่เคยเติมเต็มเดือน (จำใน Script Property `pm25_filled_through`) รอบละไม่เกิน 12 เดือน → รีเฟรช 31 วันล่าสุด → ตรวจทั้งคู่ของอำเภอและตำบลก่อนเขียน → ทิ้งแถวของวันนี้ แล้วแทนแถวเดิมของ (วันที่, พื้นที่) เดียวกัน วันที่ไม่อยู่ในคำตอบคงไว้ → `requestRebuild` ครั้งเดียวต่อวันเมื่อค่าของเมื่อวานเข้ามาครั้งแรก → `system_logs` เฉพาะตอนได้วันใหม่และ ERROR ครั้งแรกของวันต่อชนิด
  - `setup=pm25` สร้างชีตพร้อม header และ trigger รายชั่วโมง รันซ้ำได้ · `?action=pm25` ตอบทุกแถวและเวลาที่เก็บสำเร็จล่าสุด ชีตไม่มีหรือว่างตอบรายการว่าง
  - ใบนี้ไม่รัน `gas:push`, `gas:sync` หรือ `setup=` บน production (F102)
- **ขึ้นกับ:** F100
- **ตรวจรับ:**
  1. `pm25.test.js` ใน harness `node:vm` ครอบทุกกรณีต่อไปนี้ โดย stub ของ `UrlFetchApp` ตอบ CSV ที่ตัดจากไฟล์จริงของ GISTDA (มี BOM) และ `h.clock` กำหนดวันนี้:
     - ทิ้งแถวของวันนี้ และเขียนทับ 31 วันล่าสุดโดยไม่แตะวันที่เก่ากว่าหรือวันที่ไม่อยู่ในคำตอบ
     - ชื่อตำบลไม่พบหรือไม่ครบ 8, header ผิด และ HTTP 403/500 ล้วนไม่เขียนแถวใดของคู่นั้น
     - เติมเดือนรอบละไม่เกิน 12 เดือนจนครบตั้งแต่ ม.ค. 2567 · เดือนก่อนที่การรีเฟรชให้แถวท้ายเดือนไว้แล้วยังถูกเติมทั้งเดือน · คู่ที่ไม่ผ่านไม่เลื่อน `pm25_filled_through` และเดือนนั้นถูกเติมใหม่รอบถัดไป
     - rebuild ครั้งเดียวต่อวัน ไม่ซ้ำในรอบถัดไปของวันเดียวกัน และเมื่อโควตา rebuild หมดเขียน log ครั้งเดียว
     - lock ไม่ว่างแล้วข้ามรอบโดยไม่เขียน log
     - `system_logs` มีเฉพาะตอนได้วันใหม่และ ERROR ครั้งแรกของวัน
     - `setup=pm25` รันซ้ำแล้วไม่มีชีตหรือ trigger ซ้ำ
     - `?action=pm25` ตอบแถวและรายการว่าง และถือแล้วปล่อย lock
  2. `รหัส.js` เปลี่ยนเฉพาะสองจุดของ SPEC §12.4
  3. เทสต์ของ GAS เดิมผ่านทั้งหมดโดยไม่แก้ค่าคาดหวัง
  4. PR ระบุจำนวนคำขอสูงสุดต่อรอบ (เติมย้อนหลัง 24 + รีเฟรช 2) และจำนวนแถวที่เขียนต่อรอบปกติ
  5. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F102 deploy GAS และเปิดการเก็บ PM2.5 (คนทำ, `/wizard`)

- **ทำ:** ขั้นที่คนต้องทำเอง ทำทีละขั้นด้วย `/wizard` และบันทึกผลใน issue นี้:
  1. เก็บ `pa:snapshot` ของ production ก่อน deploy
  2. deploy GAS ของ F101 จาก `main` ด้วย `npm run gas:sync` ตาม `docs/agents/gas-deploy.md` (push แล้ว redeploy deployment เดิมเป็น version ใหม่) ห้ามสร้าง deployment ใหม่ เพราะ PA ฝัง URL ของ web app ไว้
  3. `pa:compare` กับภาพก่อน deploy
  4. รัน `?action=diag&pin=…&setup=pm25` สองครั้ง
  5. รอไม่เกิน 3 ชั่วโมง แล้วตรวจชีต `pm25_daily`, `system_logs` และหน้า Executions ของ Apps Script
  6. เทียบค่าของ 3 วันกับ CSV ที่ดาวน์โหลดเองจากหน้า "ดาวน์โหลดข้อมูล" ของ pm25.gistda.or.th
  7. ส่งอีเมลแจ้งการใช้ข้อมูลไปที่ `InnoTech@gistda.or.th` (ผู้ดูแลส่งเอง agent ร่างข้อความให้ได้) · ผู้ดูแลตัดข้อนี้ออกเมื่อ 3 ธ.ค. 2569 ไม่ได้ส่ง (#393)
- **ขึ้นกับ:** F101
- **ตรวจรับ:**
  1. issue บันทึก version ของ GAS ที่ deploy และ deployment id เดิม
  2. `pa:compare` ได้ "PA unchanged"
  3. `setup=pm25` ครั้งที่สองไม่สร้างชีตหรือ trigger ซ้ำ และมี trigger รายชั่วโมงของ PM2.5 ตัวเดียว
  4. ภายใน 3 ชั่วโมง ชีตมีแถวของ `5406` และ 8 ตำบลตั้งแต่ 2024-01-01 ถึงเมื่อวาน ขาดเฉพาะวันที่ GISTDA ไม่มีค่า (28–29 ก.ค. 2567) และไม่มีแถวของวันนี้
  5. ค่าของ 3 วัน (อำเภอ 1 วัน ตำบล 2 วัน คนละปี) ตรงกับ CSV ที่ดาวน์โหลดเอง
  6. `system_logs` ไม่มีบรรทัดของ PM2.5 ทุกชั่วโมง และ Executions ไม่มีรอบที่ล้ม · บันทึกเวลารันต่อรอบของรอบเติมย้อนหลังและรอบปกติ
  7. sync ของ HDC รอบ 14:00 น. ถัดไปทำงานตามปกติ
  8. ส่งอีเมลถึง GISTDA แล้ว · ตัดออกพร้อมข้อ 7 ของงาน (#393)

### F103 รายงาน PM2.5 รายวัน: snapshot ตัวเลขด้านบน ปฏิทินฝุ่น และ CSV

- **ทำ:** เจ้าหน้าที่เปิดหน้ารายงานสุขภาพ ค้นด้วย "ฝุ่น" หรือ "PM2.5" หรือเลือกหมวด "สิ่งแวดล้อม" แล้วเปิดรายงาน PM2.5 รายวันที่ `/reports/pm25` เลือกปีงบประมาณและพื้นที่ได้ เห็นตัวเลขด้านบน 4 ตัว ปฏิทินฝุ่น และ "เกี่ยวกับรายงานนี้" และดาวน์โหลด CSV ได้ · ตาม SPEC §5.7, §6, §9.4.2 และ SCHEMA §7, §9, §12.3–12.4 หน้าตาตามต้นแบบ PM2.5 V0.2:
  - **prebuild** เรียก `?action=pm25` แล้วเขียน `pm25.json` · ล้มดัง ๆ ตาม SCHEMA §7 · รายการว่างไม่เขียนไฟล์และ build ไม่ล้ม
  - **ชั้นข้อมูล** `src/lib/dc/pm25.ts` เป็นฟังก์ชันล้วนที่หน้าแรกใช้ร่วมใน F105: ระดับคุณภาพอากาศหลังปัด, ตัวเลขด้านบน 4 ตัวพร้อมการเปลี่ยนแปลงจากปีก่อน, ปฏิทินฝุ่น และการอ่าน query · CSV ใน `pm25-csv.ts`
  - **รายการคงที่ในแค็ตตาล็อก** (`PM25_REPORT`) แบบรายงานประชากร: แถบซ้ายและรายการของ `/reports` และแถวหัวข้อ "คุณภาพอากาศ" ในส่วนรายงานตามหัวข้อของหน้าแรก (SPEC §9.2)
  - **หน้า:** breadcrumb, hero, ตัวกรองใน URL, ตัวเลข 4 ตัว, ปฏิทินฝุ่น (สีของระดับเป็น token `dc-air-1` ถึง `dc-air-5`), "เกี่ยวกับรายงานนี้" และ CSV · เปิดที่ปีงบประมาณปัจจุบันและทั้งอำเภอ · ยังไม่มีข้อมูลทำแบบรายงานประชากร
  - กฎ import ของรายงาน PM2.5 ใน CODING_STANDARDS §4 (`values.ts` ได้แค่ `PM25_REPORT`, `pm25.ts` ไม่ import `csv.ts`) เพิ่มใน `eslint.config.mjs` แบบของ `population-report.ts`
- **ขึ้นกับ:** F102
- **ตรวจรับ:**
  1. `build-snapshot.test.js` ครอบ `?action=pm25` ทั้งสำเร็จ, รายการว่าง (ไม่มีไฟล์ build ผ่าน), `Busy` แล้วสำเร็จ, `Busy` ตลอด, error, แถวผิดรูป, แถวซ้ำ และรหัสพื้นที่แปลก ทุกกรณีที่ล้มไม่มีไฟล์ค้าง
  2. เทสต์ของชั้นข้อมูลใช้ fixture ที่ตัดจาก CSV จริงของ GISTDA ค่าคาดหวังนับด้วยสเปรดชีต (`ROUND`, `COUNTIF`) แล้วบันทึกวิธีนับไว้ใน PR:
     - ปีงบประมาณ 2569 ทั้งอำเภอ: เกินมาตรฐาน 59 จาก 365 วัน, ค่าสูงสุด 114.0 (2 เม.ย. 2569), ติดต่อกันนานสุด 37 วัน (21 มี.ค.–26 เม.ย. 2569) และค่าเฉลี่ย 25.6
     - ขอบของระดับ: 15.0/15.1, 37.5/37.54/37.55/37.56 และ 75.0/75.05/75.1 (SCHEMA §12.5)
     - 28–29 ก.ค. 2567 ไม่นับและตัดช่วง
     - การเปลี่ยนแปลงจากปีก่อนกลางปี และปี 2568 เทียบ 2567 (`partial`)
     - query ที่ผิด
     - CSV
  3. `npm run dc:check` เปิด `/reports/pm25` ที่ 320, 390, 768, 1440 และ 1920px โดยไม่เลื่อนแนวนอน และไม่มีคู่สีของข้อความที่ต่ำกว่า WCAG AA
  4. `npm run dc:compare -- /reports /`: หน้ารายงานเดิมทุกหน้าได้ `same` · `/reports` ต่างเฉพาะรายการใหม่ และ `/` ต่างเฉพาะแถวหัวข้อคุณภาพอากาศ
  5. `npm run dc:lcp` ของ `/reports/pm25` ผ่าน SPEC §9.6 (เทียบกับ `/reports/population` ของ `main`) และของ `/` ช้ากว่า `main` ไม่เกิน 10% เพราะใบนี้เพิ่มแถวหัวข้อบนหน้าแรก · `dc:budget` ผ่าน
  6. PR มีภาพที่ 1280px กับ 390px ของปีงบประมาณ 2569 วางคู่กับต้นแบบ PM2.5 V0.2 และภาพของกรณีที่ยังไม่มีข้อมูล
  7. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F104 รายงาน PM2.5 รายวัน: เทียบทุกปี วันที่เกินมาตรฐานสะสม รายเดือน และรายตำบล

- **ทำ:** รายงาน PM2.5 รายวันครบทุกส่วนตามต้นแบบ PM2.5 V0.2 เจ้าหน้าที่เทียบฤดูฝุ่นหลายปีและดูรายเดือนกับรายตำบลได้ในหน้าเดียว ต่อจากปฏิทินฝุ่นของ F103 ตาม SPEC §9.4.2 และ SCHEMA §12.4:
  - **เทียบทุกปี:** ปฏิทินเล็กของทุกปีงบประมาณที่มีข้อมูล พร้อม "เกินมาตรฐาน X วัน จาก N วัน" กดแล้วเปิดปีนั้น (URL เปลี่ยนตาม)
  - **วันที่เกินมาตรฐานสะสม:** เส้นของทุกปีบนแกนวันที่ของปีงบประมาณ เส้นของปีที่เลือกเด่น ปีอื่นสีเทา · ป้ายท้ายเส้นบอกปีและจำนวนวัน ป้ายที่ชนกันขยับออกจากกัน · เส้นตั้งตามเมาส์พร้อม tooltip ของทุกปี และอ่านค่าได้ด้วยคีย์บอร์ด
  - **ตารางรายเดือน** เฉพาะเดือนที่เริ่มแล้ว: เดือน, วันที่มีข้อมูล, ค่าเฉลี่ย, ค่าสูงสุด, วันที่เกินมาตรฐาน และแถบแบ่งจำนวนวันตามระดับซึ่งมีชื่อที่เข้าถึงได้
  - **ตารางรายตำบล** ของปีที่เลือก: ค่าเฉลี่ย, ค่าสูงสุด, วันที่เกินมาตรฐาน และแถบเทียบ (ไม่มีแถบเมื่อ 0 วัน) เรียงตามวันที่เกินมาตรฐานมากไปน้อย ตำบลที่เลือกในตัวกรองเป็นตัวหนา
  - บนมือถือตารางเลื่อนแนวนอนพร้อมคำบอก · ฟังก์ชันของชั้นข้อมูลเพิ่มใน `pm25.ts`
- **ขึ้นกับ:** F103
- **ตรวจรับ:**
  1. เทสต์ของชั้นข้อมูลครอบ:
     - ตารางรายเดือนของปีงบประมาณ 2569 ทั้งอำเภอ ค่าคาดหวังนับด้วยสเปรดชีตจาก CSV ของ GISTDA (SCHEMA §12.5 ซึ่ง F100 นับด้วย awk: เม.ย. 2569 ค่าเฉลี่ย 75.1 ค่าสูงสุด 114.0 เกินมาตรฐาน 27 วัน ticket นับซ้ำด้วยสเปรดชีตก่อนใช้)
     - เดือนที่ยังไม่เริ่มไม่อยู่ในตาราง
     - ลำดับของตารางรายตำบลที่จำนวนวันเท่ากัน (ปีงบประมาณ 2569 มีคู่ที่เท่ากัน 60, 59 และ 57 วัน)
     - ตำบลที่ไม่มีวันที่มีข้อมูลในปีที่เลือกเป็น "—" และอยู่ท้ายตารางรายตำบล
     - เส้นสะสมของปีที่ข้อมูลเริ่มกลางปี (2567) และปีที่ยังไม่จบ
  2. `npm run dc:check` ของ `/reports/pm25` ผ่านทุกความกว้าง รวมคู่สีของข้อความ
  3. `npm run dc:compare`: ทุกหน้ายกเว้น `/reports/pm25` ได้ `same`
  4. `dc:budget` ผ่าน และ `dc:lcp` ของ `/reports/pm25` ช้ากว่า `main` ไม่เกิน 10%
  5. PR มีภาพที่ 1280px กับ 390px วางคู่กับต้นแบบ PM2.5 V0.2
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F105 หน้าแรก: ส่วนคุณภาพอากาศพร้อมแนวโน้ม PM2.5 รายวัน 30 วัน

- **ทำ:** หน้าแรกมีส่วน "คุณภาพอากาศ อำเภอสอง" ต่อจากพีระมิดประชากร ก่อนส่วนรายงานตามหัวข้อ (แถว "ส่วนที่ 8" ในตารางจุดที่ต่างจาก V7.6 ของ SPEC §9.2) ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ แนวโน้ม:
  - หัวเรื่อง และประโยคกำกับว่าเป็นค่าประมาณ PM2.5 จากดาวเทียม (GISTDA) ไม่ใช่ค่าจากเครื่องวัดในอำเภอ
  - แนวโน้ม 30 วันที่จบที่วันล่าสุดของ snapshot: กราฟแท่ง PM2.5 รายวัน สีตามระดับ มีเส้น "มาตรฐาน 37.5" และคำอธิบายสีที่มีชื่อระดับกับช่วงค่า · tooltip ทั้งตอนชี้และโฟกัส · วันที่ไม่มีค่าเว้นว่าง
  - บรรทัด "เกินมาตรฐาน X วัน จาก N วันที่มีข้อมูล" · บรรทัดของปีงบประมาณปัจจุบันเทียบช่วงเดียวกันของปีก่อน · ลิงก์ "เปิดรายงาน PM2.5"
  - "ที่มาของข้อมูล" เพิ่มบรรทัด "คุณภาพอากาศ: GISTDA" พร้อมลิงก์ไป pm25.gistda.or.th
  - ค่าทั้งหมด render ตอน build จาก `HomePm25` ของชั้นข้อมูลของ F103 หน้าแรกได้เฉพาะค่าที่ใช้ ไม่ได้ทั้งไฟล์ · ไม่มีข้อมูล PM2.5 ใน snapshot ก็ไม่มีส่วนนี้ · วางโครงให้ F106 เติมส่วนค่าล่าสุดทางซ้ายบนจอกว้าง และก่อนแนวโน้มบนมือถือ
  - แก้ README บรรทัดที่บอกแหล่งข้อมูลของหน้าแรกให้มี GISTDA
- **ขึ้นกับ:** F103
- **ตรวจรับ:**
  1. เทสต์ของชั้นข้อมูลครอบ (ค่าคาดหวังจาก SCHEMA §12.5):
     - ช่วง 30 วัน
     - บรรทัดของปีงบประมาณ ณ วันล่าสุด 2 ธ.ค. 2569: ปีงบประมาณ 2570 เกินมาตรฐาน 0 จาก 63 วัน ช่วงเดียวกันของปีก่อน 0 วัน
     - กลางฤดูฝุ่น (วันล่าสุด 15 มี.ค. 2569: 19 จาก 166 วัน ปีก่อน 49) และช่วง 30 วันที่มีวันไม่มีค่า (12 ก.ค.–10 ส.ค. 2567: 28 วันที่มีข้อมูล)
  2. `npm run dc:check` ของหน้าแรกที่ 320, 390, 768, 1440 และ 1920px ผ่าน รวมคู่สีของข้อความ
  3. `npm run dc:compare -- /`: หน้าแรกต่างเฉพาะส่วนใหม่และบรรทัดที่มา ส่วนหน้าอื่นได้ `same`
  4. `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10% และ `dc:budget` ผ่าน
  5. PR มีภาพของส่วนนี้ที่ 1280px กับ 390px วางคู่กับต้นแบบ PM2.5 V0.2 และภาพของหน้าแรกเมื่อไม่มีข้อมูล PM2.5
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F106 หน้าแรก: ค่าเฉลี่ย 24 ชั่วโมงล่าสุดที่ดึงสดจาก GISTDA

- **ทำ:** ในส่วนคุณภาพอากาศของหน้าแรก ผู้ชมเห็นค่าล่าสุดที่ดึงสดจาก GISTDA โดยไม่ต้องรอ rebuild ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ ค่าล่าสุด, SCHEMA §12.1 และ CODING_STANDARDS §4 "เว็บภายนอก":
  - ตัวเลขใหญ่คือค่าเฉลี่ย 24 ชั่วโมงของอำเภอ ตามด้วยระดับคุณภาพอากาศ "เกินมาตรฐาน/ไม่เกินมาตรฐาน" และ "ณ {เวลา} · {วันที่}" · ค่าของชั่วโมงล่าสุดเป็นบรรทัดรอง
  - กราฟแท่งรายชั่วโมง 24 ช่องย้อนจากชั่วโมงของค่าล่าสุด สีเดียวและไม่มีเส้นมาตรฐาน ชั่วโมงที่ไม่มีค่าเว้นว่าง · คาดการณ์ 3 ชั่วโมงเป็นแท่งเส้นประพร้อมป้าย "คาดการณ์" · tooltip ทั้งตอนชี้และโฟกัส
  - ไม่มีบรรทัดบอกสถานะการดึง และไม่มีบรรทัดอธิบายช่องว่างหรือรายการค่าคาดการณ์
  - ตัวอ่าน `src/lib/dc/pm25-live.ts` รับ `fetch` จากภายนอก เรียก 3 endpoint ตอนเปิดหน้าและทุก 60 นาทีขณะแท็บแสดงอยู่ กลับมาที่แท็บหลังเกิน 60 นาทีให้ดึงทันที · อ่านเวลาที่ลงท้าย `Z` เป็นเวลาไทย · คืน "ซ่อน" เมื่อคำขอใดล้ม หมดเวลา หรือคำตอบผิดรูป
  - ระหว่างโหลดจองพื้นที่ไว้ · เมื่อซ่อน ส่วนค่าล่าสุดหายไปทั้งก้อน และแนวโน้ม 30 วันกว้างเต็มส่วน
  - `dc:check` ไม่พึ่ง GISTDA จริง (CODING_STANDARDS §5 แถว "หน้าเว็บ")
- **ขึ้นกับ:** F105
- **ตรวจรับ:**
  1. เทสต์ของตัวอ่านค่าล่าสุดด้วย stub ของ `fetch` ที่ตัดจาก JSON จริงของ GISTDA ครอบ:
     - สำเร็จ
     - ชั่วโมงที่ขาด 3 ชั่วโมงกลายเป็นช่องว่างในตำแหน่งที่ถูก
     - เวลา `…T13:00:00.000Z` แสดงเป็น 13:00 น.
     - endpoint ใดล้ม หมดเวลา หรือผิดรูป ได้ "ซ่อน"
     - ไม่มีแถว 5406 ได้ "ซ่อน"
  2. Playwright ใน PR บนหน้าแรกที่ build แล้ว:
     - GISTDA ตอบ: ค่าตรงกับ JSON ของ GISTDA ในชั่วโมงเดียวกัน
     - GISTDA ถูกบล็อก: ส่วนค่าล่าสุดไม่อยู่บนหน้า ไม่มี error ใน console และส่วนอื่นไม่ขยับนอกจากพื้นที่ของส่วนนี้
     - tooltip เปิดได้ด้วยคีย์บอร์ด
  3. `npm run dc:check` ผ่านทั้งตอนที่ GISTDA ตอบและไม่ตอบ (ไม่ขึ้นกับเครือข่ายภายนอก)
  4. `dc:budget` ผ่านงบ 170 KB และ `dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  5. PR มีภาพที่ 1280px กับ 390px วางคู่กับต้นแบบ PM2.5 V0.2
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F107 ตรวจรับ Track P บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** ตรวจรับ Track P บนเว็บจริงหลังทุกใบ merge และ Cloudflare Pages deploy แล้ว · งานคน ทำผ่าน `/wizard` และบันทึกผลใน issue นี้ (`docs/agents/page-checks.md` "On the live site")
- **ขึ้นกับ:** F102, F104, F106
- **ตรวจรับ:**
  1. เช้าวันถัดไป: `system_logs` มี rebuild ของ PM2.5 หนึ่งครั้ง และหน้าแรกกับรายงานแสดงค่าของเมื่อวาน · บันทึกเวลาที่ค่าของเมื่อวานเข้าชีตและขึ้นเว็บ ถ้าต่างจากประโยคใน SPEC §2.13 ให้แก้ SPEC ใน PR เล็ก
  2. ค่าของ 3 วันบนรายงาน (อำเภอ 1 วัน ตำบล 2 วัน) ตรงกับ CSV ที่ดาวน์โหลดเองจาก pm25.gistda.or.th
  3. ส่วนค่าล่าสุดบนมือถือและจอกว้างตรงกับเว็บ GISTDA ในชั่วโมงเดียวกัน และเปิดค้างไว้เกินหนึ่งชั่วโมงแล้วค่าอัปเดตเอง
  4. `npm run dc:lcp -- --live / /reports/pm25`: ค่ากลางของทั้งสองหน้าต่ำกว่า 2.5 วินาที และ `built_at` ไม่เปลี่ยนระหว่างวัด
  5. `/` และ `/reports/pm25` ไม่เลื่อนแนวนอนที่ 320px
  6. หน้า Executions ของ Apps Script ไม่มีรอบที่ล้มใน 24 ชั่วโมง และเวลารันรวมของ trigger ต่อวันอยู่ในโควตา
  7. บันทึกผลพร้อมภาพใน issue นี้ แล้วรัน `/retro` ของ Track P

---

## Track Q: impeccable ร่วมกับ workflow ของ matt

- ไม่มี spec issue: ข้อตัดสินใจของ grill 9 ธ.ค. 2569 อยู่ใน body ของ F108 (#426) · เหตุผลใน ADR-0021 (D20) · กติกาการใช้ใน `docs/agents/impeccable.md` · ไม่มีต้นแบบหน้าจอใหม่ ต้นแบบใน `docs/reference/` ยังเป็นแบบอ้างอิงด้านหน้าตา · Track Q ไม่แก้ค่า token โค้ด หรือหน้าตาใด ๆ · ticket F108–F109 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) และเพิ่มข้อเหล่านี้:
  - **ด่าน:** ทั้งสองใบเป็นงานเอกสาร ผ่าน `npm run lint` · `git status` หลังรัน `impeccable` ไม่มีไฟล์ใต้ `.impeccable/`
  - **คำสั่ง:** ไม่ใช้ `live`, `generate` และ `npx impeccable login` (`docs/agents/impeccable.md`)
- ลำดับ: F108 ก่อน · F109 ขึ้นกับ F108 · หลังปิด F109 รัน `/retro` ของ Track Q แล้วผู้ใช้สั่ง `critique` ทีละหน้า

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F108 | เอกสาร Track Q: impeccable ร่วมกับ workflow ของ matt ใน ADR-0021, CLAUDE.md, docs/agents และ FEATURES | — | #426 |
| F109 | DESIGN.md จากโค้ดของ Data Center และ PA ด้วย `/impeccable document` | F108 | #427 |

### F108 เอกสาร Track Q

- **ทำ:** ใน branch `feat/F108-impeccable-docs` เขียน ADR-0021 และแถว D20 ใน SPEC §15 · หมายเหตุใน ADR-0012 · `docs/agents/impeccable.md` (ขอบเขต ตารางคำสั่ง 3 กลุ่ม ขั้น `audit` ใน `/implement` `critique` และ `shape` นอก ticket โหมดของหน้า hook ข้อควรระวัง) · CLAUDE.md (กฎแข็ง ขั้นใน Workflow รายการใน Docs map) · หลักฐานของ `audit` ใน `docs/agents/pr-body.md` · `.impeccable/` ใน `.gitignore` · PRODUCT.md ด้วย `/impeccable init` จากข้อตัดสินใจใน #426 โดยไม่ถามผู้ใช้ซ้ำ · ส่วนนี้ของ FEATURES และบรรทัดในส่วน "กติกา" · แล้ว PR เข้า `main` · งานเอกสารล้วน ไม่มีโค้ด
- **ตรวจรับ:**
  1. เอกสารทุกไฟล์ข้างบนสะท้อนข้อตัดสินใจใน body ของ #426 ครบทุกข้อ ไม่ขัดกับ GLOSSARY และ ADR ที่มีอยู่
  2. `impeccable context` ไม่รายงาน `NO_PRODUCT_MD` · PRODUCT.md ไม่มีเรื่องสี ฟอนต์ หรือหน้าตา
  3. `git status` หลังรัน `impeccable` ไม่มีไฟล์ใต้ `.impeccable/`
  4. CLAUDE.md เพิ่มไม่เกิน 3 บรรทัด
  5. FEATURES มีดัชนี F108–F109 พร้อมเลข issue และเกณฑ์ตรวจรับของ F109
  6. `npm run lint` ผ่าน และ PR merge แล้ว

### F109 DESIGN.md จากโค้ดของ Data Center และ PA ด้วย `/impeccable document`

- **ทำ:** ใน branch `feat/F109-design-md` สร้าง DESIGN.md ที่ root ด้วย `/impeccable document` แบบ scan จาก token ใน `@theme` ของ `src/app/globals.css` และ component ที่ใช้จริง ไม่ใช้แบบ seed และไม่เปิดเวิร์กช็อปโลกภาพ (ADR-0021)
  - ไฟล์เดียว: เนื้อหาหลักเป็น token `dc-*` ของ Data Center (รวมสีระดับคุณภาพอากาศ `dc-air-*` ของ GISTDA) แล้วมีส่วนของ PA ที่ใช้ `brand-*` โทน V7.6 ไม่ใช้ `dc-*` และอยู่ใต้ Masthead กับ Footer ร่วมกัน (ADR-0019)
  - ต้นไฟล์ระบุว่าเมื่อขัดกันให้ถือ SPEC §9 และ ADR และชี้ไปต้นแบบใน `docs/reference/`
  - Do's and Don'ts ดึงจากกติกาที่มีอยู่ (SPEC §9.1, CODING_STANDARDS §4) ไม่แต่งกติกาใหม่
  - ไม่แก้ค่า token โค้ด หรือหน้าตาใด ๆ · `.impeccable/design.json` ที่สร้างคู่กันอยู่นอก git
- **ขึ้นกับ:** F108
- **ตรวจรับ:**
  1. ค่าสีทุกตัวใน frontmatter ตรงกับ `globals.css` (PR มีตารางเทียบ token ต่อ token) และไม่มี token ที่โค้ดไม่ได้ใช้
  2. ฟอนต์ ขนาดตัวอักษร และเป้ากดตรงกับ SPEC §9.1 (Prompt, Sarabun ไม่เล็กกว่า 12px, 44px)
  3. `impeccable context` โหลด DESIGN.md ได้ ไม่มี `CONTEXT_STALE`
  4. `git status` ไม่มีไฟล์ใต้ `.impeccable/` · diff มีแค่ DESIGN.md (และ FEATURES ถ้าต้องแก้)
  5. `npm run lint` ผ่าน
  6. หลัง merge รัน `/retro` ของ Track Q

## Track R: หน้าแรกตาม critique

- ไม่มี spec issue: ข้อตัดสินใจของ grill 9 ธ.ค. 2569 หลัง `/impeccable critique` ของหน้าแรก (27/40) อยู่ใน body ของ F110 (#431) · เหตุผลในข้อ "แก้ 9 ธ.ค. 2569" ของ ADR-0020 และ ADR-0018 ไม่มี ADR ใหม่ · ขอบเขตใน SPEC §2.14 · สัญญาใน SPEC §9.1 (เป้ากดของกราฟแท่งบนจอสัมผัส, กลุ่มที่ Tab เข้าครั้งเดียว, โครงรอโหลด, `text-wrap: pretty`), §9.2 (Hero และค่าชั่วโมงล่าสุดใน Hero, ข้อมูลพื้นที่, เปรียบเทียบ, โครงสร้างประชากร, ส่วนคุณภาพอากาศ, ตารางจุดที่ต่างจาก design.md), §9.6 (งบของ Track R) · `Pm25Live` ใน SCHEMA §9 และ endpoint ใน §12.1 · กติกาโค้ดใน CODING_STANDARDS §4 (เว็บภายนอก) และ §5 · คำศัพท์ใน GLOSSARY ("ค่าชั่วโมงล่าสุด", "คำแนะนำสุขภาพ", "กลุ่มเสี่ยง") · หน้าตาที่มีอยู่ใน DESIGN.md · ไม่มีต้นแบบหน้าจอใหม่ ผลของ critique อยู่ใน `.impeccable/critique/` ซึ่ง git ไม่เก็บ · ticket F110–F118 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) และเพิ่มข้อเหล่านี้:
  - **ด่าน:** ใบโค้ด (F111–F117) ผ่าน `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ทุกใบ และรัน `/impeccable audit /` กับ `npm run dc:compare` ก่อน `code-review` ตาม CLAUDE.md · ใบที่เพิ่มไฟล์เทสต์เพิ่มชื่อในตาราง CODING_STANDARDS §5 · ใบที่เปลี่ยนสิ่งที่ `dc:check` หรือ `dc:budget` ตรวจ แก้ CODING_STANDARDS §5 แถว "หน้าเว็บ" และ `docs/agents/page-checks.md` ให้ตรงกับที่ทำ (F111 เปลี่ยนสิ่งที่ `dc:check` คาดเมื่อ GISTDA ถูกบล็อก จากส่วนค่าล่าสุดหายเป็นบรรทัดเดียว) · ใบที่เพิ่มหรือเปลี่ยนหน้าตาอัปเดต DESIGN.md ในใบเดียวกัน (ADR-0021)
  - **GISTDA:** Playwright ของใบและ `dc:check` ไม่พึ่ง GISTDA จริง: ตอบด้วย fixture ของ `pm25-live.test.ts` หน่วงคำตอบ หรือบล็อกคำขอ ตามสถานะที่ตรวจ
  - **ตรวจรับหน้าตา:** ใบที่เปลี่ยนหน้าตาแนบภาพที่ความกว้างในเกณฑ์ของใบใน PR
  - **LCP:** ตาม SPEC §9.6 "งบของ Track R"
- ลำดับ: F110 ก่อน · F111 ขึ้นกับ F110 · F112 และ F113 ขึ้นกับ F111 เพราะใช้ผลดึงชุดเดียวของ F111 · F114, F115 และ F116 ขึ้นกับ F110 · F117 ขึ้นกับ F116 เพราะใช้ตัวจัดการกลุ่มลูกศรของ F116 · F118 (`ready-for-human` ทำผ่าน `/wizard`) ขึ้นกับ F112–F117 · `main` ขึ้นเว็บทุกครั้งที่ merge แต่ละใบจึงต้องสมบูรณ์ในตัว · หลังปิด F118 รัน `/retro` ของ Track R และ `/impeccable critique` หน้าแรกอีกครั้ง

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F110 | เอกสาร Track R: หน้าแรกตาม critique ใน SPEC, ADR-0018, ADR-0020, GLOSSARY, DESIGN.md และ FEATURES | — | #431 |
| F111 | ส่วนคุณภาพอากาศ: ระหว่างโหลดและเมื่อดึงค่าล่าสุดจาก GISTDA ไม่สำเร็จ | F110 | #432 |
| F112 | Hero: ค่าชั่วโมงล่าสุดของ PM2.5 จาก GISTDA | F111 | #433 |
| F113 | ส่วนคุณภาพอากาศ: คำแนะนำสุขภาพของกรมควบคุมมลพิษตามระดับปัจจุบัน | F111 | #434 |
| F114 | กราฟ PM2.5 บนหน้าแรก: แตะหรือลากเลือกแท่งบนจอสัมผัส | F110 | #435 |
| F115 | ส่วนข้อมูลพื้นที่: ตำบลที่เลือกเด่นขึ้น แผนที่ติดคอลัมน์ focus ของรูปตำบล และการปัดบนมือถือ | F110 | #436 |
| F116 | ส่วนเปรียบเทียบประชากร: เรียงตามจำนวนประชากร ตัวเลขต่อปลายแท่ง และกลุ่มที่ Tab เข้าครั้งเดียว | F110 | #437 |
| F117 | ส่วนโครงสร้างประชากร: รายละเอียดใต้แถวที่กด กลุ่มที่ Tab เข้าครั้งเดียว และการ์ด 60+ | F116 | #438 |
| F118 | ตรวจรับ Track R บนเว็บจริง (คนทำ, `/wizard`) | F112, F113, F114, F115, F117 | #439 |

### F110 เอกสาร Track R

- **ทำ:** ใน branch `feat/F110-track-r-docs` นำ GLOSSARY ("ค่าชั่วโมงล่าสุด", "คำแนะนำสุขภาพ", "กลุ่มเสี่ยง") และข้อ "แก้ 9 ธ.ค. 2569" ของ ADR-0020 กับ ADR-0018 ที่เขียนไว้ระหว่าง grill เข้า branch แล้วแก้: SPEC สถานะ, §2.12 (งบ), §2.14 (ขอบเขต), §9.1, §9.2, §9.6, D17, D19 · comment ของ `Pm25Live` ใน SCHEMA §9 และข้อผิดรูปใน §12.1 · CODING_STANDARDS §4 "เว็บภายนอก" และงบใน §5 · `docs/agents/impeccable.md` และ PRODUCT.md (งบ) · DESIGN.md ขั้นตัวเลขสถิติ (28–56px ที่โค้ดใช้) โดยไม่เปลี่ยนขนาด · `dc:budget` ขีด 200 KB · ส่วนนี้ของ FEATURES และรายการใบเอกสารในส่วน "กติกา" · แล้ว PR เข้า `main` · โค้ดมีอย่างเดียวคือขีดงบของ `dc:budget`
- **ตรวจรับ:**
  1. เอกสารทุกไฟล์ข้างบนสะท้อนข้อตัดสินใจใน body ของ #431 ครบทุกข้อ ไม่ขัดกับ GLOSSARY และ ADR ที่มีอยู่
  2. ไม่มีที่ใดใน SPEC, CODING_STANDARDS, docs/agents และ CLAUDE.md ที่ยังระบุ 170 KB เป็นงบปัจจุบัน (ประวัติใน ADR ไม่นับ)
  3. `npm run dc:budget` รายงานงบ 200 KB และผ่าน
  4. ขนาดในขั้นตัวเลขสถิติของ DESIGN.md ตรงกับโค้ด
  5. FEATURES มีดัชนี F110–F118 พร้อมเลข issue และเกณฑ์ตรวจรับตรงกับ body ของแต่ละ issue
  6. `npm run lint` และ `npm test` ผ่าน และ PR merge แล้ว

### F111 ส่วนคุณภาพอากาศ: ระหว่างโหลดและเมื่อดึงค่าล่าสุดจาก GISTDA ไม่สำเร็จ

- **ทำ:** ผู้ชมที่เปิดหน้าแรกเห็นว่าค่าล่าสุดของ PM2.5 กำลังโหลด และเมื่อ GISTDA ไม่ตอบก็รู้ว่าค่าล่าสุดยังโหลดไม่ได้และไปดูที่ GISTDA ได้ แทนพื้นที่ว่างแล้วหายเงียบ ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ โครง และ การดึง:
  - ระหว่างรอค่าแรก: โครงสีเทาแบบกล่องรอโหลดของ SPEC §9.1 (F91) ในพื้นที่ที่จองไว้ ความสูงเท่าตอนได้ค่า · ตั้งลดการเคลื่อนไหวเป็นโครงนิ่ง
  - ดึงไม่สำเร็จทุกกรณีของ SPEC §9.2 (ล้ม หมดเวลา ผิดรูป ไม่มีแถว 5406): ก้อนค่าล่าสุดเหลือบรรทัดเดียว "ค่าล่าสุดจาก GISTDA ยังโหลดไม่ได้ · ดูที่ pm25.gistda.or.th" (ลิงก์) ไม่มีตัวเลขหรือค่าเก่า · รอบดึงถัดไปที่สำเร็จแทนด้วยค่าจริง · แนวโน้มคงความกว้างเดิม
  - prefactor: ผลดึงค่าล่าสุดเป็นชุดเดียวที่ส่วนอื่นของหน้าใช้ร่วมได้ (Hero ใน F112 และคำแนะนำสุขภาพใน F113) โดยหน้าตาของใบนี้ไม่ต้องรอสองใบนั้น
  - `dc:check` คาดบรรทัดเดียวแทนการหายเมื่อ GISTDA ถูกบล็อก และ CODING_STANDARDS §5 แถว "หน้าเว็บ" ตาม
- **ขึ้นกับ:** F110
- **ตรวจรับ:**
  1. เทสต์ของตัวอ่านค่าล่าสุด: ผู้ใช้สองตัวบนหน้าเดียวกันได้ค่าชุดเดียว และเปิดหน้าหนึ่งครั้งเรียก GISTDA ชุดเดียว (นับจาก stub ของ `fetch`) · ทุกกรณีล้มของ SPEC ได้สถานะ "ดึงไม่สำเร็จ"
  2. Playwright บนหน้าแรกที่ build แล้ว ที่ 1280px และ 390px:
     - GISTDA ช้า: เห็นโครงสีเทา และกรอบไม่เปลี่ยนความสูงเมื่อค่ามา (แนวโน้มไม่ขยับ)
     - ตั้งลดการเคลื่อนไหว: โครงนิ่ง
     - GISTDA ถูกบล็อก: บรรทัดเดียวพร้อมลิงก์ `https://pm25.gistda.or.th/` ไม่มีตัวเลข ไม่มี error ใน console แนวโน้มกว้างเท่าเดิม
     - ล้มแล้วรอบถัดไปสำเร็จ: บรรทัดถูกแทนด้วยค่า
  3. `npm run dc:check` ผ่านโดยไม่พึ่ง GISTDA จริง · `npm run dc:contrast` ของบรรทัดใหม่ผ่าน AA
  4. `npm run dc:budget` ผ่าน และ `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  5. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F112 Hero: ค่าชั่วโมงล่าสุดของ PM2.5 จาก GISTDA

- **ทำ:** ผู้ชมที่เปิดหน้าแรกเห็นค่า PM2.5 ของชั่วโมงล่าสุดใน Hero ตั้งแต่จอแรก และกดไปส่วนคุณภาพอากาศได้ทันที แทนการเลื่อนผ่านส่วนประชากรทั้งหมด (บนมือถือราว 4.3 จอ) ตาม SPEC §9.2 "ค่าชั่วโมงล่าสุดใน Hero" และ ADR-0020 (แก้ 9 ธ.ค. 2569):
  - ก้อน "PM2.5 ชั่วโมงล่าสุด" ตัวเลข µg/m³ "ณ HH:MM น. · {วันที่}" และลิงก์ "ดูคุณภาพอากาศ" · ไม่มีสีหรือชื่อระดับ ไม่มีคำแนะนำ
  - ตั้งแต่ 1024px แทนคำโปรยใต้ "สอง." · จอที่แคบกว่าเป็นบรรทัดย่อในแถบภาพ หัวเรื่องและปุ่มยังอยู่ในจอแรก
  - ใช้ผลดึงชุดเดียวกับส่วนคุณภาพอากาศ (F111) · ระหว่างโหลดเป็นโครงสีเทาบนพื้นเข้ม · เรียกไม่สำเร็จหรือไม่มี `pm25.json` → Hero แบบเดิม ไม่มีข้อความผิดพลาด
  - ตัวเลขเล็กกว่าก้อนหัวเรื่อง LCP ยังเป็นข้อความของ Hero
  - คำบรรยายของ Hero เพิ่ม "คุณภาพอากาศ" ตาม SPEC §9.2
  - DESIGN.md บันทึกก้อนใหม่ใน Hero
- **ขึ้นกับ:** F111
- **ตรวจรับ:**
  1. Playwright บนหน้าแรกที่ build แล้ว ที่ 1280px, 390px และ 360px:
     - GISTDA ตอบ: ค่าใน Hero เท่ากับค่าชั่วโมงล่าสุดในส่วนคุณภาพอากาศ เวลาถูก ลิงก์พาไปหัวเรื่องของส่วนนั้นโดย Masthead ไม่บัง
     - ไม่มีสีหรือชื่อระดับใน Hero
     - GISTDA ช้า: โครงสีเทาบนพื้นเข้ม และ Hero ไม่เปลี่ยนความสูงเมื่อค่ามา
     - GISTDA ถูกบล็อก: จอกว้างมีคำโปรยเดิม จอแคบเป็นแถบภาพเดิม ไม่มีข้อความผิดพลาด
     - build ไม่มี `pm25.json`: Hero เหมือน `main`
     - ที่ 390px หัวเรื่องและปุ่ม "สำรวจข้อมูลพื้นที่" อยู่ในจอแรก
     - เปิดหน้าหนึ่งครั้งเรียก GISTDA ชุดเดียว
  2. ผล Lighthouse ของ `npm run dc:lcp` ระบุ element ของ LCP เป็นข้อความของ Hero ไม่ใช่ตัวเลข PM2.5 และค่ากลางช้ากว่า `main` ไม่เกิน 10%
  3. `npm run dc:contrast` ของก้อน PM2.5 บนพื้นเข้มผ่าน AA · ไม่เลื่อนแนวนอนที่ 320px
  4. `npm run dc:budget` ผ่าน · `npm run dc:check` ผ่านโดยไม่พึ่ง GISTDA จริง
  5. PR มีภาพ Hero ที่ 1280px และ 390px ทั้งตอนได้ค่า ตอนโหลด และตอนล้ม
  6. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  7. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F113 ส่วนคุณภาพอากาศ: คำแนะนำสุขภาพของกรมควบคุมมลพิษตามระดับปัจจุบัน

- **ทำ:** ผู้ชมที่ดูค่าฝุ่นบนหน้าแรกรู้ว่าระดับตอนนี้ควรปฏิบัติตัวอย่างไร ทั้งประชาชนทั่วไปและกลุ่มเสี่ยง จากข้อความทางการของกรมควบคุมมลพิษ ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ คำแนะนำสุขภาพ และ ADR-0020 (แก้ 9 ธ.ค. 2569):
  - แถวสุดท้ายของกรอบคุณภาพอากาศ เต็มความกว้าง ต่อจากค่าล่าสุดและแนวโน้ม
  - เฉพาะของระดับคุณภาพอากาศของค่าเฉลี่ย 24 ชั่วโมงล่าสุด เปลี่ยนเมื่อค่าเปลี่ยนระดับ (ใช้ผลดึงชุดเดียวของ F111)
  - ประชาชนทั่วไปก่อน แล้วกลุ่มเสี่ยง · ระดับที่สองกลุ่มมีข้อความเดียวกัน (ดีมาก, มีผลต่อสุขภาพ) แสดงครั้งเดียว
  - ข้อความของกรมควบคุมมลพิษคำต่อคำจาก `https://air4thai.pcd.go.th/webV3/#/AQIInfo` ครบ 5 ระดับ อ่านซ้ำตอนทำใบนี้และบันทึกวันที่อ่าน พร้อมตรวจนิยามในแถว "กลุ่มเสี่ยง" ของ GLOSSARY กับหน้าเดียวกัน · กำกับ "(กรมควบคุมมลพิษ)" ลิงก์ไปหน้านั้น · ชื่อระดับยังเป็นของ GISTDA
  - ระหว่างโหลดเป็นโครงสีเทา 2 บรรทัด · เรียกไม่สำเร็จ → ไม่มีแถวนี้
- **ขึ้นกับ:** F111
- **ตรวจรับ:**
  1. เทสต์: ทั้ง 5 ระดับได้ข้อความตรงกับ Air4Thai คำต่อคำ (ทั้งสองกลุ่ม) · ค่าที่ขอบ 15.0, 15.1, 25.0, 25.1, 37.5, 37.6, 75.0, 75.1 (หลังปัดตาม SCHEMA §12.3) ได้คำแนะนำของระดับที่ถูก · ระดับที่ข้อความเหมือนกันได้ข้อความเดียว
  2. Playwright บนหน้าแรกที่ build แล้ว ที่ 1280px และ 390px: แถวคำแนะนำอยู่ท้ายกรอบเต็มความกว้าง ลิงก์ที่มาไป Air4Thai · GISTDA ช้า: โครงสีเทา 2 บรรทัด · GISTDA ถูกบล็อก: ไม่มีแถวนี้ ไม่มี error ใน console
  3. ตัวอักษรไม่เล็กกว่า 12px และ `npm run dc:contrast` ผ่าน AA
  4. `npm run dc:budget` ผ่าน และ `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  5. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F114 กราฟ PM2.5 บนหน้าแรก: แตะหรือลากเลือกแท่งบนจอสัมผัส

- **ทำ:** ผู้ชมบนมือถือแตะหรือลากนิ้วบนกราฟแนวโน้ม 30 วันและกราฟรายชั่วโมงแล้วอ่านค่าของแต่ละแท่งได้ แทนการเล็งแท่งกว้าง 8–10px ตาม SPEC §9.1 "สถานะของ control" และ §9.2 ข้อ tooltip:
  - แตะหรือลากนิ้วแนวนอนตรงไหนบนพื้นที่กราฟก็เลือกแท่งที่ใกล้ที่สุดและขึ้น tooltip ของแท่งนั้น ทั้งแนวโน้มและกราฟรายชั่วโมง
  - ปัดแนวตั้งที่เริ่มบนกราฟยังเลื่อนหน้าได้
  - grid ของคีย์บอร์ด (Tab ครั้งเดียว ลูกศร Home End) และการชี้ด้วยเมาส์เหมือนเดิม
  - tooltip ไม่บังบรรทัด "เกินมาตรฐาน X วัน จาก N วันที่มีข้อมูล" ที่ 390px
- **ขึ้นกับ:** F110
- **ตรวจรับ:**
  1. Playwright ด้วย touch ที่ 390px บนหน้าแรกที่ build แล้ว:
     - ลากแนวนอนข้ามแนวโน้ม 30 วัน: tooltip เปลี่ยนตามแท่งตามลำดับ
     - แตะช่องว่างระหว่างแท่ง: ได้แท่งที่ใกล้ที่สุด
     - ปัดแนวตั้งที่เริ่มบนกราฟ: หน้าเลื่อน
     - กราฟรายชั่วโมงได้ผลเดียวกัน
  2. คีย์บอร์ดและเมาส์ได้ผลเหมือน `main` (เทสต์หรือ Playwright เดิมยังผ่าน)
  3. ที่ 390px กรอบของ tooltip ไม่ทับบรรทัดสรุปเหนือกราฟ
  4. `npm run dc:budget` ผ่าน และ `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  5. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F115 ส่วนข้อมูลพื้นที่: ตำบลที่เลือกเด่นขึ้น แผนที่ติดคอลัมน์ focus ของรูปตำบล และการปัดบนมือถือ

- **ทำ:** ผู้ชมเห็นชัดว่าตำบลไหนถูกเลือกบนแผนที่ แผนที่อยู่ในจอขณะอ่านรายการหมู่บ้านบนจอกว้าง ผู้ใช้คีย์บอร์ดเห็น focus ตามรูปตำบล และบนมือถือการปัดผ่านแผนที่ไม่ติด ตาม SPEC §9.2 แถว "ข้อมูลพื้นที่":
  - ขณะเลือกตำบล ตำบลอื่นจางลง (สีพื้นและเส้นขอบเบาลง) · ไม่เลือก → เหมือนเดิม
  - จอ 1024px ขึ้นไป แผนที่ `sticky` ในคอลัมน์เมื่อแผงตำบลยาวกว่า
  - focus ของรูปตำบลใช้สไตล์ hover (เส้นหนา) ไม่ใช่กรอบสี่เหลี่ยมรอบรูป
  - ทดสอบด้วย touch ว่าปัดแนวตั้งที่เริ่มบนแผนที่ที่ 390px เลื่อนหน้าหรือไม่ · ถ้าแผนที่ดักไว้ ปิดการลากนิ้วเดียวบนจอสัมผัส (ปุ่ม +/− และ pinch ยังใช้ได้) · บันทึกผลทั้งก่อนและหลังใน PR
  - แผนที่ยังเป็นตัวเลือกตำบล ไม่ระบายสีตามข้อมูล
- **ขึ้นกับ:** F110
- **ตรวจรับ:**
  1. Playwright ที่ 1440px เลือก "บ้านหนุน": ตำบลอื่นจางลงตามค่าที่ตั้ง · เส้นขอบของตำบลที่เลือกต่างจากพื้นรอบข้างไม่น้อยกว่า 3:1 · เลื่อนถึงหมู่บ้านสุดท้ายแล้วแผนที่ยังอยู่ในจอ
  2. Tab ถึงรูปตำบล: focus เป็นเส้นตามรูป ไม่มีกรอบสี่เหลี่ยม และ tooltip ชื่อตำบลยังขึ้น
  3. Playwright ด้วย touch ที่ 390px: ปัดแนวตั้งที่เริ่มบนแผนที่แล้วหน้าเลื่อน (ผลก่อนและหลังอยู่ใน PR)
  4. ขอบเขตตำบลโหลดไม่สำเร็จ: ข้อความเดิมและ `<select>` ยังใช้ได้
  5. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F116 ส่วนเปรียบเทียบประชากร: เรียงตามจำนวนประชากร ตัวเลขต่อปลายแท่ง และกลุ่มที่ Tab เข้าครั้งเดียว

- **ทำ:** ผู้ชมเห็นตำบลเรียงจากมากไปน้อยตั้งแต่เปิดหน้า อ่านตัวเลขติดแท่งบนจอกว้าง และผู้ใช้คีย์บอร์ดผ่านส่วนนี้ด้วย Tab ครั้งเดียว ตาม SPEC §9.1 "กลุ่มที่ Tab เข้าครั้งเดียว" และ §9.2 แถว "เปรียบเทียบประชากรรายตำบล":
  - ค่าเริ่มต้นเรียงตามจำนวนประชากร (ยอดเท่ากันเรียงตามลำดับตำบล) · ตัวเลือก "ตามรหัสตำบล" เปลี่ยนชื่อเป็น "ตามลำดับตำบล" · ตารางเรียงตามตัวเลือกเดียวกัน
  - จอกว้างวางตัวเลขต่อปลายแท่ง ไม่ชิดขอบขวาของกรอบ
  - แท่งของกราฟและแถวของตารางเป็นกลุ่มที่ Tab เข้าครั้งเดียว ลูกศร Home End เลื่อน Enter/Space เลือกตำบล · สถานะเลือกและชื่อสำหรับ screen reader เหมือนเดิม
  - บรรทัดใต้หัวข้อของส่วนใช้ `text-wrap: pretty`
  - prefactor: ตัวจัดการกลุ่มลูกศรที่ F117 ใช้กับแถวพีระมิดต่อได้
- **ขึ้นกับ:** F110
- **ตรวจรับ:**
  1. เทสต์: ลำดับเริ่มต้นตามจำนวนประชากร ยอดเท่ากันเรียงตามลำดับตำบล · ตัวจัดการกลุ่มลูกศร: ลูกศร Home End เลื่อนถูกตัว ขอบไม่วน และตัวที่ถูกเลือกเป็นจุดที่ Tab เข้า
  2. Playwright ที่ 1440px และ 390px บนหน้าแรกที่ build แล้ว:
     - เปิดหน้า: ตัวเลือก "ตามจำนวนประชากร" ถูกเลือก
     - Tab เข้ากลุ่มครั้งเดียว ลูกศรเลื่อน Enter เลือกตำบลแล้วแผง แผนที่ และพีระมิดตาม · Tab ถัดไปออกจากกลุ่ม
     - ที่ 1440px ตัวเลขอยู่ห่างปลายแท่งไม่เกินระยะที่ตั้ง
     - ที่ 390px บรรทัดใต้หัวข้อไม่มีคำเดียวตกบรรทัดสุดท้าย
  3. `npm run dc:check` ยังเทียบตัวเลขข้างแท่งกับตารางผ่าน
  4. `npm run dc:budget` ผ่าน และ `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  5. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  6. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F117 ส่วนโครงสร้างประชากร: รายละเอียดใต้แถวที่กด กลุ่มที่ Tab เข้าครั้งเดียว และการ์ด 60+

- **ทำ:** ผู้ชมที่กดแถวช่วงอายุเห็นยอดรวมและร้อยละใต้แถวนั้นทันที แทนที่จะไปขึ้นท้ายพีระมิดนอกจอ ผู้ใช้คีย์บอร์ดผ่าน 17 แถวด้วย Tab ครั้งเดียว และการ์ด 60+ บนจอกว้างไม่ยืดว่าง ตาม SPEC §9.1 "กลุ่มที่ Tab เข้าครั้งเดียว" และ §9.2 แถว "โครงสร้างประชากร":
  - รายละเอียดของแถวช่วงอายุ (ยอดรวมและร้อยละของพื้นที่) แสดงใต้แถวที่กดหรือ focus · ข้อความสำหรับ screen reader เหมือนเดิม
  - 17 แถวเป็นกลุ่มที่ Tab เข้าครั้งเดียว ด้วยตัวจัดการกลุ่มลูกศรของ F116
  - การ์ดสรุปอายุ 60 ปีขึ้นไปสูงตามเนื้อหาบนจอกว้าง
  - บรรทัดใต้หัวข้อของส่วนใช้ `text-wrap: pretty`
- **ขึ้นกับ:** F116
- **ตรวจรับ:**
  1. Playwright ที่ 390px และ 1440px บนหน้าแรกที่ build แล้ว:
     - แตะแถว 60–64: รายละเอียดอยู่ใต้แถวนั้นในจอเดียวกัน
     - Tab เข้า 17 แถวครั้งเดียว ลูกศรเลื่อน Enter/Space กด · Tab ถัดไปออกจากกลุ่ม
     - ที่ 1440px ความสูงของการ์ด 60+ เท่าเนื้อหา
     - ที่ 390px บรรทัดใต้หัวข้อไม่มีคำเดียวตกบรรทัดสุดท้าย
     - เลือกตำบลแล้วพีระมิดและรายละเอียดเป็นของตำบลนั้น
  2. `npm run dc:check` ผ่าน
  3. `npm run dc:budget` ผ่าน และ `npm run dc:lcp` ของ `/` ช้ากว่า `main` ไม่เกิน 10%
  4. `/impeccable audit /` และ `npm run dc:compare` ตาม CLAUDE.md
  5. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F118 ตรวจรับ Track R บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** ตรวจรับ Track R บนเว็บจริงหลังทุกใบ merge และ Cloudflare Pages deploy แล้ว · งานคน ทำผ่าน `/wizard` และบันทึกผลใน issue นี้ (`docs/agents/page-checks.md` "On the live site")
- **ขึ้นกับ:** F112, F113, F114, F115, F117
- **ตรวจรับ:**
  1. ค่าชั่วโมงล่าสุดใน Hero และค่าในส่วนคุณภาพอากาศตรงกับเว็บ GISTDA ในชั่วโมงเดียวกัน บนมือถือและจอกว้าง · เปิดค้างไว้เกินหนึ่งชั่วโมงแล้วค่าอัปเดตเอง
  2. คำแนะนำสุขภาพตรงกับระดับที่แสดง และตรงกับข้อความบน Air4Thai
  3. บนมือถือจริง: ปัดแนวตั้งที่เริ่มบนแผนที่แล้วหน้าเลื่อน · ลากนิ้วบนกราฟ PM2.5 แล้ว tooltip ตามนิ้ว
  4. `npm run dc:lcp -- --live /`: ค่ากลางต่ำกว่า 2.5 วินาที และ `built_at` ไม่เปลี่ยนระหว่างวัด
  5. `/` ไม่เลื่อนแนวนอนที่ 320px
  6. บันทึกผลพร้อมภาพใน issue นี้ แล้วรัน `/retro` ของ Track R และ `/impeccable critique` หน้าแรกอีกครั้งเพื่อเทียบกับ 27/40

## Track S: หน้าแรกตาม critique รอบสอง

- ไม่มี spec issue: ข้อตัดสินใจของ grill 13 ธ.ค. 2569 หลัง `/impeccable critique` รอบสองของหน้าแรก (28/40) อยู่ใน body ของ F119 (#449) · เหตุผลในข้อ "แก้ 13 ธ.ค. 2569" ของ ADR-0020 ไม่มี ADR ใหม่ · ขอบเขตใน SPEC §2.15 · สัญญาใน SPEC §9.1 (กลุ่มที่ Tab เข้าครั้งเดียวรวม 8 ตำบลบนแผนที่, การบอกสถานะของปุ่ม "ลองอีกครั้ง", คำแนะนำสุขภาพไม่มีคำเดียวตกบรรทัด), §9.2 (หัวเรื่องของส่วน, ภาพรวมประชากร, ข้อมูลพื้นที่และชื่อตำบลบนแผนที่, ตารางเปรียบเทียบ, ค่าชั่วโมงล่าสุดใน Hero, ส่วนคุณภาพอากาศข้อ "ค่าค้าง" และ "ปุ่ม 'ลองอีกครั้ง'", ตารางจุดที่ต่างจาก design.md), §9.6 (ข้อ "Track S") · `Pm25Stale` ใน SCHEMA §9 และค่าค้างใน §12.1 · กติกาโค้ดใน CODING_STANDARDS §4 (เว็บภายนอก) และ §5 · คำศัพท์ใน GLOSSARY ("ค่าค้าง") · หน้าตาที่มีอยู่ใน DESIGN.md · ไม่มีต้นแบบหน้าจอใหม่ ผลของ critique อยู่ใน `.impeccable/critique/` และภาพป้ายชื่อตำบลของ grill อยู่ใน `.wizard/grill-20261213/` ซึ่ง git ไม่เก็บทั้งสองที่ · ticket F119–F127 มี "ขึ้นกับ" เป็น blocking relationship ของ GitHub
- ขั้นตอนทำงานและกติกาโค้ดเหมือนเฟส 1 (ส่วน "กติกา" ข้างบน) และเพิ่มข้อเหล่านี้:
  - **ด่าน:** ใบโค้ด (F120–F126) ผ่าน `npm run lint`, `npm test`, `npm run build`, `npm run dc:budget` และ `npm run dc:check` ทุกใบ และรัน `/impeccable audit /` กับ `npm run dc:compare -- /` ก่อน `code-review` ตาม CLAUDE.md · ใบที่เพิ่มไฟล์เทสต์เพิ่มชื่อในตาราง CODING_STANDARDS §5 · ใบที่เปลี่ยนสิ่งที่ `dc:check` หรือ `dc:budget` ตรวจ แก้ CODING_STANDARDS §5 แถว "หน้าเว็บ" และ `docs/agents/page-checks.md` ให้ตรงกับที่ทำ (F120 เพิ่มสถานะค่าค้าง) · ใบที่เพิ่มหรือเปลี่ยนหน้าตาอัปเดต DESIGN.md ในใบเดียวกัน (ADR-0021)
  - **GISTDA:** Playwright ของใบและ `dc:check` ไม่พึ่ง GISTDA จริง: ตอบด้วย fixture ของ `pm25-live.test.ts` (ค่าค้างคือ fixture ที่เวลาเก่า) หน่วงคำตอบ หรือบล็อกคำขอ ตามสถานะที่ตรวจ
  - **ตรวจรับหน้าตา:** ใบที่เปลี่ยนหน้าตาแนบภาพที่ความกว้างในเกณฑ์ของใบใน PR
  - **LCP:** ตาม SPEC §9.6 ข้อ "Track S"
- ลำดับ: F119 ก่อน · F120 ขึ้นกับ F119 · F121 ขึ้นกับ F120 เพราะปุ่มอยู่บนบรรทัดค่าค้างด้วย · F122–F126 ขึ้นกับ F119 · F127 (`ready-for-human` ทำผ่าน `/wizard`) ขึ้นกับ F121–F126 · `main` ขึ้นเว็บทุกครั้งที่ merge แต่ละใบจึงต้องสมบูรณ์ในตัว · หลังปิด F127 รัน `/retro` ของ Track S

| F | ชื่อ | ขึ้นกับ | issue |
|---|---|---|---|
| F119 | เอกสาร Track S: หน้าแรกตาม critique รอบสอง ใน SPEC, SCHEMA, ADR-0020, GLOSSARY, DESIGN.md และ FEATURES | — | #449 |
| F120 | ส่วนคุณภาพอากาศและ Hero: ค่าค้างของ GISTDA ไม่แสดงเป็นตัวเลข | F119 | #450 |
| F121 | ส่วนคุณภาพอากาศ: ปุ่ม "ลองอีกครั้ง" เมื่อดึงไม่สำเร็จหรือได้ค่าค้าง | F120 | #451 |
| F122 | ส่วนคุณภาพอากาศ: คำอธิบายค่าเฉลี่ย 24 ชั่วโมงและค่ามาตรฐาน | F119 | #452 |
| F123 | ส่วนข้อมูลพื้นที่: ตำบลบนแผนที่เป็นกลุ่มที่ Tab เข้าครั้งเดียว | F119 | #453 |
| F124 | ส่วนข้อมูลพื้นที่: ชื่อตำบลบนแผนที่ตามระดับซูม | F119 | #454 |
| F125 | หน้าแรก: ขนาดหัวเรื่องของส่วน และบรรทัดที่ตัดผิด | F119 | #455 |
| F126 | ส่วนประชากร: คอลัมน์รวมในตาราง ภาพรวม 2×2 บนมือถือ และแผงที่ไม่ซ้ำยอดทั้งอำเภอ | F119 | #456 |
| F127 | ตรวจรับ Track S บนเว็บจริง (คนทำ, `/wizard`) | F121, F122, F123, F124, F125, F126 | #457 |

### F119 เอกสาร Track S

- **ทำ:** ใน branch `feat/F119-track-s-docs` นำ GLOSSARY ("ค่าค้าง") และข้อ "แก้ 13 ธ.ค. 2569" ของ ADR-0020 ที่เขียนไว้ระหว่าง grill เข้า branch แล้วแก้: SPEC สถานะ, §2.15 (ขอบเขต), §3, §9.1, §9.2, §9.5, §9.6, D19 · `Pm25Stale` กับ comment ของ `Pm25Live` ใน SCHEMA §9 และข้อค่าค้างใน §12.1 · CODING_STANDARDS §4 "เว็บภายนอก" และ seam ของ `pm25-live.ts` ใน §5 · DESIGN.md ขั้นหัวเรื่องของส่วนบนหน้าแรก (ขนาดที่ F125 ตั้ง) · ส่วนนี้ของ FEATURES และรายการใบเอกสารในส่วน "กติกา" · body ของ #450–#457 เหลือ "What to build" กับชื่อหัวข้อใน FEATURES · แล้ว PR เข้า `main` · ไม่มีโค้ด
- **ตรวจรับ:**
  1. เอกสารทุกไฟล์ข้างบนสะท้อนข้อตัดสินใจใน body ของ #449 ครบทุกข้อ ไม่ขัดกับ GLOSSARY และ ADR ที่มีอยู่
  2. ไม่มีถ้อยคำเก่าของกฎที่ Track S กลับเหลือใน SPEC, SCHEMA, CODING_STANDARDS, DESIGN.md และ docs/agents (ประวัติใน ADR และ FEATURES ของใบเก่าไม่นับ)
  3. FEATURES มีดัชนี F119–F127 พร้อมเลข issue และเกณฑ์ตรวจรับตรงกับ body ของแต่ละ issue · body ของใบลูกเหลือ "What to build" กับชื่อหัวข้อใน FEATURES
  4. `npm run lint` และ `npm test` ผ่าน และ PR merge แล้ว

### F120 ส่วนคุณภาพอากาศและ Hero: ค่าค้างของ GISTDA ไม่แสดงเป็นตัวเลข

- **ทำ:** ผู้ชมไม่เห็น **ค่าค้าง** ของ GISTDA เป็นค่า "ชั่วโมงล่าสุด" อีก: เมื่อเวลาของค่าเก่ากว่านาฬิกาของเครื่องเกิน 3 ชั่วโมง หน้าบอกว่า GISTDA ยังไม่มีค่าใหม่ตั้งแต่เวลาใดแทนตัวเลข ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ ค่าค้าง, SCHEMA §12.1 และ ADR-0020 (แก้ 13 ธ.ค. 2569) · critique ข้อ F6:
  - ตัวอ่านรับนาฬิกาเข้ามา และทุกรอบที่ดึงสำเร็จเทียบเวลาของค่ากับนาฬิกาเป็นเวลาสัมบูรณ์ (SCHEMA §12.1) · ค้าง → `Pm25Stale` (SCHEMA §9) ที่ผลดึงชุดเดียวของหน้าส่งให้ทุกส่วน
  - ก้อนค่าล่าสุดเหลือบรรทัดเดียว "GISTDA ยังไม่มีค่าใหม่ตั้งแต่ {HH:MM} น. · {วันที่ไทย} · ดูที่ pm25.gistda.or.th" · Hero แบบเดิม · ไม่มีแถวคำแนะนำสุขภาพ · แนวโน้มคงความกว้างเดิม
  - ดึงไม่สำเร็จยังเป็นบรรทัดเดิม แยกจากค่าค้าง
  - `dc:check` และ `docs/agents/page-checks.md` รู้จักสถานะค่าค้าง และ CODING_STANDARDS §5 ตาม
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. ค่าค้าง: ก้อนค่าล่าสุดเหลือบรรทัดเดียว "GISTDA ยังไม่มีค่าใหม่ตั้งแต่ {HH:MM} น. · {วันที่ไทย} · ดูที่ pm25.gistda.or.th" ("pm25.gistda.or.th" ลิงก์ไป `https://pm25.gistda.or.th/`) ไม่มีตัวเลข ระดับ หรือกราฟรายชั่วโมง · แนวโน้มคงความกว้างเดิม
  2. ค่าค้าง: Hero เป็นแบบเดิม (คำโปรยตั้งแต่ 1024px แถบภาพไม่มีข้อความบนจอแคบ) และไม่มีแถวคำแนะนำสุขภาพ
  3. ตรวจทุกรอบดึง: รอบที่ได้ค่าไม่ค้างแทนบรรทัดด้วยค่าจริงทุกส่วน · รอบที่ได้ค่าค้างหลังเคยได้ค่าปกติเปลี่ยนเป็นบรรทัดนี้ ไม่ค้างค่าเดิม
  4. เทสต์ของตัวอ่านด้วยนาฬิกาที่ส่งเข้าไป: อายุ 3 ชั่วโมงพอดีไม่ค้าง · เกิน 3 ชั่วโมงค้าง · เวลาหลังนาฬิกาเครื่องไม่ค้าง · เวลาของ GISTDA อ่านเป็นเวลาไทยแม้ลงท้าย `Z` (SCHEMA §12.1)
  5. ดึงไม่สำเร็จยังเป็นบรรทัด "ค่าล่าสุดจาก GISTDA ยังโหลดไม่ได้…" แยกจากค่าค้าง
  6. `dc:check` และ `docs/agents/page-checks.md` รู้จักสถานะค่าค้าง (ตอบด้วย fixture ที่เวลาเก่า ไม่พึ่ง GISTDA จริง) · ไฟล์เทสต์ใหม่มีชื่อในตาราง CODING_STANDARDS §5
  7. ภาพสถานะค่าค้างที่ 390 และ 1440px ใน PR
  8. `npm run dc:contrast` ของบรรทัดค่าค้างผ่าน AA · `npm run dc:budget` ผ่าน และ `npm run dc:lcp -- /` ช้ากว่า `main` ไม่เกิน 10%
  9. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  10. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F121 ส่วนคุณภาพอากาศ: ปุ่ม "ลองอีกครั้ง" เมื่อดึงไม่สำเร็จหรือได้ค่าค้าง

- **ทำ:** ผู้ชมที่เห็นว่าค่าล่าสุดโหลดไม่ได้หรือเป็นค่าค้าง กด "ลองอีกครั้ง" ได้ทันทีโดยไม่ต้องโหลดทั้งหน้า ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ ปุ่ม "ลองอีกครั้ง" และ ADR-0020 (แก้ 13 ธ.ค. 2569) · critique ข้อ F7:
  - ปุ่มข้อความ "ลองอีกครั้ง" ต่อท้ายบรรทัดดึงไม่สำเร็จและบรรทัดค่าค้าง
  - ผลดึงชุดเดียวของหน้า (F111) ลองใหม่ได้: ดึงทันทีหนึ่งชุดที่ทุกส่วนใช้ร่วม และนับรอบ 60 นาทีใหม่จากการกด
  - ระหว่างรอ บรรทัดอยู่ที่เดิม ปุ่มเป็น "กำลังโหลด…" กดซ้ำไม่ได้ ไม่กลับเป็นโครงสีเทา Hero คงคำโปรย · screen reader ได้ยินผล · focus ไม่หลุดเมื่อปุ่มหายไป
  - คอลัมน์ซ้ายที่ว่างบนจอกว้างคงไว้ (ตกลง 9 ธ.ค. 2569)
- **ขึ้นกับ:** F120
- **ตรวจรับ:**
  1. ปุ่มข้อความ "ลองอีกครั้ง" ต่อท้ายบรรทัดดึงไม่สำเร็จและบรรทัดค่าค้าง เป้ากดตาม SPEC §9.1 (24px และ 44px บนจอสัมผัส)
  2. กดแล้วดึงทันที: บรรทัดอยู่ที่เดิม ปุ่มเป็น "กำลังโหลด…" และกดซ้ำไม่ได้จนได้คำตอบ (ไม่เกิน 10 วินาทีต่อคำขอ) ไม่กลับเป็นโครงสีเทา Hero คงคำโปรย หน้าไม่กระโดด
  3. ผล: ได้ค่าปกติ → ค่าจริงแทนบรรทัดในทุกส่วน (Hero ก้อนค่าล่าสุด คำแนะนำสุขภาพ) · ไม่สำเร็จหรือค้าง → บรรทัดของสถานะนั้นพร้อมปุ่มอีกครั้ง · screen reader ได้ยินผลผ่าน live region
  4. focus ไม่หลุดไปที่ `body` เมื่อปุ่มหายไปหลังได้ค่า
  5. หนึ่งการกดเรียก GISTDA ชุดเดียวที่ทุกส่วนใช้ร่วม (F111) · รอบ 60 นาทีนับใหม่จากการกด
  6. เทสต์ของการลองใหม่และรอบ 60 นาทีใน `pm25-live.test.ts` · Playwright ตรวจปุ่ม สถานะระหว่างรอ และผลทั้งสามแบบโดยไม่พึ่ง GISTDA จริง
  7. ภาพบรรทัดพร้อมปุ่มและระหว่างรอที่ 390 และ 1440px ใน PR
  8. `npm run dc:contrast` ของปุ่มผ่าน AA · `npm run dc:budget` ผ่าน และ `npm run dc:lcp -- /` ช้ากว่า `main` ไม่เกิน 10%
  9. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  10. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F122 ส่วนคุณภาพอากาศ: คำอธิบายค่าเฉลี่ย 24 ชั่วโมงและค่ามาตรฐาน

- **ทำ:** ผู้ชมที่เห็นสองตัวเลขในส่วนคุณภาพอากาศรู้ว่าระดับคิดจากค่าเฉลี่ย 24 ชั่วโมง และรู้ว่า "มาตรฐาน 37.5" กับ µg/m³ หมายถึงอะไร ตาม SPEC §9.2 "ส่วนคุณภาพอากาศ" ข้อ หัวเรื่องและประโยคกำกับ และ แนวโน้ม · critique ข้อ F11 และ F12:
  - ประโยคใต้หัวเรื่องต่อด้วย "ระดับและค่ามาตรฐานคิดจากค่าเฉลี่ย 24 ชั่วโมง ไม่ใช่ค่าของชั่วโมงเดียว"
  - บรรทัดหมายเหตุ 14px (SPEC §9.1) ใต้คำอธิบายสีของแนวโน้ม "มาตรฐาน 37.5 µg/m³ (ไมโครกรัมต่อลูกบาศก์เมตร) คือค่ามาตรฐานเฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ" · ป้ายบนกราฟยังเป็น "มาตรฐาน 37.5"
  - เฉพาะหน้าแรก Hero ไม่เปลี่ยน
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. ประโยคใต้หัวเรื่อง "คุณภาพอากาศ อำเภอสอง" ต่อด้วย "ระดับและค่ามาตรฐานคิดจากค่าเฉลี่ย 24 ชั่วโมง ไม่ใช่ค่าของชั่วโมงเดียว"
  2. บรรทัดหมายเหตุ 14px (SPEC §9.1) ใต้คำอธิบายสีของแนวโน้ม "มาตรฐาน 37.5 µg/m³ (ไมโครกรัมต่อลูกบาศก์เมตร) คือค่ามาตรฐานเฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ" · ป้ายบนกราฟยังเป็น "มาตรฐาน 37.5"
  3. ทั้งสองอยู่ใน HTML ที่ build ไม่พึ่ง GISTDA · ก้อนค่าล่าสุดและโครงรอโหลดสูงเท่าเดิม
  4. ไม่มีคำตกบรรทัดเดียวที่ 390px (SPEC §9.1 `text-wrap: pretty`) และ `dc:contrast` ผ่าน
  5. `/reports/pm25` และ Hero ไม่เปลี่ยน
  6. ภาพส่วนคุณภาพอากาศที่ 390 และ 1440px ใน PR
  7. `npm run dc:budget` ผ่าน และ `npm run dc:lcp -- /` ช้ากว่า `main` ไม่เกิน 10%
  8. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  9. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F123 ส่วนข้อมูลพื้นที่: ตำบลบนแผนที่เป็นกลุ่มที่ Tab เข้าครั้งเดียว

- **ทำ:** ผู้ใช้คีย์บอร์ดผ่านแผนที่ด้วย Tab ครั้งเดียว แล้วเลือกตำบลด้วยลูกศร แทนการ Tab ผ่าน 8 ตำบลก่อนถึง `<select>` ตาม SPEC §9.1 "กลุ่มที่ Tab เข้าครั้งเดียว" และ §9.2 แถว "ข้อมูลพื้นที่" · critique ข้อ F2:
  - 8 ตำบลเป็นกลุ่มที่ Tab เข้าครั้งเดียวด้วยตัวจัดการกลุ่มลูกศรของ F116 · ลูกศรเลื่อนตามลำดับตำบลของ `<select>` · Tab เข้าที่ตำบลที่เลือก ไม่มี → ตัวแรก
  - ลูกศรขณะ focus อยู่ที่ตำบลไม่เลื่อนแผนที่ · ลูกศรบนกรอบแผนที่ของ Leaflet ยังทำงานแบบเดิม
  - ชื่อ "ตำบล…" `aria-pressed` กลุ่ม "ตำบลในอำเภอสอง" และสไตล์ focus ของ F115 เหมือนเดิม
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. 8 ตำบลบนแผนที่เป็นกลุ่มที่ Tab เข้าครั้งเดียวตาม SPEC §9.1: Tab เข้าที่ตำบลที่เลือก ไม่มี → ตัวแรก · ลูกศรไปตัวก่อนหน้าหรือถัดไปตามลำดับตำบลของ `<select>` · Home และ End ไปตัวแรกหรือตัวสุดท้าย ถึงขอบไม่วน · Enter หรือ Space เลือก
  2. ชื่อ "ตำบล…" และ `aria-pressed` เหมือนเดิม · screen reader ยังอ่านกลุ่ม "ตำบลในอำเภอสอง"
  3. ลูกศรขณะ focus อยู่ที่ตำบลไม่เลื่อนแผนที่ · ลูกศรบนกรอบแผนที่ของ Leaflet ยังทำงานแบบเดิม
  4. focus ไปตำบลที่อยู่นอกจอ → ภาพทั้งอำเภอ และสไตล์ focus แบบ hover ตาม F115 เหมือนเดิม
  5. Playwright นับจุด Tab ระหว่างหัวเรื่องของส่วนกับ `<select>` ก่อนและหลัง (ก่อน 14 บน `main` cfb65cf ตามที่ PR #462 วัด: F119 นับจากโค้ดได้ 13 ขาดปุ่มล้างการเลือก) · 8 ตำบลเหลือหนึ่งจุด
  6. แผนที่โหลดไม่ขึ้น → `<select>` ยังเลือกตำบลได้
  7. `npm run dc:budget` ผ่าน และ `npm run dc:lcp -- /` ช้ากว่า `main` ไม่เกิน 10%
  8. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  9. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F124 ส่วนข้อมูลพื้นที่: ชื่อตำบลบนแผนที่ตามระดับซูม

- **ทำ:** ผู้ชมเห็นชื่อตำบลบนแผนที่โดยไม่ต้อง hover: ชื่อครบเมื่อแผนที่ซูมถึงระดับที่ชื่อไม่ทับกัน และชื่อของตำบลที่เลือกเสมอ จอสัมผัสจึงรู้ว่ารูปไหนคือตำบลอะไร ตาม SPEC §9.2 แถว "ข้อมูลพื้นที่" ข้อ ชื่อตำบลบนแผนที่ · critique ข้อ F1:
  - ชื่อครบทุกตำบลที่ zoom 10 ขึ้นไป ชื่อของตำบลที่เลือกทุกระดับซูม
  - ป้าย Sarabun 13px หนา 600 `dc-brand-deep` ขอบขาว ไม่มีคำว่า "ตำบล" วางที่จุดในรูปตำบล · ไม่รับการคลิก ซ่อนจาก screen reader
  - วัดการทับกันของป้ายที่ 1024–1440px ซึ่ง grill ยังไม่ได้วัด รายงานใน PR ก่อนตัดสินแก้
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. zoom 10 ขึ้นไปแสดงชื่อครบ 8 ตำบล · ต่ำกว่า zoom 10 แสดงเฉพาะชื่อของตำบลที่เลือก ไม่เลือก → ไม่มีชื่อ · เปลี่ยนตามการซูมด้วย +/− และ pinch และตามการเลือกที่พาแผนที่ไป
  2. ป้าย Sarabun 13px หนา 600 สี `dc-brand-deep` ขอบขาวรอบตัวอักษร ชื่อไม่มีคำว่า "ตำบล" วางที่จุดในรูปตำบล (บ้านกลางและแดนชุมพลด้วย)
  3. ป้ายไม่รับการคลิกหรือแตะ (ผ่านไปที่ตำบล) และซ่อนจาก screen reader เพราะชื่อมีใน `aria-label` ของตำบลแล้ว
  4. วัดในมุมมองเริ่มต้นที่ 1024, 1280 และ 1440px: ไม่มีป้ายคู่ไหนทับกัน · ความกว้างที่ทับ รายงานใน PR ก่อนตัดสินแก้
  5. สีของป้ายวัดด้วย `dc:contrast` หรือบันทึกใน PR ว่าวัดไม่ได้เพราะพื้นเป็น tile
  6. JavaScript อยู่ในงบของ SPEC §9.6 และ `dc:lcp -- /` ผ่าน
  7. ภาพแผนที่ที่ 390px (เลือกตำบลและกด + แล้ว) และ 1440px ใน PR
  8. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  9. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F125 หน้าแรก: ขนาดหัวเรื่องของส่วน และบรรทัดที่ตัดผิด

- **ทำ:** ผู้ชมที่เลื่อนหน้าแรกยาว ๆ เห็นหัวเรื่องของแต่ละส่วนเด่นกว่าหัวในแผง และไม่เจอบรรทัดที่ตัดผิด ตาม SPEC §9.2 ข้อ หัวเรื่องของส่วน และ §9.1 "สถานะของ control" · critique ข้อ F5, F17 และ F21:
  - `<h2>` ของทุกส่วนเป็น Prompt ตัวหนา 24px → 32px ตั้งแต่ `sm` แบบ "ภาพรวมประชากร"
  - หัว "ที่มาของข้อมูล" คงตัวเล็กและไม่ตัดบรรทัด (`text-balance` ของ layout ไม่ทับ `whitespace-nowrap`) · หัวของแผงตำบลคง 18px · หน้ารายงานไม่เปลี่ยน
  - คำแนะนำสุขภาพไม่มีคำเดียวตกบรรทัดที่ 390px
  - DESIGN.md ขั้น Headline และ Title ตามขนาดใหม่
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. `<h2>` ของทุกส่วนบนหน้าแรก (ภาพรวมประชากร ข้อมูลพื้นที่ เปรียบเทียบ โครงสร้างประชากร คุณภาพอากาศ รายงานตามหัวข้อ) เป็น Prompt ตัวหนา 24px → 32px ตั้งแต่ `sm`
  2. หัว "ที่มาของข้อมูล" คงตัวเล็กและเป็นบรรทัดเดียวทุกความกว้างตั้งแต่ 320px · หัวของแผงตำบลคง 18px · หน้ารายงานไม่เปลี่ยน
  3. คำแนะนำสุขภาพไม่มีคำค้างบรรทัดเดียวที่ 390px ทั้ง 5 ระดับ
  4. หัวเรื่องไม่ล้นกรอบที่ 320px · DESIGN.md ตรงกับขนาดใหม่
  5. `dc:lcp -- /` ผ่าน (LCP ยังเป็นข้อความของ Hero)
  6. ภาพหน้าแรกที่ 390 และ 1440px ใน PR
  7. `npm run dc:budget` ผ่าน
  8. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  9. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F126 ส่วนประชากร: คอลัมน์รวมในตาราง ภาพรวม 2×2 บนมือถือ และแผงที่ไม่ซ้ำยอดทั้งอำเภอ

- **ทำ:** ผู้ชมบนมือถือเห็นคอลัมน์ "รวม" ที่ตารางเรียงตาม เห็นภาพรวมประชากรสั้นลง และไม่เห็นยอดทั้งอำเภอซ้ำในแผงตำบล ตาม SPEC §9.2 แถว "ภาพรวมประชากร" "ข้อมูลพื้นที่" และ "เปรียบเทียบประชากรรายตำบล" · critique ข้อ F3, F4 และ F16:
  - ตารางเปรียบเทียบเรียงคอลัมน์ ตำบล · รวม · ชาย · หญิง · บ้าน ทุกความกว้าง · แถวรายปีของหมู่บ้านในรายงานประชากรไม่เปลี่ยน
  - ไม่เลือกตำบล: แผงไม่มีแถวประชากรทั้งหมด ชาย / หญิง และจำนวนบ้าน เหลือบรรทัดสรุปและข้อความชวนเลือกตำบล
  - ต่ำกว่า `sm` ภาพรวมเป็น 2×2 (ประชากรทั้งหมด · เขตการปกครอง / ชาย · หญิง) ลำดับใน DOM และที่ screen reader อ่านไม่เปลี่ยน · ล้นที่ 320px → คงเรียงซ้อน
- **ขึ้นกับ:** F119
- **ตรวจรับ:**
  1. ตารางเปรียบเทียบเรียงคอลัมน์ ตำบล · รวม (คน) · ชาย (คน) · หญิง (คน) · บ้าน ทุกความกว้าง แถวรวมทั้งอำเภอและ `<caption>` ตามลำดับใหม่ · ที่ 390px เห็น "รวม" โดยไม่ต้องเลื่อน
  2. ไม่เลือกตำบล: แผงไม่มีแถวประชากรทั้งหมด ชาย / หญิง และจำนวนบ้าน เหลือบรรทัดสรุปและข้อความชวนเลือกตำบล · เลือกตำบลแล้วแถวกลับมา
  3. ต่ำกว่า `sm` ภาพรวมเป็น 2×2: แถวแรก ประชากรทั้งหมด · เขตการปกครอง แถวสอง ชาย · หญิง · ลำดับใน DOM ไม่เปลี่ยน · จอกว้างแบบเดิม
  4. วัดที่ 320px ว่าตัวเลขของ 2×2 ไม่ล้น · ล้น → คงเรียงซ้อนและบันทึกใน PR
  5. ไม่มีข้อมูลประชากร → เป็นไปตามคอลัมน์ขวาของ SPEC §9.2 · รายงานประชากรไม่เปลี่ยน
  6. ภาพตาราง แผง และภาพรวมที่ 320, 390 และ 1440px ใน PR
  7. `npm run dc:budget` ผ่าน และ `npm run dc:lcp -- /` ช้ากว่า `main` ไม่เกิน 10%
  8. `/impeccable audit /` และ `npm run dc:compare -- /` ตาม CLAUDE.md
  9. `npm run lint`, `npm test` และ `npm run build` ผ่าน

### F127 ตรวจรับ Track S บนเว็บจริง (คนทำ, `/wizard`)

- **ทำ:** ตรวจรับ Track S บนเว็บจริงหลังทุกใบ merge และ Cloudflare Pages deploy แล้ว · งานคน ทำผ่าน `/wizard` และบันทึกผลใน issue นี้ (`docs/agents/page-checks.md` "On the live site") แบบ F118
- **ขึ้นกับ:** F121, F122, F123, F124, F125, F126
- **ตรวจรับ:**
  1. มือถือจริง: ชื่อตำบลขึ้นเมื่อแตะตำบลและเมื่อกด + · ตารางเห็น "รวม" · ภาพรวม 2×2 · หัวเรื่องของส่วน
  2. คีย์บอร์ดบนจอกว้าง: Tab ผ่านแผนที่ครั้งเดียว ลูกศรเลือกตำบล · ชื่อครบ 8 ตำบลที่ 1440px
  3. ส่วนคุณภาพอากาศเมื่อบล็อก GISTDA: บรรทัดดึงไม่สำเร็จกับปุ่ม "ลองอีกครั้ง" · ปลดบล็อกแล้วกด ค่าจริงขึ้นทุกส่วน · ค่าบนเว็บจริงไม่เป็นค่าค้างในเวลาปกติ
  4. บันทึกผลพร้อมภาพใน issue นี้

---

## งานที่รอเฟส 2 (ไม่ทำตอนนี้)

- ความเคลื่อนไหวประชากร (ตาย ย้ายเข้า ย้ายออก): ยังไม่เจอไฟล์ static ต้องใช้ API ไปรวมเป็นยอดรายปี จึงค่อยตัดสินภายหลัง
- รายชื่อหน่วยบริการ → ตำบลและหมู่บ้านที่รับผิดชอบ (drawer ของ design.md §5.4) เมื่อมีข้อมูลตำบลที่รับผิดชอบที่ตรวจแล้ว
- รายงานชนิด `workload`
- ฟันดีไม่มีผุ (`s_dental_0_5_cavity_free`) เมื่อมีปีที่สอง: แนวโน้มและการเปลี่ยนแปลงจากปีก่อน (Track L ไม่ทำเพราะมีปีเดียว)
- คอลัมน์ร้อยละสอบถามในตารางรายหน่วยบนหน้าของ `s_kpi_food` ทำพร้อมตารางหน่วยย่อย × ปีของหน้ารายงาน HDC ถ้าตัดสินใจทำ ซึ่งยังไม่มีในเอกสาร (Track L มีแค่แผงของพื้นที่ที่เลือกกับ CSV)
- คอลัมน์ย่อย `_1`/`_2`/`_3` (ปกติ/เสี่ยง) ของ 9 ด้านของ `s_aged9` เมื่อคำถามค้างใน SCHEMA §4.6.7 มีคำตอบ (จำนวน 9 ด้านทำใน F57 · ผลงานรายไตรมาสของ `s_dm_screen`/`s_ht_screen` เป็นร้อยละสะสมใน F58)
- ทดลองดึง MOPH ด้วย Cloudflare Pages Function
- การแบ่งหน้า `offset` ของ `report_data` เมื่อมีตารางเกิน 5,000 แถว
- การยืนยันตัวตนฝั่ง server (D5) ถ้าความเสี่ยงเปลี่ยน เช่น เริ่มมีข้อมูลที่ไม่ใช่สาธารณะ
