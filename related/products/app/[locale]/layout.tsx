import "./../noto-sans-tc.css";
import "./../frame.css";
export const metadata = { icons: {icon:"/icon.svg"}, title: "LUMIQ Studio · Products", robots: { index: false, follow: false } };
export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}) {
  const { locale } = await params;
  return (
    <html lang={locale}>
      <body className="lumiq-root">{children}</body>
    </html>
  );
}
