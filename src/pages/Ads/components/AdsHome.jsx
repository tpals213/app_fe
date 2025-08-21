import "swiper/css";
import "swiper/css/pagination"; // pagination 스타일 추가
import "./../../../styles/swiper.css";
import "./../../../styles/drag.css";
import "../../../styles/templateFont.css"
// import InstaIcon from "../../../assets/image/sns/insta.png";
// import Arrow from "../../../assets/image/main/arrow_icon.png";
import AdsScrollMenu from './detailComponents/AdsScrollMenu';
// import Insta from "../../../assets/image/main/insta.png"
// import Blog from "../../../assets/image/main/blog.png"
// import Band from "../../../assets/image/main/band.png"
import Logo from "../../../assets/image/main/wizMarketLogo.png"
import AdsMainBottomSheet from './BottomSheet/AdsMainBottomSheet';
// import { FiChevronRight } from "react-icons/fi";
import AdsHeaderImage from "../../../assets/components/AdsHeaderImage"

const AdsHome = ({ appData, instaInfo, showSheet, setShowSheet }) => {

    return (
        <div className="flex h-full ">
            {appData && (
                <div className="bg-white  w-full overflow-auto" >
                    <div className=''>
                        <AdsHeaderImage
                            imageList={appData.image_list}
                            data={appData}
                        />


                        <div className='pt-8 px-4'>
                            <div className="flex justify-between items-center">
                                <img src={Logo} alt='로고' className="mx-auto"/>
                                {/* <p className="font-bold text-xl">마케팅 리포트</p>
                                <div className="flex items-center text-sm text-gray-600 cursor-pointer" onClick={() => setShowSheet(true)}>
                                    <span>상세보기</span>
                                    <FiChevronRight className="w-6 h-6" />
                                </div>
                            </div>
                            <div className='flex flex-row gap-x-4 pt-4 justify-center items-center'>
                                <img src={Insta} alt='인스타' />
                                <img src={Blog} alt="블로그" />
                                <img src={Band} alt='밴드' /> */}
                            </div>
                        </div>
                        <div className="fixed bottom-[136px] left-0 w-full overflow-x-auto">
                            <div className='p-4 pt-8'>
                                <AdsScrollMenu data={appData} />
                            </div>
                        </div>
                    </div>

                    <div className="z-50">
                        <AdsMainBottomSheet isOpen={showSheet} onClose={() => setShowSheet(false)} instaInfo={instaInfo}>

                        </AdsMainBottomSheet>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdsHome;
