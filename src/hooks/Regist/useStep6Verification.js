// src/hooks/useStep6Verification.js
import { useRef, useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_FASTAPI_ADS_URL;
const MAX_SIZE_MB = 10;
const ACCEPTED_TYPES = [
  "application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif",
];

export default function useStep6Verification() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [progress, setProgress] = useState(0);
  const [verificationStatus, setVerificationStatus] = useState(null); // 'pending' | 'approved' | 'rejected' | null
  const [bsName, setBsName] = useState("");
  const [bsNum, setBsNum] = useState("");

  // objectURL 메모리 정리
  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const openPicker = () => inputRef.current?.click();

  const validateFile = (f) => {
    if (!f) return "파일이 선택되지 않았습니다.";
    if (!ACCEPTED_TYPES.includes(f.type)) return "PDF 또는 이미지 파일만 업로드해주세요.";
    if (f.size > MAX_SIZE_MB * 1024 * 1024) return `파일 용량은 ${MAX_SIZE_MB}MB 이하여야 합니다.`;
    return "";
  };

  const onSelect = useCallback((f) => {
    const msg = validateFile(f);
    setError(msg);
    if (msg) {
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      setVerified(false);
      setProgress(0);
      return;
    }
    setFile(f);
    setVerified(false);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (f?.type?.startsWith("image/")) {
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
    } else {
      setPreviewUrl("");
    }
  }, [previewUrl]);

  const onFileInputChange = (e) => onSelect(e.target.files?.[0]);
  const onDrop = (e) => { e.preventDefault(); onSelect(e.dataTransfer.files?.[0]); };
  const onDragOver = (e) => e.preventDefault();

  const onClearFile = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setError("");
    setVerified(false);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onUpload = async () => {
    if (!file) { setError("먼저 파일을 선택해주세요."); return; }
    try {
      setUploading(true);
      setError("");
      setProgress(0);

      const form = new FormData();
      form.append("file", file);
      console.log(file)
      const rawUserId = localStorage.getItem("user_id");
      const userId = Number.parseInt(rawUserId ?? "", 10);

      if (!Number.isInteger(userId) || userId <= 0) {
        setError("유효하지 않은 사용자 ID입니다.");
        return;
      }

      form.append("user_id", userId);
      form.append("bs_name", bsName);
      form.append("bs_num", String(bsNum)); // 보냄: 문자열

      const { data } = await axios.post(`${API}/cms/submit/business/regist`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / (e.total || 1));
          setProgress(pct);
        },
      });

      if (data?.status === "pending" || data?.status === "approved") {
        setVerificationStatus(data.status);
        setVerified(true);
      } else {
        setVerificationStatus(null);
        setVerified(false);
        setError("업로드 처리에 실패했습니다.");
      }
    } catch (err) {
      setVerificationStatus(null);
      setVerified(false);
      setError(err?.response?.data?.detail || err?.message || "업로드 중 오류가 발생했습니다.");
    } finally {
      setUploading(false);
    }
  };

  const canGoNext = verificationStatus === "approved";

  return {
    // refs
    inputRef,
    // states
    file, previewUrl, error, uploading, verified, progress, verificationStatus,
    bsName, setBsName, bsNum, setBsNum, canGoNext,
    // handlers
    openPicker, onFileInputChange, onDrop, onDragOver, onClearFile, onUpload,
  };
}
