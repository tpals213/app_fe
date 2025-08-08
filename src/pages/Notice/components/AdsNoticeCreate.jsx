import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useEffect } from "react";

const AdsNoticeCreate = () => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { notice_no: noticeId } = useParams(); 

    const handleTitleChange = (e) => setTitle(e.target.value);
    const handleContentChange = (e) => setContent(e.target.value);

    const location = useLocation();
    const noticeFromState = location.state?.notice;
    const storeBusinessNumber = location.state.storeBusinessNumber;
    const type = location.state?.type || ""

    // 🔹 수정 모드일 경우 기존 데이터 불러오기
    useEffect(() => {
        // state에서 전달받은 공지사항이 있다면 그걸로 초기화
        if (noticeFromState) {
            setTitle(noticeFromState.notice_title);
            setContent(noticeFromState.notice_content);
        }
        // 없으면 새로 요청 (새로고침 등 대비)
        else if (noticeId) {
            const fetchNotice = async () => {
                try {
                    const response = await axios.get(
                        `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/get/notice/${noticeId}`
                    );
                    const data = response.data;
                    setTitle(data.notice_title);
                    setContent(data.notice_content);
                } catch (err) {
                    setError("공지사항을 불러오는 데 실패했습니다.");
                }
            };
            fetchNotice();
        }
    }, [noticeFromState, noticeId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title || !content) {
            setError("제목과 내용을 모두 입력해주세요.");
            return;
        }

        setLoading(true);

        try {
            if (noticeId) {
                // 수정
                await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/edit/notice/${noticeId}`,
                    {
                        notice_no: noticeId,
                        notice_title: title,
                        notice_content: content,
                    }
                );
            } else {
                // const response =
                await axios.post(
                    `${process.env.REACT_APP_FASTAPI_ADS_URL}/ads/create/notice`,
                    {
                        notice_title: title,
                        notice_content: content,
                    }
                );
            }

            // if (response.status === 201) {
            navigate("/ads/notice", {
                state: { storeBusinessNumber, type, noticeUpdated: true },
            });
            // }
        } catch (error) {
            setError("공지사항을 생성하는데 실패했습니다. 다시 시도해주세요.");
            console.error("공지사항 생성 실패:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGoToList = () =>
        navigate("/ads/notice", {
            state: { storeBusinessNumber: storeBusinessNumber, type: type },
        });

    return (
        <div className="max-w-lg mx-auto p-6">
            {/* 제목과 목록 버튼을 나란히 배치 */}
            <div className="flex justify-between items-center pb-4">
                <h2 className="text-2xl font-bold">
                    {!!noticeId ? "공지사항 수정" : "공지사항 작성"}
                </h2>
                <button
                    onClick={handleGoToList}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                    목록
                </button>
            </div>

            {error && <div className="text-red-600 pb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                    >
                        제목
                    </label>
                    <input
                        type="text"
                        id="title"
                        value={title}
                        onChange={handleTitleChange}
                        className="pt-1 block w-full p-2 border border-gray-300 rounded-lg"
                        placeholder="공지사항 제목을 입력하세요"
                    />
                </div>

                <div>
                    <label
                        htmlFor="content"
                        className="block text-sm font-medium text-gray-700"
                    >
                        내용
                    </label>
                    <textarea
                        id="content"
                        value={content}
                        onChange={handleContentChange}
                        className="pt-1 block w-full p-2 border border-gray-300 rounded-lg"
                        rows="4"
                        placeholder="공지사항 내용을 입력하세요"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {/* {loading ? "작성 중..." : "작성 완료"} */}
                    {loading
                        ? !!noticeId
                            ? "수정 중..."
                            : "작성 중..."
                        : !!noticeId
                        ? "수정 완료"
                        : "작성 완료"}
                </button>
            </form>
        </div>
    );
};

export default AdsNoticeCreate;
