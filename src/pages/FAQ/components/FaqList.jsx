import React, { useState } from 'react';

const FaqList = ({ faqList }) => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [openIndex, setOpenIndex] = useState(null);

    // 카테고리 목록 추출
    const categories = ['All', ...new Set(faqList.map(faq => faq.category_name))];

    // 필터링된 FAQ
    const filteredFaqs = selectedCategory === 'All'
        ? faqList
        : faqList.filter(faq => faq.category_name === selectedCategory);

    const toggleAnswer = (index) => {
        setOpenIndex(prev => (prev === index ? null : index));
    };

    return (
        <div className="max-w-xl mx-auto px-4">
            {/* 카테고리 필터 버튼 */}
            <div className="flex flex-wrap justify-center gap-2 pb-6">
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
            </div>

            {/* FAQ 목록 */}
            <div className="divide-y">
                {filteredFaqs.length === 0 ? (
                    <div className="text-center text-gray-500 py-6">FAQ가 없습니다.</div>
                ) : (
                    filteredFaqs.map((faq, index) => (
                        <div key={faq.faq_id} className="px-4 py-4">
                            <div
                                className="flex justify-between items-center cursor-pointer"
                                onClick={() => toggleAnswer(index)}
                            >
                                <span className="font-medium">{faq.question}</span>
                                <span className="text-xl">
                                    {openIndex === index ? '−' : '+'}
                                </span>
                            </div>
                            {openIndex === index && (
                                <div className="pt-2 text-gray-700 text-sm border-t">{faq.answer}</div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default FaqList;
