import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Upload,
  Download,
  RefreshCw,
  FileText,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

// Configure backend URL (adjust if running on a different port)
const API_URL = "http://localhost:5000";

export default function App() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const fileInputRef = useRef(null);

  // Fetch the list of files from backend
  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/files`);
      setFiles(response.data);
    } catch (err) {
      setError(
        "Error loading files. Ensure the Node.js backend is running on port 5000."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load files initially on mount
  useEffect(() => {
    fetchFiles();
  }, []);

  // Handle form submission for uploads
  const handleUpload = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files[0];

    if (!file) {
      setError("Please select a file to upload first.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccessMsg("File uploaded successfully!");
      fileInputRef.current.value = ""; // Reset input
      fetchFiles(); // Refresh list to show new file

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError("Failed to upload file. Check console for details.");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  // Helper to format bytes into readable sizes
  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-800">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Title */}
        <header>
          <h1 className="text-3xl font-bold flex items-center gap-3 text-blue-600">
            <FileText className="w-8 h-8" />
            Railway S3 Document Manager
          </h1>
          <p className="text-gray-500 mt-2">
            Upload, view, and download documents from your S3 bucket.
          </p>
        </header>

        {/* Notifications Panel */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-3 shadow-sm border border-red-100">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 shadow-sm border border-green-100">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p>{successMsg}</p>
          </div>
        )}

        {/* Upload Component */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Upload File
          </h2>
          <form
            onSubmit={handleUpload}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <input
              type="file"
              ref={fileInputRef}
              className="flex-1 w-full text-sm text-gray-500
                                file:mr-4 file:py-2.5 file:px-4
                                file:rounded-lg file:border-0
                                file:text-sm file:font-semibold
                                file:bg-blue-50 file:text-blue-700
                                hover:file:bg-blue-100 transition-colors"
              disabled={uploading}
            />
            <button
              type="submit"
              disabled={uploading}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium text-white flex items-center justify-center gap-2 shadow-sm
                                ${
                                  uploading
                                    ? "bg-blue-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700"
                                } transition-colors`}
            >
              {uploading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </form>
        </section>

        {/* File List Viewer */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-700">
              Uploaded Files
            </h2>
            <button
              onClick={fetchFiles}
              disabled={loading}
              className="p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-600 rounded-full transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? "animate-spin text-blue-600" : ""
                }`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {loading && files.length === 0 ? (
            <div className="text-center py-12 text-gray-500 animate-pulse">
              Loading documents...
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No files found in bucket.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-100">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="bg-gray-50 text-sm text-gray-600 border-b border-gray-100">
                    <th className="py-3 px-4 font-semibold">File Name</th>
                    <th className="py-3 px-4 font-semibold">Size</th>
                    <th className="py-3 px-4 font-semibold">Last Modified</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {files.map((file) => (
                    <tr
                      key={file.name}
                      className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-3 px-4 flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <span
                          className="truncate max-w-[200px] sm:max-w-xs font-medium text-gray-700"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {formatBytes(file.size)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {new Date(file.lastModified).toLocaleDateString()}
                        <span className="text-xs ml-2 text-gray-400">
                          {new Date(file.lastModified).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <a
                          href={`${API_URL}/files/${encodeURIComponent(
                            file.name
                          )}`}
                          download
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-md hover:bg-blue-100 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
