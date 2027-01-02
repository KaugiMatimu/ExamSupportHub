"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, Extension, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { TextStyle } from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";

const FontSize = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [{
      types: ["textStyle"],
      attributes: {
        fontSize: {
          default: null,
          parseHTML: (element) => element.style.fontSize || null,
          renderHTML: (attributes) => attributes.fontSize ? { style: `font-size: ${attributes.fontSize}` } : {},
        },
      },
    }];
  },
});

const fontFamilies = ["Arial", "Georgia", "Trebuchet MS", "Times New Roman", "Verdana", "Courier New"];
const fontSizes = ["8pt", "9pt", "10pt", "11pt", "12pt", "14pt", "16pt", "18pt", "20pt", "24pt", "28pt", "36pt"];

function ToolButton({ editor, label, command, active, children }) {
  return (
    <button type="button" className={`editor-tool${active ? " is-active" : ""}`} title={label} aria-label={label} aria-pressed={active || undefined} disabled={!editor} onMouseDown={(event) => event.preventDefault()} onClick={() => command(editor)}>
      {children}
    </button>
  );
}

export default function RichTextEditor({ value, onChange, placeholder }) {
  const fileInputRef = useRef(null);
  const [linkDialog, setLinkDialog] = useState(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: false, underline: false, heading: { levels: [1, 2, 3, 4, 5, 6] } }), TextStyle, FontFamily, FontSize, Color, Highlight.configure({ multicolor: true }), Underline, Image.configure({ inline: false, allowBase64: false }), Link.configure({ openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" } }), TextAlign.configure({ types: ["heading", "paragraph"] }), Placeholder.configure({ placeholder: placeholder || "Start writing your article..." })],
    content: value || "",
    editorProps: { attributes: { class: "rich-editor-canvas", "aria-label": "Article content", "data-placeholder": placeholder || "Start writing your article..." } },
    onUpdate: ({ editor: updatedEditor }) => onChange(updatedEditor.getHTML()),
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  const insertImage = useCallback((src, alt = "") => {
    if (src && editor) editor.chain().focus().setImage({ src, alt }).run();
  }, [editor]);

  function addImageFromUrl() {
    const src = window.prompt("Enter an image URL:");
    if (src) insertImage(src.trim());
  }

  async function handleImageFile(event) {
    const file = event.target.files?.[0];
    if (!file || !editor) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      window.alert("Choose an image file smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("/api/admin/uploads", { method: "POST", body: formData });
      const result = await response.json();
      if (response.status === 401) throw new Error("Your admin session has expired. Sign in again to upload an image.");
      if (!response.ok) throw new Error(result.error || "Unable to upload image.");
      insertImage(result.url, file.name);
    } catch (error) {
      window.alert(error.message || "Unable to upload image.");
    } finally {
      event.target.value = "";
    }
  }

  function openLinkDialog() {
    if (!editor) return;
    if (editor.isActive("link")) editor.chain().extendMarkRange("link").run();
    const { from, to } = editor.state.selection;
    const text = editor.state.doc.textBetween(from, to, " ");
    setLinkDialog({
      from,
      to,
      originalText: text,
      text,
      href: editor.getAttributes("link").href || "",
    });
  }

  function applyLink() {
    if (!editor || !linkDialog) return;

    const text = linkDialog.text.trim();
    let href = linkDialog.href.trim();
    if (!text || !href) return;
    if (!/^(https?:\/\/|mailto:|\/|#)/i.test(href)) href = `https://${href}`;

    const chain = editor.chain().focus().setTextSelection({ from: linkDialog.from, to: linkDialog.to });
    if (linkDialog.from !== linkDialog.to && text === linkDialog.originalText) {
      chain.setLink({ href }).run();
    } else {
      chain.insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href } }] }).run();
    }
    setLinkDialog(null);
  }

  function removeLink() {
    if (!editor || !linkDialog) return;
    editor.chain().focus().setTextSelection({ from: linkDialog.from, to: linkDialog.to }).unsetLink().run();
    setLinkDialog(null);
  }

  const currentStyle = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const headingLevel = [1, 2, 3, 4, 5, 6].find((level) => currentEditor?.isActive("heading", { level }));
      return headingLevel ? `h${headingLevel}` : "p";
    },
  }) || "p";

  if (!editor) return <div className="rich-editor"><div className="editor-loading">Loading editor...</div></div>;

  return (
    <div className="rich-editor">
      <div className="rich-toolbar" aria-label="Article formatting toolbar">
        <div className="editor-tool-group"><ToolButton editor={editor} label="Undo" command={(instance) => instance.chain().focus().undo().run()}>↶</ToolButton><ToolButton editor={editor} label="Redo" command={(instance) => instance.chain().focus().redo().run()}>↷</ToolButton></div>
        <span className="toolbar-divider" />
        <select aria-label="Text style" value={currentStyle} onChange={(event) => { const selected = event.target.value; if (selected === "p") editor.chain().focus().setParagraph().run(); else editor.chain().focus().setHeading({ level: Number(selected.slice(1)) }).run(); }}><option value="p">Paragraph</option>{[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={`h${level}`}>Heading {level}</option>)}</select>
        <select aria-label="Font family" defaultValue="" onChange={(event) => event.target.value && editor.chain().focus().setFontFamily(event.target.value).run()}><option value="" disabled>Font family</option>{fontFamilies.map((family) => <option key={family} value={family}>{family}</option>)}</select>
        <select aria-label="Font size" defaultValue="" onChange={(event) => event.target.value && editor.chain().focus().setMark("textStyle", { fontSize: event.target.value }).run()}><option value="" disabled>Size</option>{fontSizes.map((size) => <option key={size} value={size}>{size.replace("pt", " pt")}</option>)}</select>
        <span className="toolbar-divider" />
        <div className="editor-tool-group"><ToolButton editor={editor} label="Bold" active={editor.isActive("bold")} command={(instance) => instance.chain().focus().toggleBold().run()}><strong>B</strong></ToolButton><ToolButton editor={editor} label="Italic" active={editor.isActive("italic")} command={(instance) => instance.chain().focus().toggleItalic().run()}><em>I</em></ToolButton><ToolButton editor={editor} label="Underline" active={editor.isActive("underline")} command={(instance) => instance.chain().focus().toggleUnderline().run()}><u>U</u></ToolButton><ToolButton editor={editor} label="Strikethrough" active={editor.isActive("strike")} command={(instance) => instance.chain().focus().toggleStrike().run()}><s>S</s></ToolButton></div>
        <div className="editor-swatches" role="group" aria-label="Text color"><span className="swatch-label">A</span>{[{ name: "Ink", color: "#10233f" }, { name: "Blue", color: "#0969a9" }, { name: "Teal", color: "#16846f" }, { name: "Red", color: "#bd4141" }].map(({ name, color }) => <button key={color} className="text-swatch" type="button" title={`Text color ${name}`} aria-label={`Text color ${name}`} onMouseDown={(event) => event.preventDefault()} onClick={() => editor.chain().focus().setColor(color).run()}><strong style={{ color }}>A</strong></button>)}</div>
        <div className="editor-swatches" role="group" aria-label="Highlight color"><span className="swatch-label" aria-hidden="true">▰</span>{[{ name: "Yellow", color: "#fff19c" }, { name: "Mint", color: "#c8f1df" }, { name: "Blue", color: "#cbe9ff" }, { name: "Pink", color: "#ffd6df" }].map(({ name, color }) => <button key={color} className="highlight-swatch" type="button" title={`Highlight ${name}`} aria-label={`Highlight ${name}`} style={{ backgroundColor: color }} onMouseDown={(event) => event.preventDefault()} onClick={() => editor.chain().focus().setHighlight({ color }).run()} />)}<ToolButton editor={editor} label="Clear highlight" command={(instance) => instance.chain().focus().unsetHighlight().run()}>Clear</ToolButton></div>
        <span className="toolbar-divider" />
        <div className="editor-tool-group"><ToolButton editor={editor} label="Bulleted list" active={editor.isActive("bulletList")} command={(instance) => instance.chain().focus().toggleBulletList().run()}>• List</ToolButton><ToolButton editor={editor} label="Numbered list" active={editor.isActive("orderedList")} command={(instance) => instance.chain().focus().toggleOrderedList().run()}>1. List</ToolButton><ToolButton editor={editor} label="Block quote" active={editor.isActive("blockquote")} command={(instance) => instance.chain().focus().toggleBlockquote().run()}>“ Quote</ToolButton></div>
        <span className="toolbar-divider" />
        <div className="editor-tool-group"><ToolButton editor={editor} label="Align left" active={editor.isActive({ textAlign: "left" })} command={(instance) => instance.chain().focus().setTextAlign("left").run()}>⇤</ToolButton><ToolButton editor={editor} label="Align center" active={editor.isActive({ textAlign: "center" })} command={(instance) => instance.chain().focus().setTextAlign("center").run()}>↔</ToolButton><ToolButton editor={editor} label="Align right" active={editor.isActive({ textAlign: "right" })} command={(instance) => instance.chain().focus().setTextAlign("right").run()}>⇥</ToolButton></div>
        <span className="toolbar-divider" />
        <div className="editor-tool-group"><ToolButton editor={editor} label="Insert link" command={openLinkDialog}>Link</ToolButton><ToolButton editor={editor} label="Insert image from URL" command={addImageFromUrl}>Image URL</ToolButton><ToolButton editor={editor} label="Upload image" command={() => fileInputRef.current?.click()}>Upload image</ToolButton><ToolButton editor={editor} label="Clear formatting" command={(instance) => instance.chain().focus().clearNodes().unsetAllMarks().run()}>Clear</ToolButton></div>
      </div>
      <input ref={fileInputRef} className="sr-only" type="file" accept="image/*" onChange={handleImageFile} />
      <EditorContent editor={editor} />
      <p className="editor-help">Uploaded images are saved with the article. Keep files under 5 MB.</p>
      {linkDialog && (
        <div
          className="editor-link-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLinkDialog(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setLinkDialog(null);
            if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
              event.preventDefault();
              applyLink();
            }
          }}
        >
          <div className="editor-link-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-link-title">
            <h2 id="editor-link-title">Insert link</h2>
            <label>
              Text to display
              <input autoFocus value={linkDialog.text} onChange={(event) => setLinkDialog({ ...linkDialog, text: event.target.value })} required />
            </label>
            <label>
              Link address
              <input type="text" inputMode="url" placeholder="https://example.com" value={linkDialog.href} onChange={(event) => setLinkDialog({ ...linkDialog, href: event.target.value })} required />
            </label>
            <div className="editor-link-actions">
              {linkDialog.href && <button type="button" className="editor-link-remove" onClick={removeLink}>Remove link</button>}
              <button type="button" className="button button-outline" onClick={() => setLinkDialog(null)}>Cancel</button>
              <button type="button" className="button button-primary" onClick={applyLink}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
