"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { AlertTriangle } from "lucide-react";

export default function ReadmeViewer({
  content,
}: {
  content: string | null;
}) {
  if (!content) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-4">
        <AlertTriangle className="h-5 w-5 text-yellow-400" />
        <p className="text-sm text-yellow-300">
          This project doesn&apos;t have a README.
        </p>
      </div>
    );
  }

  return (
    <div className="prose prose-invert max-w-none prose-headings:font-mono prose-headings:text-foreground prose-p:text-muted prose-a:text-neon-blue prose-strong:text-foreground prose-code:text-neon-blue prose-pre:bg-transparent prose-pre:p-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match;
            return isInline ? (
              <code
                className="rounded bg-card px-1.5 py-0.5 font-mono text-xs text-neon-blue"
                {...props}
              >
                {children}
              </code>
            ) : (
              <SyntaxHighlighter
                style={oneDark}
                language={match[1]}
                PreTag="div"
                className="!rounded-lg !bg-card"
              >
                {String(children).replace(/\n$/, "")}
              </SyntaxHighlighter>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
