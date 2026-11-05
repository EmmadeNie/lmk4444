import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import type { Field } from "@/blocks/registry";
import { imageUrl } from "@/lib/image-url";

type Value = Record<string, unknown>;

/** What fields need from the editor around them: photo uploads. */
export type UploadTools = {
  /** False until publishing is set up and the editor is signed in. */
  canUpload: boolean;
  /** Uploads photos and returns their addresses. */
  upload: (files: File[]) => Promise<string[]>;
};

export const UploadContext = createContext<UploadTools>({
  canUpload: false,
  upload: async () => [],
});

const inputClass =
  "w-full border border-structure/70 bg-background px-3 py-2 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-interactive";
const labelClass = "text-[11px] font-semibold uppercase tracking-[0.08em] text-metadata";
const iconButton =
  "grid h-8 w-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-interactive disabled:opacity-30 disabled:hover:text-muted-foreground";

const str = (value: unknown) => (typeof value === "string" ? value : "");

/** The form for one block or one list item: each field of its definition, in order. */
export function FieldsEditor({
  fields,
  value,
  onChange,
}: {
  fields: Field[];
  value: Value;
  onChange: (next: Value) => void;
}) {
  return (
    <div className="grid gap-5">
      {fields
        .filter((field) => !field.showIf || field.showIf(value))
        .map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={value[field.key]}
            onChange={(next) => onChange({ ...value, [field.key]: next })}
          />
        ))}
    </div>
  );
}

function Labelled({
  label,
  help,
  htmlFor,
  children,
}: {
  label: string;
  help?: string | undefined;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label className={labelClass} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {help ? <p className="text-[13px] leading-snug text-muted-foreground">{help}</p> : null}
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  const id = useId();
  switch (field.kind) {
    case "text":
      return (
        <Labelled label={field.label} help={field.help} htmlFor={id}>
          <input
            id={id}
            className={inputClass}
            value={str(value)}
            placeholder={field.placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        </Labelled>
      );
    case "textarea":
      return (
        <Labelled label={field.label} help={field.help} htmlFor={id}>
          <textarea
            id={id}
            className={`${inputClass} resize-y leading-relaxed`}
            rows={field.rows ?? 3}
            value={str(value)}
            onChange={(event) => onChange(event.target.value)}
          />
        </Labelled>
      );
    case "number":
      return (
        <Labelled label={field.label} help={field.help} htmlFor={id}>
          <input
            id={id}
            type="number"
            min={0}
            className={`${inputClass} max-w-40`}
            value={typeof value === "number" ? value : 0}
            onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
          />
        </Labelled>
      );
    case "toggle":
      return (
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--interactive)]"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
          />
          <span className="grid gap-0.5">
            <span className="text-sm font-semibold">{field.label}</span>
            {field.help ? (
              <span className="text-[13px] leading-snug text-muted-foreground">{field.help}</span>
            ) : null}
          </span>
        </label>
      );
    case "select":
      return (
        <Labelled label={field.label} help={field.help}>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={field.label}>
            {field.options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={value === option.value}
                onClick={() => onChange(option.value)}
                className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors ${
                  value === option.value
                    ? "border-interactive bg-interactive/15 text-foreground"
                    : "border-structure/70 text-muted-foreground hover:border-interactive/60 hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Labelled>
      );
    case "tags":
      return (
        <Labelled label={field.label} help={field.help} htmlFor={id}>
          <TagsInput
            id={id}
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={onChange}
          />
        </Labelled>
      );
    case "paragraphs":
      return <ParagraphsInput field={field} value={value} onChange={onChange} />;
    case "image": {
      const image = (value ?? { src: "", alt: "" }) as { src: string; alt: string };
      return (
        <Labelled label={field.label} help={field.help}>
          <PhotoPicker src={image.src} onChange={(src) => onChange({ ...image, src })} />
          <input
            className={inputClass}
            value={image.alt}
            placeholder="Describe the photo, for people who can't see it"
            aria-label={`${field.label} description`}
            onChange={(event) => onChange({ ...image, alt: event.target.value })}
          />
        </Labelled>
      );
    }
    case "imageSrc":
      return (
        <Labelled label={field.label} help={field.help}>
          <PhotoPicker src={str(value)} onChange={onChange} />
        </Labelled>
      );
    case "list":
      return <ListInput field={field} value={value} onChange={onChange} />;
  }
}

/** Comma-separated words, kept as typed until the field loses focus. */
function TagsInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      id={id}
      className={inputClass}
      value={text ?? value.join(", ")}
      onFocus={() => setText(value.join(", "))}
      onChange={(event) => {
        setText(event.target.value);
        onChange(
          event.target.value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        );
      }}
      onBlur={() => setText(null)}
    />
  );
}

function ParagraphsInput({
  field,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: "paragraphs" }>;
  value: unknown;
  onChange: (next: string[]) => void;
}) {
  const paragraphs = Array.isArray(value) ? (value as string[]) : [];
  const set = (index: number, text: string) =>
    onChange(paragraphs.map((paragraph, i) => (i === index ? text : paragraph)));
  return (
    <Labelled label={field.label} help={field.help}>
      <div className="grid gap-2">
        {paragraphs.map((paragraph, index) => (
          <div key={index} className="flex items-start gap-1">
            <textarea
              className={`${inputClass} resize-y leading-relaxed`}
              rows={3}
              value={paragraph}
              aria-label={`${field.label} paragraph ${index + 1}`}
              onChange={(event) => set(index, event.target.value)}
            />
            <button
              type="button"
              className={iconButton}
              aria-label="Remove paragraph"
              onClick={() => onChange(paragraphs.filter((_, i) => i !== index))}
            >
              <X size={16} />
            </button>
          </div>
        ))}
        <AddButton label="Add paragraph" onClick={() => onChange([...paragraphs, ""])} />
      </div>
    </Labelled>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 border border-dashed border-interactive/60 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-interactive transition-colors hover:border-interactive hover:bg-interactive/10"
    >
      <Plus size={14} /> {label}
    </button>
  );
}

/** Photo with upload, replace and remove. */
function PhotoPicker({ src, onChange }: { src: string; onChange: (src: string) => void }) {
  const { canUpload, upload } = useContext(UploadContext);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const choose = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const [uploaded] = await upload([file]);
      if (uploaded) onChange(uploaded);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The upload didn't work.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-3">
        <div className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden border border-structure/70 bg-card">
          {src ? (
            <img src={imageUrl(src)} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={20} className="text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canUpload || busy}
            onClick={() => input.current?.click()}
            className="flex items-center gap-2 border border-interactive px-3 py-1.5 text-xs font-semibold uppercase text-interactive transition-colors hover:bg-interactive hover:text-background disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-interactive"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {busy ? "Uploading" : src ? "Replace" : "Upload"}
          </button>
          {src ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-2 py-1.5 text-xs font-semibold uppercase text-muted-foreground hover:text-destructive"
            >
              Remove
            </button>
          ) : null}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => void choose(event.target.files)}
        />
      </div>
      {!canUpload ? (
        <p className="text-[13px] text-muted-foreground">
          Uploading works once publishing is set up.
        </p>
      ) : null}
      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}

/** A list of items (steps, photos, products...): open one to edit it, move, copy or remove. */
function ListInput({
  field,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: "list" }>;
  value: unknown;
  onChange: (next: Value[]) => void;
}) {
  const items = Array.isArray(value) ? (value as Value[]) : [];
  const [open, setOpen] = useState<number | null>(null);
  const { canUpload, upload } = useContext(UploadContext);
  const bulkInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const move = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(index, 1);
    if (item) next.splice(target, 0, item);
    onChange(next);
    if (open === index) setOpen(target);
  };
  const copy = (index: number) => {
    const item = items[index];
    if (!item) return;
    const clone = structuredClone(item);
    if (typeof clone["id"] === "string") clone["id"] = `${clone["id"]}-copy`;
    const next = [...items];
    next.splice(index + 1, 0, clone);
    onChange(next);
    setOpen(index + 1);
  };
  const remove = (index: number) => {
    if (!window.confirm(`Remove this ${field.noun}?`)) return;
    onChange(items.filter((_, i) => i !== index));
    setOpen(null);
  };

  const bulk = async (files: FileList | null) => {
    if (!files?.length || !field.bulkPhotos) return;
    setBusy(true);
    setError("");
    try {
      const list = [...files];
      const sources = await upload(list);
      onChange([
        ...items,
        ...sources.map((src, i) =>
          field.bulkPhotos!(src, (list[i]?.name ?? "").replace(/\.[^.]+$/, ""), items.length + i),
        ),
      ]);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The upload didn't work.");
    } finally {
      setBusy(false);
      if (bulkInput.current) bulkInput.current.value = "";
    }
  };

  return (
    <Labelled label={`${field.label} (${items.length})`} help={field.help}>
      <ol className="grid gap-1.5">
        {items.map((item, index) => {
          const thumb = field.thumbnail?.(item);
          const isOpen = open === index;
          return (
            <li
              key={index}
              className={`border ${isOpen ? "border-interactive/70" : "border-structure/60"} bg-card/40`}
            >
              <div className="flex items-center gap-1 pr-1">
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  {field.thumbnail ? (
                    <span className="h-8 w-10 shrink-0 overflow-hidden bg-background">
                      {thumb ? (
                        <img src={imageUrl(thumb)} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </span>
                  ) : null}
                  <span className="truncate text-sm">
                    {field.title(item, index) || `${field.noun} ${index + 1}`}
                  </span>
                </button>
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  aria-label="Move up"
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                  aria-label="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => copy(index)}
                  aria-label={`Duplicate ${field.noun}`}
                >
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => remove(index)}
                  aria-label={`Remove ${field.noun}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              {isOpen ? (
                <div className="border-t border-structure/50 p-3.5">
                  <FieldsEditor
                    fields={field.fields}
                    value={item}
                    onChange={(next) => onChange(items.map((old, i) => (i === index ? next : old)))}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div className="grid gap-1.5 sm:grid-cols-2">
        <AddButton
          label={`Add ${field.noun}`}
          onClick={() => {
            onChange([...items, field.create()]);
            setOpen(items.length);
          }}
        />
        {field.bulkPhotos ? (
          <button
            type="button"
            disabled={!canUpload || busy}
            onClick={() => bulkInput.current?.click()}
            className="flex items-center justify-center gap-2 border border-dashed border-interactive/60 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-interactive transition-colors hover:border-interactive hover:bg-interactive/10 disabled:opacity-40"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {busy ? "Uploading" : "Upload photos"}
          </button>
        ) : null}
        <input
          ref={bulkInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => void bulk(event.target.files)}
        />
      </div>
      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
    </Labelled>
  );
}
