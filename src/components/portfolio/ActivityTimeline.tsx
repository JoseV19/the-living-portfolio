import {
  GitCommit,
  Star,
  GitBranch,
  Tag,
  GitPullRequest,
  Eye,
  Plus,
  MessageSquare,
} from "lucide-react";

/** Static mock activity data for the timeline. */
const ACTIVITY_ITEMS = [
  {
    id: 1,
    icon: GitCommit,
    action: "Pushed 3 commits to",
    target: "cloud-runtime",
    time: "2 hours ago",
  },
  {
    id: 2,
    icon: Star,
    action: "Starred",
    target: "react-cyber-ui",
    time: "5 hours ago",
  },
  {
    id: 3,
    icon: GitBranch,
    action: "Created branch feature/auth in",
    target: "neural-api",
    time: "1 day ago",
  },
  {
    id: 4,
    icon: Tag,
    action: "Released v2.1.0 of",
    target: "neural-api",
    time: "2 days ago",
  },
  {
    id: 5,
    icon: GitPullRequest,
    action: "Opened pull request in",
    target: "infra-tools",
    time: "3 days ago",
  },
  {
    id: 6,
    icon: MessageSquare,
    action: "Commented on issue #42 in",
    target: "cloud-runtime",
    time: "4 days ago",
  },
  {
    id: 7,
    icon: Plus,
    action: "Created repository",
    target: "dotfiles-neon",
    time: "5 days ago",
  },
  {
    id: 8,
    icon: Eye,
    action: "Started watching",
    target: "rust-wasm-toolkit",
    time: "1 week ago",
  },
];

/**
 * Server component that renders recent activity in a vertical
 * timeline style with neon-blue accents and lucide-react icons.
 */
export default function ActivityTimeline() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-16">
      <h2 className="mb-10 text-center font-mono text-2xl font-bold text-foreground">
        Recent Activity
      </h2>

      <div className="relative">
        {ACTIVITY_ITEMS.map((item, index) => {
          const Icon = item.icon;
          const isFirst = index === 0;
          const isLast = index === ACTIVITY_ITEMS.length - 1;

          return (
            <div key={item.id} className="relative flex gap-4 pb-8 last:pb-0">
              {/* Vertical connector line */}
              {!isLast && (
                <div
                  className="absolute left-[15px] top-[30px] w-px bg-gradient-to-b from-neon-blue/30 to-border/30"
                  style={{ height: "calc(100% - 14px)" }}
                />
              )}

              {/* Dot with optional pulse-ring on the first item */}
              <div className="relative z-10 flex-shrink-0">
                <div
                  className={`
                    flex h-[30px] w-[30px] items-center justify-center
                    rounded-full border
                    ${
                      isFirst
                        ? "border-neon-blue/60 bg-neon-blue/20 shadow-glow-blue"
                        : "border-border bg-card"
                    }
                    ${isFirst ? "pulse-ring" : ""}
                  `}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isFirst ? "text-neon-blue" : "text-muted"
                    }`}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <p className="font-mono text-sm leading-relaxed text-foreground/90">
                  {item.action}{" "}
                  <span className="font-semibold text-neon-blue">
                    {item.target}
                  </span>
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {item.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
