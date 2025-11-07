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
        c1: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em", fontWeight: "700" }], // Bold
        c2: ["13px", { lineHeight: "18px", letterSpacing: "0.0194em", fontWeight: "500" }], // Medium
        c3: ["11px", { lineHeight: "14px", letterSpacing: "0.0311em", fontWeight: "500" }], // Medium
      },
      colors: {
         /* 1. Raw Palette (CSS 변수 그대로 래핑) */
        coolgrey: {
          25: "var(--coolgrey-25)",
          50: "var(--coolgrey-50)",
          100: "var(--coolgrey-100)",
          200: "var(--coolgrey-200)",
          300: "var(--coolgrey-300)",
          400: "var(--coolgrey-400)",
          500: "var(--coolgrey-500)",
          600: "var(--coolgrey-600)",
          700: "var(--coolgrey-700)",
          800: "var(--coolgrey-800)",
          900: "var(--coolgrey-900)",
          950: "var(--coolgrey-950)",
        },
        blue: {
          50: "var(--blue-50)",
          100: "var(--blue-100)",
          200: "var(--blue-200)",
          300: "var(--blue-300)",
          400: "var(--blue-400)",
          500: "var(--blue-500)",
          600: "var(--blue-600)",
          700: "var(--blue-700)",
          800: "var(--blue-800)",
          900: "var(--blue-900)",
          950: "var(--blue-950)",
        },
        red: {
          100: "var(--red-100)",
          400: "var(--red-400)",
          500: "var(--red-500)",
          700: "var(--red-700)",
        },
        alphaWhite: {
          6: "var(--alpha-white-6)",
          12: "var(--alpha-white-12)",
          60: "var(--alpha-white-60)",
          80: "var(--alpha-white-80)",
          100: "var(--alpha-white-100)",
        },
        alphaBlack: {
          6: "var(--alpha-black-6)",
          12: "var(--alpha-black-12)",
          60: "var(--alpha-black-60)",
          80: "var(--alpha-black-80)",
          100: "var(--alpha-black-100)",
        },
        alphaPrimary: {
          60: "var(--alpha-primary-60)",
          80: "var(--alpha-primary-80)",
        },
        
        /* 2. Base (var(--...) 기준 공통 색) */
        white: "var(--alpha-white-100)",                 // bg-white, text-inverse, icon-inverse, btn-secondary, border-white
        "bg-subtle": "var(--coolgrey-25)",              // bg-white-subtle, surface-light-subtle
        primary: "var(--blue-500)",                     // text-primary, surface-light-primary, btn-primary, icon-primary, border-primary
        "primary-soft": "var(--blue-50)",               // surface-light-primary-light
        danger: "var(--red-500)",                       // text-danger, icon-danger
        ink: "var(--coolgrey-950)",                     // text-default, text-black-absolute, icon-default
        "ink-subtle": "var(--coolgrey-700)",            // text-subtle
        "ink-subtler": "var(--coolgrey-500)",           // text-subtler, text-tertiary
        "ink-disabled": "var(--coolgrey-200)",          // text-disabled, icon-disabled
        muted: "var(--coolgrey-50)",                    // border-subtle, btn-disabled-fill
        "border-default": "var(--coolgrey-100)",        // border-default
        "border-strong": "var(--blue-700)",             // border-darker

        /* 3. Overlay / Dimmed (용도 이름 통일) */
        "dark-dim-60": "var(--alpha-black-60)",          // dark-absolute-dimmed_60, dark-dimmed_60
        "dark-dim-80": "var(--alpha-black-80)",          // dark-absolute-dimmed_80
        "primary-dim-60": "var(--alpha-primary-60)",// primary-dimmed_60
        "white-dim-80": "var(--alpha-white-80)",    // white-dimmed_80

        /* 4. Text aliases (Base 재사용, 색 설명용) */
        default: "var(--coolgrey-950)",                 // = ink
        inverse: "var(--alpha-white-100)",              // = white
        subtle: "var(--coolgrey-700)",                  // = ink-subtle
        subtler: "var(--coolgrey-500)",                 // = ink-subtler
        tertiary: "var(--coolgrey-500)",                // = ink-subtler
        disabled: "var(--coolgrey-200)",                // = ink-disabled
        "white-abs": "var(--alpha-white-100)",          // 명시용
        "black-abs": "var(--coolgrey-950)",

        /* 5. Button (Base 색을 명시적으로 보여주는 alias) */
        "btn-primary": "var(--blue-500)",               // = primary
        "btn-secondary": "var(--alpha-white-100)",      // = white
        "btn-disabled": "var(--coolgrey-50)",           // = muted
        "btn-outline": "var(--blue-500)",               // = primary (border color)

        /* 6. Icon */
        "icon-default": "var(--coolgrey-950)",          // = ink
        "icon-primary": "var(--blue-500)",              // = primary
        "icon-inverse": "var(--alpha-white-100)",       // = white
        "icon-subtle": "var(--coolgrey-400)",
        "icon-disabled": "var(--coolgrey-200)",         // = ink-disabled
        "icon-danger": "var(--red-500)",                // = danger

        /* 7. Border (line- prefix로 구분, Base 재사용) */
        "line-subtle": "var(--coolgrey-50)",            // = muted
        "line-primary": "var(--blue-500)",              // = primary
        "line-strong": "var(--blue-700)",               // = border-strong
        "line-white": "var(--alpha-white-100)",         // = white

        /* 8. Shade */
        "shade-6": "var(--alpha-black-6)",
        "shade-12": "var(--alpha-black-12)",
      },

      borderColor: (theme) => ({
        ...theme("colors"),
        DEFAULT: theme("colors.border-default"), // `border` = border-default
      }),
    }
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
