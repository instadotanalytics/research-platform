import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Code,
  Undo,
  Redo,
  RemoveFormatting,
} from 'lucide-react';
import { decodeHtmlEntities } from '../../utils/format';

const RichTextEditor = ({ value = '', onChange, placeholder = 'Write formatted content...', minHeight = '180px' }) => {
  const editorRef = useRef(null);
  const [htmlMode, setHtmlMode] = useState(false);

  // Normalize accidentally escaped HTML entities like &lt;p&gt; into proper HTML nodes
  const normalizedValue =
    typeof value === 'string' && /&lt;\/?[a-z][\s\S]*?&gt;/i.test(value)
      ? decodeHtmlEntities(value)
      : value || '';

  useEffect(() => {
    if (!htmlMode && editorRef.current && editorRef.current.innerHTML !== normalizedValue) {
      editorRef.current.innerHTML = normalizedValue;
    }
  }, [normalizedValue, htmlMode]);

  const exec = (cmd, arg = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    const url = window.prompt('Enter destination URL (https://...)');
    if (url) exec('createLink', url);
  };

  const preventFocusLoss = (e) => e.preventDefault();

  const btnCls =
    'p-1.5 rounded-lg text-[#777777] hover:bg-[#17191D] hover:text-[#FFFFFF] transition-colors';

  return (
    <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCDDDF] shadow-editorial-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-[#EEEDE9]">
        {!htmlMode && (
          <>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('bold')} className={btnCls} title="Bold">
              <Bold className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('italic')} className={btnCls} title="Italic">
              <Italic className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('underline')} className={btnCls} title="Underline">
              <Underline className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-[#DCDDDF] mx-1" />
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('formatBlock', '<h2>')} className={btnCls} title="Heading 2">
              <Heading2 className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('formatBlock', '<h3>')} className={btnCls} title="Heading 3">
              <Heading3 className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('formatBlock', '<blockquote>')} className={btnCls} title="Blockquote">
              <Quote className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-[#DCDDDF] mx-1" />
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('insertUnorderedList')} className={btnCls} title="Bullet List">
              <List className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('insertOrderedList')} className={btnCls} title="Numbered List">
              <ListOrdered className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={addLink} className={btnCls} title="Insert Link">
              <LinkIcon className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('removeFormat')} className={btnCls} title="Clear Formatting">
              <RemoveFormatting className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-[#DCDDDF] mx-1" />
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('undo')} className={btnCls} title="Undo">
              <Undo className="w-4 h-4" />
            </button>
            <button type="button" onMouseDown={preventFocusLoss} onClick={() => exec('redo')} className={btnCls} title="Redo">
              <Redo className="w-4 h-4" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setHtmlMode((m) => !m)}
          className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            htmlMode ? 'bg-[#256FA3] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF]'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          {htmlMode ? 'Visual' : 'HTML'}
        </button>
      </div>

      {htmlMode ? (
        <textarea
          value={normalizedValue}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-4 font-mono text-xs text-[#17191D] bg-transparent focus:outline-none"
          style={{ minHeight }}
          placeholder={placeholder}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          data-placeholder={placeholder}
          className="p-4 text-sm text-[#17191D] focus:outline-none academic-prose overflow-y-auto"
          style={{ minHeight }}
        />
      )}
    </div>
  );
};

export default RichTextEditor;
