import { useEffect, useId, useRef } from "react";
import Button from "./Button";
import { Icons } from "./Icons";

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, children, footer, size = "md", label }) {
    const dialogRef = useRef(null);
    // The element focused before the dialog opened, so focus can be restored.
    const openerRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        if (!open) return;

        openerRef.current = document.activeElement;

        // Lock background scroll while the dialog is open.
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        // Move focus into the dialog (first focusable, else the panel itself).
        const node = dialogRef.current;
        const first = node?.querySelector(FOCUSABLE);
        (first || node)?.focus();

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose();
                return;
            }
            if (e.key !== "Tab") return;

            // Trap Tab within the dialog.
            const focusables = node ? Array.from(node.querySelectorAll(FOCUSABLE)) : [];
            if (focusables.length === 0) {
                e.preventDefault();
                return;
            }
            const firstEl = focusables[0];
            const lastEl = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === firstEl) {
                e.preventDefault();
                lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
                e.preventDefault();
                firstEl.focus();
            }
        };

        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
            // Restore focus to whatever opened the dialog.
            if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
        };
    }, [open, onClose]);

    if (!open) return null;
    const widths = {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl"
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
                onClick={onClose}
            />
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-label={title ? undefined : label}
                tabIndex={-1}
                className={`relative flex max-h-[85vh] w-full flex-col ${widths[size]} overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl outline-none dark:border-gray-700 dark:bg-gray-800`}
            >
                <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
                    <h3 id={titleId} className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
                    <Button variant="ghost" size="iconSm" onClick={onClose} aria-label="Close dialog">
                        <Icons.X className="w-4 h-4" />
                    </Button>
                </div>
                <div className="overflow-y-auto p-6">{children}</div>
                {footer && (
                    <div className="flex shrink-0 justify-end gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900/50">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
