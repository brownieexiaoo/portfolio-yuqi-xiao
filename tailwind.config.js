const stage = "screen and (min-width: 860px) and (min-height: 660px)";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        stage: { raw: stage },
        compact: { raw: `${stage} and (max-height: 735px)` },
      },
      colors: {
        void: "var(--bg-void)",
        panel: "var(--bg-panel)",
        panelHover: "var(--bg-panel-hover)",
        subtle: "var(--bg-subtle)",
        ink: "var(--text-ink)",
        ink2: "var(--text-ink2)",
        ink3: "var(--text-ink3)",
        line: "var(--border-line)",
        accent: "var(--accent)",
      },
      fontFamily: {
        sans: [
          "Figtree",
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "20px",
        bento: "24px",
      },
      transitionTimingFunction: {
        stage: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translate3d(0%, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};
