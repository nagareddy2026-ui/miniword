import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocuments, deleteDocument } from "../api/documents";
import { useAuth } from "../context/AuthContext";
import Documents from "./Documents";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Documents />
    </div>
  );
}

// export default function Dashboard() {
//   const { token, logout } = useAuth();
//   const [docs, setDocs] = useState<any[]>([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (token) {
//       console.log("Documents component mounted!");
//       getDocuments().then(setDocs).catch(console.error);
      
//     }
//   }, [token]);

//   const handleDelete = async (id: number) => {
//     if (!token) return;
//     await deleteDocument(id);
//     setDocs(docs.filter((doc) => doc.id !== id));
//   };

//   return (
//     <div className="h-screen flex flex-col">
//       {/* Header */}
//       <header className="flex justify-between items-center px-6 py-4 bg-blue-600 text-white">
//         <h1 className="text-xl font-bold">📚 My Documents</h1>
//         <div className="flex gap-3">
//           <button
//             onClick={() => navigate("/editor")}
//             className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100"
//           >
//             + New Document
//           </button>
//           <button
//             onClick={logout}
//             className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100"
//           >
//             Logout
//           </button>
//         </div>
//       </header>

//       {/* Docs list */}
//       <main className="flex-1 p-6 bg-gray-50">
//         {docs.length === 0 ? (
//           <p className="text-gray-600 text-center mt-20">
//             No documents yet. Create your first project!
//           </p>
//         ) : (
//           <div className="grid md:grid-cols-3 gap-6">
//             {docs.map((doc) => (
//               <div
//                 key={doc.id}
//                 className="p-4 bg-white rounded-xl shadow hover:shadow-lg flex flex-col"
//               >
//                 <h2 className="font-semibold text-lg">{doc.title}</h2>
//                 <p className="text-sm text-gray-500 mt-2 line-clamp-3">
//                   {doc.content.replace(/<[^>]+>/g, "").slice(0, 100)}...
//                 </p>
//                 <div className="mt-auto flex justify-between items-center pt-4">
//                   <button
//                     onClick={() => navigate(`/editor?id=${doc.id}`)}
//                     className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
//                   >
//                     Edit
//                   </button>
//                   <button
//                     onClick={() => handleDelete(doc.id)}
//                     className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }
