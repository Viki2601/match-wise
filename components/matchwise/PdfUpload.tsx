import { Icon } from "./Icon";

type PdfUploadProps = { id: string; loading: boolean; disabled: boolean; fileName: string; onFile: (file: File) => void; };

export function PdfUpload({ id, loading, disabled, fileName, onFile }: PdfUploadProps) {
  return (
    <label htmlFor={id} className={`group flex min-h-14 items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 transition ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${loading ? "border-accent/40 bg-emerald-50/60" : "border-rule bg-white hover:border-accent/50 hover:bg-emerald-50/40"}`}>
      <span className="flex min-w-0 items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-accent">
          <Icon name={fileName ? "check" : "upload"} className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">
            {loading ? "Reading PDF…" : fileName || "Upload a PDF"}
          </span>
          <span className="block text-xs text-muted">PDF only · max 10 MB</span>
        </span>
      </span>
      <span className="shrink-0 rounded-lg border border-rule px-3 py-1.5 text-xs font-semibold text-ink transition group-hover:border-accent/30 group-hover:text-accent">
        Browse
      </span>
      <input
        id={id} type="file" accept="application/pdf,.pdf" className="sr-only" disabled={disabled}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) onFile(file);
          event.currentTarget.value = "";
        }}
      />
    </label>
  );
}