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
    <footer
      className={clsxm(ARTICLE_COLUMN_CLASS, "article-footer print:mt-8")}
    >
      <div className="article-footer__actions print:hidden">
        <BackButton arrow href="/" label="返回上一页" />
        <CopyLinkButton link={link} label="复制本文链接" />
        <a className="article-footer__button ml-auto" href="#post-title">
          回到文章开头
        </a>
      </div>

      <div className="article-footer__license">
        <div>
          <p>
            《{title}》由{blogAuthor}创作，采用{" "}
            <a
              href="https://creativecommons.org/licenses/by-nc-nd/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY-NC-ND 4.0
            </a>{" "}
            许可协议。转载请注明作者与
            <a href={link}>原文链接</a>
            ，不得用于商业用途或改编。
          </p>
          <p className="article-footer__canonical">
            永久地址：<span className="break-all">{link}</span>
          </p>
        </div>
        <div className="article-footer__signature" aria-hidden="true">
          <Signature />
        </div>
      </div>
    </footer>
  );
}
