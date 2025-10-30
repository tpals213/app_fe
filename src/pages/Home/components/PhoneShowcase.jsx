import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useAnimation, useInView, useMotionValue, animate  } from "framer-motion";

import phoneList from "../../../assets/image/home/phoneList.png";
import phoneFrame from "../../../assets/image/home/phoneFrame.png";
import screen1 from "../../../assets/image/home/screen1.png";
import screen2 from "../../../assets/image/home/screen2.png";
import screen3 from "../../../assets/image/home/screen3.png";

const PhoneShowcase = () => {
    const sectionRef = useRef(null);
    const [showMarquee, setShowMarquee] = useState(false);
    
    const headerCtrl = useAnimation();
    const phoneCtrl = useAnimation();

    const isInView = useInView(sectionRef, { amount: 0.0001, once: true });

    // 섹션 전체 스크롤 진행률 0~1
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end end"],
    });

    const [vh, setVh] = useState(0);
    useEffect(() => {
        const update = () => setVh(window.innerHeight || 0);
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);
    
    useEffect(() => {
        const t = setTimeout(() => setShowMarquee(true), 1000);
        return () => clearTimeout(t);
    }, []);

    // 헤더, 폰 동시에 시작
    useEffect(() => {
        if (!isInView) return;
        headerCtrl.start({ y: 0, opacity: 1, transition: { duration: 0.25, ease: "linear" } });
        phoneCtrl.start({ y: 0, opacity: 1, transition: { duration: 0.40, ease: "easeOut", delay: 0.03 } });
    }, [isInView, headerCtrl, phoneCtrl]);

    // ===== 타이밍 커브 =====
    // const T1_IN_START = 0.06;
    // const T1_IN_END   = 0.18;   // ⬅ 드롭 종료시점
    const FIRST_MOVE_START = 0.06;
    const FIRST_MOVE_END   = 0.18;      // 폰 초반 하강 종료(정지)
    const T1_IN_START      = FIRST_MOVE_END + 0.02;
    const T1_IN_END        = T1_IN_START + 0.12;
    
    const [visibleLines, setVisibleLines] = useState(0);
    const [t1Started, setT1Started] = useState(false);
    const [t1Done, setT1Done] = useState(false);

    // const BASE_MOVE_START = T1_IN_END + 0.04;
    // const BASE_MOVE_END   = BASE_MOVE_START + 0.36;

    // const [moveWindow, setMoveWindow] = useState({
    //     start: 0.95,
    //     end: 0.98
    // });

    // const phoneTop = useTransform(
    //     scrollYProgress,
    //     [0, moveWindow.start, moveWindow.end, 1],
    //     [vh * 0.16, vh * 0.16, vh * 0.80, vh * 0.80]
    // );
    const phoneY   = useMotionValue(0);
    const INITIAL_Y = vh * 0.08;
    const MID_Y     = vh * 0.56;    // “어느정도 내려간” 지점
    const FINAL_Y   = vh * 0.92;

    useEffect(() => { phoneY.set(INITIAL_Y); }, [INITIAL_Y, phoneY]);

    useEffect(() => {
        const lerp = (a, b, t) => a + (b - a) * t;
        const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
        const unsub = scrollYProgress.on("change", (p) => {
            const t = clamp((p - FIRST_MOVE_START) / (FIRST_MOVE_END - FIRST_MOVE_START), 0, 1);
            phoneY.set(lerp(INITIAL_Y, MID_Y, t));
        });
        return () => unsub();
    }, [scrollYProgress, INITIAL_Y, MID_Y, phoneY, FIRST_MOVE_START, FIRST_MOVE_END]);

    // 세 화면 전환을 구간 3등분(CUT12, CUT23)으로 구성
    // const FADE_IN_START = moveWindow.start + (moveWindow.end - moveWindow.start) * 0.20;
    // const FADE_IN_END   = moveWindow.start + (moveWindow.end - moveWindow.start) * 0.80;
    const s1A = useMotionValue(1);
    const s2A = useMotionValue(0);
    const s3A = useMotionValue(0);
    // const s1Opacity = useTransform(
    //     scrollYProgress,
    //     [moveWindow.start, FADE_IN_START, FADE_IN_END],
    //     [1, 1, 0]
    // );
    // const s2Opacity = useTransform(
    //     scrollYProgress,
    //     [FADE_IN_START, FADE_IN_END, moveWindow.end],
    //     [0, 1, 1]
    // );

    // [오른쪽 텍스트1] 드롭(기존 값 유지 가능)
    // const t1Opacity = useTransform(scrollYProgress, [T1_IN_START, T1_IN_END, moveWindow.start], [0, 1, 0]);
    // const t1Y       = useTransform(scrollYProgress, [T1_IN_START, T1_IN_END], [16, 0]);
    // const t1Opacity = useTransform(
    //     scrollYProgress,
    //     [T1_IN_START, T1_IN_END, moveWindow.start, moveWindow.start + 0.02],
    //     [0, 1, 1, 0]
    // );
    const t1Opacity = useTransform(
        scrollYProgress,
        [T1_IN_START, T1_IN_END, FIRST_MOVE_END + 0.12, FIRST_MOVE_END + 0.22],
        [0, 1, 1, 0]
    );
    const t1Y = useTransform(scrollYProgress, [T1_IN_START, T1_IN_END], [16, 0]);
    // 텍스트2(왼쪽): 장면3부터 등장해 유지
    // const t2Start = moveWindow.end - 0.02; // 0.38
    // const t2End   = moveWindow.end + 0.12; // 0.52
    const t2OpacityMv = useMotionValue(0);
    const t2YMv       = useMotionValue(24);

    // 우측 텍스트3(가게 분석): 폰 이동이 끝난 뒤 등장
//    const t3Start   = moveWindow.end + 0.04;
//    const t3End     = t3Start + 0.16;
   const t3OpacityMv = useMotionValue(0);
   const t3YMv       = useMotionValue(24);

   // 가게 분석 라인 드롭(독립)
   const [t3Started, setT3Started] = useState(false);
   const [t3Lines, setT3Lines] = useState(0);

   useEffect(() => {
       if (!t3Started) return;
       const TOTAL = 5;            // divider, h3, p1, p2, pills
       const STEP  = 220;          // 첫 영상 느낌: t1보다 약간 빠르게
       setT3Lines(0);
       const id = setInterval(() => {
           setT3Lines((prev) => {
               const next = Math.min(prev + 1, TOTAL);
               if (next >= TOTAL) clearInterval(id);
               return next;
           });
       }, STEP);
       return () => clearInterval(id);
   }, [t3Started]);

    // 우측 텍스트 줄 단위 드롭 로직
    useEffect(() => {
        const unsub = scrollYProgress.on("change", (v) => {
            if (!t1Started && v >= T1_IN_START) setT1Started(true);
        });
        return () => unsub();
    }, [scrollYProgress, t1Started, T1_IN_START]);

    useEffect(() => {
        if (!t1Started) return;

        const TOTAL_LINES = 4;    // divider, h3, p, pills
        const STEP_MS = 280;

        setVisibleLines(0);

        const id = setInterval(() => {
            setVisibleLines((prev) => {
                const next = Math.min(prev + 1, TOTAL_LINES);
                if (next >= TOTAL_LINES) {
                    clearInterval(id);
                    setT1Done(true);
                }
                return next;
            });
        }, STEP_MS);
        return () => clearInterval(id);
    }, [t1Started]);

    // useEffect(() => {
    //     if (!t1Done) return;
    //     setMoveWindow({ start: BASE_MOVE_START, end: BASE_MOVE_END });
    // }, [t1Done, BASE_MOVE_START, BASE_MOVE_END]);
    useEffect(() => {
        if (!t1Done) return;

        // (2) 폰 자동 하강
        const phoneAnim = animate(phoneY, FINAL_Y, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });

        // 이미지 전환(재하강 직후부터)
        const a = setTimeout(() => {
            animate(s1A, 0, { duration: 0.35, ease: "easeOut" });
            animate(s2A, 1, { duration: 0.35, ease: "easeOut" });
        }, 120);
        const b = setTimeout(() => {
            animate(s2A, 0, { duration: 0.35, ease: "easeOut" });
            animate(s3A, 1, { duration: 0.35, ease: "easeOut" });
        }, 700);

        // 좌측 텍스트2 등장
        const c = setTimeout(() => {
            animate(t2OpacityMv, 1, { duration: 0.35, ease: "easeOut" });
            animate(t2YMv, 0, { duration: 0.35, ease: "easeOut" });
        }, 260);

        const d = setTimeout(() => {
           animate(t3OpacityMv, 1, { duration: 0.35, ease: "easeOut" });
           animate(t3YMv, 0, { duration: 0.35, ease: "easeOut" });
           setT3Started(true);
       }, 480); // 재하강 조금 진행 후        

        return () => { phoneAnim.stop(); clearTimeout(a); clearTimeout(b); clearTimeout(c); clearTimeout(d); };
    }, [t1Done, phoneY, FINAL_Y, s1A, s2A, s3A, t2OpacityMv, t2YMv, t3OpacityMv, t3YMv]);


    return (
        <section ref={sectionRef} className="relative w-full max-w-full mx-auto overflow-hidden bg-white text-black">
            {/* 안정적인 마키 keyframes (끊김/튐 방지) */}
            <style>{`
                @keyframes wiz-marquee-bg {
                    0%   { background-position-x: 0; }
                    100% { background-position-x: -1200px; }
                }
            `}</style>

            {/* 스토리 전체 높이 */}
            <div className="relative min-h-[300vh]">
                {/* 상단 헤더 */}
                <motion.header 
                    initial={{ opacity: 0, y: 10 }}
                    animate={headerCtrl}
                    style={{ willChange: "transform, opacity" }}
                    className="pointer-events-none sticky top-8 z-30 w-full">
                    <div className="max-w-full mx-auto px-6 text-center">
                        <p className="text-violet-600 font-semibold text-lg sm:text-xl md:text-2xl tracking-wide pt-6">Function</p>
                        <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold leading-tight tracking-tight pt-3">
                            wizMarket에서 다양한 기능들을 제공합니다.
                        </h2>
                    </div>
                </motion.header>

                {/* 왼쪽 마키: 화면 시작~폰 왼쪽 경계까지만 차지, 내부만 반복 이동 */}
                {showMarquee && (
                    <div className="absolute left-0 z-0 overflow-hidden
                        top-[580px] -translate-y-1/2
                        h-[360px] md:h-[420px] lg:h-[480px]
                        right-[62%] md:right-[58%] lg:right-[55%]">
                        <div className="absolute inset-y-0 left-0 w-28 z-10 bg-gradient-to-r from-white to-transparent pointer-events-none" />
                        <div className="absolute inset-y-0 right-0 w-28 z-10 bg-gradient-to-l from-white to-transparent pointer-events-none" />

                        {/* 반복 배경 트랙 */}
                        <div
                            className="absolute inset-y-0 top-20 left-0 w-[200%] h-[70%]"
                            style={{
                                backgroundImage: `url(${phoneList})`,
                                backgroundRepeat: "repeat-x",
                                backgroundSize: "auto 100%",
                                animation: "wiz-marquee-bg 12s linear infinite",
                                willChange: "background-position"
                            }}
                        />
                    </div>
                )}

                {/* 스토리 뷰포트: sticky + 그리드로 칼럼 분리 (겹침 방지) */}
                <div className="sticky top-0 h-screen flex items-center">
                    <div className="relative w-full max-w-7xl mx-auto px-8 md:px-10">
                        <div className="grid grid-cols-12 gap-8 lg:gap-8 items-center">
                            {/* 중앙 폰 */}
                            <div className="col-span-12 lg:col-span-4 order-1 lg:order-2 flex justify-center z-10">
                                <motion.div
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={phoneCtrl}
                                    style={{ top: phoneY, willChange: "top, transform, opacity" }}
                                    className="relative w-[260px] sm:w-[300px] md:w-[340px] lg:w-[360px] aspect-[9/19] drop-shadow-[0_8px_24px_rgba(0,0,0,0.15)]"
                                    aria-label="앱 시연 화면"
                                >
                                    {/* 내부 스크린(마스크) */}
                                    <div className="absolute inset-0 mx-auto w-[90%] h-[96%] top-[2%] rounded-[3%] overflow-hidden bg-black">
                                        <motion.img
                                            src={screen1}
                                            alt="screen1"
                                            style={{ opacity: s1A, willChange: "opacity", transform: "translateZ(0)" }}
                                            className="absolute inset-0 w-full h-full object-cover z-20"
                                            draggable={false}
                                        />
                                        <motion.img
                                            src={screen2}
                                            alt="screen2"
                                            style={{ opacity: s2A, willChange: "opacity", transform: "translateZ(0)" }}
                                            className="absolute inset-0 w-full h-full object-cover z-30"
                                            draggable={false}
                                        />
                                        <motion.img
                                            src={screen3}
                                            alt="screen3"
                                            style={{ opacity: s3A, willChange: "opacity", transform: "translateZ(0)" }}
                                            className="absolute inset-0 w-full h-full object-cover z-40"
                                            draggable={false}
                                        />
                                    </div>
                                    {/* 프레임 */}
                                    <img
                                        src={phoneFrame}
                                        alt="phone frame"
                                        className="absolute inset-0 w-full h-full pointer-events-none select-none"
                                        draggable={false}
                                    />
                                </motion.div>
                            </div>

                            {/* 우측 텍스트1 (장면1~2) */}
                            <motion.div
                                style={{ opacity: t1Opacity, y: t1Y }}
                                className="col-span-12 lg:col-span-5 order-3 lg:order-3 text-center lg:text-left z-20"
                            >
                                {visibleLines >= 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="w-10 h-[2px] bg-black/70 mb-5 mx-auto lg:mx-0"
                                    />
                                )}

                                {visibleLines >= 2 && (
                                    <motion.h3
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight"
                                    >
                                        50여종의 디자인 스타일
                                    </motion.h3>
                                )}

                                {visibleLines >= 3 && (
                                    <motion.p
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="mt-5 text-sm md:text-base leading-relaxed text-gray-600"
                                    >
                                        다양한 스타일의 AI 이미지로 마케팅을 시작해보세요.
                                    </motion.p>
                                )}

                                {visibleLines >= 4 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="mt-5 flex flex-wrap gap-2.5 justify-center lg:justify-start"
                                    >
                                        {["부드러운톤", "푸쉬샷(상부)", "캐릭터/만화", "레트로"].map((pill) => (
                                            <span key={pill} className="px-3 py-1.5 rounded-full text-xs md:text-sm text-violet-700 border border-violet-700">
                                                {pill}
                                            </span>
                                        ))}
                                    </motion.div>
                                )}
                            </motion.div>

                            
                            {/* 좌측 텍스트2 (장면3~4) */}
                            <motion.div
                                style={{ opacity: t2OpacityMv, y: t2YMv }}
                                className="col-span-12 lg:col-span-5 order-2 lg:order-1 text-left relative z-50"
                            >
                                <div className="w-10 h-[2px] bg-black/70 mb-5" />
                                <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight">
                                    SNS 포스팅 자동화
                                </h3>
                                <p className="mt-3 text-sm md:text-base text-gray-600">
                                    홍보용 이미지를 자동으로 만들고, 바로 업로드 해보세요.
                                </p>
                                <div className="mt-5 flex flex-wrap gap-2.5">
                                    {["인스타그램", "블로그", "카페/밴드", "네이버밴드", "카카오톡"].map((pill) => (
                                        <span key={pill} className="px-3 py-1.5 rounded-full text-xs md:text-sm bg-violet-50 text-violet-700 border border-violet-100">
                                            {pill}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                            {/* 우측 텍스트 (가게 분석) */}
                            <motion.div
                                style={{ opacity: t3OpacityMv, y: t3YMv }}
                                className="col-span-12 lg:col-span-5 order-3 lg:order-3 text-center lg:text-left z-20"
                            >
                                {t3Lines >= 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="w-10 h-[2px] bg-black/70 mb-5 mx-auto lg:mx-0"
                                    />
                                )}

                                {t3Lines >= 2 && (
                                    <motion.h3
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight"
                                    >
                                        가게 분석 AI 리포트
                                    </motion.h3>
                                )}

                                {t3Lines >= 3 && (
                                    <motion.p
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="mt-3 text-sm md:text-base text-gray-600"
                                    >
                                        AI 가게 리포트를 확인하고 유리한 업종도  파악해보세요
                                    </motion.p>
                                )}

                                {t3Lines >= 4 && (
                                    <motion.p
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="mt-3 text-sm md:text-base text-gray-600"
                                    >
                                        AI 리포트를 통해 내 가게에 맞는 트렌드와 유리한 업종을 빠르게 파악할 수 있어요. 경쟁력을 높이고, 더 똑똑하게 비즈니스를 성장시켜 보세요!
                                    </motion.p>
                                )}

                                {t3Lines >= 5 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ type: "tween", duration: 0.28 }}
                                        className="mt-4 flex flex-wrap gap-2 justify-center lg:justify-start"
                                    >
                                        {["장사고칭", "마케팅 분석", "뜨는 업종", "추천업종"].map((pill) => (
                                            <span key={pill} className="px-3 py-1.5 rounded-full text-xs md:text-sm text-violet-700 border border-violet-700">
                                                {pill}
                                            </span>
                                        ))}
                                    </motion.div>
                                )}
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PhoneShowcase;
