'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Highlight, themes } from 'prism-react-renderer';
import { Copy, Check } from 'lucide-react';
import copy from 'copy-to-clipboard';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const handleCopyCode = (code: string, language: string) => {
    copy(code);
    setCopiedCode(`${language}-${code.slice(0, 20)}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        components={{
          // Code blocks
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            const code = String(children).replace(/\n$/, '');
            
            if (!inline && language) {
              const isCopied = copiedCode === `${language}-${code.slice(0, 20)}`;
              
              return (
                <div className="relative group">
                  <div className="absolute top-2 right-2 z-10">
                    <button
                      onClick={() => handleCopyCode(code, language)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1.5 rounded-md bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                      title="코드 복사"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      )}
                    </button>
                  </div>
                  <Highlight
                    theme={typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? themes.vsDark : themes.vsLight}
                    code={code}
                    language={language}
                  >
                    {({ className, style, tokens, getLineProps, getTokenProps }) => (
                      <pre className={`${className} !mt-0 !mb-4 rounded-lg overflow-x-auto`} style={style}>
                        {tokens.map((line, i) => (
                          <div key={i} {...getLineProps({ line })}>
                            {line.map((token, key) => (
                              <span key={key} {...getTokenProps({ token })} />
                            ))}
                          </div>
                        ))}
                      </pre>
                    )}
                  </Highlight>
                </div>
              );
            }
            
            // Inline code
            return (
              <code className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                {children}
              </code>
            );
          },
          
          // Headings
          h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-4 text-gray-900 dark:text-white">{children}</h1>,
          h2: ({ children }) => <h2 className="text-xl font-bold mt-5 mb-3 text-gray-900 dark:text-white">{children}</h2>,
          h3: ({ children }) => <h3 className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-white">{children}</h3>,
          h4: ({ children }) => <h4 className="text-base font-bold mt-3 mb-2 text-gray-900 dark:text-white">{children}</h4>,
          
          // Paragraphs
          p: ({ children }) => <p className="mb-3 text-gray-900 dark:text-white leading-relaxed">{children}</p>,
          
          // Lists
          ul: ({ children }) => <ul className="mb-3 ml-4 list-disc text-gray-900 dark:text-white">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 ml-4 list-decimal text-gray-900 dark:text-white">{children}</ol>,
          li: ({ children }) => <li className="mb-1">{children}</li>,
          
          // Links
          a: ({ href, children }) => (
            <a 
              href={href} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              {children}
            </a>
          ),
          
          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto mb-4">
              <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-gray-50 dark:bg-gray-800">{children}</thead>,
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => <tr className="border-b border-gray-200 dark:border-gray-700">{children}</tr>,
          th: ({ children }) => (
            <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left font-semibold text-gray-900 dark:text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-gray-900 dark:text-white">
              {children}
            </td>
          ),
          
          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 py-2 mb-4 italic text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800">
              {children}
            </blockquote>
          ),
          
          // Horizontal rule
          hr: () => <hr className="my-6 border-gray-300 dark:border-gray-600" />,
          
          // Strong/Bold
          strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>,
          
          // Emphasis/Italic
          em: ({ children }) => <em className="italic text-gray-900 dark:text-white">{children}</em>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}