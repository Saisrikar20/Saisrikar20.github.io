import React from 'react';
import Markdoc, { Tag, type Config, type Node } from '@markdoc/markdoc';
import { nodePlainText, slugifyHeading } from '@/lib/notes';
import { CopyButton } from './CopyButton';

const CodeBlock = ({ language, content }: { language?: string; content: string }) => (
  <div className="code-block">
    <div>
      <span>{language || 'code'}</span>
      <CopyButton text={content} />
    </div>
    <pre tabIndex={0}>
      <code>{content}</code>
    </pre>
  </div>
);

// Keystatic bundles its own copy of Markdoc. The nodes are the same at run time,
// but the two copies' types do not match, hence `unknown` here.
export function ArticleContent({ contentNode: raw }: { contentNode: unknown }) {
  const contentNode = raw as Node;
  // The page title is the h1, so the highest heading in the text becomes an h2.
  const levels = Array.from(contentNode.walk())
    .filter((n) => n.type === 'heading')
    .map((n) => n.attributes.level as number);
  const shift = levels.length ? 2 - Math.min(...levels) : 0;

  const config: Config = {
    nodes: {
      heading: {
        attributes: { level: { type: Number, required: true } },
        transform: (node, cfg) => {
          const text = nodePlainText(node).trim();
          const id = slugifyHeading(text) || undefined;
          return new Tag(
            `h${Math.min(6, node.attributes.level + shift)}`,
            id ? { id } : {},
            node.transformChildren(cfg),
          );
        },
      },
      fence: {
        render: 'CodeBlock',
        attributes: { language: { type: String }, content: { type: String } },
      },
    },
  };

  return (
    <div className="prose">
      {Markdoc.renderers.react(Markdoc.transform(contentNode, config), React, { components: { CodeBlock } })}
    </div>
  );
}
