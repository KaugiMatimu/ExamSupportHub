import "./globals.css";
import "./blog.css";
import "./rich-editor.css";
import "./editor-swatches.css";
import "./whatsapp.css";
import Script from "next/script";
import WhatsAppButton from "./components/WhatsAppButton";

export const metadata = {
  metadataBase: new URL("https://examguard.pro"),
  title: "ExamGuard | Study Support",
  description: "Practical support for online classes, exams, coursework, labs, and certifications.",
  icons: { icon: "/assets/img/Examguard-logo.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://examguard.pro/#organization",
                  name: "ExamGuard",
                  url: "https://examguard.pro/",
                  logo: "https://examguard.pro/assets/img/Examguard-logo.webp",
                  telephone: "+254740303088",
                  sameAs: ["https://wa.me/254740303088"],
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: "+254740303088",
                    contactType: "customer support",
                    url: "https://wa.me/254740303088",
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": "https://examguard.pro/#website",
                  url: "https://examguard.pro/",
                  name: "ExamGuard",
                  publisher: { "@id": "https://examguard.pro/#organization" },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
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
