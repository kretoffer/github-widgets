import "./styles.css";
export const metadata = {
  title: "GitHub Widgets · Builder",
  description: "Design live SVG widgets for your GitHub README.",
  icons: { icon: "/static/favicon.ico" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
