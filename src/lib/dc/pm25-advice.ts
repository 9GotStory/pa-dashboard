import type { Pm25AdviceGroup, Pm25Level } from "./types";

// The คำแนะนำสุขภาพ of each ระดับคุณภาพอากาศ (GLOSSARY, SPEC §9.2, ADR-0020):
// กรมควบคุมมลพิษ's words, never ours, from the column "ข้อควรปฏิบัติ" of
// ตารางที่ 1 on Air4Thai (AIR4THAI_ADVICE below), read on 9 Dec 2569
// (fixtures/air4thai-advice-20261209.ts). As a browser shows them: runs of
// white space as one space, PM<sub>2.5</sub> as PM2.5, and a group's name
// without its " :" and its lines without their "- ", which the home page draws
// as a list. Pure: no React, no DOM, no fetch.

/** Where Air4Thai gives the คำแนะนำสุขภาพ, which the home page links to as กรมควบคุมมลพิษ's */
export const AIR4THAI_ADVICE = "https://air4thai.pcd.go.th/webV3/#/AQIInfo";

const GENERAL = "ประชาชนทั่วไป";
const AT_RISK = "ประชาชนกลุ่มเสี่ยง";
const EVERYONE = "ประชาชนทุกคน";

// Levels 1 to 5; ดีมาก and มีผลต่อสุขภาพ have one text for everyone, as Air4Thai writes them
const ADVICE: Pm25AdviceGroup[][] = [
  [{ who: null, lines: ["ประชาชนทุกคนสามารถดำเนินชีวิตได้ตามปกติ"] }],
  [
    { who: GENERAL, lines: ["สามารถทำกิจกรรมกลางแจ้งได้ตามปกติ"] },
    {
      who: AT_RISK,
      lines: [
        "ควรสังเกตอาการผิดปกติ เช่น ไอบ่อย หายใจลำบาก หายใจถี่ หายใจไม่ออก หายใจมีเสียงวี้ด แน่นหน้าอก เจ็บหน้าอก ใจสั่น คลื่นไส้ เมื่อยล้าผิดปกติ หรือ วิงเวียนศีรษะ",
      ],
    },
  ],
  [
    { who: GENERAL, lines: ["ลดระยะเวลาการทำกิจกรรมหรือการออกกำลังกายกลางแจ้งที่ใช้แรงมาก"] },
    {
      who: AT_RISK,
      lines: [
        "ใช้อุปกรณ์ป้องกันตนเอง เช่น หน้ากากป้องกัน PM2.5 ทุกครั้ง ที่ออกนอกอาคาร",
        "ลดระยะเวลาการทำกิจกรรมหรือการออกกำลังกายกลางแจ้งที่ใช้แรงมาก",
        "หากมีอาการผิดปกติให้รีบปรึกษาแพทย์",
      ],
    },
  ],
  [
    {
      who: GENERAL,
      lines: [
        "ใช้อุปกรณ์ป้องกันตนเอง เช่น หน้ากากป้องกัน PM2.5 ทุกครั้งที่ออกนอกอาคาร",
        "จำกัดระยะเวลาในการทำกิจกรรมหรือการออกกำลังกายกลางแจ้งที่ใช้แรงมาก",
        "ควรสังเกตอาการผิดปกติ เช่น ไอ หายใจลำบาก ระคายเคืองตา",
      ],
    },
    {
      who: AT_RISK,
      lines: [
        "ใช้อุปกรณ์ป้องกันตนเอง เช่น หน้ากากป้องกัน PM2.5 ทุกครั้งที่ออกนอกอาคาร",
        "เลี่ยงการทำกิจกรรมหรือการออกกำลังกายกลางแจ้งที่ใช้แรงมาก",
        "ให้ปฏิบัติตามคำแนะนำของแพทย์ หากมีอาการผิดปกติให้รีบไปพบแพทย์",
      ],
    },
  ],
  [
    {
      who: EVERYONE,
      lines: [
        "งดกิจกรรมกลางแจ้ง",
        "หากมีความจำเป็นต้องทำกิจกรรมกลางแจ้งให้ใช้อุปกรณ์ป้องกันตนเองทุกครั้ง เช่น หน้ากากป้องกัน PM2.5",
        "หากมีอาการผิดปกติให้รีบไปพบแพทย์",
        "ผู้ที่มีโรคประจำตัว ควรอยู่ในพื้นที่ปลอดภัยจากมลพิษทางอากาศ ให้เตรียมยาและอุปกรณ์ที่จำเป็นให้พร้อมและปฏิบัติตามคำแนะนำของแพทย์อย่างเคร่งครัด",
      ],
    },
  ],
];

/**
 * The คำแนะนำสุขภาพ of a ระดับคุณภาพอากาศ, the level of the ค่าเฉลี่ย 24
 * ชั่วโมง (Pm25Live's level, SPEC §9.2): ประชาชนทั่วไป's, then
 * ประชาชนกลุ่มเสี่ยง's, or one group where กรมควบคุมมลพิษ gives everyone one text
 */
export function pm25Advice(level: Pm25Level): Pm25AdviceGroup[] {
  return ADVICE[level - 1];
}
