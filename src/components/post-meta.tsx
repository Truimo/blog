import { CopyLinkButton } from "@/components/client/copy-link";
import { Signature } from "@/components/signature";
import { colorClass } from "@/lib/colors";
import { blogLink } from "@/lib/site-info";
import { formatDate } from "@/lib/time";
import { clsxm } from "@/lib/utils";
import type { Category as CategoryType, Tag } from "@/types";

export function Time({ datetime }: { datetime: string }) {
  const dateStr = formatDate(datetime, "YYYY[ 年 ]MM[ 月 ]DD[ 日 ]");
  return <time dateTime={datetime}>{dateStr}</time>;
}

export function Category({ category }: { category: CategoryType }) {
  return (
    <span className={clsxm(colorClass(category.color), "font-medium")}>
      {category.name}
    </span>
  );
}

/**
 * 标签：次要灰文本，不再用彩色胶囊。
 * 全站彩色语义只留两处（链接、分类），否则彩色比标题更抢眼、层级就倒了。
 */
export function Tags({ tags, className }: { tags: Tag[]; className?: string }) {
  if (tags.length === 0) {
    return (
      <span className={clsxm(className, "text-ink-secondary")}>无标签</span>
    );
  }
  return (
    <span className={clsxm(className, "text-ink-secondary")}>
      {tags.map((tag, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: tags may repeat a name colour pair
        <span key={`${tag.name}-${idx}`}>
          {idx > 0 && <span aria-hidden="true">、</span>}
          {tag.name}
        </span>
      ))}
    </span>
  );
}

export function PostCopyright({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const link = `${blogLink}/post/${slug}`;
  return (
    <section className="mt-12 rounded-xl border border-separator bg-surface px-5 py-6 text-caption text-ink-secondary leading-relaxed">
      <h2 className="font-semibold text-ink text-callout">版权说明</h2>
      <dl className="mt-3 space-y-1">
        <div className="flex flex-wrap gap-x-2">
          <dt className="shrink-0">文章标题</dt>
          <dd className="min-w-0 break-words text-ink">{title}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="shrink-0">文章作者</dt>
          <dd className="text-ink">浅小沫</dd>
        </div>
        <div className="flex flex-wrap items-center gap-x-2">
          <dt className="shrink-0">文章链接</dt>
          <dd className="min-w-0 break-all text-ink">{link}</dd>
          <dd>
            <CopyLinkButton link={link} />
          </dd>
        </div>
      </dl>
      <div className="mt-4 flex gap-4">
        <div className="signature print:hidden">
          <Signature />
        </div>
        <p>
          您可以自由在任何媒介以任何形式分享本作品，但需署名，且不得用于商业目的或改编。若分发衍生作品，须采用相同的许可协议。
        </p>
      </div>
      <p className="mt-2">
        本博客的所有原创内容采用{" "}
        <a
          className="text-link underline underline-offset-2 transition-colors hover:text-link-hover"
          href="https://creativecommons.org/licenses/by-nc-nd/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY-NC-ND 4.0 知识共享署名-非商业性使用-禁止演绎 4.0 国际许可协议
        </a>{" "}
        进行许可。
      </p>
    </section>
  );
}
