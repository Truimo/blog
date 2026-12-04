import { ARTICLE_COLUMN_CLASS } from "@/components/article/article-layout";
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
            <span>文章链接：</span>
            <span className="article-footer__canonical-url break-all">
              {link}
            </span>
            <CopyLinkButton link={link} label="复制" />
          </p>
        </div>
        <div className="article-footer__signature" aria-hidden="true">
          <Signature />
        </div>
      </div>
    </footer>
  );
}
