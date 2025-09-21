import api from "./axiosInstance";


export interface DocumentData {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export const getDocuments = async () => {
  const res = await api.get("/documents/");
  return res.data;
};

export const createDocument = async (doc: { title: string; content: string }) => {
  const res = await api.post("/documents/", doc);
  return res.data;
};

export const updateDocument = async (id: number, doc: { title: string; content: string }) => {
  const res = await api.put(`/documents/${id}`, doc);
  return res.data;
};

export const getDocumentById = async (id: number) => {
  const response = await api.get(`/documents/${id}`);
  return response.data;
};

export const deleteDocument = async (id: number) => {
  const response = await api.delete(`/documents/${id}`);
  return response.data;
};


export const uploadDocumentFile = async (file: File): Promise<DocumentData> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const translateDocumentContent = async (doc: { id: number; content: string }, targetLang: string) => {
  const res = await api.post(`/documents/${doc.id}/translate`, {
    text: doc.content,   // send content as "text"
    target: targetLang,  // send target language code
  });
  return res.data;
};