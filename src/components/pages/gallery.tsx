import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Intro, FoodPhoto, CategoryNav } from "@/components/cafe";

const galleryPhotos = [
  { image: "kienyeji" as const, title: "Chicken with ugali" },
  { image: "chapati" as const, title: "Chapati" },
  { image: "mukimo" as const, title: "Chicken with mukimo" },
  { image: "plainChicken" as const, title: "½ Chicken Plain" },
];
export function GalleryPage({ category = "All" }: { category?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const active = index === null ? undefined : galleryPhotos[index];
  return (
    <div className="container">
      <Intro
        label="A taste of Freehold"
        title="Good moments, in the making."
        description="Chicken, ugali, chapati and mukimo. A little inspiration for your next meal."
      />
      <div className="page-content">
        <CategoryNav category={category} to="/gallery" gallery />
        {["All", "Food"].includes(category) ? (
          <div className="gallery-grid">
            {galleryPhotos.map((p, i) => (
              <button
                className="gallery-button"
                key={p.image}
                onClick={() => setIndex(i)}
                aria-label={`View ${p.title}`}
              >
                <FoodPhoto image={p.image} alt={p.title} />
                <span>{p.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="notice">
            <p>
              {category === "Space"
                ? "Photographs of our space are on the way. Until then, come and see it for yourself."
                : "Photographs from our events are on the way. Planning a gathering of your own?"}
            </p>
            <Link to={category === "Space" ? "/reserve" : "/events"} className="text-link">
              {category === "Space" ? "Reserve a table" : "Ask about an event"}{" "}
              <ArrowRight size={14} />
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
              if (e.key === "ArrowRight") setIndex((index + 1) % galleryPhotos.length);
              if (e.key === "ArrowLeft")
                setIndex((index + galleryPhotos.length - 1) % galleryPhotos.length);
            }}
          >
            <DialogTitle>{active?.title}</DialogTitle>
            <DialogDescription>Use the arrows to browse or Escape to close.</DialogDescription>
            {active && (
              <FoodPhoto image={active.image} alt={active.title} className="gallery-lightbox-image" />
            )}
            <div className="flex justify-between">
              <button
                className="btn btn-outline"
                aria-label="Previous image"
                onClick={() =>
                  index !== null &&
                  setIndex((index + galleryPhotos.length - 1) % galleryPhotos.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="btn btn-outline"
                aria-label="Next image"
                onClick={() => index !== null && setIndex((index + 1) % galleryPhotos.length)}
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
