import type { Metadata } from "next";
import { ScaffoldEthAppWithProviders } from "~~/components/ScaffoldEthAppWithProviders";
import "~~/styles/attendance.css";
import "~~/styles/globals.css";

export const metadata: Metadata = {
  title: "Перекличка — реестр посещаемости",
  description: "Журнал посещаемости одного занятия в блокчейне",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-theme="light">
      <body>
        <ScaffoldEthAppWithProviders>{children}</ScaffoldEthAppWithProviders>
      </body>
    </html>
  );
}
