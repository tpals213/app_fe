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
        t1: ["24px", { lineHeight: "32px", letterSpacing: "-0.023em" }], // Bold
        t2: ["20px", { lineHeight: "28px", letterSpacing: "-0.012em" }], // Bold
        t3: ["18px", { lineHeight: "26px", letterSpacing: "-0.002em" }], // Bold
        t4: ["16px", { lineHeight: "24px", letterSpacing: "0.0057em" }], // Bold
        b1: ["16px", { lineHeight: "24px", letterSpacing: "0.0057em" }], // Medium
        b2: ["15px", { lineHeight: "22px", letterSpacing: "0.0096em" }], // Regular
        c1: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em" }], // Bold
        c2: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em" }], // Medium
        c3: ["11px", { lineHeight: "14px", letterSpacing: "0.0311em" }], // Medium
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
