'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, ListOrdered } from 'lucide-react';
import clsx from 'clsx';
import { useEffect } from 'react';

interface EditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}

export default function Editor({ value, onChange, placeholder = 'Type or paste text here...', readOnly = false }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose max-w-none focus:outline-none min-h-[200px] p-6',
      },
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      if (value === '' || value === '<p></p>') {
        editor.commands.setContent(value);
      }
    }
  }, [value, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div
      onClick={() => editor?.chain().focus().run()}
      className={clsx(
        "flex flex-col h-full border border-border rounded-xl overflow-hidden bg-card/30 transition-all duration-200 cursor-text",
        !readOnly && "focus-within:border-purple-500/50 focus-within:ring-1 focus-within:ring-purple-500/20"
      )}
    >
      {!readOnly && (
        <div className="flex items-center gap-1 p-2 border-b border-border bg-card/50 backdrop-blur-sm">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive('bold')}
            icon={<Bold size={16} />}
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive('italic')}
            icon={<Italic size={16} />}
          />
          <div className="w-px h-4 bg-border mx-1" />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
            icon={<List size={16} />}
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
            icon={<ListOrdered size={16} />}
          />
        </div>
      )}
      <div className="relative flex-1 overflow-y-auto">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}

function ToolbarButton({ onClick, isActive, icon }: { onClick: () => void, isActive: boolean, icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "p-1.5 rounded-md transition-all duration-200",
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-text-muted hover:text-foreground hover:bg-card-hover'
      )}
      type="button"
    >
      {icon}
    </button>
  );
}
