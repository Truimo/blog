import type { Metadata } from "next";
import Link from "next/link";
import { StatePage, stateButtonClass } from "@/components/layout/state-page";

export const metadata: Metadata = {
  title: "页面未找到",
  description: "页面未找到",
};

export default function NotFound() {
  return (
    <StatePage
      code="404"
      title="页面不存在"
      description="链接可能已经失效，或者这篇内容被移动、删除了。"
    >
      <Link className={stateButtonClass} href="/">
        返回首页
      </Link>
    </StatePage>
  );
}
