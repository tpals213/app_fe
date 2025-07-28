// import React, { useState, useRef, useEffect } from "react";
// import { FiArrowLeft } from "react-icons/fi";
// import useImageListStore  from "../../../../stores/imageList"


// const styleOptions = [
//     { key: "1", label: "3D 이미지" },
//     { key: "2", label: "실사 이미지" },
//     { key: "3", label: "캐릭터/만화" },
//     { key: "4", label: "레트로" },
//     { key: "5", label: "AI모델" },
//     { key: "6", label: "예술" },
// ];

// const Step5 = ({  exData, updateData, aiStyle, onSubmit, onBack }) => {
//     const [selectedStyle, setSelectedStyle] = useState(aiStyle || "");
//     const [selectedImage, setSelectedImage] = useState(null);
//     const [attempted, setAttempted] = useState(false);

//     const { getImageList } = useImageListStore(); // ✅
//     const imageManualList = getImageList(exData.store_business_number) || [];

//     const containerRef = useRef(null);
//     const styleRefs = useRef({});


//     const isValid = !!selectedImage;

//     const normalizeStyle = (input) => {
//         // int로 주어진 경우
//         const inputStr = String(input).trim();

//         // 문자열화 된 input 검열
//         if (["1", "2", "3", "4", "5", "6"].includes(inputStr)) {
//             return inputStr;
//         }

//         // label로 주어진 경우 → 해당하는 key 찾기
//         const found = styleOptions.find(option => option.label === inputStr);
//         return found ? found.key : "1"; // 못 찾으면 기본값 "1"
//     };

//     useEffect(() => {
//         const normalized = normalizeStyle(aiStyle);

//         if (!selectedStyle && normalized) {
//             setSelectedStyle(normalized);
//             updateData({ style: normalized });
//         }
//     }, [selectedStyle, aiStyle, updateData]);

//     // 드래그 스크롤 기능
//     let isDragging = false;
//     let startX = 0;
//     let scrollLeft = 0;

//     const handleMouseDown = (e) => {
//         isDragging = true;
//         startX = e.pageX - containerRef.current.offsetLeft;
//         scrollLeft = containerRef.current.scrollLeft;
//     };
//     const handleMouseLeave = () => (isDragging = false);
//     const handleMouseUp = () => (isDragging = false);
//     const handleMouseMove = (e) => {
//         if (!isDragging) return;
//         e.preventDefault();
//         const x = e.pageX - containerRef.current.offsetLeft;
//         const walk = (x - startX) * 1;
//         containerRef.current.scrollLeft = scrollLeft - walk;
//     };

//     const filteredImages = imageManualList.filter(
//         (img) => String(img.design_id) === selectedStyle
//     );


//     return (
//         <div className="p-6">
//             <div className="flex justify-between items-center pb-4">
//                 <button onClick={onBack}>
//                     <FiArrowLeft className="w-6 h-6 text-gray-600" />
//                 </button>
//             </div>

//             <div className="pt-8 ">
//                 <h2 className="text-2xl font-bold pb-2">
//                     어떤 <span className="text-[#654AEE]">스타일</span>을 사용하고 싶나요?
//                 </h2>
//                 {attempted && !isValid && (
//                     <p className="text-sm text-red-500 pt-1">이미지를 선택해주세요.</p>
//                 )}
//             </div>

//             {/* 스타일 선택 드래그 영역 */}
//             <div
//                 ref={containerRef}
//                 className="flex overflow-x-auto space-x-3 pb-6 no-scrollbar cursor-grab active:cursor-grabbing pt-8"
//                 onMouseDown={handleMouseDown}
//                 onMouseLeave={handleMouseLeave}
//                 onMouseUp={handleMouseUp}
//                 onMouseMove={handleMouseMove}
//             >
//                 {styleOptions.map((option) => {
//                     const isSelected = selectedStyle === option.key;
//                     const isRecommended = aiStyle === option.key;

//                     return (
//                         <div
//                             key={option.key}
//                             ref={(el) => (styleRefs.current[option.key] = el)}
//                             className="relative flex-shrink-0 w-36"
//                         >
//                             {isRecommended && (
//                                 <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-50">
//                                     <div className="bg-[#7864F9] text-white text-2xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
//                                         AI추천
//                                         <div className="absolute left-1/2 -bottom-1 w-1 h-1 -translate-x-1/2 
//                       border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-[#7864F9]" />
//                                     </div>
//                                 </div>
//                             )}
//                             <button
//                                 onClick={() => {
//                                     setSelectedStyle(option.key);
//                                     updateData({ style: option.key });
//                                     setSelectedImage(null);
//                                 }}
//                                 className={`w-full h-8 rounded-xl flex items-center justify-center text-center text-sm font-semibold 
//                   ${isSelected
//                                         ? "bg-white text-[#654AEE] border border-[#654AEE]"
//                                         : "bg-white text-gray-300 border border-gray-300"}`}
//                             >
//                                 {option.label}
//                             </button>
//                         </div>
//                     );
//                 })}
//             </div>

//             {/* 이미지 선택 */}
//             <div className="grid grid-cols-2 gap-4 py-4 pb-16">
//                 {filteredImages.map((img, idx) => (
//                     <img
//                         key={idx}
//                         src={img.path}
//                         alt={`스타일 이미지 ${idx + 1}`}
//                         onClick={() => {
//                             setSelectedImage(img);
//                             updateData({ prompt: img.prompt });
//                             updateData({ style: img.design_id });
//                         }}

//                         className={`rounded-lg w-full object-cover cursor-pointer border-4 transition 
//               ${selectedImage?.path === img.path ? "border-[#654AEE]" : "border-transparent"}`}
//                     />
//                 ))}
//             </div>

//             {/* 하단 버튼 */}
//             <div className="fixed bottom-0 left-0 w-full px-6 flex gap-4 bg-white py-2">
//                 <button
//                     className="w-24 py-4 rounded-lg bg-gray-400 text-white"
//                     onClick={onBack}
//                 >
//                     취소
//                 </button>

//                 <button
//                     className={`flex-1 py-4 rounded-lg text-white transition ${isValid ? "bg-[#654AEE]" : "bg-gray-300"
//                         }`}
//                     onClick={() => {
//                         setAttempted(true);
//                         if (!isValid) return;
//                         onSubmit();
//                     }}
//                     disabled={!isValid}
//                 >
//                     다음
//                 </button>
//             </div>
//         </div>
//     );
// };

// export default Step5;
