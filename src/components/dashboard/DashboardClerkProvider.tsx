"use client";

import { useContext } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";
import { ThemeCustomizerContext } from "@/lib/theme-customizer/ThemeCustomizerContext";
import { getPresetById } from "@/lib/theme-customizer/presets";

function rgbTripletToHex(triplet: string): string {
  return (
    "#" +
    triplet
      .split(" ")
      .map((n) => parseInt(n).toString(16).padStart(2, "0"))
      .join("")
  );
}

export default function DashboardClerkProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const customizer = useContext(ThemeCustomizerContext);

  let primaryHex = isDark ? "#00FFFF" : "#00A0B4";
  if (customizer) {
    const preset = getPresetById(customizer.config.preset);
    const pair = customizer.config.customPrimary ?? preset?.primary;
    if (pair) {
      primaryHex = rgbTripletToHex(isDark ? pair.dark : pair.light);
    }
  }

  return (
    <ClerkProvider
      appearance={{
        baseTheme: isDark ? dark : undefined,
        variables: {
          colorPrimary: primaryHex,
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
