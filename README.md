# Song Health Data Center · PA Dashboard

เว็บข้อมูลสุขภาพของอำเภอสอง จังหวัดแพร่ มี 2 ส่วน

- **PA Dashboard** หน้าตัวชี้วัด (KPI) ของ คปสอ.สอง ใช้งานอยู่ตอนนี้
- **Song Health Data Center** ศูนย์ข้อมูลสุขภาพของ สสอ.สอง จัดรายงานตาม หมวด → หัวข้อ → กลุ่ม → รายงาน ของ HDC เก็บข้อมูลย้อนหลัง 5 ปีงบประมาณ เฉพาะอำเภอสอง

รายงานมาจาก [HDC Open Data](https://opendata.moph.go.th) ของกระทรวงสาธารณสุข ส่วนประชากรบนหน้าแรกเป็นประชากรทะเบียนราษฎรของกรมการปกครองจาก [stat.bora](https://stat.bora.dopa.go.th/) ([ADR-0011](docs/adr/0011-registry-population-from-dopa-upload.md)) และ PM2.5 บนหน้าแรกกับรายงาน PM2.5 เป็นค่าประมาณจากดาวเทียมของ [GISTDA](https://pm25.gistda.or.th/) ([ADR-0020](docs/adr/0020-gistda-pm25-hourly-gas-fetch-and-live-browser-read.md)) เก็บใน Google Sheets ผ่าน Google Apps Script (GAS) และแสดงผลด้วย Next.js แบบ static export

## สถานะ

เฟส 1 (ticket F01–F22 ใน [FEATURES.md](FEATURES.md)) ขึ้นใช้งานแล้ว

- เว็บ: <https://songhealth-dc.pages.dev> บน Cloudflare Pages มี Data Center ที่ `/` และ PA Dashboard ที่ `/pa`
- ข้อมูลที่หน้าเว็บอ่าน: Data Center อ่านไฟล์ JSON ที่สร้างตอน build ส่วน PA แสดงตัวเลขจาก `pa.json` ที่สร้างตอน build แล้วดึง GAS สดในพื้นหลัง
- ลิงก์ GitHub Pages เดิม: <https://9gotstory.github.io/pa-dashboard/> เป็นหน้า stub ที่ส่งต่อไปเว็บใหม่ ลิงก์ที่มี `?cat=` และ `/sync` ไปถึงหน้าเดิม
- branch `develop` (Backend v2: Fastify + PostgreSQL) ไม่ใช้แล้ว ดู [ADR-0001](docs/adr/0001-keep-gas-sheets-static-stack.md)

## ภาพรวมระบบ

```mermaid
flowchart LR
  MOPH["HDC Open Data<br/>opendata.moph.go.th"]
  PAGE["หน้า /sync"]
  NODE["sync-moph-to-gas.js"]
  GAS["GAS Web App<br/>src/scripts/"]
  SHEETS[("Google Sheets<br/>PA-Data")]
  PA["PA Dashboard"]
  BUILD["Cloudflare Pages build<br/>prebuild snapshot แล้ว next build"]
  DC["Data Center<br/>อ่าน public/data/*.json"]

  MOPH -->|"syncAllData ทุกวัน"| GAS
  MOPH --> PAGE & NODE
  PAGE & NODE -->|"POST save_kpi_data"| GAS
  GAS <--> SHEETS
  PA -->|"GET ?sheet= ของ PA ในพื้นหลัง"| GAS
  GAS -->|"Deploy Hook หลัง sync"| BUILD
  BUILD -->|"GET catalog, report, registry_population, ?sheet= ของ PA"| GAS
  BUILD --> DC & PA
```

## หน้าเว็บ

| path | หน้า |
|---|---|
| `/` | หน้าแรก Data Center: ประชากรทะเบียนราษฎรรายตำบลและพีระมิดประชากร แผนที่ตำบล หน่วยบริการ คุณภาพอากาศ (PM2.5 รายวัน 30 วัน) และหัวข้อรายงาน |
| `/pa` | PA Dashboard ย้ายมาจาก `/` หน้าตาและตัวเลขเหมือนเดิม |
| `/reports` | รายงานสุขภาพ: รายงานทั้งหมดตามหมวดและหัวข้อ เลือกหมวดหรือหัวข้อ และค้นหา |
| `/reports/{id}` | หน้ารายงาน: ร้อยละรายตำบล/รายหน่วยบริการ แนวโน้ม 5 ปี CSV |
| `/sync` | ดึงข้อมูลจาก MOPH เข้า Sheets ต้องใส่ PIN เลือกปีงบประมาณได้ และสั่ง rebuild ผ่าน Deploy Hook ตอนจบ |

## โครงสร้าง repo

```text
src/
├── app/
│   ├── pa/                      PA Dashboard (ย้ายมาจาก app/)
│   ├── sync/page.tsx            หน้า /sync
│   └── (dc)/                    หน้าของ Data Center
├── components/                  คอมโพเนนต์ของ PA ห้ามแก้ไฟล์เดิม
│   └── dc/                      คอมโพเนนต์ของ Data Center
├── lib/                         โค้ดของ PA ห้ามแก้ไฟล์เดิม
│   └── dc/                      type, การอ่าน snapshot, การคำนวณ และฟอนต์ของ Data Center
└── scripts/
    ├── รหัส.js, appsscript.json   โค้ด GAS (clasp push จากโฟลเดอร์นี้)
    ├── dc-*.js                     โค้ด GAS ส่วน Data Center
    ├── test/                       เทสต์ GAS ด้วย node:vm
    └── สคริปต์ node อื่น            อยู่ใน .claspignore จึงไม่ถูก push ขึ้น GAS
public/
├── geo/                         ขอบเขตตำบล GeoJSON
└── data/                        snapshot ที่สร้างตอน build ไม่ commit
docs/
├── adr/                         บันทึกการตัดสินใจ
└── reference/                   ต้นแบบหน้าจอ R6, V7.6 และ V1.4 (ตัวเลขเป็นข้อมูลจำลองหรือคัดลอกไว้)
tools/                           snippet สำหรับรันใน DevTools ของเบราว์เซอร์ (export แค็ตตาล็อก)
catalog-exports/                 ไฟล์ export แค็ตตาล็อกจาก snippet ไม่ commit
```

รายการไฟล์ที่ห้ามแก้แบบเต็มอยู่ใน [CODING_STANDARDS.md](CODING_STANDARDS.md) §1

## เริ่มพัฒนา

ต้องมี Node.js 24, npm (โปรเจกต์ใช้ `package-lock.json`) และอินเทอร์เน็ตตอน build เพราะ Next.js โหลดฟอนต์ Prompt กับ Sarabun จาก Google Fonts

```bash
git clone https://github.com/9GotStory/pa-dashboard.git
cd pa-dashboard
npm ci
```

สร้างไฟล์ `.env.local` (`.gitignore` กันไฟล์ `.env*` ไว้แล้ว)

```bash
NEXT_PUBLIC_GAS_SCRIPT_URL=https://script.google.com/macros/s/<deployment-id>/exec
NEXT_PUBLIC_SYNC_PIN_CODE=<PIN ของหน้า /sync>
```

| ตัวแปร | ใช้ที่ |
|---|---|
| `NEXT_PUBLIC_GAS_SCRIPT_URL` | หน้า `/sync`, สคริปต์ node และ prebuild snapshot (บังคับต้องมี) ซึ่งตั้งแต่ F82 ดึง snapshot ของ PA ด้วย · PA ในเบราว์เซอร์ยังดึง GAS สดด้วย URL ที่เขียนไว้ใน `src/lib/useKPIData.ts` ไม่ได้อ่านจากตัวแปรนี้ ค่าทั้งสองจึงต้องเป็น deployment เดียวกัน |
| `NEXT_PUBLIC_SYNC_PIN_CODE` | PIN ของหน้า `/sync` |

ตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` ถูกฝังในไฟล์ JavaScript ที่ส่งให้เบราว์เซอร์ จึงไม่ใช่ความลับ ([ADR-0005](docs/adr/0005-no-server-side-auth-phase1.md))

แล้วรัน `npm run dev` และเปิด <http://localhost:3000>

## คำสั่ง

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | ดึง snapshot จาก GAS จริงก่อน (prebuild ราว 2.5 นาที) แล้ว build เป็นไฟล์ static ใน `out/` · `npx next build` build ใหม่จาก `public/data/` ที่มีอยู่โดยไม่ดึงซ้ำ |
| `npm start` | เปิดดูผล build ที่ <http://localhost:3000> ด้วย `npx serve@latest out` (`next start` ใช้กับ static export ไม่ได้) |
| `npm run lint` | ESLint (รวมกฎ import ของ Data Center), format ตาม Prettier, วลีที่ GLOSSARY ให้เลี่ยง และไฟล์เทสต์ใต้ `src/` ที่ตารางของ CODING_STANDARDS §5 ไม่มีชื่อ |
| `npm run format` | จัด format ตาม Prettier ทุกไฟล์ที่ไม่อยู่ใน `.prettierignore` |
| `npm test` | เทสต์ GAS และเทสต์ของ Data Center · เทสต์ของ `dc-contrast.mjs` เปิดหน้า fixture ใน Google Chrome ที่ติดตั้งในเครื่อง จึงต้องมี Chrome |
| `npm run dc:check` | หลัง build เปิดทุกหน้า Data Center ใน `out/` ที่กว้าง 360 px แล้วตรวจกฎ CODING_STANDARDS §4 และเปิดหน้าแรกที่จอกว้างเพื่อเทียบตัวเลขประชากรบนหน้ากันเอง (§5) (CI รันทุก PR) |
| `npm run dc:budget` | หลัง build ตรวจงบ JavaScript ของ SPEC §9.6 และ font preload บนหน้า Data Center, `/pa` และ `/pa/{ปี}` กับเนื้อหาที่ซ่อนรอ Suspense บน `/pa` และ `/pa/{ปี}` (CI รันทุก PR) |
| `npm run dc:compare [-- <url> ...]` | หลัง `npx next build` เปิดทุกหน้ารายงานของ `out/` กับ build ของ `main` (เก็บใน `.dc-lcp/main/`) แล้วบอกว่าหน้าไหนต่างที่ข้อความ HTML หรือ CSV · ใช้บนเครื่อง ไม่อยู่ใน CI ([docs/agents/page-checks.md](docs/agents/page-checks.md)) |
| `npm run dc:contrast -- [--base <url>] [--width <px> ...] <path> ...` | วัดคู่สีของข้อความทุกจุดที่หน้าแสดง (ป้ายใน SVG ค่าที่ `<select>` แสดง และ placeholder ด้วย) เทียบกับ WCAG AA ที่ 360 และ 1280 px แล้วพิมพ์ตารางคู่สีเรียงจากเฉียดเกณฑ์ที่สุด · ไม่ใส่ `--base` เสิร์ฟ `out/` เอง · ใช้บนเครื่อง ไม่อยู่ใน CI ([docs/agents/page-checks.md](docs/agents/page-checks.md)) |
| `npm run dc:sync-local [-- <port>]` | เปิด `/sync` ใน `next dev` (พอร์ต 3217) คู่กับ GAS ใน harness ซึ่งเก็บข้อมูลในหน่วยความจำ ลองอัปโหลดได้โดยไม่แตะ GAS จริง พิมพ์ URL, PIN และทุก POST · Ctrl-C ปิดทั้งคู่ |
| `npm run snapshot` | ดึง snapshot อย่างเดียวโดยไม่ build |
| `npm run gas:push` · `gas:deploy` · `gas:sync` | push โค้ด GAS · deploy ทับ deployment เดิม · ทำทั้งสองอย่าง (ดูหัวข้อ Deploy) |
| `node src/scripts/sync-moph-to-gas.js [--only <table> ...] [--year <YYYY> ... \| --backfill] [--force] [--no-rebuild]` | sync จาก MOPH เข้า GAS โดยไม่ต้องเปิดเบราว์เซอร์ · ไม่ใส่ `--year` คือปีปัจจุบัน · ตอนจบสั่ง rebuild ถ้ามีตารางบันทึกสำเร็จ |
| `node src/scripts/verify-all.js` | ดึงจาก MOPH แล้วพิมพ์เป้าหมาย ผลงาน และร้อยละระดับอำเภอของแต่ละ KPI ไว้เทียบกับ PA |
| `node src/scripts/hdc-catalog.js find\|refresh --from <ไฟล์>` | ค้นว่าตารางอยู่หัวข้อไหนของ HDC และรีเฟรชแค็ตตาล็อก จากไฟล์ที่ snippet `tools/hdc-catalog-export.js` บันทึกจากเบราว์เซอร์ เพราะ API แค็ตตาล็อกไม่รับสคริปต์ (ADR-0010) |

## Deploy

### เว็บ

- Cloudflare Pages build จาก `main` เองทุกครั้งที่ push และ GAS สั่ง build ใหม่ผ่าน Deploy Hook หลัง sync ได้ไม่เกิน 5 ครั้งต่อวัน branch อื่นไม่ deploy ค่าที่ตั้งไว้อยู่ใน [SPEC.md](SPEC.md) §12.5
- `deploy.yml` อัปโหลดหน้า stub ใน `legacy-redirect/` ขึ้น GitHub Pages ทุกครั้งที่ push เข้า `main` โดยไม่ build (SPEC §12.6)
- PR ที่เข้า `main` จะรัน `ci.yml`: lint, test, ตรวจว่า `legacy-redirect/index.html` กับ `404.html` เหมือนกันทุกไบต์, `npm run build` (prebuild จริง), `npm run dc:budget` และ `npm run dc:check`

### GAS

ครั้งแรกบนเครื่อง: เปิด Google Apps Script API ที่ <https://script.google.com/home/usersettings> แล้ว login ด้วย clasp ที่ `npm ci` ติดตั้งให้ (devDependency ตรึงเวอร์ชันไว้ ไม่ต้องติดตั้ง global)

```bash
npx clasp login
```

ทุกครั้งที่ deploy

```bash
git switch main && git pull --ff-only
npm run gas:sync
```

- deploy จาก `main` เท่านั้น เพราะ PA กับ Data Center ใช้ GAS ตัวเดียวกัน
- `clasp push` แทนที่โค้ดบน Apps Script ทั้งโปรเจกต์ด้วยไฟล์ใน `src/scripts/` (ยกเว้นไฟล์ใน `.claspignore`)
- `gas:deploy` deploy ทับ deployment เดิม URL จึงไม่เปลี่ยน ห้ามสร้าง deployment ใหม่ เพราะ PA เขียน URL ไว้ในโค้ด
- Web App รันในนามผู้ deploy และเปิดให้ทุกคนเรียกได้ (`src/scripts/appsscript.json`)

## การ sync ข้อมูล

- **trigger รายวัน:** GAS รัน `syncAllData` ทุกวันช่วง 14:00–15:00 (เวลาไทย) สร้าง trigger ครั้งเดียวด้วยฟังก์ชัน `createDailyTrigger` ใน Apps Script editor และสั่งรันเองได้จากเมนู "PA Dashboard → Sync All Data Now" ในสเปรดชีต
- **หน้า `/sync` และสคริปต์ node:** ใช้เมื่อ trigger ดึงจาก MOPH ไม่สำเร็จ ทั้งสองทางดึงจาก MOPH แล้วส่ง `save_kpi_data` เข้า GAS
- ชีตแยกตามปีและการเก็บ 5 ปีมีรายละเอียดใน [SPEC.md](SPEC.md) §7

## เอกสาร

| ไฟล์ | เนื้อหา |
|---|---|
| [SPEC.md](SPEC.md) | การออกแบบเฟส 1 ทั้งระบบ |
| [SCHEMA.md](SCHEMA.md) | โครงชีต สัญญา API ของ GAS ไฟล์ snapshot กติกาคำนวณ และ type |
| [FEATURES.md](FEATURES.md) | ticket F01–F22 เกณฑ์ตรวจรับ และกติกาการทำงาน |
| [GLOSSARY.md](GLOSSARY.md) | คำศัพท์ที่ใช้ในเอกสาร โค้ด และ issue |
| [docs/adr/](docs/adr/) | บันทึกการตัดสินใจและเหตุผล |
| [CODING_STANDARDS.md](CODING_STANDARDS.md) | มาตรฐานที่ใช้ตรวจโค้ดก่อน merge |
| [CLAUDE.md](CLAUDE.md) | คำสั่งสำหรับ Claude Code |
| [ต้นแบบหน้าจอ R6](docs/reference/song-health-data-center-review-03-epi-real-response-r6.html) | แบบหน้าตาและการใช้งานของ `/reports/{id}` (ตัวเลขเป็นข้อมูลจำลอง) |
| [ต้นแบบ V7.6](docs/reference/v7-6/design.md) | แบบหน้าตาของหน้าแรกและสีของ Data Center ทั้งเว็บ (ADR-0012, ตัวเลขเป็นข้อมูลจำลอง) |
| [ต้นแบบ V1.4](docs/reference/reports-v1-4/SONGHEALTH_REPORT_LIBRARY_V1_4_HANDOFF.md) | แบบหน้าตาและการใช้งานของหน้ารายงานสุขภาพ `/reports` (ADR-0013, รายการรายงานคัดลอกจาก fixture ไม่ใช่ข้อมูลปัจจุบัน) |

## วิธีทำงาน

พัฒนาด้วย Claude Code และ [mattpocock/skills](https://github.com/mattpocock/skills) โดยใช้ GitHub Issues เป็นที่เก็บงาน

1. ติดตั้งครั้งเดียว: `claude plugin install mattpocock-skills@claude-plugins-official` แล้วรัน `/setup-matt-pocock-skills`
2. งานใหม่: `/to-spec` สรุปเป็น spec issue แล้ว `/to-tickets` แตกเป็น ticket พร้อมลำดับที่ต้องรอกัน
3. ต่อ ticket: สร้าง branch `feat/F##-<slug>` จาก `main` → `/implement #<issue>` (เขียนเทสต์ตาม seam ที่ตกลงไว้และ code review ในตัว) → เปิด PR เข้า `main` → squash merge
4. งานที่ต้องคนทำเอง เช่นตั้งค่า Cloudflare: ให้ Claude ใช้ skill `wizard` สร้างสคริปต์นำทีละขั้น
5. จบแต่ละชุดงาน: `/retro`

ห้าม push ตรงเข้า `main` และต้องใช้ Context7 หาเอกสารของ library ก่อนเขียนโค้ด กติกาเต็มอยู่ใน FEATURES.md หัวข้อ "กติกา" และ [CLAUDE.md](CLAUDE.md)

## ที่มาของข้อมูล

- ตัวชี้วัดและรายงาน: [HDC Open Data](https://opendata.moph.go.th) กระทรวงสาธารณสุข
- ขอบเขตตำบล: MOPH GIS ที่มาและวันที่ดาวน์โหลดบันทึกใน `public/geo/README.md`
- แผนที่พื้นหลัง: © OpenStreetMap contributors
