// components/ui/skeleton.tsx
// 로딩 상태를 위한 스켈레톤 UI 컴포넌트
// shadcn/ui 스타일의 스켈레톤 컴포넌트
// 관련 파일: components/notes/note-list.tsx, components/notes/note-card.tsx

import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
