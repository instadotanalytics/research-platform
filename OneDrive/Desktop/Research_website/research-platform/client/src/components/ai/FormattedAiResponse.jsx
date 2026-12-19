import React from 'react';

const renderInline = (text) => {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#17191D]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-[#EEEDE9] text-[12px] font-mono text-[#17191D]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const FormattedAiResponse = ({ content = '' }) => {
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let inCode = false;
  let codeLines = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length === 0) return;
    const Tag = listType === 'ol' ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`list-${blocks.length}`}
        className={`${listType === 'ol' ? 'list-decimal' : 'list-disc'} pl-5 space-y-1.5 text-[14px] leading-relaxed text-[#17191D]/90 my-2`}
      >
        {listItems.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </Tag>
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushList();
      if (inCode) {
        blocks.push(
          <pre
            key={`code-${blocks.length}`}
            className="my-3 p-3.5 rounded-xl bg-[#F7F6F3] text-xs font-mono text-[#17191D] overflow-x-auto leading-relaxed"
          >
            {codeLines.join('\n')}
          </pre>
        );
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }

    if (inCode) {
      codeLines.push(rawLine);
      return;
    }

    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith('### ')) {
      flushList();
      blocks.push(
        <h4 key={`h4-${idx}`} className="text-[15px] font-semibold text-[#17191D] mt-4 mb-1.5 first:mt-0">
          {renderInline(trimmed.slice(4))}
        </h4>
      );
      return;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      blocks.push(
        <h3 key={`h3-${idx}`} className="text-[16px] font-semibold text-[#17191D] mt-4 mb-1.5 first:mt-0">
          {renderInline(trimmed.slice(3))}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith('# ')) {
      flushList();
      blocks.push(
        <h2 key={`h2-${idx}`} className="text-[18px] font-semibold text-[#17191D] mt-4 mb-2 first:mt-0">
          {renderInline(trimmed.slice(2))}
        </h2>
      );
      return;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(trimmed.replace(/^[-*]\s+/, ''));
      return;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(trimmed.replace(/^\d+\.\s+/, ''));
      return;
    }

    flushList();
    blocks.push(
      <p key={`p-${idx}`} className="text-[14px] leading-[1.72] text-[#17191D]/90 my-2 first:mt-0 last:mb-0">
        {renderInline(trimmed)}
      </p>
    );
  });

  flushList();
  if (inCode && codeLines.length > 0) {
    blocks.push(
      <pre key="code-end" className="my-3 p-3.5 rounded-xl bg-[#F7F6F3] text-xs font-mono text-[#17191D] overflow-x-auto">
        {codeLines.join('\n')}
      </pre>
    );
  }

  return <div className="space-y-1 break-words">{blocks}</div>;
};

export default FormattedAiResponse;
