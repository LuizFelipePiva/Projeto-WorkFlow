import { FolderSearch } from "lucide-react";

export default function EmptyState({ icon = FolderSearch, title, description, children }) {
  const Icon = icon;
  return (
    <div className="surface flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
        <Icon size={28} aria-hidden="true" />
      </span>
      <h2 className="text-lg font-semibold text-slate-800">
        {title}
      </h2>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {description}
      </p>}
      {children && <div className="mt-6">
        {children}
      </div>}
    </div>
  );
}
