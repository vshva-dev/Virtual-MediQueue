import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const storageKey = "mediqueue-theme";

function readPreference() {
    try {
        return localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
    } catch {
        return "light";
    }
}

export function ThemeToggle() {
    const [preference, setPreference] = useState(readPreference);
    const dark = preference === "dark";

    useEffect(() => {
        const storageChanged = (event) => {
            if (event.key === storageKey || event.key === null) setPreference(readPreference());
        };
        window.addEventListener("storage", storageChanged);
        return () => window.removeEventListener("storage", storageChanged);
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        document.querySelector('meta[name="theme-color"]').content = dark ? "#191c18" : "#15827e";
    }, [dark]);

    const toggle = () => {
        const next = dark ? "light" : "dark";
        setPreference(next);
        try {
            localStorage.setItem(storageKey, next);
        } catch {
            // The current tab can still switch themes.
        }
    };

    return (
        <button
            type="button"
            onClick={toggle}
            className="inline-grid size-10 shrink-0 place-items-center rounded-full border border-ink-200 bg-surface text-ink-700 transition-colors hover:border-brand-500 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bone"
            aria-label="Dark mode"
            aria-pressed={dark}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
    );
}
