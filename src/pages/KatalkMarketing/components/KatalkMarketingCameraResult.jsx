import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdsSwiper from "../../Ads/components/detailComponents/AdsSwiper";
import SelectOptionButton from "../../AutoMarketing/components/detailComponents/SelectOptionButton";
import RetryColor from "../../../assets/image/main/retry_color.png"
import BottomSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/BottomSheet";
import AgeOptionSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/AgeOptinSheet";
import TitleOptionSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/TitleOptionSheet";
// import ChannelOptionSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/ChannelOptionSheet";
import StyleOptionSheet from "../../AutoMarketing/components/detailComponents/BottomSheet/StyleOptionSheet";
import { toCanvas } from "html-to-image";
import couponImg from "../../../../assets/image/icon/coupon.png";



const styleOptions = {
    "1": "3D 감성", "2": "포토실사", "3": "캐릭터/만화",
    "4": "레트로", "5": "AI모델", "6": "예술",
};

const titleOptions = {
    "1": "매장홍보", "2": "상품소개", "3": "이벤트", "4": "감사 인사",
};

// const channelOptions = {
//     "1": "카카오톡", "2": "인스타스토리", "3": "인스타그램",
// };

const ageOptions = {
    "10": "10대", "20": "20대", "30": "30대", "40": "40대", "50": "50대", "60": "60대 이상",
};

const KatalkMarketingCameraResult = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [checkedBox, setCheckedBox] = useState(false);

    // 초기 값
    const {
        store_business_number: storeBusinessNumber,
        origin_image,
        style: initStyle,
        title: initTitle,
        channel: initChannel,
        // insta_copyright,
        copyright,
        core_f,
        store_name,
        road_name,
        main,
        temp,
        menu,
        detail_category_name,
        prompt,
        customText
    } = state[0] || {};
    const aiRec = state[1]

    const [rePrompt, setRePrompt] = useState(prompt)

    const imageSrc = `data:image/png;base64,${origin_image?.[0]}`;

    const [weekday, setWeekday] = useState('');

    useEffect(() => {
        const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        const today = new Date().getDay();
        setWeekday(daysOfWeek[today]);
    }, []);
    
    function loadReadyImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                if (img.decode) {
                    img.decode().then(() => resolve(img)).catch(() => resolve(img));
                } else {
                    resolve(img);
                }
            };
            img.onerror = reject;
            img.src = src;
        });
    }

    function nextFrame() {
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    // 바텀 시트 설정 값
    const [activeOption, setActiveOption] = useState(null);

    const openOption = (key) => {
        setActiveOption(key);
    };

    const closeSheet = () => {
        setActiveOption(null);
    };

    const sheetHeights = {
        channel: "h-[40%]",
        title: "h-[70%]",
        style: "h-[70%]",
        age: "h-[35%]",
    };

    // 바텀 시트 초기 값 설정
    // 나이
    const defaultAge = core_f?.match(/\d{2}/)?.[0] || "30"; // 예: "50" 추출
    const [selectedAge, setSelectedAge] = useState(defaultAge);

    // 주제
    const defaultTitle = initTitle || "1"; // 문자열 "1"로 고정해야 titleOptions 키와 일치
    const [selectedTitle, setSelectedTitle] = useState(defaultTitle);
    const [adText, setAdText] = useState(customText || "")

    // 채널
    const defaultChannel = initChannel || "1";
    // const [selectedChannel, setSelectedChannel] = useState(defaultChannel)

    // 스타일
    const defaultStyle = initStyle || "1";
    const [selectedStyle, setSelectedStyle] = useState(defaultStyle)

    const [selections, setSelections] = useState({
        style: initStyle,
        title: defaultTitle,
        channel: defaultChannel,
        age: defaultAge,
    });

    const [editingKey, setEditingKey] = useState(null);

    // 시트 열기
    const handleEdit = (key) => {
        setEditingKey(editingKey === key ? null : key);
        openOption(key); // ✅ 바텀시트 열기
    };

    const selectedTags = [
        // { key: "channel", label: channelOptions[selections.channel] },
        { key: "title", label: titleOptions[selections.title] },
        { key: "age", label: ageOptions[selections.age] },
        { key: "style", label: styleOptions[selections.style] },
    ];



    // 생성된 이미지 처리
    const [checkImages, setCheckImages] = useState([]); // 선택된 이미지들의 인덱스
    const [uploadImages, setUploadImages] = useState([]); // 선택된 이미지들
    const [isLoading, setIsLoading] = useState(false)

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
        navigate(`/ads/main`, { state: { storeBusinessNumber } });
    }

    // 인스타 텍스트 처리
    // const [instaText, setInstaText] = useState(insta_copyright || "")

    // const handleTextChange = (e) => {
    //     setInstaText(e.target.value);
    // };


    // 재생성하기
    const reGenerate = () => {
        navigate(`/katalk/marketing/regen/loading`, {
            state: {
                style: selectedStyle,
                title: selectedTitle,
                channel: defaultChannel,
                age: selectedAge,
                prompt: rePrompt, // ✅ 선택한 프롬프트
                main: main,
                temp: temp,
                store_name: store_name,
                detail_category_name: menu,
                road_name: road_name,
                store_business_number: storeBusinessNumber,
                ad_text: adText || ""
            },
        });
    }


    // 업로드
    const onUpload = async () => {
        setIsLoading(true);
        const index = checkImages[0];

        let useOptionPath = "";
        let titlePath = "";

        if (selections.title === "1" || selections.title === "2") {
            titlePath = "intro";
        } else if (selections.title === "3") {
            titlePath = "event";
        }

        if (selections.channel === "1" || selections.channel === "2") {
            useOptionPath = "4to7";
        } else if (selections.channel === "3") {
            useOptionPath = "1to1";
        }

        const templateElement = document.getElementById(`template_${titlePath}_${useOptionPath}_${index}`);

        if (!templateElement) {
            if (!index) alert("업로드할 템플릿을 선택해 주세요.");
            setIsLoading(false);
            return;
        }

        // 🔧 커서 제거
        const cursorElements = templateElement.querySelectorAll(".blinking-cursor");
        cursorElements.forEach((el) => {
            el.classList.remove("blinking-cursor");
            el.classList.add("no-blinking");
        });

        // 🔧 테두리 제거
        const editableElements = templateElement.querySelectorAll(".editable-text");
        editableElements.forEach((el) => {
            el.setAttribute("data-prev-border", el.style.border || "");
            el.style.border = "none";
        });

        let couponEl = null;
        try {
            if (checkedBox) {
                await loadReadyImage(couponImg); // 로드 보장
                couponEl = document.createElement("img");
                couponEl.src = couponImg;
                couponEl.alt = "쿠폰";
                couponEl.className = "w-16 h-16 object-contain";
                couponEl.style.position = "absolute";
                couponEl.style.bottom = "28px";   // AdsSwiper onSave와 동일 좌표
                couponEl.style.right  = "20px";
                couponEl.style.zIndex = "99";
                // 템플릿 루트가 기준이 되도록
                if (getComputedStyle(templateElement).position === "static") {
                    templateElement.style.position = "relative";
                }
                templateElement.appendChild(couponEl);
                await nextFrame();
            }
            const canvas = await toCanvas(templateElement, {
                cacheBust: true,
            });

            const imageData = canvas.toDataURL("image/png", 1.0);

            navigate(`/katalk/marketing/final/`, {
                state: {
                    image: imageData,
                    selections: selections,
                    storeBusinessNumber: storeBusinessNumber,
                    type: "katalk"
                },
            });
        } catch (error) {
            console.error("Error capturing high-quality image:", error);
            alert("이미지 저장 중 오류가 발생했습니다.");
        } finally {
            if (couponEl && couponEl.parentNode) templateElement.removeChild(couponEl);
            // ✅ 커서 복원
            cursorElements.forEach((el) => {
                el.classList.remove("no-blinking");
                el.classList.add("blinking-cursor");
            });

            // ✅ 테두리 복원
            editableElements.forEach((el) => {
                el.style.border = el.getAttribute("data-prev-border") || "";
                el.removeAttribute("data-prev-border");
            });

            setIsLoading(false);
        }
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
                title={defaultTitle}
                useOption={defaultChannel}
                checkImages={checkImages}
                handleImageClick={handleImageClick}
                storeName={store_name}
                roadName={road_name}
                weather={main}
                tag={menu}
                weekday={weekday}
                checkedBox={checkedBox}
            />

            {/* {instaText && (
                <InstaTextArea
                    value={instaText}
                    onChange={handleTextChange}
                />
            )} */}

            <SelectOptionButton selectedTags={selectedTags} onEdit={handleEdit} />

            <BottomSheet
                isOpen={!!activeOption}
                onClose={closeSheet}
                height={sheetHeights[activeOption] || "h-[50%]"}
            >
                {/* {activeOption === "channel" && (
                    <ChannelOptionSheet
                        selected={selectedChannel}
                        recommended={aiRec.channel}
                        onSelect={(value) => {
                            setSelectedChannel(value);
                            setSelections(prev => ({ ...prev, channel: value }));
                            closeSheet();
                        }}
                    />
                )} */}
                {activeOption === "title" && (
                    <TitleOptionSheet
                        selected={selectedTitle}
                        recommended={aiRec.title}
                        onSelect={(value) => {
                            setSelectedTitle(value);
                            setSelections(prev => ({ ...prev, title: value }));
                            closeSheet();
                        }}
                        detail_category_name = {detail_category_name}
                        store_name = {store_name}
                        road_name= {road_name}
                        main = {main}
                        temp = {temp}
                        adText = {adText}
                        setAdText = {setAdText}
                    />
                )}
                {activeOption === "age" && (
                    <AgeOptionSheet
                        selected={selectedAge}
                        recommended={aiRec.female_text.match(/\d{2}/)?.[0]}
                        onSelect={(value) => {
                            setSelectedAge(value);
                            setSelections(prev => ({ ...prev, age: value }));
                            closeSheet();
                        }}
                    />
                )}
                {activeOption === "style" && (
                    <StyleOptionSheet
                        selected={selectedStyle}
                        recommended={aiRec.style}
                        storeBusinessNumber= {storeBusinessNumber}
                        onSelect={(value) => {
                            setSelectedStyle(value);
                            setSelections(prev => ({ ...prev, style: value }));

                        }}
                        onImageClick={(img) => {
                            setRePrompt(img)
                            closeSheet(); // ✅ 여기서만 닫힘
                        }}
                    />
                )}
            </BottomSheet>
                
            <div className="flex pt-4">
                <label className="flex items-center px-1">
                    <input
                        type="checkbox"
                        checked={checkedBox}
                        onChange={(e) => setCheckedBox(e.target.checked)}
                    />
                    <p className="px-1">민생 회복 소비 쿠폰</p>
                </label>
            </div>

            <div className="flex gap-2 w-full pt-4">
                <button
                    onClick={reGenerate}
                    className="flex items-center justify-center gap-2 border-2 border-[#7864F9] rounded-xl text-[#7864F9] text-base h-12 w-full"
                >
                    <span>다시 생성하기</span>
                    <img src={RetryColor} className="w-5 h-5" alt="재생성 아이콘" />
                </button>
                <button
                    onClick={onUpload}
                    disabled={isLoading}
                    className="flex-grow py-3 bg-[#7864F9] text-white rounded-xl text-base flex justify-center items-center h-12 w-full"
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <span className="text-base">채널 업로드</span>
                    )}
                </button>
            </div>
        </div>
    );
};

export default KatalkMarketingCameraResult;