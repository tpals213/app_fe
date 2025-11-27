import React, { useEffect, useRef } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import left from "../../../assets/icons/Arrow/left.svg"
import { HeaderIconL } from '../../../assets/components/HeaderGroup';
import { useFixedLayout } from '../../../hooks/useFixedLayout';

const toKST = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;

    const KST_OFFSET = 9 * 60 * 60 * 1000; // 9시간(ms)
    return new Date(d.getTime() + KST_OFFSET);
};

const formatRelativeTime = (dateStr) => {
    const d = toKST(dateStr);       // UTC + 9시간
    if (!d) return "";

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();

    const MINUTE = 60 * 1000;
    const HOUR = 60 * MINUTE;
    const DAY = 24 * HOUR;

    // 1분 미만
    if (diffMs < MINUTE) return "지금";

    // 1 ~ 59분
    if (diffMs < HOUR) {
        const mins = Math.floor(diffMs / MINUTE) || 1;
        return `${mins}분 전`;
    }

    // 1 ~ 23시간
    if (diffMs < 24 * HOUR) {
        const hours = Math.floor(diffMs / HOUR);
        return `${hours}시간 전`;
    }

    // 1 ~ 30일
    if (diffMs < 31 * DAY) {
        const days = Math.floor(diffMs / DAY);
        return `${days}일 전`;
    }

    // 30일 초과 → YYYY.MM.DD
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}.${month}.${day}`;
};


const buildUploadUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;

    const base =
        process.env.REACT_APP_UPLOAD_BASE_URL ||
        `${window.location.protocol}//${window.location.host}`;

    const cleaned = path.replace(/^\/+/, "");
    const withUploads = cleaned.startsWith("uploads/")
        ? cleaned
        : `uploads/${cleaned}`;

    return `${base}/${withUploads}`;
};

const AdsNoticeDetail = () => {
    const location = useLocation();
    const { notice, storeBusinessNumber, fromTab, source = "notice" } = location.state || {};
    const navigate = useNavigate();

    const resolvedFromTab = fromTab;
    const { headerRef, headerSpace } = useFixedLayout();
    const sentRef = useRef(false);

    useEffect(() => {
        if (sentRef.current) return;
        if (!notice?.notice_no) return;

        sentRef.current = true;
        axios
            .post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/view/${notice.notice_no}`
            )
            .catch(() => { });
    }, [notice?.notice_no]);

    if (!notice) {
        return <div>공지사항을 찾을 수 없습니다.</div>;
    }

    const handleBackToList = () => {
        const listPath = source === "alarm" ? "/ads/alarm" : "/ads/notice";
        navigate(listPath, {
            state: { storeBusinessNumber, fromTab: resolvedFromTab },
        });
    };

    const fileDownloadUrl = notice.notice_no
        ? `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/notice/file/${notice.notice_no}`
        : "";

    const imageUrls = (notice.notice_images || []).map((p) => buildUploadUrl(p));
    const imageCount = imageUrls.length;
    const hasImages = imageCount > 0;
    const isSingleImage = imageCount === 1;

    const hasFile = !!notice.notice_file;
    const fileName =
        notice.notice_file_org ||
        (notice.notice_file ? notice.notice_file.split("/").pop() : "");


    const headerTitle = notice.notice_type === "일반" ? "공지사항" : "";

    return (
        <div className="px-[16px]">
            {/* 고정 헤더 */}
            <div ref={headerRef} className="fixed top-0 left-0 right-0 z-10">
                <HeaderIconL
                    className=""
                    title={headerTitle}
                    icon={left}
                    onIconClick={handleBackToList}
                />
            </div>

            <h2
                className="mt-[24px] flex-1 text-t3 text-text-default break-keep leading-snug line-clamp-2"
                style={{ paddingTop: headerSpace }}
            >
                {notice.notice_title}
            </h2>

            <p className="text-b2 text-text-subtler pt-[8px] pb-[16px]">
                {formatRelativeTime(notice.created_at)}
            </p>

            <hr />

            {/* 첨부 이미지 / 본문 / 파일 영역 */}
            <section className="mt-[24px] space-y-4">
                {/* 🔹 첨부 이미지 */}
                {hasImages && (
                    isSingleImage ? (
                        // 이미지 1장일 때: 가운데 큰 카드
                        <div className="flex justify-center">
                            <div className="w-full max-w-[360px] aspect-[4/3] rounded-2xl bg-surface-subtle border border-surface-subtle overflow-hidden">
                                <img
                                    src={imageUrls[0]}
                                    alt="첨부 이미지"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    ) : (
                        // 이미지 여러 장일 때: 가로 스크롤 카드

                        <div className="-mx-4 px-4">
                            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                                {imageUrls.map((url, idx) => (
                                    <div
                                        key={idx}
                                        className="flex-none w-[220px] h-[220px] rounded-2xl bg-surface-subtle border border-surface-subtle overflow-hidden"
                                    >
                                        <img
                                            src={url}
                                            alt={`첨부 이미지 ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                    )
                )}

                {/* 본문 */}
                <p className="text-b2 text-text-subtle pt-[24px] whitespace-pre-line">
                    {notice.notice_content}
                </p>

                {/* 🔹 첨부파일 */}
                {hasFile && (
                    <div className="pt-2">
                        <a
                            href={fileDownloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-3 rounded-full bg-surface-subtle border border-surface-subtle text-b2 text-text-default"
                        >
                            <span className="text-[18px]">⬇️</span>
                            <span className="truncate">
                                {fileName || "첨부파일 다운로드"}
                            </span>
                        </a>
                    </div>
                )}
            </section>
        </div>
    );
};


export default AdsNoticeDetail;
