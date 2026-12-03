import Link from "next/link";
import { NavLinks } from "@/components/layout/nav-links";
import { blogName } from "@/lib/site-info";

export const Header = () => {
  return (
    <header className="site-header">
      <nav
        className="mx-auto flex min-h-(--header-h) max-w-3xl items-center justify-between gap-4 px-4"
        aria-label="主导航"
      >
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-base text-ink transition-colors hover:text-link-hover"
          href="/"
          title={blogName}
        >
          <span className="text-balance">{blogName}</span>
        </Link>
        <NavLinks />
      </nav>
    </header>
  );
};
