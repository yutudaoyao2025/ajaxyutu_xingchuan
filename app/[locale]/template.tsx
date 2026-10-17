import { PageTransition } from "@/components/page-transition";

/** 路由切换时的统一进入动画（淡入 + 上移） */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
