import { Plus, Trash2 } from "lucide-react";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function AvailabilityFields({ value, onChange, disabled, maxWindows = Infinity }) {
    const changeSlot = (index, key, field) => {
        onChange(value.map((slot, i) => i === index ? { ...slot, [key]: field } : slot));
    };

    const addSlot = () => {
        const day = days.find((candidate) => !value.some((slot) => slot.day === candidate));
        onChange([...value, { day: day ?? "Monday", start: "09:00", end: "17:00" }]);
    };

    return (
        <fieldset disabled={disabled} className="space-y-3">
            <legend className="sr-only">Availability windows</legend>
            <ul className="space-y-3">
                {value.map((slot, index) => (
                    <li
                        key={index}
                        className="grid items-end gap-3 rounded-xl border border-ink-100 bg-bone/60 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                    >
                        <label>
                            <span className="field-label">Day</span>
                            <select
                                value={slot.day}
                                onChange={(event) => changeSlot(index, "day", event.target.value)}
                                className="field-input"
                            >
                                {days.map((day) => <option key={day}>{day}</option>)}
                            </select>
                        </label>
                        <label>
                            <span className="field-label">Start time</span>
                            <input
                                type="time"
                                value={slot.start}
                                onChange={(event) => changeSlot(index, "start", event.target.value)}
                                className="field-input"
                                required
                            />
                        </label>
                        <label>
                            <span className="field-label">End time</span>
                            <input
                                type="time"
                                value={slot.end}
                                onChange={(event) => changeSlot(index, "end", event.target.value)}
                                className="field-input"
                                required
                            />
                        </label>
                        <button
                            type="button"
                            onClick={() => onChange(value.filter((_, i) => i !== index))}
                            disabled={value.length === 1}
                            className="grid h-10 place-items-center rounded-xl border border-ink-200 bg-surface px-3 text-ink-500 transition hover:border-rose-300 hover:text-rose-600 dark:hover:border-rose-300/50 dark:hover:text-rose-300 disabled:opacity-40"
                            aria-label={`Remove window ${index + 1}`}
                        >
                            <Trash2 size={16} />
                        </button>
                    </li>
                ))}
            </ul>
            <button
                type="button"
                onClick={addSlot}
                disabled={value.length >= maxWindows}
                className="btn-outline text-sm"
            >
                <Plus size={14} />
                Add window
            </button>
        </fieldset>
    );
}
