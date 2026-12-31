
import { useState, useRef } from "react";

import {
  checkDuplicate,
  confirmUpload,
  cancelUpload,
} from "../services/api";

import {
  UploadCloud,
  FileText,
  File,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  User,
  Mail,
  Phone,
  ShieldAlert,
} from "lucide-react";

const UploadCV = () => {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [reviewResults, setReviewResults] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  const fileInputRef = useRef(null);

  // Add and validate selected files
  const addFiles = (selectedFiles) => {
    setError("");
    setReviewResults([]);

    const validFiles = [];

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    Array.from(selectedFiles).forEach((file) => {
      const isValidType =
        allowedTypes.includes(file.type) ||
        file.name.toLowerCase().endsWith(".pdf") ||
        file.name.toLowerCase().endsWith(".docx");

      if (!isValidType) {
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

  // Remove an individual selected file
  const removeFile = (index) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setReviewResults([]);
    setError("");
  };

  // Clear all selected files
  const clearFiles = () => {
    setFiles([]);
    setReviewResults([]);
    setError("");
  };

  // Format file size
  const formatSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // Check each CV individually
  const handleUpload = async () => {
    if (files.length === 0) {
      setError("Please select at least one CV.");
      return;
    }

    setUploading(true);
    setError("");
    setReviewResults([]);

    const results = [];

    for (let index = 0; index < files.length; index++) {
      const file = files[index];

      setProcessingId(file.name);

      try {
        const response = await checkDuplicate(file);

        // Validate backend response
        if (!response.pending_id) {
          throw new Error(
            "The backend did not return a pending upload ID."
          );
        }

        results.push({
          fileName: file.name,
          pendingId: response.pending_id,
          candidateInfo: response.candidate_info || {},
          isDuplicate: Boolean(response.is_duplicate),
          highestSimilarity: response.highest_similarity ?? 0,
          matches: Array.isArray(response.matches)
            ? response.matches
            : [],
          message: response.message || "",
          status: "pending",
        });
      } catch (err) {
        results.push({
          fileName: file.name,
          status: "failed",
          message:
            err.response?.data?.detail ||
            err.message ||
            "Unable to process this CV.",
        });
      }

      // Update the page after each CV is checked
      setReviewResults([...results]);
    }

    setProcessingId(null);
    setUploading(false);
  };

  // Confirm a pending upload
  const handleConfirm = async (pendingId) => {
    if (!pendingId || processingId) return;

    setProcessingId(pendingId);
    setError("");

    try {
      await confirmUpload(pendingId);

      setReviewResults((previous) =>
        previous.map((item) =>
          item.pendingId === pendingId
            ? {
                ...item,
                status: "confirmed",
                message: "CV uploaded successfully.",
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to confirm the CV upload."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Cancel a pending upload
  const handleCancel = async (pendingId) => {
    if (!pendingId || processingId) return;

    setProcessingId(pendingId);
    setError("");

    try {
      await cancelUpload(pendingId);

      setReviewResults((previous) =>
        previous.map((item) =>
          item.pendingId === pendingId
            ? {
                ...item,
                status: "cancelled",
                message: "Pending CV upload cancelled.",
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to cancel the CV upload."
      );
    } finally {
      setProcessingId(null);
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

          if (!uploading) {
            addFiles(e.dataTransfer.files);
          }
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
                  <CheckCircle size={19} color="#16a34a" />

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

        {/* Check Duplicate Button */}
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
            {uploading ? "Checking CVs..." : "Check & Upload CVs"}
          </button>
        </div>
      </div>

      {/* Duplicate Review Results */}
      {reviewResults.length > 0 && (
        <div className="selected-files-card upload-results-card">

          <div className="selected-files-header">
            <div>
              <h3>Duplicate Detection Results</h3>
              <p>
                Review the candidate information before confirming uploads.
              </p>
            </div>

            <ShieldAlert size={24} />
          </div>

          {reviewResults.map((item, index) => (
            <div
              className="file-item"
              key={`${item.fileName}-${index}`}
              style={{
                display: "block",
                padding: "18px",
                marginBottom: "15px",
              }}
            >

              {/* File Heading */}
              <div className="file-details">
                <div className="file-icon">
                  <FileText size={22} />
                </div>

                <div>
                  <strong>{item.fileName}</strong>

                  <span>
                    {item.status === "pending" &&
                      "Awaiting recruiter review"}

                    {item.status === "confirmed" &&
                      "Upload confirmed"}

                    {item.status === "cancelled" &&
                      "Upload cancelled"}

                    {item.status === "failed" && item.message}
                  </span>
                </div>
              </div>

              {/* Candidate Information */}
              {item.candidateInfo && (
                <div style={{ marginTop: "18px" }}>
                  <h4>Extracted Candidate Information</h4>

                  <p>
                    <User
                      size={15}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    <strong>Name:</strong>{" "}
                    {item.candidateInfo.full_name || "Not available"}
                  </p>

                  <p>
                    <Mail
                      size={15}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    <strong>Email:</strong>{" "}
                    {item.candidateInfo.email || "Not available"}
                  </p>

                  <p>
                    <Phone
                      size={15}
                      style={{ verticalAlign: "middle" }}
                    />{" "}
                    <strong>Phone:</strong>{" "}
                    {item.candidateInfo.phone || "Not available"}
                  </p>
                </div>
              )}

              {/* Duplicate Information */}
              {item.status !== "failed" && (
                <div style={{ marginTop: "18px" }}>
                  {item.isDuplicate ? (
                    <>
                      <div
                        style={{
                          padding: "12px",
                          background: "#fff7ed",
                          borderRadius: "8px",
                          marginBottom: "15px",
                        }}
                      >
                        <strong style={{ color: "#c2410c" }}>
                          <AlertCircle
                            size={17}
                            style={{ verticalAlign: "middle" }}
                          />{" "}
                          Potential Duplicate Detected
                        </strong>

                        <p>
                          Highest similarity:{" "}
                          <strong>
                            {item.highestSimilarity}%
                          </strong>
                        </p>

                        <p>{item.message}</p>
                      </div>

                      <h4>Matching Existing Candidates</h4>

                      {item.matches.map((match, matchIndex) => (
                        <div
                          key={`${match.document_id ?? "match"}-${matchIndex}`}
                          style={{
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                            padding: "14px",
                            marginTop: "10px",
                          }}
                        >
                          <strong>
                            {match.candidate_info?.full_name ||
                              "Unknown candidate"}
                          </strong>

                          <p>
                            Candidate ID:{" "}
                            {match.candidate_id ?? "Not available"}
                          </p>

                          <p>
                            Email:{" "}
                            {match.candidate_info?.email ||
                              "Not available"}
                          </p>

                          <p>
                            Similarity:{" "}
                            <strong>
                              {match.similarity_score}%
                            </strong>
                          </p>

                          <p>
                            Existing CV:{" "}
                            {match.original_filename || "Not available"}
                          </p>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div
                      style={{
                        padding: "12px",
                        background: "#f0fdf4",
                        borderRadius: "8px",
                        marginBottom: "15px",
                      }}
                    >
                      <strong style={{ color: "#15803d" }}>
                        <CheckCircle
                          size={17}
                          style={{ verticalAlign: "middle" }}
                        />{" "}
                        No Potential Duplicate Detected
                      </strong>
                    </div>
                  )}
                </div>
              )}

              {/* Recruiter Actions */}
              {item.status === "pending" && (
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginTop: "18px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    className="upload-submit-btn"
                    disabled={processingId !== null}
                    onClick={() => handleConfirm(item.pendingId)}
                  >
                    <CheckCircle size={17} />

                    {processingId === item.pendingId
                      ? "Processing..."
                      : "Confirm Upload"}
                  </button>

                  <button
                    type="button"
                    className="clear-btn"
                    disabled={processingId !== null}
                    onClick={() => handleCancel(item.pendingId)}
                  >
                    <X size={17} />
                    Cancel Upload
                  </button>
                </div>
              )}

              {/* Final Status */}
              {item.status === "confirmed" && (
                <p
                  className="success-text"
                  style={{ marginTop: "15px" }}
                >
                  <CheckCircle size={17} /> {item.message}
                </p>
              )}

              {item.status === "cancelled" && (
                <p
                  style={{
                    color: "#b45309",
                    marginTop: "15px",
                  }}
                >
                  <AlertCircle size={17} /> {item.message}
                </p>
              )}

              {item.status === "failed" && (
                <p
                  className="failure-text"
                  style={{ marginTop: "15px" }}
                >
                  <AlertCircle size={17} /> {item.message}
                </p>
              )}

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default UploadCV;
