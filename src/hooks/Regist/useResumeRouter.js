// src/hooks/useResumeRouter.js
import { useCallback } from "react";
import axios from "axios";
const API = process.env.REACT_APP_FASTAPI_ADS_URL;

export default function useResumeRouter({ navigate, APPROVED_STEP_INDEX, setStepIndex }) {
  const routeByStatus = useCallback((resume) => {
    const { status, last_step, store_business_number } = resume || {};
    if (status === "ACTIVE") {
      navigate("/ads/main", { state: { storeBusinessNumber: store_business_number } });
      return;
    }
    if (status === "APPROVED") { setStepIndex(APPROVED_STEP_INDEX); return; }
    if (status === "PENDING_APPROVAL") { setStepIndex(6); return; }
    if (status === "IN_PROGRESS") { setStepIndex(Math.min(last_step ?? 0, 7)); return; }
    setStepIndex(0);
  }, [navigate, setStepIndex, APPROVED_STEP_INDEX]);

  const resumeAndRoute = useCallback(async () => {
    const { data } = await axios.get(`${API}/ads/auth/resume`);
    routeByStatus(data);
  }, [routeByStatus]);

  return { routeByStatus, resumeAndRoute };
}
