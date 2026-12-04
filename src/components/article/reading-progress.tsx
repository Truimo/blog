/**
 * 一像素阅读进度线；样式与 scroll-driven animation 在 globals.css 中，
 * 避免在渲染期注入 <style>。不支持或减少动效时整条隐藏。
 */
export function ReadingProgress() {
  return (
    <div
      className="article-reading-progress fixed inset-x-0 z-30 h-[2px] overflow-hidden bg-transparent print:hidden"
      style={{
        top: "var(--header-h)",
      }}
      aria-hidden="true"
    >
      <div className="article-reading-progress__bar h-full bg-accent" />
    </div>
  );
}
