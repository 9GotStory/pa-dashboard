import { ChevronRight } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import Fold from "./Fold";

type Row = { term: string; detail: ReactNode };

/** Term and detail rows */
function TermRows({ rows }: { rows: Row[] }) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
      {rows.map((s) => (
        <Fragment key={s.term}>
          <dt className="text-dc-text-secondary">{s.term}</dt>
          <dd>{s.detail}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

/**
 * เกี่ยวกับรายงานนี้ (SPEC §9.4, §9.4.1, §9.4.2): แหล่งข้อมูล always shown,
 * then วิธีคำนวณ (or the report's methodTitle, such as นิยาม), ข้อจำกัด (the
 * report's <li> items) and รหัสอ้างอิง, if any, folded in a Fold (F88, F92).
 * What each holds is the report's: an HDC report links HDC and names its
 * source table among refRows.
 */
export default function ReportAbout(props: {
  sourceRows: Row[];
  methodTitle?: string;
  method: ReactNode;
  limits: ReactNode;
  refRows?: Row[];
}) {
  const { sourceRows, methodTitle = "วิธีคำนวณ", method, limits, refRows } = props;
  return (
    <section
      aria-labelledby="about-title"
      className="border-t border-dc-border-subtle bg-dc-canvas/60 px-4 py-5 sm:px-6"
    >
      <h2 id="about-title" className="font-prompt text-[15px] font-semibold text-dc-brand-deep">
        เกี่ยวกับรายงานนี้
      </h2>
      <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-lg border border-dc-border-subtle bg-white p-4">
          <h3 className="font-prompt text-[13px] font-semibold text-dc-brand-deep">แหล่งข้อมูล</h3>
          <TermRows rows={sourceRows} />
        </div>
        <Fold
          chevron={<ChevronRight className="size-4" />}
          summary={refRows ? `${methodTitle} ข้อจำกัด และรหัสอ้างอิง` : `${methodTitle}และข้อจำกัด`}
        >
          <h3 className="mb-1 font-prompt text-[13px] font-semibold text-dc-brand-deep">{methodTitle}</h3>
          <div className="mb-3">{method}</div>
          <h3 className="font-prompt text-[13px] font-semibold text-dc-brand-deep">ข้อจำกัด</h3>
          <ul className="mt-1 list-disc pl-4">{limits}</ul>
          {refRows && (
            <>
              <h3 className="mt-3 font-prompt text-[13px] font-semibold text-dc-brand-deep">รหัสอ้างอิง</h3>
              <TermRows rows={refRows} />
            </>
          )}
        </Fold>
      </div>
    </section>
  );
}
