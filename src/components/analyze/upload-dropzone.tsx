"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ImageUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/constants";

interface UploadDropzoneProps {
  file: File | null;
  onFileSelected: (file: File) => void;
  onClear: () => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as never)) {
    return "Only PNG, JPG, JPEG, or WebP images are supported.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image is too large. Max size is 8MB.";
  }
  return null;
}

export function UploadDropzone({
  file,
  onFileSelected,
  onClear,
  onError,
  disabled,
}: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (selected: File) => {
      const validationError = validateFile(selected);
      if (validationError) {
        onError(validationError);
        return;
      }
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(selected);
      });
      onFileSelected(selected);
    },
    [onFileSelected, onError]
  );

  function handleClear() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
    onClear();
  }

  if (file && previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-lg border">
        <Image
          src={previewUrl}
          alt="Chat screenshot preview"
          width={800}
          height={600}
          unoptimized
          className="max-h-80 w-full object-contain bg-muted/30"
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="absolute right-2 top-2"
          onClick={handleClear}
          disabled={disabled}
          aria-label="Remove screenshot"
        >
          <X className="h-4 w-4" />
        </Button>
        <p className="border-t bg-background px-3 py-2 text-xs text-muted-foreground">
          {file.name} · {(file.size / 1024 / 1024).toFixed(1)}MB
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-10 text-center transition-colors",
        dragging
          ? "border-primary bg-primary/5"
          : "border-input hover:border-primary/50 hover:bg-muted/40",
        disabled && "pointer-events-none opacity-50"
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) handleFile(dropped);
      }}
    >
      <ImageUp className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm font-medium">
        Drag &amp; drop a screenshot, or click to browse
      </p>
      <p className="text-xs text-muted-foreground">PNG, JPG, or WebP · max 8MB</p>
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) handleFile(selected);
        }}
      />
    </button>
  );
}
