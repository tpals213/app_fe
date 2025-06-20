import React, { useRef, useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

const ManualMarketingCamera = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { storeBusinessNumber } = useParams();
    const fileInputRef = useRef();

    const [imagePreview, setImagePreview] = useState(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const imageData = reader.result;
            setImagePreview(imageData);
        };
        reader.readAsDataURL(file);
    };

    const goToPreview = () => {
        if (!imagePreview) return;

        navigate(`/manual/marketing/preview/${storeBusinessNumber}`, {
            state: {
                ...location.state,
                photo: imagePreview,
            },
        });
    };

    useEffect(() => {
        fileInputRef.current.click(); // 페이지 열리자마자 촬영창 열기
    }, []);

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            {!imagePreview ? (
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />
            ) : (
                <>
                    <div className="flex justify-between items-center pb-4">
                        <div className="pr-12">
                            <button onClick={() => navigate(-1)}>
                                <FiArrowLeft className="text-xl text-black" />
                            </button>
                        </div>
                        <h1 className="text-xl font-bold">AI 홍보 이미지 생성</h1>
                        <span className="w-6" />
                    </div>
                    <div className="pt-12 justify-center items-center flex">
                        <img
                            src={imagePreview}
                            alt="촬영 이미지"
                            className="object-cover top-0 left-0"
                        />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 flex justify-center bg-white py-4">
                        <button
                            onClick={goToPreview}
                            className="w-11/12 h-12 rounded-lg bg-[#908CFF] text-white font-semibold text-lg"
                        >
                            다음
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default ManualMarketingCamera;
