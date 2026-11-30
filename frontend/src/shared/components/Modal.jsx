export default function Modal({
  isOpen,
  onClose,
  children,
  contentClassName = "max-w-md",
  ariaLabelledBy,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      onClick={onClose}
    >
      <div
        className={`max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl ${contentClassName}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
