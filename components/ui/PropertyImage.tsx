import { cn } from "@/data/lib/utils";

interface PropertyImageProps {
  /** CSS background-image value or an image URL. */
  source: string;
  alt: string;
  className?: string;
}

/**
 * Renders either a local/remote image URL or a CSS background image.
 */
export function PropertyImage({ source, alt, className }: PropertyImageProps) {
  const isUrl = source.startsWith("http") || source.startsWith("/");

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("relative h-full w-full bg-cover bg-center", className)}
      style={isUrl ? { backgroundImage: `url(${source})` } : { backgroundImage: source }}
    />
  );
}
