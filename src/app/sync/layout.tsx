import { Toaster } from "sonner";
import Footer from "@/components/dc/Footer";
import Masthead from "@/components/dc/Masthead";
import SkipLink from "@/components/dc/SkipLink";
import { prompt, sarabun } from "@/lib/fonts";

// The Data Center's text and focus ring, as the (dc) layout's wrapper sets
// them, for the frame alone: /sync's content does not take them.
const DC_FRAME_TEXT = "dc contents font-dc text-sm/[1.65] text-dc-brand-deep";

// /sync under the Data Center's Masthead and Footer, as /pa is (SPEC §9.1 "PA
// ใต้ Masthead", #470). /sync's page is frozen (CODING_STANDARDS §1), so the
// frame, the toaster its toasts need and PA's fonts sit in this layout. The
// root layout leaves the toaster and these fonts out so the Data Center pages
// neither load sonner nor preload the 20 font files (SPEC §9.6). The menu has
// no /sync, so no link in it is current. The page has no <main>: the skip link
// targets this one. It and every element in it take the (dc) layout's scroll
// margin, taller than the Masthead, so neither the jump nor a control that
// focus scrolls to (Shift+Tab after login) lands under it. The PIN screen is
// the frozen page's h-screen root, a direct child of this <main>; the column
// takes the small viewport's height and that screen fills what the Masthead
// and Footer leave, so it needs no scroll.
export default function SyncLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${prompt.variable} ${sarabun.variable} flex min-h-svh flex-col`}>
      <div className={DC_FRAME_TEXT}>
        <SkipLink />
        <Masthead />
      </div>
      <main
        id="main"
        tabIndex={-1}
        className="flex flex-1 scroll-mt-32 flex-col focus:outline-none md:scroll-mt-20 **:scroll-mt-32 md:**:scroll-mt-20 [&>.h-screen]:h-auto [&>.h-screen]:flex-1"
      >
        {children}
      </main>
      <div className={DC_FRAME_TEXT}>
        <Footer />
      </div>
      <Toaster position="top-center" richColors />
    </div>
  );
}
