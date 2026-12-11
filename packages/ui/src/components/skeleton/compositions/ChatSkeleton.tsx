import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { ChatMessageConfig, ChatSkeletonProps } from "../Skeleton.types.js";

const DEFAULT_CHAT_PATTERN: ChatMessageConfig[] = [
  { sender: "incoming", width: "62%", lines: 2 },
  { sender: "outgoing", width: "48%", lines: 1 },
  { sender: "incoming", width: "70%", lines: 2 },
  { sender: "outgoing", width: "55%", lines: 2 }
];

export const ChatSkeleton = forwardRef<HTMLDivElement, ChatSkeletonProps>(
  function ChatSkeleton(
    {
      count = 4,
      avatars = true,
      timestamps = false,
      messages,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const items: ChatMessageConfig[] =
      messages ??
      Array.from({ length: Math.max(1, Math.floor(count)) }, (_, idx) => {
        const pattern = DEFAULT_CHAT_PATTERN[idx % DEFAULT_CHAT_PATTERN.length]!;
        return pattern;
      });

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="chat"
        style={style}
        className={cn("flex flex-col gap-3 w-full", className)}
      >
        {items.map((msg, idx) => {
          const isOutgoing = msg.sender === "outgoing";
          return (
            <div
              key={idx}
              data-chat-message={isOutgoing ? "outgoing" : "incoming"}
              className={cn(
                "flex items-end gap-2.5 w-full",
                isOutgoing ? "flex-row-reverse" : "flex-row"
              )}
            >
              {avatars && (
                <Skeleton
                  variant="avatar"
                  width={32}
                  height={32}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
              <div
                className={cn(
                  "flex flex-col gap-1",
                  isOutgoing ? "items-end" : "items-start"
                )}
                style={{ width: msg.width ?? "60%" }}
              >
                <Skeleton
                  variant="rounded"
                  width="100%"
                  height={(msg.lines ?? 1) > 1 ? 52 : 36}
                  radius="14px"
                  animation={animation}
                  animationDuration={animationDuration}
                />
                {timestamps && (
                  <Skeleton
                    variant="text"
                    width={48}
                    height={10}
                    animation={animation}
                    animationDuration={animationDuration}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
ChatSkeleton.displayName = "ChatSkeleton";
