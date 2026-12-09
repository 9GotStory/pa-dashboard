# ADR-0021: DESIGN.md เป็นบันทึกที่ได้มาจากโค้ด เมื่อขัดกันให้ถือ SPEC §9 และ ADR

- สถานะ: ยอมรับ (D20) · 9 ธ.ค. 2569 (grill 9 ธ.ค. 2569, F108 #426)
- เกี่ยวข้อง: SPEC §9, CODING_STANDARDS §1, §4, `docs/agents/impeccable.md`, ADR-0012, ADR-0013, ADR-0015, ADR-0018, ADR-0019, ADR-0020

## บริบท

ผู้ใช้ต้องการใช้ skill `impeccable` (v4.13.1) กับงานหน้าตาของ Data Center, `/pa` และ `/sync` ร่วมกับ workflow ของ matt ข้อเท็จจริงที่ตรวจเมื่อ 9 ธ.ค. 2569 (`main` 8b65515) เรื่องที่ `impeccable` ทำอ่านจากไฟล์ของ skill v4.13.1 ใน `~/.claude/skills/impeccable/` (`SKILL.md` และ `reference/` ไฟล์ที่ระบุ) และผลของ `impeccable context` วันเดียวกัน:

- `impeccable context` โหลด PRODUCT.md (ข้อเท็จจริงของผลิตภัณฑ์) และ DESIGN.md (ระบบหน้าตา) ที่ root เป็นบริบทของทุกคำสั่ง · เมื่อไม่มี DESIGN.md มันอ่านหน้าตาจากโค้ดและรายงานว่าเป็นช่องว่างของเอกสาร (`EXISTING_VISUAL_SYSTEM`) · `document` เขียน DESIGN.md จากโค้ดที่มีอยู่ (`reference/document.md`) · repo ยังไม่มีทั้งสองไฟล์
- repo มีแหล่งของหน้าตาอยู่แล้ว: สัญญาใน SPEC §9 · เหตุผลใน ADR-0012, ADR-0013, ADR-0015, ADR-0019 และ ADR-0020 · token ใน `@theme` ของ `src/app/globals.css` · ต้นแบบใน `docs/reference/`
- `impeccable` เขียนไฟล์หลายชนิดใต้ `.impeccable/` (`config.json`, `design.json` ซึ่งเป็นไฟล์คู่ของ DESIGN.md, `critique/`, `live/`, `mocks/`, `review/`, `surfaces/`) และ `init` แนะนำให้ commit บางไฟล์ (`reference/init.md` ขั้น 6) · คำสั่ง `live` แทรก script เข้าไฟล์ HTML ที่เบราว์เซอร์โหลดจาก dev server และ `generate` แทรก overlay เข้าหน้า (`reference/live-setup.md`, `reference/generate.md`) ขณะที่ `npm run dev` ใช้ GAS ตัวจริง
- `npx impeccable login` เก็บผล critique และ audit ไว้ในบัญชี Impeccable ซึ่งอยู่นอกเครื่อง (`reference/init.md` ขั้น 3, `reference/critique.md`)
- ไฟล์ PA ห้ามแก้ นอกจากข้อยกเว้นใน CODING_STANDARDS §1

## การตัดสินใจ

- DESIGN.md ที่ root เป็น**บันทึก**ของระบบหน้าตาที่โค้ดใช้อยู่ สร้างด้วย `/impeccable document` แบบ scan จากโค้ด (F109) ไม่ใช่แหล่งหลัก · เมื่อขัดกันให้ถือ SPEC §9 และ ADR · กติกาใน SPEC และ CODING_STANDARDS ชนะคำแนะนำของ `impeccable`
- ticket ที่แก้ token หรือหน้าตาอัปเดต DESIGN.md ในใบเดียวกัน
- ต้นแบบใน `docs/reference/` ยังเป็นแบบอ้างอิงด้านหน้าตาเหมือนเดิม
- DESIGN.md มีไฟล์เดียว ครอบ token `dc-*` ของ Data Center และส่วนของ PA ที่ใช้ `brand-*` โทน V7.6 และไม่ใช้ `dc-*` (ADR-0019)
- PRODUCT.md มีเฉพาะข้อเท็จจริงของผลิตภัณฑ์ที่ `impeccable` ต้องใช้ (ผู้ใช้ งาน ข้อจำกัด) ส่วนอื่นชี้ไป README, GLOSSARY และ SPEC ไม่มีเรื่องสี ฟอนต์ หรือหน้าตา
- `.impeccable/` ถูก ignore ทั้งโฟลเดอร์ ที่ commit มีแค่ DESIGN.md และ PRODUCT.md · ผล critique ที่ต้องเก็บไปอยู่ใน issue · โหมดของหน้าบันทึกใน `docs/agents/impeccable.md` แทน `.impeccable/surfaces/`
- ขอบเขต คำสั่งที่ใช้ได้ คำสั่งที่ต้อง grill ก่อน คำสั่งที่ไม่ใช้ (`live`, `generate`, `npx impeccable login`) และขั้น `audit` ใน `/implement` อยู่ใน `docs/agents/impeccable.md`

## ทางเลือกที่ไม่เลือก

- **DESIGN.md เป็นแหล่งหลักแทน SPEC §9:** สัญญาของหน้าตาจะมีสองที่ และสัญญาใน SPEC ผูกกับเกณฑ์ตรวจรับใน FEATURES และเหตุผลใน ADR ที่ DESIGN.md ไม่มี
- **ไม่มี DESIGN.md:** `impeccable` อ่านระบบหน้าตาจากโค้ดใหม่ทุกครั้ง และรายงานว่าเป็นช่องว่างของเอกสารทุกครั้งที่รัน
- **commit ไฟล์ใต้ `.impeccable/` ตามที่ `init` แนะนำ:** `design.json` เป็นสำเนาของ DESIGN.md และไฟล์อื่นเป็นผลของการรันแต่ละครั้ง ผลที่ต้องเก็บจึงไปอยู่ใน issue ที่ workflow ใช้อยู่แล้ว

## ผลที่ตามมา

- งานหน้าตาที่ใช้ `impeccable` ได้ DESIGN.md ที่ตรงกับโค้ด แต่ DESIGN.md จะตามโค้ดไม่ทันถ้า ticket ไม่อัปเดตในใบเดียวกัน
- คำสั่งที่เปลี่ยนแนวทางของ V7.6 หรือแตะกติกา motion ของ ADR-0018 ต้องผ่าน `/grill-with-docs` และมี ADR ก่อนเข้า ticket
- ADR-0012 มีหมายเหตุว่ามี DESIGN.md แล้ว
