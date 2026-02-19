the-living-portfolio/
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
│
├── src/
│   ├── app/                              # Next.js 14 App Router
│   │   ├── layout.tsx                    # Root layout (ClerkProvider + fonts)
│   │   ├── page.tsx                      # Landing page
│   │   ├── globals.css                   # Tailwind + custom cyber-ops vars
│   │   │
│   │   ├── (auth)/                       # Auth group (Clerk)
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   │
│   │   ├── dashboard/                    # Protected — user dashboard
│   │   │   ├── layout.tsx                # Sidebar + nav
│   │   │   ├── page.tsx                  # Overview
│   │   │   ├── projects/page.tsx         # Manage synced repos
│   │   │   ├── analytics/page.tsx        # Views & click stats
│   │   │   └── settings/page.tsx         # Profile & theme config
│   │   │
│   │   ├── portfolio/[username]/         # Public portfolio (SSR/ISR)
│   │   │   └── page.tsx
│   │   │
│   │   └── api/
│   │       ├── webhooks/
│   │       │   └── clerk/route.ts        # Clerk webhook → create profile
│   │       ├── github/
│   │       │   └── sync/route.ts         # Sync repos from GitHub API
│   │       └── analytics/
│   │           └── track/route.ts        # Record page views
│   │
│   ├── components/
│   │   ├── ui/                           # Primitives (Button, Card, Badge...)
│   │   ├── layout/                       # Navbar, Sidebar, Footer
│   │   ├── portfolio/                    # ProjectCard, StatsPanel, TechBadge
│   │   └── dashboard/                    # SyncButton, RepoList, AnalyticsChart
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # Browser client (anon key)
│   │   │   └── server.ts                 # Server client (service_role key)
│   │   ├── github.ts                     # GitHub API helpers
│   │   └── utils.ts                      # General utilities
│   │
│   ├── hooks/                            # Custom React hooks
│   │   ├── use-profile.ts
│   │   └── use-projects.ts
│   │
│   └── types/
│       ├── database.ts                   # Supabase generated types
│       └── github.ts                     # GitHub API response types
│
├── public/
│   └── og-image.png                      # Open Graph image
│
├── .env.local                            # NEXT_PUBLIC_CLERK_*, SUPABASE_*, GITHUB_*
├── tailwind.config.ts
├── next.config.mjs
├── middleware.ts                          # Clerk auth middleware
├── tsconfig.json
└── package.json
