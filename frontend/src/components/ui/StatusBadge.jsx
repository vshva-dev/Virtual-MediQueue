const styles = {
    Pending: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
    CheckedIn: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
    Completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
    Cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
};

export const StatusBadge = ({ status }) => (
    <span className={`badge ${styles[status] || "bg-ink-100 text-ink-700"}`}>
        <span
            className={`size-1.5 rounded-full ${
                status === "Pending"
                    ? "bg-amber-500"
                    : status === "CheckedIn"
                      ? "bg-sky-500"
                      : status === "Completed"
                        ? "bg-emerald-500"
                        : "bg-rose-500"
            }`}
        />
        {status}
    </span>
);
