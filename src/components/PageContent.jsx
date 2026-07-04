import { memo } from 'react';
import { highlight } from '../utils/search';
import './PageContent.css';

const PageContent = memo(function PageContent({ page, fontSize, lineHeight, fontFamily, searchQuery }) {
  if (!page) return <div className="page-content-empty">No page data found.</div>;

  const html = searchQuery && searchQuery.trim().length >= 2
    ? highlight(page.content, searchQuery)
    : null;

  return (
    <article
      className="page-content"
      style={{
        fontSize: `${fontSize}px`,
        lineHeight,
        fontFamily,
      }}
    >
      <div className="page-content-inner">
        {html
          ? <p dangerouslySetInnerHTML={{ __html: html }} />
          : <p>{page.content}</p>
        }
      </div>
    </article>
  );
});

export default PageContent;
