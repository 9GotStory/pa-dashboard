import assert from "node:assert/strict";
import test from "node:test";
import { PM25_20261203 } from "./fixtures/pm25-20261203";
import { AREAS } from "./fixtures/population-report-20261113";
import { pm25Report } from "./pm25";
import { pm25Csv } from "./pm25-csv";

// The CSV of รายงาน PM2.5 รายวัน (SPEC §9.4.2) on the fixture cut from
// GISTDA's CSVs of 3 Dec 2569. Expected values are read from those CSVs,
// rounded by hand.

const csv = (year: string, area: string) => pm25Csv(pm25Report(PM25_20261203, { year, area }, AREAS, "5406"), "5406");

test("CSV of ตำบลบ้านหนุน ปีงบประมาณ 2569 → SHDC-pm25-2569-540601.csv: the header lines, a blank line, then a row a day with a value, PM2.5 with 1 decimal, its level and เกินมาตรฐาน", () => {
  const { name, text } = csv("2569", "540601");
  assert.equal(name, "SHDC-pm25-2569-540601.csv");
  const lines = text.split("\r\n");
  assert.deepEqual(lines.slice(0, 9), [
    '\uFEFF"Song Health Data Center · ศูนย์ข้อมูลสุขภาพอำเภอสอง จังหวัดแพร่"',
    '"รายงาน","PM2.5 รายวัน"',
    '"พื้นที่","ตำบลบ้านหนุน"',
    '"ปีงบประมาณ","2569"',
    '"ข้อมูลถึง","2 ธ.ค. 2569"',
    '"แหล่งข้อมูล","GISTDA ระบบติดตาม PM2.5 https://pm25.gistda.or.th/"',
    "",
    '"วันที่","พื้นที่","PM2.5 รายวัน (µg/m³)","ระดับคุณภาพอากาศ","เกินมาตรฐาน"',
    // GISTDA: 8.858156434579747
    '"2025-10-01","ตำบลบ้านหนุน","8.9","ดีมาก","ไม่"',
  ]);
  // 365 days of 2569, all with a value
  assert.equal(lines.length, 8 + 365);
  // GISTDA: 105.98686800601978 and 111.69781081342467
  assert.ok(lines.includes('"2026-04-01","ตำบลบ้านหนุน","106.0","มีผลต่อสุขภาพ","ใช่"'));
  assert.ok(lines.includes('"2026-04-02","ตำบลบ้านหนุน","111.7","มีผลต่อสุขภาพ","ใช่"'));
});

test("CSV of the whole อำเภอ → its area code is district_code, ทั้งอำเภอสอง; 2567 has no row for 1 Oct–31 Dec 2566 (before the data) nor 28–29 Jul 2567", () => {
  const all = csv("2570", "all");
  assert.equal(all.name, "SHDC-pm25-2570-5406.csv");
  const lines = all.text.split("\r\n");
  assert.equal(lines[2], '"พื้นที่","ทั้งอำเภอสอง"');
  // GISTDA: 11.66029573923331 and 26.212315377446036; 63 days to 2 Dec 2569
  assert.equal(lines[8], '"2026-10-01","ทั้งอำเภอสอง","11.7","ดีมาก","ไม่"');
  assert.equal(lines.at(-1), '"2026-12-02","ทั้งอำเภอสอง","26.2","ปานกลาง","ไม่"');
  assert.equal(lines.length, 8 + 63);

  const y2567 = csv("2567", "all").text.split("\r\n").slice(8);
  assert.equal(y2567.length, 272);
  assert.match(y2567[0], /^"2024-01-01",/);
  assert.ok(!y2567.some((l) => /^"2024-07-2[89]"/.test(l)));
});
