module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./src/styles/index.css"
  ],
  theme: {
    extend: {
      screens: {
        'mb': { 'max': '450px' }, // 모바일 버전 400px 이하
      },
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'], // Pretendard 적용
      },
      fontSize: {
        '2xs': '10px',  // 사용: text-2xs
        '3xs': '8px',   // 사용: text-3xs
        // Title
        t1: ["24px", { lineHeight: "32px", letterSpacing: "-0.023em", fontWeight: "700" }], // Bold
        t2: ["20px", { lineHeight: "28px", letterSpacing: "-0.012em", fontWeight: "700" }],
        t3: ["18px", { lineHeight: "26px", letterSpacing: "-0.002em", fontWeight: "700" }],
        t4: ["16px", { lineHeight: "24px", letterSpacing: "0.0057em", fontWeight: "700" }],
        // Body
        b1: ["16px", { lineHeight: "24px", letterSpacing: "0.0057em", fontWeight: "500" }], // Medium
        b2: ["15px", { lineHeight: "22px", letterSpacing: "0.0096em", fontWeight: "400" }], // Regular
        // Caption
        c1b: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em", fontWeight: "700" }], // Bold
        c2m: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em", fontWeight: "500" }], // Medium
        c3m: ["11px", { lineHeight: "14px", letterSpacing: "0.0311em", fontWeight: "500" }], // Medium
      },
    },
  },
  plugins: [
    require("@tailwindcss/line-clamp"), // ← 추가
  ],
  variants: {
    extend: {
      scrollbar: ['rounded'],
    },
  },
}
