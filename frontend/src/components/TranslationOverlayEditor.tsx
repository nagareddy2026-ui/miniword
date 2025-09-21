import React from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

// Props for the editor
interface TranslationOverlayEditorProps {
  content: string;
  setContent: (value: string) => void;
  translating: boolean;
}

const TranslationOverlayEditor: React.FC<TranslationOverlayEditorProps> = ({
  content,
  setContent,
  translating,
}) => {
  return (
    <div className="relative w-full">
      {/* ReactQuill Editor */}
      <ReactQuill
        value={content}
        onChange={setContent}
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
        readOnly={translating} // Disable editing when translating
        className="h-[70vh] rounded-md"
      />

      {/* Overlay during translation */}
      {translating && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-md">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600"></div>
          <span className="ml-4 text-blue-600 font-medium">Translating...</span>
        </div>
      )}
    </div>
  );
};

export default TranslationOverlayEditor;
