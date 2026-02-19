"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <ClerkProvider
      appearance={{
        baseTheme: isDark ? dark : undefined,
        variables: {
          colorPrimary: isDark ? "#00FFFF" : "#00A0B4",
          colorBackground: isDark ? "#1A1A1A" : "#F7F7F8",
          colorInputBackground: isDark ? "#0D0D0D" : "#FFFFFF",
          colorInputText: isDark ? "#E0E0E0" : "#171717",
          colorText: isDark ? "#E0E0E0" : "#171717",
          borderRadius: "0.75rem",
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
