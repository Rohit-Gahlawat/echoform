import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

/**
 * EchoForm's design tokens. The look follows Intercom's product design: a warm cream page,
 * white surfaces that lift off it, charcoal type and buttons, and thin warm borders
 * instead of shadows. Orange is kept for one job only, marking things the AI model does.
 *
 * The layout follows Chattermill: serif page titles, small capital panel titles with the
 * period on the right, and AI answers set in a tinted summary box.
 */
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f5f1ec",
        surface: { DEFAULT: "#ffffff", 2: "#ece7df" },
        ink: {
          DEFAULT: "#111111",
          hover: "#2b2b2b",
          muted: "#5f5e5b",
          subtle: "#6b6a66",
          faint: "#8a8985",
        },
        hairline: { DEFAULT: "#d3cec6", soft: "#e6e1d9", strong: "#8f897f" },
        ai: { DEFAULT: "#d14500", hover: "#b93c06", ink: "#c2410c", soft: "#fdece2" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", ...defaultTheme.fontFamily.sans],
        mono: ["var(--font-mono)", ...defaultTheme.fontFamily.mono],
        display: ["var(--font-display)", "Georgia", ...defaultTheme.fontFamily.serif],
      },
      letterSpacing: {
        display: "-0.02em",
      },
    },
  },
  plugins: [],
};
export default config;
