import React, { useEffect, useState } from "react";
import axios from "axios";
import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";

const API = process.env.REACT_APP_FASTAPI_ADS_URL; // 예: http://localhost:8000

const fmtBytes = (bytes) => {
    if (!bytes && bytes !== 0) return "-";
    const units = ["B", "KB", "MB", "GB"];
    let v = bytes, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return `${v.toFixed(2)} ${units[i]}`;
};

const BusinessList = () => {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    useEffect(() => {
        const run = async () => {
            try {
                setLoading(true);
                const { data } = await axios.get(`${API}/cms/check/business/list`);
                if (data?.ok) setFiles(data.files || []);
                else setErr("목록을 불러오지 못했습니다.");
            } catch (e) {
                setErr(e?.response?.data?.detail || e.message || "오류가 발생했습니다.");
            } finally {
                setLoading(false);
            }
        };
        run();
    }, []);

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
                <div className="flex">
                    {/* Left Nav */}
                    <LeftNav activeKey="business-list" />

                    {/* Right content */}
                    <div className="flex-1 min-w-0">
                        {/* Top header */}
                        <TopHeader activeKey="links" />


                        <main className="flex flex-col gap-4 p-4 overflow-x-hidden w-full">
                            <section className="p-4">
                                <h2 className="text-xl font-semibold mb-3">업로드된 사업자등록증</h2>

                                {loading && <p className="text-sm text-gray-500">불러오는 중...</p>}
                                {err && <p className="text-sm text-red-500">{err}</p>}

                                {!loading && !err && files.length === 0 && (
                                    <p className="text-sm text-gray-500">파일이 없습니다.</p>
                                )}

                                {!loading && !err && files.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                        {files.map((f) => {
                                            const fileUrl = `${API}/cms/check/business/file/${encodeURIComponent(f.saved_name)}`;
                                            const isImg = (f.content_type || "").startsWith("image/");
                                            return (
                                                <div key={f.saved_name} className="border rounded-lg p-3 flex gap-3 items-start">
                                                    <div className="w-24 h-24 border rounded overflow-hidden flex items-center justify-center bg-gray-50">
                                                        {isImg ? (
                                                            <img
                                                                src={fileUrl}
                                                                alt={f.original_filename}
                                                                className="object-contain w-full h-full"
                                                            />
                                                        ) : (
                                                            <span className="text-xs text-gray-500">미리보기 없음</span>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-medium truncate">{f.original_filename}</div>
                                                        <div className="text-xs text-gray-500">
                                                            {f.content_type} • {fmtBytes(f.size_bytes)}
                                                        </div>
                                                        <div className="text-xs text-gray-400">
                                                            {new Date(f.modified_at).toLocaleString()}
                                                        </div>

                                                        <div className="mt-2 flex gap-2">
                                                            <a
                                                                href={fileUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="text-sm px-2 py-1 rounded border text-[#7864F9] border-[#7864F9] hover:bg-[#7864F9] hover:text-white transition"
                                                            >
                                                                보기/다운로드
                                                            </a>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BusinessList;
