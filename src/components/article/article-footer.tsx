import { ARTICLE_COLUMN_CLASS } from "@/components/article/article-layout";
import { BackButton } from "@/components/client/back-button";
import { CopyLinkButton } from "@/components/client/copy-link";
import { Signature } from "@/components/signature";
import { blogAuthor } from "@/lib/site-info";
import { clsxm } from "@/lib/utils";

export function ArticleFooter({
  title,
  link,
}: {
  title: string;
  link: string;
}) {
  return (
    <footer className={clsxm(ARTICLE_COLUMN_CLASS, "mt-16 print:mt-8")}>
      <div className="flex flex-wrap items-center gap-3 rounded-[0.875rem] border border-separator bg-surface-raised px-4 py-3 print:hidden">
        <BackButton label="← 返回首页" />
        <CopyLinkButton link={link} label="复制本文链接" />
        <a
          className="ml-auto inline-flex min-h-9 items-center rounded-[0.5rem] px-3 text-caption text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
          href="#post-title"
        >
          回到顶部 ↑
        </a>
      </div>

      <div className="mt-12 flow-root text-caption text-ink-tertiary leading-6">
        <div className="signature print:hidden">
          <Signature />
        </div>
        <p>
          《{title}》由{blogAuthor}创作，采用{" "}
          <a
            className="text-ink underline decoration-separator-strong underline-offset-4 transition-colors hover:decoration-ink"
            href="https://creativecommons.org/licenses/by-nc-nd/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC BY-NC-ND 4.0
          </a>{" "}
          许可协议。
        </p>
        <p className="mt-2">
          转载请注明作者与
          <a
            className="text-ink underline decoration-separator-strong underline-offset-4 transition-colors hover:decoration-ink"
            href={link}
          >
            原文链接
          </a>
          ，不得用于商业用途或改编。文章永久地址：
          <span className="break-all text-ink-secondary">{link}</span>
        </p>
      </div>
    </footer>
  );
}
