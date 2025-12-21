import { TaskProvider } from "@/context/TaskContext";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DailyTask - Stay Productive",
  description: "A beautiful daily task management app to help you stay productive and motivated",
  keywords: ["task manager", "todo", "productivity", "daily tasks"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased bg-gray-950 min-h-screen`}>
        <TaskProvider>
          {children}
        </TaskProvider>
      </body>
    </html>
  );
}
