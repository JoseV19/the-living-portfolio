"use server";

import { createServiceClient } from "@/lib/supabase/server";

export type WaitlistResult =
  | { success: true }
  | { success: false; error: string };

export async function joinWaitlist(formData: FormData): Promise<WaitlistResult> {
  const fullName = formData.get("fullName")?.toString().trim();
  const companyName = formData.get("companyName")?.toString().trim();
  const workEmail = formData.get("workEmail")?.toString().trim().toLowerCase();

  if (!fullName || !companyName || !workEmail) {
    return { success: false, error: "Todos los campos son requeridos." };
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(workEmail)) {
    return { success: false, error: "Ingresa un correo válido." };
  }

  // Block personal email domains
  const personalDomains = ["gmail.com", "hotmail.com", "yahoo.com", "outlook.com", "icloud.com", "protonmail.com"];
  const domain = workEmail.split("@")[1];
  if (personalDomains.includes(domain)) {
    return { success: false, error: "Por favor usa tu correo empresarial." };
  }

  try {
    const supabase = createServiceClient();

    const { error } = await supabase.from("waitlist").insert({
      full_name: fullName,
      company_name: companyName,
      work_email: workEmail,
    });

    if (error) {
      if (error.code === "23505") {
        return { success: false, error: "Este correo ya está registrado en la lista." };
      }
      console.error("Waitlist insert error:", error);
      return { success: false, error: "Algo salió mal. Intenta de nuevo." };
    }

    return { success: true };
  } catch {
    return { success: false, error: "Algo salió mal. Intenta de nuevo." };
  }
}
