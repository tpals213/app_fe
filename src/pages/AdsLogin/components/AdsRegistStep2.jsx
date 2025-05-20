const AdsRegistStep2 = ({ onNext }) => {
    return (
        <div className="p-6">
            <h2 className="text-xl font-bold mb-4">약관 동의</h2>
            <h2 className="text-xl font-bold mb-4">약관 동의</h2>
            <h2 className="text-xl font-bold mb-4">약관 동의</h2>
            <h2 className="text-xl font-bold mb-4">약관 동의</h2>
            {/* 약관 동의 내용들 */}
            <button
                onClick={onNext}
                className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg"
            >
                다음
            </button>
        </div>
    );
};

export default AdsRegistStep2;
