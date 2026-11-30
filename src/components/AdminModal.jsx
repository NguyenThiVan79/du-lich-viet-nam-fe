import { useEffect, useRef } from "react";

const focusable = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]';

export default function AdminModal({ children, titleId, onClose, busy }) {
    const dialog = useRef(null);
    const latest = useRef({ onClose, busy });
    latest.current = { onClose, busy };

    useEffect(() => {
        const previous = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.current.querySelector("input, select, textarea, button")?.focus();
        const handleKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                if (!latest.current.busy) latest.current.onClose();
            }
            if (event.key === "Tab") {
                const items = [...dialog.current.querySelectorAll(focusable)].filter((el) => el.getClientRects().length);
                if (!items.length) { event.preventDefault(); dialog.current.focus(); return; }
                const first = items[0], last = items.at(-1);
                if (event.shiftKey && (document.activeElement === first || !dialog.current.contains(document.activeElement))) {
                    event.preventDefault(); last.focus();
                } else if (!event.shiftKey && (document.activeElement === last || !dialog.current.contains(document.activeElement))) {
                    event.preventDefault(); first.focus();
                }
            }
        };
        document.addEventListener("keydown", handleKey);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKey);
            if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
        };
    }, []);

    return <div className="destination-modal-overlay">
        <div className="destination-modal" ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
            {children}
        </div>
    </div>;
}
