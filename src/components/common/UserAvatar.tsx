import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-7 w-7 text-xs",
  lg: "h-9 w-9 text-sm",
};

interface UserAvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
}

export function UserAvatar({ initials, size = "md" }: UserAvatarProps) {
  return (
    <div
      className={cn(
        "rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0",
        sizeClasses[size],
      )}
    >
      {initials}
    </div>
  );
}
