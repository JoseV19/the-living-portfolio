import fs from "fs";
import path from "path";
import type { Profile } from "@/types/database";

const STORE_PATH = path.join(process.cwd(), "data", "profiles.json");

function ensureStore(): Record<string, Profile> {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, "{}", "utf-8");
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf-8"));
}

function saveStore(store: Record<string, Profile>) {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

/** Get a profile by Clerk user ID */
export function getProfileByUserId(userId: string): Profile | null {
  const store = ensureStore();
  return store[userId] ?? null;
}

/** Get a profile by username (for public portfolio pages) */
export function getProfileByUsername(username: string): Profile | null {
  const store = ensureStore();
  return Object.values(store).find((p) => p.username === username) ?? null;
}

/** Create or update a profile */
export function upsertProfile(userId: string, profile: Profile): Profile {
  const store = ensureStore();
  store[userId] = { ...profile, updated_at: new Date().toISOString() };
  saveStore(store);
  return store[userId];
}

/** Get default profile for a new user */
export function getDefaultProfile(userId: string): Profile {
  return {
    id: `prof-${userId.slice(0, 8)}`,
    user_id: userId,
    username: "",
    full_name: null,
    avatar_url: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=johndoe",
    bio: null,
    headline: null,
    github_username: null,
    social_links: {
      twitter: null,
      linkedin: null,
      website: null,
    },
    stats: {},
    theme_settings: {
      primary_color: "#00FFFF",
      bg_color: "#0D0D0D",
      font: "JetBrains Mono",
      layout: "grid",
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}
