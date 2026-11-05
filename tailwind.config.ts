import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config = {
  darkMode: ["class"],
  content: ["*.tsx", "app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "common/**/*.{ts,tsx}"],
  theme: {
    screens: {
      // 기존 width 브레이크포인트
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",

      // height 기준 커스텀
      "h-sm": { raw: "(min-height: 600px)" },
      "h-md": { raw: "(min-height: 800px)" },
      "h-lg": { raw: "(min-height: 1000px)" },
    },
    extend: {
      maxWidth: {
        blog: "var(--blog-max-w)",
        yjshd: "var(--yjshd-max-w)",
      },
      colors: {
        // 홈 리디자인(J안) 색 토큰
        yj: {
          ink: "#191B1F",
          sub: "#5B616B",
          mute: "#8A8F96",
          line: "#E4E6EA",
          panel: "#F4F5F7",
          navy: "#1F3C88",
          deep: "#132657",
          teal: "#0B7F70",
          tint: "#EEF2FB",
          sun: "#C2410C",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        fadein: {
          "0%": {
            filter: "blur(4px)",
          },
          "100%": {
            filter: "blur(0)",
          },
        },
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
      },
      animation: {
        fadein: "fadein 0.5s ease-out",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.8s ease-out forwards",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;

export default config;
