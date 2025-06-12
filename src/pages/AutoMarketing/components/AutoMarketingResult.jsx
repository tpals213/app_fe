import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../Ads/components/detailComponents/AdsSwiper";
import SelectOptionButton from "../components/detailComponents/SelectOptionButton"
import OptionSelector from "../components/detailComponents/OptionSelector"
import InstaTextArea from "../components/detailComponents/InstaTextArea"
import RetryColor from "../../../assets/main/retry_color.png"


const styleOptions = {
    "1": "3D 감성", "2": "포토실사", "3": "캐릭터/만화",
    "4": "레트로", "5": "AI모델", "6": "예술",
};

const titleOptions = {
    "1": "매장홍보", "2": "상품소개", "3": "이벤트", "4": "감사 인사",
};

const channelOptions = {
    "1": "카카오톡", "2": "인스타스토리", "3": "인스타 피드",
};

const ageOptions = {
    "10": "10대", "20": "20대", "30": "30대", "40": "40대", "50": "50대", "60": "60대 이상",
};

const AutoMarketingResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();

    const {
        store_business_number: storeBusinessNumber,
        origin_image,
        style: initStyle,
        title: initTitle,
        channel: initChannel,
        insta_copyright,
        copyright,
        core_f,
        store_name,
        road_name,
        main,
        detail_category_name
    } = state || {};

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;

    const defaultAge = core_f?.match(/\d{2}/)?.[0] || "30"; // 예: "50" 추출

    const [selections, setSelections] = useState({
        style: initStyle,
        title: initTitle,
        channel: initChannel,
        age: defaultAge,
    });

    const [editingKey, setEditingKey] = useState(null);

    const handleEdit = (key) => {
        setEditingKey(editingKey === key ? null : key);
    };

    const handleChange = (key, value) => {
        setSelections((prev) => ({ ...prev, [key]: value }));
        setEditingKey(null);
    };

    const tagMap = {
        style: styleOptions,
        title: titleOptions,
        channel: channelOptions,
        age: ageOptions,
    };

    const selectedTags = [
        { key: "channel", label: channelOptions[selections.channel] },
        { key: "title", label: titleOptions[selections.title] },
        { key: "age", label: ageOptions[selections.age] },
        { key: "style", label: styleOptions[selections.style] },
    ];


    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    const [uploadImages, setUploadImages] = useState([]); // 선택된 이미지들
    const [isCaptured, setIsCaptured] = useState(false); // ✅ 캡처 여부 상태

    const [weekday, setWeekday] = useState('');

    useEffect(() => {
        const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);


    // 이미지 선택 되게끔
    const handleImageClick = (index) => {
        if (initChannel === 3) {
            // 다수 선택 가능
            if (checkImages.includes(index)) {
                // 이미 선택된 이미지를 다시 클릭 → 선택 해제
                const updatedCheckImages = checkImages.filter((i) => i !== index);
                const updatedUploadImages = uploadImages.filter(
                    (_, i) => checkImages[i] !== index
                );
                setCheckImages(updatedCheckImages);
                setUploadImages(updatedUploadImages);
            } else {
                // 새로운 이미지를 추가로 선택
                setCheckImages([...checkImages, index]);
                setUploadImages([...uploadImages, [imageSrc][index]]);
            }
        } else {
            // 단일 선택만 가능
            if (checkImages.includes(index)) {
                // 이미 선택된 이미지를 클릭하면 선택 해제
                setCheckImages([]);
                setUploadImages([]);
            } else {
                // 새로운 이미지를 선택
                setCheckImages([index]);
                setUploadImages([[imageSrc][index]]);
            }
        }
    };

    const returnHome = () => {
        navigate(`/ads/temp2/${storeBusinessNumber}`);
    }

    // 인스타 텍스트 처리
    const [instaText, setInstaText] = useState(insta_copyright || "")

    const handleTextChange = (e) => {
        setInstaText(e.target.value);
    };

    return (
        <div className="p-4 bg-white text-black min-h-screen">
            <div className="flex justify-between items-center pb-4">
                <button onClick={returnHome}>✕</button>
                <h2 className="text-lg font-semibold">AI 홍보 이미지 생성</h2>
                <span className="w-6" />
            </div>

            <AdsSwiper
                imageTemplateList={[imageSrc]}
                content={copyright.replace(/["']/g, "").trim()}
                title={selections.title}
                useOption={selections.channel}
                checkImages={checkImages}
                handleImageClick={handleImageClick}
                storeName={store_name}
                roadName={road_name}
                weather={main}
                tag={detail_category_name}
                weekday={weekday}
                isCaptured={isCaptured}
            />

            
            {instaText && (
                <InstaTextArea
                    value={instaText}
                    onChange={handleTextChange}
                // onRegenerate={handleRegenerate}
                />
            )}

            <SelectOptionButton selectedTags={selectedTags} onEdit={handleEdit} />

            <OptionSelector
                editingKey={editingKey}
                tagMap={tagMap}
                selections={selections}
                onChange={handleChange}
            />
            <div className="flex gap-2 w-full pt-4">
                <div className="flex flex-row border-2 border-[#7864F9] rounded-xl items-center px-1">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-40 py-3 text-[#7864F9] text-lg"
                    >
                        다시 생성하기
                    </button>
                    <img
                        src={RetryColor}   
                        className="w-6 h-6" 
                        alt="재생성 아이콘"
                    />
                </div>
                <button
                    onClick={() => console.log("업로드")}
                    className="flex-grow py-4 bg-[#7864F9] text-white rounded-xl text-lg"
                >
                    채널 업로드
                </button>
            </div>
        </div>
    );
};

export default AutoMarketingResult;