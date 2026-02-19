"use server";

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

  // TODO: persist to database when ready
  console.log("[waitlist] New signup:", { fullName, companyName, workEmail });

  return { success: true };
}
