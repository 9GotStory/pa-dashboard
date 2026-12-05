import type { Metadata } from "next";
import Pm25Results from "@/components/dc/pm25/Pm25Results";
import ReportAbout from "@/components/dc/report/ReportAbout";
import ReportBreadcrumb from "@/components/dc/report/ReportBreadcrumb";
import ReportHero from "@/components/dc/report/ReportHero";
import ReportStatus from "@/components/dc/report/ReportStatus";
import { PM25_REPORT, pm25Date } from "@/lib/dc/pm25";
import { readCatalog, readPm25 } from "@/lib/dc/snapshot";

export const metadata: Metadata = { title: `${PM25_REPORT.report_name} | Song Health Data Center` };

const link =
  "text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep";

// รายงาน PM2.5 รายวัน (SPEC §9.4.2, ADR-0020): a static segment of its own,
// as รายงานประชากร's. The frame is built here at build time; the numbers come
// from /data/pm25.json in the browser. A build without pm25.json (pm25_daily
// had no row yet) says so in place of the form and the results.
export default function Pm25ReportPage() {
  const pm25 = readPm25();
  const { areas, meta } = readCatalog();
  const { report_name, category_name, main_report_name, cat_id, main_report_id } = PM25_REPORT;
  const credit = "ค่าประมาณ PM2.5 จากดาวเทียม (GISTDA)";

  return (
    <>
      <ReportBreadcrumb
        crumbs={[
          { label: "รายงานสุขภาพ", href: "/reports" },
          { label: main_report_name, href: `/reports?main=${main_report_id}` },
          { label: category_name, href: `/reports?cat=${cat_id}` },
        ]}
      />
      <ReportHero title={report_name} credit={pm25 ? `${credit} · ข้อมูลถึง ${pm25Date(pm25.last)}` : credit} />

      <div className="overflow-hidden rounded-[10px] border border-dc-border-subtle bg-white print:border-0">
        {pm25 ? (
          <Pm25Results areas={areas} districtCode={meta.district_code} />
        ) : (
          <ReportStatus>ยังไม่มีข้อมูล PM2.5</ReportStatus>
        )}

        <ReportAbout
          sourceRows={[
            {
              term: "หน่วยงาน",
              detail: (
                <>
                  ระบบติดตาม PM2.5 ของ GISTDA (
                  <a href="https://pm25.gistda.or.th/" className={link}>
                    pm25.gistda.or.th
                  </a>
                  ) วิเคราะห์จากข้อมูลดาวเทียมร่วมกับสถานีภาคพื้นดิน เป็นค่าประมาณของทั้งพื้นที่ ไม่ใช่ค่าจากเครื่องวัดในอำเภอ
                </>
              ),
            },
            { term: "ข้อมูลตั้งแต่", detail: pm25 ? pm25Date(pm25.first) : "ยังไม่มีข้อมูล" },
            { term: "ข้อมูลถึง", detail: pm25 ? pm25Date(pm25.last) : "ยังไม่มีข้อมูล" },
          ]}
          methodTitle="นิยาม"
          method={
            <p>
              PM2.5 รายวันคือค่าเฉลี่ย 24 ชั่วโมงที่จบ ณ 23:00 น. ของวันนั้นตามที่ GISTDA ให้ · วันที่เกินมาตรฐานคือวันที่ PM2.5 รายวันมากกว่า
              37.5 µg/m³ ตามค่ามาตรฐานเฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ นับเฉพาะวันที่มีข้อมูล · ระดับคุณภาพอากาศ 5 ระดับตาม GISTDA ·
              ปัดทศนิยม 1 ตำแหน่งก่อนจัดระดับ · ปีงบประมาณ 1 ต.ค.–30 ก.ย. ฤดูฝุ่นหนึ่งฤดูจึงอยู่ในปีเดียว
            </p>
          }
          limits={
            <>
              <li>ค่าของ 31 วันล่าสุดยังเปลี่ยนได้เมื่อ GISTDA ปรับข้อมูล</li>
              <li>บางวันไม่มีข้อมูล (เช่น 28–29 ก.ค. 2567)</li>
              <li>ปีงบประมาณ 2567 มีข้อมูลตั้งแต่ 1 ม.ค. 2567</li>
              <li>ค่าของวันนี้ยังไม่อยู่ในรายงาน ดูค่าล่าสุดบนหน้าแรก</li>
            </>
          }
        />
      </div>
    </>
  );
}
