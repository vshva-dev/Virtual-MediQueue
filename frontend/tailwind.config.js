const themedColor = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
const colorScale = (name) => Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
        .map((shade) => [shade, themedColor(`${name}-${shade}`)])
);

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["selector", '[data-theme="dark"]'],
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            fontFamily: {
                display: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
                sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
                mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
            },
            colors: {
                brand: colorScale("brand"),
                ink: colorScale("ink"),
                bone: themedColor("bone"),
                surface: themedColor("surface"),
                action: { DEFAULT: themedColor("action"), hover: themedColor("action-hover") },
                overlay: themedColor("overlay"),
                inverse: { text: themedColor("inverse-text"), ink: "#1a1c18" },
            },
            boxShadow: {
                soft: "0 1px 2px rgba(20,40,40,0.04), 0 8px 24px -12px rgba(20,40,40,0.10)",
                card: "0 1px 0 rgba(20,40,40,0.04), 0 12px 32px -16px rgba(20,40,40,0.18)",
            },
            borderRadius: {
                xl2: "1.25rem",
            },
            keyframes: {
                "fade-up": {
                    "0%": { opacity: "0", transform: "translateY(8px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                pulseRing: {
                    "0%": { transform: "scale(0.8)", opacity: "0.8" },
                    "100%": { transform: "scale(2)", opacity: "0" },
                },
            },
            animation: {
                "fade-up": "fade-up 0.5s ease-out both",
                "pulse-ring": "pulseRing 1.6s cubic-bezier(0.215,0.61,0.355,1) infinite",
            },
        },
    },
    plugins: [],
};
