import React from "react";
import ShopIndicator from "./detailComponents/ShopIndicator";
import { FiHelpCircle } from "react-icons/fi";

const MAX_SIZE_MB = 10;
const legendCls = "text-xs text-[#7864F9] px-1";

const AdsRegistStep6 = ({
    onNext,
    // ▼ 부모에서 내려온 상태/함수들
    inputRef,
    file,
    previewUrl,
    error,
    uploading,
    verified,
    progress,
    verificationStatus,
    bsName,
    setBsName,
    bsNum,
    setBsNum,
    onFileInputChange,
    onDrop,
    onDragOver,
    onClearFile,
    onUpload,
    openPicker,
    canGoNext,
}) => {
    return (
        <div className="flex flex-col min-h-screen px-6 pb-32">
            <div className="min-h-[60vh]">
                <ShopIndicator currentStep={1} totalSteps={3} />

                <div className="pt-8">
                    <p className="font-pretendard font-bold text-xl leading-none tracking-tight pb-4">
                        사업자 인증
                    </p>
                    <p className="font-pretendard text-sm leading-none tracking-tight text-gray-400">
                        AI 홍보 콘텐츠 사용에 사업자 인증이 필요합니다.
                    </p>
                </div>

                <div className="pt-6">
                    <p className="font-pretendard text-xl pb-6">
                        내 매장의 사업자 인증을 위해 사업자 등록증 이미지를 업로드 해주세요.
                    </p>
                    <p className="font-pretendard text-xl leading-none tracking-tight pb-2">
                        관리자가 확인 후 매장을 등록해드립니다.
                    </p>
                    <p className="font-pretendard text-xl leading-none tracking-tight pb-6">
                        확인에는 약 1~2일 정도 소요됩니다.
                    </p>
                </div>

                {/* 사업자 성명, 등록번호 */}
                <div className="gap-y-4 flex flex-col py-4">
                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full rounded-md">
                        <legend className={legendCls}>사업자 성명</legend>
                        <input
                            className="w-full text-black outline-none"
                            value={bsName}
                            onChange={(e) => setBsName(e.target.value)}
                        />
                    </fieldset>

                    <fieldset className="border border-[#7864F9] px-2 pt-2 pb-4 w-full rounded-md">
                        <legend className={legendCls}>사업자 등록번호</legend>
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className="w-full text-black outline-none"
                            placeholder="숫자만 입력 (예: 1234567890)"
                            value={bsNum}
                            onChange={(e) => {
                                const onlyNums = e.target.value.replace(/[^0-9]/g, "");
                                setBsNum(onlyNums);
                            }}
                        />
                    </fieldset>
                </div>

                {/* 업로드 영역 */}
                <div
                    className="mt-2 rounded-xl border-2 border-dashed border-[#7864F9]/40 bg-white p-4"
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                >
                    {/* 파일 선택 버튼 + 숨김 input */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={openPicker}
                            className="px-3 py-2 rounded-md border-2 border-[#7864F9] text-[#7864F9] hover:bg-[#7864F9] hover:text-white transition"
                        >
                            파일 선택(PDF/이미지)
                        </button>

                        {file ? (
                            <div className="flex-1 flex items-center justify-between">
                                <div className="truncate">
                                    <p className="text-sm font-medium truncate">{file.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type || "파일"}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={onClearFile}
                                    className="text-xs px-2 py-1 rounded border hover:bg-gray-50"
                                >
                                    선택 해제
                                </button>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                여기로 파일을 드래그 앤 드롭하거나, 버튼을 눌러 선택하세요. (최대 {MAX_SIZE_MB}MB)
                            </p>
                        )}

                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={onFileInputChange}
                        />
                    </div>

                    {/* 미리보기 (이미지일 때만) */}
                    {previewUrl && (
                        <div className="mt-4">
                            <img
                                src={previewUrl}
                                alt="사업자 등록증 미리보기"
                                className="max-h-60 rounded-md border object-contain"
                            />
                        </div>
                    )}

                    {/* PDF일 때 간단 표시 */}
                    {!previewUrl && file && file.type === "application/pdf" && (
                        <div className="mt-4 text-sm text-gray-600">
                            PDF 파일이 선택되었습니다. (미리보기는 제공하지 않습니다)
                        </div>
                    )}

                    {/* 에러 메시지 */}
                    {error && <div className="mt-3 text-sm text-red-500">{error}</div>}

                    {/* 업로드 진행 & 결과 */}
                    <div className="pt-4 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onUpload}
                            disabled={!file || uploading}
                            className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${!file || uploading ? "bg-gray-200 text-white cursor-not-allowed" : "bg-[#7864F9] text-white"
                                }`}
                        >
                            {uploading ? "업로드 중..." : "사업자등록증 업로드"}
                        </button>

                        {uploading && (
                            <div className="flex-1 h-2 rounded bg-gray-100 overflow-hidden">
                                <div className="h-2 bg-[#7864F9] transition-all" style={{ width: `${progress}%` }} />
                            </div>
                        )}

                        {verified && <span className="text-sm text-green-600">업로드 및 확인 완료</span>}
                    </div>
                </div>

                <div className="relative inline-flex items-center gap-2 group pt-4">
                    <p className="font-pretendard text-sm text-gray-500">
                        사업자등록번호를 왜 확인해야하나요?
                    </p>
                    <FiHelpCircle
                        className="w-4 h-4 text-black cursor-pointer group-hover:text-gray-700"
                        aria-label="도움말"
                        tabIndex={0}
                    />
                    <div className="absolute left-0 top-full mt-2 z-10 hidden group-hover:block group-focus-within:block">
                        <div className="inline-block bg-black text-white text-sm px-4 py-2 rounded-lg max-w-[25vh] shadow-lg">
                            내 매장 인증과 함께 매장 정보를 보호하고 위즈마켓이 보유한 데이터를 연동하여
                            가장 효과적인 초개인화 마케팅을 실현하기 위함입니다.
                        </div>
                    </div>
                </div>
            </div>

            {/* 하단 다음 버튼 */}
            <div className="pt-8">
                <button
                    onClick={onNext}
                    className={`w-full py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition ${canGoNext ? "bg-[#7864F9] text-white" : "bg-gray-200 text-white cursor-not-allowed"
                        }`}
                >
                    다음
                </button>

                {verificationStatus === "pending" && (
                    <div className="mt-3 rounded-md bg-yellow-50 border border-yellow-200 text-yellow-800 px-3 py-2 text-sm text-center">
                        서류가 접수되었습니다. <b>승인 대기중</b>입니다.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdsRegistStep6;
