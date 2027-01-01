"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import { Button } from "./Button";
import { PropertyImage } from "./PropertyImage";
import type { PropertyActionState } from "@lap/core";
import { LISTING_TYPE_VALUES, PROPERTY_TYPE_VALUES } from "@lap/core";
import type { MediaImage, MediaVideo } from "@lap/core";
import { cn } from "@lap/core";

type Action = (previous: PropertyActionState, form: FormData) => Promise<PropertyActionState>;

interface PropertyFormProps {
  action: Action;
  mode: "admin" | "landlord";
  submitLabel: string;
  initialValues?: Record<string, string>;
  initialImages?: MediaImage[];
  initialVideos?: MediaVideo[];
  /** Admin create form only: lets the admin publish straight away. */
  showPublishNow?: boolean;
}

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted outline-none focus:border-navy focus:ring-2 focus:ring-navy/20";

export function PropertyForm({
  action,
  mode,
  submitLabel,
  initialValues = {},
  initialImages = [],
  initialVideos = [],
  showPublishNow = false,
}: PropertyFormProps) {
  const [state, formAction, pending] = useActionState<PropertyActionState, FormData>(action, {});
  const [images, setImages] = useState<MediaImage[]>(initialImages);
  const [videos, setVideos] = useState<MediaVideo[]>(initialVideos);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const values = state.values ?? initialValues;
  const errors = state.fieldErrors ?? {};
  const attempt = state.attempt ?? 0;

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>, kind: "image" | "video") {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploadError(null);
    const added: { url: string; kind: string }[] = [];

    for (const [index, file] of files.entries()) {
      setUploading(`Uploading ${index + 1} of ${files.length}: ${file.name}`);
      const body = new FormData();
      body.append("file", file);

      try {
        const response = await fetch("/api/uploads", { method: "POST", body });
        const data = (await response.json()) as { url?: string; kind?: string; error?: string };
        if (!response.ok || !data.url) {
          setUploadError(data.error ?? `${file.name} could not be uploaded.`);
          break;
        }
        added.push({ url: data.url, kind: data.kind ?? kind });
      } catch {
        setUploadError("The upload failed. Check your connection and try again.");
        break;
      }
    }

    setUploading(null);

    const newImages = added.filter((item) => item.kind === "image").map((item) => ({ url: item.url, alt: "" }));
    const newVideos = added.filter((item) => item.kind === "video").map((item) => ({ url: item.url, title: "" }));
    if (newImages.length) setImages((current) => [...current, ...newImages]);
    if (newVideos.length) setVideos((current) => [...current, ...newVideos]);
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <form action={formAction} className="flex flex-col gap-8" noValidate>
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="videos" value={JSON.stringify(videos)} />

      {/* Remounting this fieldset refills the inputs with the echoed values after an error. */}
      <fieldset key={attempt} className="flex flex-col gap-8 border-0 p-0">
        <Section title="Property details">
          <Field id="title" label="Title" error={errors.title} className="sm:col-span-2">
            <input id="title" name="title" defaultValue={values.title} placeholder="e.g. Modern warehouse, Apapa Industrial" className={inputClass} />
          </Field>

          <Field id="type" label="Property type" error={errors.type}>
            <select id="type" name="type" defaultValue={values.type ?? ""} className={inputClass}>
              <option value="" disabled>Choose a type</option>
              {PROPERTY_TYPE_VALUES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </Field>

          <Field id="listing" label="Sale or lease" error={errors.listing}>
            <select id="listing" name="listing" defaultValue={values.listing ?? ""} className={inputClass}>
              <option value="" disabled>Choose</option>
              {LISTING_TYPE_VALUES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </Field>

          <Field id="location" label="Area" hint="Shown on listing cards, e.g. Apapa, Lagos" error={errors.location}>
            <input id="location" name="location" defaultValue={values.location} className={inputClass} />
          </Field>

          <Field id="address" label="Full address" hint="Shown on the property page" error={errors.address}>
            <input id="address" name="address" defaultValue={values.address} className={inputClass} />
          </Field>

          <Field id="description" label="Description" error={errors.description} className="sm:col-span-2">
            <textarea id="description" name="description" rows={6} defaultValue={values.description} className={cn(inputClass, "resize-y")} />
          </Field>
        </Section>

        <Section title="Price and size">
          <Field id="price" label="Price (₦)" hint="Whole naira, no decimals" error={errors.price}>
            <input id="price" name="price" inputMode="numeric" defaultValue={values.price} className={inputClass} />
          </Field>

          <Field id="priceSuffix" label="Pricing frequency (optional)" hint="e.g. / year" error={errors.priceSuffix}>
            <input id="priceSuffix" name="priceSuffix" defaultValue={values.priceSuffix} className={inputClass} />
          </Field>

          <Field id="sizeSqm" label="Size (sqm)" error={errors.sizeSqm}>
            <input id="sizeSqm" name="sizeSqm" inputMode="numeric" defaultValue={values.sizeSqm} className={inputClass} />
          </Field>

          <Field id="bedrooms" label="Bedrooms (optional)" error={errors.bedrooms}>
            <input id="bedrooms" name="bedrooms" inputMode="numeric" defaultValue={values.bedrooms} className={inputClass} />
          </Field>

          <Field id="bathrooms" label="Bathrooms (optional)" error={errors.bathrooms}>
            <input id="bathrooms" name="bathrooms" inputMode="numeric" defaultValue={values.bathrooms} className={inputClass} />
          </Field>

          <Field id="features" label="Amenities and facilities" hint="One per line" error={errors.features} className="sm:col-span-2">
            <textarea id="features" name="features" rows={4} defaultValue={values.features} className={cn(inputClass, "resize-y")} />
          </Field>
        </Section>

        <Section title="Ownership">
          <Field id="ownerName" label="Owner name" error={errors.ownerName}>
            <input id="ownerName" name="ownerName" defaultValue={values.ownerName} className={inputClass} />
          </Field>

          <Field id="ownerPhone" label="Owner phone (optional)" error={errors.ownerPhone}>
            <input id="ownerPhone" name="ownerPhone" type="tel" defaultValue={values.ownerPhone} className={inputClass} />
          </Field>
        </Section>

        {mode === "admin" && (
          <Section title="Publishing">
            <label className="flex items-center gap-3 text-[14px] text-ink sm:col-span-2">
              <input type="checkbox" name="featured" defaultChecked={values.featured === "on"} className="h-4 w-4 accent-navy" />
              Feature this property on the homepage listings
            </label>
            {showPublishNow && (
              <label className="flex items-center gap-3 text-[14px] text-ink sm:col-span-2">
                <input type="checkbox" name="publishNow" defaultChecked={values.publishNow === "on"} className="h-4 w-4 accent-navy" />
                Publish immediately (otherwise it stays unpublished until you publish it)
              </label>
            )}
          </Section>
        )}
      </fieldset>

      <Section title="Photos" hint={`The first photo is the cover. ${errors.images ?? ""}`.trim()}>
        <div className="sm:col-span-2 flex flex-col gap-4">
          <UploadButton accept="image/jpeg,image/png,image/webp" multiple label="Add photos" onChange={(event) => uploadFiles(event, "image")} disabled={Boolean(uploading)} />

          {images.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((image, index) => (
                <li key={image.url} className="flex flex-col gap-2 rounded-xl border border-line bg-white p-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                    <PropertyImage source={image.url} alt={`Photo ${index + 1}`} />
                    {index === 0 && (
                      <span className="absolute left-2 top-2 rounded bg-yellow px-2 py-0.5 text-[10px] font-bold text-ink">Cover</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <IconButton label="Move photo up" disabled={index === 0} onClick={() => moveImage(index, -1)}><ArrowUp className="h-4 w-4" /></IconButton>
                    <IconButton label="Move photo down" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)}><ArrowDown className="h-4 w-4" /></IconButton>
                    <IconButton label="Remove photo" onClick={() => setImages((current) => current.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section title="Videos" hint={errors.videos ?? "Optional. MP4 or WebM, up to 150 MB each."}>
        <div className="sm:col-span-2 flex flex-col gap-4">
          <UploadButton accept="video/mp4,video/webm" multiple label="Add videos" onChange={(event) => uploadFiles(event, "video")} disabled={Boolean(uploading)} />

          {videos.length > 0 && (
            <ul className="flex flex-col gap-3">
              {videos.map((video, index) => (
                <li key={video.url} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3 sm:flex-row sm:items-center">
                  <video src={video.url} controls preload="metadata" className="h-32 w-full rounded-lg bg-black object-contain sm:w-56" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <label className="text-[12px] font-bold text-ink" htmlFor={`video-title-${index}`}>Video title</label>
                    <input
                      id={`video-title-${index}`}
                      value={video.title}
                      onChange={(event) =>
                        setVideos((current) => current.map((item, i) => (i === index ? { ...item, title: event.target.value } : item)))
                      }
                      className={inputClass}
                      placeholder="e.g. Walkthrough"
                    />
                  </div>
                  <IconButton label="Remove video" onClick={() => setVideos((current) => current.filter((_, i) => i !== index))}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <div className="flex flex-col gap-3">
        <p role="status" aria-live="polite" className="min-h-5 text-[13px] text-red-600">
          {uploading ?? uploadError ?? state.error ?? ""}
        </p>
        <Button type="submit" size="lg" className="w-full sm:w-auto sm:self-start" disabled={pending || Boolean(uploading)}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 sm:p-7">
      <div>
        <h2 className="text-[18px] font-bold text-ink">{title}</h2>
        {hint && <p className="mt-1 text-[13px] text-body">{hint}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({ id, label, hint, error, className, children }: { id: string; label: string; hint?: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[12px] font-bold text-ink">{label}</label>
      {children}
      {hint && !error && <p className="text-[12px] text-muted">{hint}</p>}
      {error && <p className="text-[12px] text-red-600">{error}</p>}
    </div>
  );
}

function UploadButton({ accept, multiple, label, onChange, disabled }: { accept: string; multiple?: boolean; label: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void; disabled?: boolean }) {
  const id = `upload-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div>
      <input id={id} type="file" accept={accept} multiple={multiple} onChange={onChange} disabled={disabled} className="sr-only" />
      <label
        htmlFor={id}
        className={cn(
          "inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-navy px-4 text-[13px] font-bold text-navy hover:bg-navy hover:text-white focus-within:outline-2 focus-within:outline-navy",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <Upload aria-hidden="true" className="h-4 w-4" />
        {label}
      </label>
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
