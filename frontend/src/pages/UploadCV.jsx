
import { useState, useRef } from "react";
import { uploadCVs } from "../services/api";

import {
  UploadCloud,
  FileText,
  File,
  Trash2,
  X,
  CheckCircle,
  AlertCircle
} from "lucide-react";

const UploadCV = () => {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);

  const fileInputRef = useRef(null);

  // Add and validate selected files
  const addFiles = (selectedFiles) => {
    setError("");
    setUploadResults(null);

    const validFiles = [];

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    Array.from(selectedFiles).forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        setError("Only PDF and DOCX files are supported.");
        return;
      }

      if (file.size === 0) {
        setError(`${file.name} is empty.`);
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError(`${file.name} exceeds the 10 MB limit.`);
        return;
      }

      validFiles.push(file);
    });

    setFiles((previous) => {
      const combined = [...previous, ...validFiles];

      return combined.filter(
        (file, index, array) =>
          array.findIndex(
            (item) =>
              item.name === file.name &&
              item.size === file.size &&
              item.lastModified === file.lastModified
          ) === index
      );
    });
  };

  // Remove individual file
  const removeFile = (index) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setUploadResults(null);
    setError("");
  };

  // Clear all selected files
  const clearFiles = () => {
    setFiles([]);
    setUploadResults(null);
    setError("");
  };

  // Format file size
  const formatSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // Upload CVs to FastAPI backend
  const handleUpload = async () => {
    if (files.length === 0) {
      setError("Please select at least one CV.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setUploadResults(null);

      const response = await uploadCVs(files);

      setUploadResults(response);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to upload CVs. Please check the backend server."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-page">

      {/* Page Heading */}
      <div className="upload-heading">
        <div>
          <h1>Upload CVs</h1>
          <p>
            Upload candidate resumes for automated duplicate detection.
          </p>
        </div>
      </div>

      {/* Drag and Drop Area */}
      <div
        className={`upload-dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <div className="upload-icon">
          <UploadCloud size={35} />
        </div>

        <h2>Drag and drop your CV files here</h2>

        <p>or select files from your computer</p>

        <button
          type="button"
          className="browse-btn"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          Browse Files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          hidden
          disabled={uploading}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <span className="upload-hint">
          Supported formats: PDF and DOCX | Maximum size: 10 MB per file
        </span>
      </div>

      {/* Error Message */}
      {error && (
        <div className="upload-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Selected Files */}
      <div className="selected-files-card">

        <div className="selected-files-header">
          <div>
            <h3>Selected CV Documents</h3>
            <p>{files.length} file(s) selected</p>
          </div>

          {files.length > 0 && (
            <button
              type="button"
              className="clear-btn"
              disabled={uploading}
              onClick={clearFiles}
            >
              <X size={16} />
              Clear all
            </button>
          )}
        </div>

        {files.length === 0 ? (
          <div className="empty-files">
            <FileText size={38} />
            <p>No documents selected yet.</p>
          </div>
        ) : (
          <div className="file-list">
            {files.map((file, index) => (
              <div
                className="file-item"
                key={`${file.name}-${file.lastModified}-${index}`}
              >
                <div className="file-details">
                  <div className="file-icon">
                    <File size={22} />
                  </div>

                  <div>
                    <strong>{file.name}</strong>
                    <span>{formatSize(file.size)}</span>
                  </div>
                </div>

                <div className="file-actions">
                  <CheckCircle
                    size={19}
                    color="#16a34a"
                  />

                  <button
                    type="button"
                    className="remove-file-btn"
                    disabled={uploading}
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Button */}
        <div className="upload-footer">
          <span>
            {files.length} document(s) ready for processing
          </span>

          <button
            type="button"
            className="upload-submit-btn"
            disabled={files.length === 0 || uploading}
            onClick={handleUpload}
          >
            <UploadCloud size={18} />
            {uploading ? "Processing..." : "Upload CVs"}
          </button>
        </div>

      </div>

      {/* Actual Backend Processing Results */}
      {uploadResults && (
        <div className="selected-files-card upload-results-card">

          <div className="selected-files-header">
            <div>
              <h3>Upload Processing Results</h3>
              <p>
                Your CV documents have been processed by the backend.
              </p>
            </div>

            <CheckCircle size={23} color="#16a34a" />
          </div>

          {/* Summary */}
          <div className="upload-result-summary">

            <div className="result-stat">
              <strong>{uploadResults.total_files}</strong>
              <span>Total Files</span>
            </div>

            <div className="result-stat">
              <strong className="success-text">
                {uploadResults.successful_uploads}
              </strong>
              <span>Successful</span>
            </div>

            <div className="result-stat">
              <strong className="failure-text">
                {uploadResults.failed_uploads}
              </strong>
              <span>Failed</span>
            </div>

          </div>

          {/* Individual Results */}
          <div className="file-list">

            {uploadResults.results.map((item, index) => (
              <div className="file-item" key={index}>

                <div className="file-details">
                  <div className="file-icon">
                    <FileText size={22} />
                  </div>

                  <div>
                    <strong>{item.filename}</strong>

                    <span>{item.message}</span>

                    {item.extracted_characters !== undefined && (
                      <span>
                        Extracted characters: {item.extracted_characters}
                      </span>
                    )}
                  </div>
                </div>

                {item.status === "success" ? (
                  <span className="result-status success-status">
                    <CheckCircle size={15} />
                    Success
                  </span>
                ) : (
                  <span className="result-status failure-status">
                    <AlertCircle size={15} />
                    Failed
                  </span>
                )}

              </div>
            ))}

          </div>

        </div>
      )}

    </div>
  );
};

export default UploadCV;
