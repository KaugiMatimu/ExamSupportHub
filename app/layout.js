import "./globals.css";
import "./blog.css";
import "./rich-editor.css";
import "./editor-swatches.css";
import "./whatsapp.css";
import Script from "next/script";
import WhatsAppButton from "./components/WhatsAppButton";

export const metadata = {
  title: "ExamGuard | Study Support",
  description: "Practical support for online classes, exams, coursework, labs, and certifications.",
  icons: { icon: "/assets/img/Examguard-logo.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <WhatsAppButton />
        <Script
          id="examguard-font-awesome"
          src="/vendors/fontawesome/all.min.js"
          strategy="afterInteractive"
        />
        <Script
          id="examguard-tawk-to"
          src="https://embed.tawk.to/6ae293ddc65dde346f2b5132/1k62h36tp"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
