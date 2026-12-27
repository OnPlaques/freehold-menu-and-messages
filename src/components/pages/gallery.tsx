import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Intro, FoodPhoto, CategoryNav } from "@/components/cafe";

type GalleryPhoto = { title: string } & (
  { image: "kienyeji" | "chapati" | "mukimo" | "plainChicken" } | { src: string }
);
const galleryPhotos: GalleryPhoto[] = [
  { src: "/photos/our-kitchen.webp", title: "Our kitchen" },
  { image: "kienyeji", title: "Chicken with ugali" },
  { image: "chapati", title: "Chapati" },
  { image: "mukimo", title: "Chicken with mukimo" },
  { image: "plainChicken", title: "½ Chicken Plain" },
];
function Photo({ photo, className }: { photo: GalleryPhoto; className?: string }) {
  if ("image" in photo)
    return <FoodPhoto image={photo.image} alt={photo.title} className={className ?? ""} />;
  return (
    <img
      className={className ?? "gallery-own-photo"}
      src={photo.src}
      srcSet="/photos/our-kitchen-small.webp 480w, /photos/our-kitchen.webp 1200w"
      sizes="(max-width: 767px) 100vw, 600px"
      loading="lazy"
      decoding="async"
      alt={photo.title}
      width={1200}
      height={900}
    />
  );
}
export function GalleryPage({ category = "All" }: { category?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const photos =
    category === "Space"
      ? galleryPhotos.filter((p) => "src" in p)
      : category === "Food"
        ? galleryPhotos.filter((p) => "image" in p)
        : galleryPhotos;
  const active = index === null ? undefined : photos[index];
  return (
    <div className="container">
      <Intro
        label="A taste of Freehold"
        title="Good moments, in the making."
        description="Chicken, ugali, chapati and mukimo. A little inspiration for your next meal."
      />
      <div className="page-content">
        <CategoryNav category={category} to="/gallery" gallery />
        {["All", "Food", "Space"].includes(category) ? (
          <div className="gallery-grid">
            {photos.map((p, i) => (
              <button
                className="gallery-button"
                key={p.title}
                onClick={() => setIndex(i)}
                aria-label={`View ${p.title}`}
              >
                <Photo photo={p} />
                <span>{p.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="notice">
            <p>Photographs from our events are on the way. Planning a gathering of your own?</p>
            <Link to="/events" className="text-link">
              Ask about an event <ArrowRight size={14} />
            </Link>
          </div>
        )}
        <Dialog
          open={index !== null}
          onOpenChange={(open) => {
            if (!open) setIndex(null);
          }}
        >
          <DialogContent
            className="max-w-3xl"
            onKeyDown={(e) => {
              if (index === null) return;
              if (e.key === "ArrowRight") setIndex((index + 1) % photos.length);
              if (e.key === "ArrowLeft") setIndex((index + photos.length - 1) % photos.length);
            }}
          >
            <DialogTitle>{active?.title}</DialogTitle>
            <DialogDescription>Use the arrows to browse or Escape to close.</DialogDescription>
            {active && <Photo photo={active} className="gallery-lightbox-image" />}
            <div className="flex justify-between">
              <button
                className="btn btn-outline"
                aria-label="Previous image"
                onClick={() =>
                  index !== null && setIndex((index + photos.length - 1) % photos.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="btn btn-outline"
                aria-label="Next image"
                onClick={() => index !== null && setIndex((index + 1) % photos.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
