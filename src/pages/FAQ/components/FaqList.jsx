import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";  // 페이지 이동을 위해 useNavigate 사용
import axios from 'axios';
import up from "../../../assets/image/faq/chevron-up.png"
import down from "../../../assets/image/faq/chevron-down.png"

const FaqList = ({ faqList, setFaqList, type, storeBusinessNumber }) => {
    const navigate = useNavigate(); // useNavigate 훅 사용
    // const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedCategory] = useState('All');
    const [openIndex, setOpenIndex] = useState(null);

    // 카테고리 목록 추출
    // const categories = ['All', ...new Set(faqList.map(faq => faq.category_name))];

    // 필터링된 FAQ
    const filteredFaqs = selectedCategory === 'All'
        ? faqList
        : faqList.filter(faq => faq.category_name === selectedCategory);

    const toggleAnswer = (index) => {
        setOpenIndex(prev => (prev === index ? null : index));
    };

    const handleEdit = (faq) => {
        navigate('/ads/faq/create', { state: { storeBusinessNumber: storeBusinessNumber, type: type, faq: faq } }); // '/ads/notice/create' 경로로 이동
    };

    const handleDelete = async (faq_id) => {
        if (!window.confirm("정말 삭제하시겠습니까?")) return;

        try {
            const response = await axios.post(
                `${process.env.REACT_APP_FASTAPI_ADS_URL}/faq/delete`,
                { faq_id },  // ✅ 삭제할 ID 전송
                { headers: { "Content-Type": "application/json" } }
            );
            if (response.status === 201) {
                setFaqList((prevList) => prevList.filter(faq => faq.faq_id !== faq_id));
            } else {
                alert("FAQ 삭제 실패");
            }
        } catch (error) {
            console.error("FAQ 삭제 실패:", error);
            alert("삭제 중 오류가 발생했습니다.");
        }
    };



    return (
        <div className="max-w-xl mx-auto">
            {/* 카테고리 필터 버튼 */}
            {/* <div className="flex flex-wrap justify-center gap-2 pb-6">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full border ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div> */}

            {/* FAQ 목록 */}
            <div className="divide-y">
                {filteredFaqs.length === 0 ? (
                    <div className="text-center text-gray-500 py-6">FAQ가 없습니다.</div>
                ) : (
                    filteredFaqs.map((faq, index) => (
                        <div key={faq.faq_id} className={`py-4 ${openIndex === index ? "bg-gray-100" : "bg-white"}`}>
                            <div
                                className="flex justify-between items-center cursor-pointer"                                
                                onClick={() => toggleAnswer(index)}
                            >
                                <span className="font-medium">[{faq.category_name}] {faq.question}</span>
                                <span className="text-xl">
                                    {/* {openIndex === index ? '−' : '+'} */}
                                    <img src={openIndex === index ? up : down} alt="닫기 : 열기" />
                                </span>
                            </div>
                            {openIndex === index && (
                                <div className="pt-2 bg-gray-100 text-gray-700 text-sm border-t">
                                    <p className="whitespace-pre-line">{faq.answer}</p>
                                    {type === "admin" && (
                                        <div className="flex gap-2 justify-end pt-4">
                                            <button
                                                className="px-3 py-1 bg-yellow-400 text-white text-sm rounded hover:bg-yellow-500"
                                                onClick={() => handleEdit(faq)}
                                            >
                                                수정
                                            </button>
                                            <button
                                                className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                                                onClick={() => handleDelete(faq.faq_id)}
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default FaqList;
