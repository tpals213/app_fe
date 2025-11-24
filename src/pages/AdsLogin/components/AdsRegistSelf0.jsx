// AdsRegistSelf0.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const KCB_COMMONSVL_URL = "https://safe.ok-name.co.kr/CommonSvl";
const KCB_TC = "kcb.oknm.online.main.popup.cmd.P941_CertChoiceCmd";

const START_API = `${process.env.REACT_APP_FASTAPI_SEVER_URL}/test/kcb/start`;
const DECRYPT_API = `${process.env.REACT_APP_FASTAPI_SEVER_URL}/test/kcb/decrypt`;

export default function AdsRegistSelf0({ onBack, onNext }) {
    const [loading, setLoading] = useState(true);
    const [phase, setPhase] = useState("init"); // init → starting → jumping → returning → decrypting → done
    const [error, setError] = useState("");

    // ✅ KST/도메인 상관없이 현재 페이지로 되돌아오도록 return_url 구성
    //   (쿼리스트링 및 해시 제거, path만 유지)
    const returnUrl = useMemo(() => {
        const u = new URL(window.location.href);
        u.searchParams.set('step', '3');   // ✅ 표준창에서 돌아올 목표 페이지(인증 단계)
        u.hash = '';
        return u.toString();
    }, []);

    // ✅ 복귀 시 svc_tkn 감지 → 즉시 복호화
    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const svcTkn = q.get("svc_tkn") || q.get("SVC_TKN");

        // 새로고침/이중 마운트/중복 복호화 방지
        if (sessionStorage.getItem("kcb_done") === "1") return;

        // 복귀한 경우
        if (svcTkn) {
            setPhase("returning");

            const encJson = sessionStorage.getItem("kcb_enc");
            if (!encJson) {
                setError("인증 키 정보가 없어 복호화를 진행할 수 없습니다. 다시 시도해 주세요.");
                setLoading(false);
                return;
            }
            const enc = JSON.parse(encJson);

            (async () => {
                try {
                    setPhase("decrypting");
                    setLoading(true);
                    setError("");

                    (async () => {
                        try {
                            setPhase("decrypting");
                            setLoading(true);
                            setError("");

                            const { data } = await axios.post(
                                DECRYPT_API,
                                {
                                    svc_tkn: svcTkn,
                                    enc_key: enc.enc_key,
                                    enc_algo_cd: enc.enc_algo_cd, // 1331(AES)
                                    enc_iv: enc.enc_iv,
                                },
                                { headers: { "Content-Type": "application/json" }, withCredentials: true }
                            );

                            // ✅ 1) rsp_cd 체크 (프론트 방어)
                            if (data.rsp_cd !== "B000") {
                                setPhase("init");
                                setError(data.rsp_msg || "본인인증에 실패했습니다. 다시 시도해 주세요.");
                                setLoading(false);
                                return; // 🔥 여기서 끝 → step=4로 가지 않음
                            }

                            // ✅ 2) 여기까지 왔으면 진짜 성공
                            // data.user 등으로 회원 처리 / 세션 처리
                            // await axios.post('/api/signup-or-login', { user: data.user });

                            setPhase("done");

                            // ✅ svc_tkn 제거 + step=4로 이동
                            const next = new URL(window.location.href);
                            next.searchParams.delete("svc_tkn");
                            next.searchParams.delete("SVC_TKN");
                            next.searchParams.set("step", "4");

                            sessionStorage.setItem("kcb_done", "1");
                            window.location.replace(next.toString());
                        } catch (e) {
                            // ✅ 3) 백엔드에서 400 던지면 여기로 떨어짐
                            const detail = e?.response?.data?.detail;
                            const msg =
                                (typeof detail === "string"
                                    ? detail
                                    : detail?.rsp_msg) ||
                                e?.message ||
                                "복호화 중 오류가 발생했습니다.";

                            setError(msg);
                            setLoading(false);
                        } finally {
                            // ✅ 사용한 키는 제거
                            sessionStorage.removeItem("kcb_enc");
                        }
                    })();

                } catch (e) {
                    const msg = e?.response?.data?.detail || e?.message || "복호화 중 오류가 발생했습니다.";
                    setError(msg);
                    setLoading(false);
                } finally {
                    // 키는 사용 후 삭제
                    sessionStorage.removeItem("kcb_enc");
                }
            })();

            return; // 복귀 처리 분기 종료
        }

        // 최초 진입(복귀 아님) → 자동 시작
        (async () => {
            try {
                // 중복 실행 방지: 탭 내 최초 1회만 실행
                if (sessionStorage.getItem("kcb_starting") === "1") return;

                sessionStorage.setItem("kcb_starting", "1");
                setPhase("starting");
                setLoading(true);
                setError("");

                // 1) START 호출 (서비스 토큰 발급)
                const { data } = await axios.post(
                    START_API,
                    { return_url: returnUrl }, // ★ 하드코딩 IP 대신 현재 페이지로 복귀
                    { headers: { "Content-Type": "application/json" }, withCredentials: true }
                );

                // 개발 편의: 복호화를 위해 서버가 준 enc 정보 잠시 저장
                if (data?.enc_key) {
                    sessionStorage.setItem(
                        "kcb_enc",
                        JSON.stringify({
                            enc_key: data.enc_key,
                            enc_algo_cd: data.enc_algo_cd, // 1331
                            enc_iv: data.enc_iv,
                        })
                    );
                }

                // 2) KCB 표준창으로 즉시 이동(현재 탭에서 POST submit)
                if (!data?.svc_tkn || !data?.idcf_mbr_com_cd) {
                    throw new Error("인증 토큰이 유효하지 않습니다.");
                }

                setPhase("jumping");
                // 폼 생성 후 자동 submit
                const form = document.createElement("form");
                form.method = "POST";
                form.action = KCB_COMMONSVL_URL;
                form.style.display = "none";
                form.target = "_self"; // 모바일 WebView 대응: 반드시 동일 탭

                [
                    { name: "tc", value: KCB_TC },
                    { name: "idcf_mbr_com_cd", value: String(data.idcf_mbr_com_cd) },
                    { name: "svc_tkn", value: String(data.svc_tkn) },
                ].forEach(({ name, value }) => {
                    const input = document.createElement("input");
                    input.type = "hidden";
                    input.name = name;
                    input.value = value;
                    form.appendChild(input);
                });

                document.body.appendChild(form);
                form.submit();
                // 여기 이후 코드는 보통 실행되지 않음(페이지 이동)
                document.body.removeChild(form);
            } catch (e) {
                sessionStorage.removeItem("kcb_starting");
                const msg = e?.response?.data?.detail || e?.message || "본인인증 시작에 실패했습니다.";
                setError(msg);
                setLoading(false);
            }
        })();
    }, [returnUrl, onNext]);

    // 수동 재시도(에러 시 노출)
    const retry = () => {
        sessionStorage.removeItem("kcb_starting");
        sessionStorage.removeItem("kcb_done");
        sessionStorage.removeItem("kcb_enc");
        setError("");
        setPhase("init");
        // 페이지를 새로고침해서 흐름 재개(가장 안전)
        window.location.replace(window.location.pathname);
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <form autoComplete="off" noValidate>
                <div className="min-h-[60vh]">
                    <div className="pt-8">
                        <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-6">
                            본인 인증
                        </p>
                        <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                            위즈마켓을 이용하기 위해서는 본인인증이 필요합니다.
                        </p>
                        <p className="text-lg pt-8 leading-snug">
                            본인인증이 자동으로 시작됩니다. 잠시만 기다려주세요…
                        </p>

                        {loading && (
                            <p className="mt-4 text-sm text-gray-500">
                                상태: {phase === "starting" && "인증 토큰 발급 중"}
                                {phase === "jumping" && "인증 화면으로 이동 중"}
                                {phase === "returning" && "인증 결과 수신 중"}
                                {phase === "decrypting" && "결과 복호화 중"}
                                {phase === "done" && "완료"}
                            </p>
                        )}

                        {error && (
                            <div className="mt-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                                {error}
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        onClick={retry}
                                        className="px-3 py-2 rounded-md border text-sm"
                                    >
                                        다시 시도
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 하단 버튼 영역: 자동 진행이라 기본은 비활성. 필요 시 뒤로가기만 노출 */}
                <div className="pt-8">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onBack}
                            className="w-1/2 py-3 rounded-lg text-base font-semibold border border-gray-300"
                        >
                            뒤로
                        </button>
                        <button
                            type="button"
                            onClick={onNext}
                            disabled
                            className="w-1/2 py-3 rounded-lg text-base font-semibold bg-[#7864F9] text-white opacity-60 cursor-not-allowed"
                            title="본인인증 완료 후 자동으로 진행됩니다"
                        >
                            다음 →
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
