import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments, createDocument, uploadDocumentFile,deleteDocument } from "../api/documents";
import { useAuth } from "../context/AuthContext";
import { Plus, Upload, LogOut, FileText, Grid, List, Trash2 } from "lucide-react";
import toast from "react-hot-toast/headless";

interface Document {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [file, setFile] = useState<File | null>(null);

  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await getDocuments();
        setDocuments(data);
      } catch {
        setError("Failed to load documents ❌");
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  // Clear toast after 3s
  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error]);

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      setError("Please enter a title for the document");
      return;
    }
    try {
      const newDoc = await createDocument({ title: newTitle, content: "" });
      setDocuments([newDoc, ...documents]);
      setNewTitle("");
      setSuccessMessage("Document created ✅");
      navigate(`/editor/${newDoc.id}`);
    } catch {
      setError("Failed to create document ❌");
    }
  };


  const handleFileUpload = async (file: File) => {
    if (!file) {
      setError("Please select a file to upload");
      return;
    }
    try {
      const uploadedDoc = await uploadDocumentFile(file);
      setDocuments([uploadedDoc, ...documents]);
      setFile(null);
      setSuccessMessage("File uploaded successfully ✅");
      navigate(`/editor/${uploadedDoc.id}`);
    } catch {
      setError("Failed to upload file ❌");
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-md px-8 py-4 flex items-center justify-between sticky top-0 z-20">
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">My Documents</h1>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition shadow-sm"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </header>

      {/* Create / Upload Section */}
      <section className="bg-white mx-8 mt-6 p-6 rounded-lg shadow flex flex-col md:flex-row gap-4 items-center relative">
        <input
          type="text"
          placeholder="New document title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
        />
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow"
        >
          <Plus className="w-5 h-5" /> Create
        </button>
        {/* File upload */}
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          id="fileUpload"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
          
          className="px-4 py-2 border rounded"
          
        />

        {/* Toast Messages */}
        {(successMessage || error) && (
          <div className="absolute top-full mt-2 left-0 flex flex-col gap-1 w-full md:w-auto">
            {successMessage && (
              <span className="bg-green-100 text-green-800 px-4 py-2 rounded shadow text-sm">
                {successMessage}
              </span>
            )}
            {error && (
              <span className="bg-red-100 text-red-800 px-4 py-2 rounded shadow text-sm">
                {error}
              </span>
            )}
          </div>
        )}
      </section>

      {/* View Toggle */}
      <section className="flex justify-end items-center mx-8 mt-4 gap-2">
        <button
          onClick={() => setViewMode("grid")}
          className={`p-2 rounded ${viewMode === "grid" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          <Grid className="w-5 h-5" />
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`p-2 rounded ${viewMode === "list" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          <List className="w-5 h-5" />
        </button>
      </section>

      {/* Documents List/Grid */}
      <main className="px-8 py-6">
        {loading ? (
  <p className="text-gray-500 text-center">Loading documents...</p>
) : documents.length === 0 ? (
  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
    <FileText className="w-14 h-14 mb-3" />
    <p className="text-lg font-semibold">No documents yet</p>
    <p className="text-sm mt-1">Create or upload your first document above</p>
  </div>
) : viewMode === "grid" ? (
  <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {documents.map((doc) => (
      <li
        key={doc.id}
        className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition border border-gray-200 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-3">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate(`/editor/${doc.id}`)}
          >
            <FileText className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800 truncate">
              {doc.title || "Untitled Document"}
            </h2>
          </div>
          <button
            onClick={async (e) => {
              e.stopPropagation(); // Prevent navigating to editor
              if (!window.confirm("Are you sure you want to delete this document?")) return;
              try {
                await deleteDocument(doc.id);
                setDocuments(prev => prev.filter(d => d.id !== doc.id));
                toast.success("Document deleted ✅");
              } catch {
                toast.error("Failed to delete document ❌");
              }
            }}
            className="text-red-600 hover:text-red-800 transition"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-gray-500">
          Created: {new Date(doc.created_at).toLocaleDateString()}
        </p>
      </li>
    ))}
  </ul>
) : (
  <ul className="flex flex-col gap-3">
    {documents.map((doc) => (
      <li
        key={doc.id}
        className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border border-gray-200 flex justify-between items-center"
      >
        <div
          className="cursor-pointer flex flex-1"
          onClick={() => navigate(`/editor/${doc.id}`)}
        >
          <h2 className="font-semibold text-gray-800">{doc.title || "Untitled Document"}</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {new Date(doc.created_at).toLocaleDateString()}
          </span>
          <button
            onClick={async (e) => {
              e.stopPropagation(); // Prevent navigating to editor
              if (!window.confirm("Are you sure you want to delete this document?")) return;
              try {
                await deleteDocument(doc.id);
                setDocuments(prev => prev.filter(d => d.id !== doc.id));
                toast.success("Document deleted ✅");
              } catch {
                toast.error("Failed to delete document ❌");
              }
            }}
            className="text-red-600 hover:text-red-800 transition"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </li>
    ))}
  </ul>
)}

      </main>
    </div>
  );
}
