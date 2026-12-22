import './mdxBrand.less';

/** The MU MDX identity stays visible while the scene prepares. */
export function MdxBrand() {
  return (
    <div className="ws-brand" aria-label="MU MDX Online">
      <svg className="ws-brand-crest" viewBox="0 0 120 104" aria-hidden="true">
        <defs>
          <linearGradient id="mdx-metal" x1="0" y1="0" x2="0.8" y2="1">
            <stop stopColor="#fff0c3" />
            <stop offset="0.45" stopColor="#c49656" />
            <stop offset="1" stopColor="#76502d" />
          </linearGradient>
          <linearGradient id="mdx-shield" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#652520" />
            <stop offset="1" stopColor="#190c10" />
          </linearGradient>
        </defs>
        <path d="M60 5 94 18 90 59 78 78 60 96 42 78 30 59 26 18Z" fill="url(#mdx-shield)" stroke="url(#mdx-metal)" strokeWidth="2" />
        <path d="M60 12 87 23 84 55 74 72 60 86 46 72 36 55 33 23Z" fill="none" stroke="#b68148" strokeOpacity="0.65" />
        <path d="M24 28 8 20 18 37 29 44M27 48 12 41 22 55 32 60M96 28 112 20 102 37 91 44M93 48 108 41 98 55 88 60" fill="none" stroke="url(#mdx-metal)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M43 59V34l17 17 17-17v25h-6V47L60 59 49 47v12Z" fill="url(#mdx-metal)" />
        <path d="m60 20 4 6-4 6-4-6Zm0 49 3 5-3 5-3-5Z" fill="#f6d094" />
      </svg>
      <div className="ws-brand-name" aria-hidden="true">MU <strong>MDX</strong></div>
      <div className="ws-brand-sub" aria-hidden="true"><span />ONLINE<span /></div>
    </div>
  );
}
