"use client";

import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";

export default function SignInPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      {/* Background decoration */}
      <div className="tech-grid absolute inset-0 opacity-30" />
      <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2">
        <div className="h-[400px] w-[400px] rounded-full bg-neon-blue/[0.04] blur-[120px]" />
      </div>

      <div className="relative z-10">
        <SignIn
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
            elements: {
              card: "shadow-lg border border-border",
              headerTitle: "font-mono",
              headerSubtitle: "text-muted",
            },
          }}
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
        />
      </div>
    </div>
  );
}
