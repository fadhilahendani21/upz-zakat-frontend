import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus,
  RemoveFormatting,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import { uploadBeritaImage, formatImageUrl } from "../../services/beritaService";
import { getFriendlyErrorMessage } from "../../services/apiClient";
import { useToast } from "../../contexts/ToastContext";
import { debounce } from "../../hooks/useDebounce";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function ToolbarButton({ onClick, isActive = false, disabled = false, children, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? "bg-brand-100 text-brand-700 font-semibold"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      } ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  );
}

export default function TipTapEditor({
  content,
  onChange,
  placeholder = "Tulis isi berita di sini...",
}) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [editorError, setEditorError] = useState("");
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState("");

  const debouncedOnChange = useCallback(
    debounce((html) => {
      onChange?.(html);
    }, 150),
    [onChange]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-brand-600 underline font-medium hover:text-brand-800",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "max-w-full rounded-xl my-4 shadow-sm",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: content || "",
    onUpdate: ({ editor }) => {
      debouncedOnChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[220px] p-4 text-gray-800",
      },
    },
  });

  useEffect(() => {
    if (editor && content !== undefined && editor.getHTML() !== content) {
      if (editor.getHTML() === "<p></p>" && !content) return;
      editor.commands.setContent(content || "");
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  const openLinkBar = () => {
    setEditorError("");
    const previousUrl = editor.getAttributes("link").href || "";
    setLinkUrlInput(previousUrl);
    setLinkBarOpen((prev) => !prev);
  };

  const applyLink = () => {
    const trimmed = linkUrlInput.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkBarOpen(false);
      return;
    }

    const safeHref = /^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:") || trimmed.startsWith("/")
      ? trimmed
      : `https://${trimmed}`;

    editor.chain().focus().extendMarkRange("link").setLink({ href: safeHref }).run();
    setLinkBarOpen(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setEditorError("");

    if (!file.type?.startsWith("image/")) {
      const msg = "Format file tidak didukung. Pilih gambar JPG, PNG, atau WebP.";
      setEditorError(msg);
      toast.error(msg);
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const msg = "Ukuran gambar maksimal 5 MB. Silakan perkecil ukuran gambar terlebih dahulu.";
      setEditorError(msg);
      toast.error(msg);
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadBeritaImage(file);
      if (!res?.url) {
        throw new Error("Server tidak mengembalikan alamat gambar.");
      }
      const resolvedUrl = formatImageUrl(res.url);
      editor.chain().focus().setImage({ src: resolvedUrl, alt: file.name }).run();
      toast.success("Gambar berhasil disisipkan.");
    } catch (err) {
      const msg = getFriendlyErrorMessage(
        err,
        "Gagal mengunggah gambar ke server. Silakan coba lagi."
      );
      setEditorError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-xs focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:border-brand-500 transition">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-50 border-b border-gray-200">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Tebal (Ctrl+B)"
        >
          <Bold size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Miring (Ctrl+I)"
        >
          <Italic size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive("strike")}
          title="Coret"
        >
          <Strikethrough size={16} />
        </ToolbarButton>

        <div className="w-[1px] h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive("heading", { level: 1 })}
          title="Heading 1"
        >
          <Heading1 size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <Heading2 size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
          <Heading3 size={16} />
        </ToolbarButton>

        <div className="w-[1px] h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Daftar Poin"
        >
          <List size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Daftar Angka"
        >
          <ListOrdered size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
          title="Kutipan"
        >
          <Quote size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Garis Pemisah"
        >
          <Minus size={16} />
        </ToolbarButton>

        <div className="w-[1px] h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={openLinkBar}
          isActive={editor.isActive("link") || linkBarOpen}
          title="Tautan / Link"
        >
          <LinkIcon size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          title={isUploading ? "Mengunggah gambar..." : "Sisipkan Gambar"}
        >
          {isUploading ? (
            <div className="w-4 h-4 border-2 border-brand-300 border-t-brand-600 rounded-full animate-spin" />
          ) : (
            <ImageIcon size={16} />
          )}
        </ToolbarButton>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          disabled={isUploading}
          className="hidden"
        />

        <ToolbarButton
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Hapus Format"
        >
          <RemoveFormatting size={16} />
        </ToolbarButton>

        <div className="w-[1px] h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo (Ctrl+Y)"
        >
          <Redo2 size={16} />
        </ToolbarButton>
      </div>

      {/* Inline URL Bar (pengganti window.prompt) */}
      {linkBarOpen && (
        <div className="flex items-center gap-2 px-3 py-2 bg-brand-50/60 border-b border-brand-100">
          <input
            type="url"
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkBarOpen(false);
            }}
            placeholder="https://contoh.com (kosongkan untuk hapus tautan)"
            className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          />
          <button
            type="button"
            onClick={applyLink}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Check size={13} />
            Terapkan
          </button>
          <button
            type="button"
            onClick={() => setLinkBarOpen(false)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200/70 transition cursor-pointer"
            aria-label="Batal"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Inline Error Upload */}
      {editorError && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-red-50 border-b border-red-100 text-xs text-red-700">
          <span className="flex items-center gap-1.5">
            <AlertCircle size={14} className="shrink-0 text-red-600" />
            {editorError}
          </span>
          <button
            type="button"
            onClick={() => setEditorError("")}
            className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer"
            aria-label="Tutup pesan error"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Editor Content */}
      <EditorContent editor={editor} />
    </div>
  );
}
