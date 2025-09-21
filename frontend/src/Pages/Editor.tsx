import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { getDocumentById, updateDocument, deleteDocument,translateDocumentContent} from "../api/documents";
import { Document, Packer, Paragraph } from "docx";
import { saveAs } from "file-saver";
import { Save, FileDown, Trash2, ArrowLeft, Globe } from "lucide-react";
import toast from "react-hot-toast";
import { select } from "framer-motion/client";


const languages = [
  { code: "hi", name: "Hindi" },
  { code: "mr", name: "Marathi" },
  { code: "bn", name: "Bengali" },
  { code: "gu", name: "Gujarati" },
  { code: "ta", name: "Tamil" },
  { code: "kn", name: "Kannada" },
  {code:"ml",name: "Malayalam"},
  { code: "te", name: "Telugu" },
  { code: "pa", name: "Punjabi" },
  { code: "en", name: "English" },
  {code:"or",name: "Odia"}
  // Add more codes as per your API support
];


export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState("hi");
  const [translating, setTranslating] = useState(false);

  // Load document
  useEffect(() => {
    const fetchDoc = async () => {
      if (!id) return;
      try {
        const doc = await getDocumentById(Number(id));
        setTitle(doc.title);
        setContent(doc.content);
      } catch {
        setError("❌ Failed to load document");
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);


  // Translate content
  const handleTranslate = async (lang: string) => {
    if (!content.trim()) {
      setError("Editor is empty!");
      return;
    }
    setTranslating(true); // disable editing
    try {
      const data = await translateDocumentContent({ id: Number(id), content }, lang); // "hi" for Hindi
      setContent(data.translated_text); // update editor
      if (data.translated_text) setContent(data.translated_text);
      else setError(data.detail || "Translation failed!");
    } catch (err) {
      console.error(err);
      setError("Translation error!");
    } finally {
      setTranslating(false);
    }
  };


  // Save document
  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateDocument(Number(id), { title, content });
      setLastSaved(new Date().toLocaleTimeString());
      toast.success("Document saved ✅");
    } catch {
      setError("❌ Failed to save document");
    } finally {
      setSaving(false);
    }
  };

  const [unsaved, setUnsaved] = useState(false);

useEffect(() => {
  if (!id) return;

  const interval = setInterval(() => {
    if (unsaved) {
      handleSave();
    }
  }, 10000); // 10 seconds

  return () => clearInterval(interval);
}, [id]); // Only depend on document id

// Whenever title/content changes, clear error
useEffect(() => {
  if (error) setError(null);
}, [title, content]);

  // Delete document
  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      await deleteDocument(Number(id));
      toast.success("Document deleted ✅");
      navigate("/dashboard");
    } catch {
      setError("❌ Failed to delete document");
      toast.error("Failed to delete document ❌");
    }
  };

  // Export Word
  const handleExportWord = async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: title, heading: "Heading1" }),
            new Paragraph({ text: content.replace(/<[^>]+>/g, "") }),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${title || "document"}.docx`);
  };

  if (loading) return <p className="p-6 text-gray-500">Loading document...</p>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <ArrowLeft
            className="w-5 h-5 text-gray-600 cursor-pointer hover:text-blue-600"
            onClick={() => navigate("/dashboard")}
          />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xl font-semibold border-b border-gray-300 focus:border-blue-600 outline-none bg-transparent"
            placeholder="Untitled document"
          />
          {saving ? (
            <span className="text-sm text-gray-500 ml-2">Saving...</span>
          ) : lastSaved ? (
            <span className="text-sm text-green-600 ml-2">Saved at {lastSaved}</span>
          ) : null}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow"
          >
            <Save className="w-4 h-4" /> Save
          </button>
          <button
            onClick={handleExportWord}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition shadow"
          >
            <FileDown className="w-4 h-4" /> Export
          </button>
          <button
            onClick={handleDelete}
            disabled={translating}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition shadow"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          {/* Language selector */}
          <div className="flex items-center gap-3">
          <label htmlFor="language" className="text-gray-700 font-medium">Translate to:</label>
          <select
            id="language"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => handleTranslate(targetLang )}
            disabled={translating || !content.trim()}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            {translating ? "Translating..." : "Translate"}
          </button>
        </div>
        </div>
      </header>

      {/* Error */}
      {error && (
        <p className="mx-6 mt-2 p-3 rounded-md bg-red-100 text-red-700 text-sm">
          {error}
        </p>
      )}

      {/* Editor */}
      <main className="flex-1 flex justify-center p-6">
        <div className="bg-white rounded-xl shadow-lg w-full md:w-3/4 lg:w-2/3 p-6">
          <ReactQuill
            value={content}
            onChange={setContent}
            className="h-[70vh] rounded-md"
            readOnly={translating} // temporarily disable editing
            theme="snow"
            modules={{
              toolbar: [
                [{ header: [1, 2, 3, false] }],
                ["bold", "italic", "underline", "strike"],
                [{ list: "ordered" }, { list: "bullet" }],
                ["link", "blockquote", "code-block"],
                ["clean"],
              ],
            }}
          />
        </div>
      </main>
    </div>
  );
}
