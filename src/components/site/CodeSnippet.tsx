import React from 'react';
import { CopyButton } from '@/components/blog/CopyButton';

export function CodeSnippet({ title, file, url, code }: { title: string; file: string; url: string; code: string }) {
  return (
    <figure className="snippet">
      <div className="code-block">
        <div>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer">
              {file || 'Source'}
            </a>
          ) : (
            <span>{file}</span>
          )}
          <CopyButton text={code} />
        </div>
        <pre tabIndex={0} aria-label={title || file || 'Code'} role="region">
          <code>{code}</code>
        </pre>
      </div>
      {title && <figcaption>{title}</figcaption>}
    </figure>
  );
}
