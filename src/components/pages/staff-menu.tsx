import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { DishPhoto } from "@/components/cafe";
import { ConfirmDialog, type Question } from "@/components/confirm-dialog";
import { Loading } from "@/components/pages/staff-orders";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  removeDish,
  saveDish,
  setDishAvailable,
  staffMenuQuery,
  type StaffDish,
} from "@/lib/admin-data";
import { SAVE_FAILED } from "@/lib/staff-data";
import { categories } from "../../../content/business";
import { priceLabel } from "../../../content/rules";

const kinds = categories.filter((c) => c !== "All");

export function MenuPanel({ onStatus }: { onStatus: (s: string) => void }) {
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(staffMenuQuery);
  const [editing, setEditing] = useState<StaffDish | "new" | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const refresh = () => {
    // The public pages in this browser show the change at once too.
    queryClient.invalidateQueries({ queryKey: ["shop"] });
    return queryClient.invalidateQueries({ queryKey: ["staff", "menu"] });
  };
  const change = useMutation({
    mutationFn: ({ act }: { act: () => Promise<unknown>; done: string }) => act(),
    onSuccess: (_, { done }) => {
      onStatus(done);
      return refresh();
    },
    onError: () => onStatus(SAVE_FAILED),
  });
  if (!data) return <Loading failed={isError} what="Menu" />;
  return (
    <>
      <div className="staff-head">
        <p>Customers see changes within a minute.</p>
        <button className="btn" onClick={() => setEditing("new")}>
          <Plus size={18} aria-hidden="true" /> Add dish
        </button>
      </div>
      {kinds.map((kind) => (
        <section key={kind} aria-labelledby={`menu-${kind}`}>
          <h2 id={`menu-${kind}`}>{kind}</h2>
          <ul className="staff-list">
            {data
              .filter((d) => d.category === kind)
              .map((d) => (
                <li key={d.id} className="staff-row">
                  <div className="dish-line">
                    {d.photo && (
                      <DishPhoto
                        sizes="64px"
                        item={{
                          id: d.id,
                          name: d.name,
                          description: d.description,
                          category: d.category,
                          price: d.price,
                          dietary: d.dietary,
                          spice: d.spice,
                          ...d.photo,
                        }}
                      />
                    )}
                    <div>
                      <h3>{d.name}</h3>
                      <p>
                        <strong>{priceLabel(d.price)}</strong>
                        {!d.is_available && <span className="staff-tag">Not available</span>}
                      </p>
                    </div>
                  </div>
                  <div className="staff-actions">
                    <button
                      className="btn btn-outline"
                      disabled={change.isPending}
                      aria-label={`${d.is_available ? "Set as sold out" : "Set as available"}: ${d.name}`}
                      onClick={() =>
                        change.mutate({
                          act: () => setDishAvailable(d.id, !d.is_available),
                          done: `${d.name} is ${d.is_available ? "not available" : "available"} now.`,
                        })
                      }
                    >
                      {d.is_available ? "Sold out" : "Available again"}
                    </button>
                    <button
                      className="btn btn-outline"
                      aria-label={`Edit ${d.name}`}
                      onClick={() => setEditing(d)}
                    >
                      <Pencil size={16} aria-hidden="true" /> Edit
                    </button>
                    <button
                      className="btn btn-outline"
                      disabled={change.isPending}
                      aria-label={`Remove ${d.name}`}
                      onClick={() =>
                        setQuestion({
                          title: `Remove ${d.name}?`,
                          text: "It leaves the menu for good. Past orders keep it. To hide it for a while, use Sold out instead.",
                          yes: "Remove dish",
                          act: () =>
                            change.mutate({
                              act: () => removeDish(d),
                              done: `${d.name} is removed.`,
                            }),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <ConfirmDialog question={question} onClose={() => setQuestion(null)} />
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="booking-dialog">
          <DialogTitle>{editing === "new" ? "Add a dish" : "Edit dish"}</DialogTitle>
          <DialogDescription>Customers see this on the menu.</DialogDescription>
          {editing && (
            <DishForm
              dish={editing === "new" ? null : editing}
              onSaved={(name) => {
                setEditing(null);
                onStatus(`${name} is saved.`);
                return refresh();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function DishForm({
  dish,
  onSaved,
}: {
  dish: StaffDish | null;
  onSaved: (name: string) => Promise<unknown>;
}) {
  const [category, setCategory] = useState(dish?.category ?? "Chicken");
  const [photo, setPhoto] = useState<File | "keep" | "remove">("keep");
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!(photo instanceof File)) return setPreview("");
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  const save = useMutation({
    mutationFn: saveDish,
    onSuccess: (_, input) => onSaved(input.fields.name),
  });
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name)).trim();
    save.mutate({
      dish,
      photo,
      fields: {
        name: text("name"),
        description: text("description"),
        category,
        price: Number(form.get("price")),
        dietary: text("dietary"),
        spice: text("spice"),
        is_available: form.get("available") === "on",
      },
    });
  };
  const shown = preview
    ? { photoUrl: preview }
    : photo === "keep" && dish?.photo
      ? dish.photo
      : null;
  return (
    <form className="booking-form" onSubmit={submit}>
      <label>
        Dish name
        <input
          name="name"
          required
          maxLength={80}
          pattern=".*\S.*"
          defaultValue={dish?.name ?? ""}
        />
      </label>
      <label>
        Price (KSh)
        <input
          name="price"
          type="number"
          inputMode="numeric"
          min={1}
          max={100000}
          required
          defaultValue={dish?.price ?? ""}
        />
      </label>
      <fieldset>
        <legend>Section</legend>
        <div className="choice-wrap">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              className="choice-chip"
              aria-pressed={category === k}
              onClick={() => setCategory(k)}
            >
              {k}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Description
        <input name="description" maxLength={300} defaultValue={dish?.description ?? ""} />
      </label>
      <label>
        Ingredients and dietary notes
        <input
          name="dietary"
          maxLength={200}
          defaultValue={dish?.dietary ?? "Ingredients awaiting confirmation"}
        />
      </label>
      <label>
        Spice level
        <input name="spice" maxLength={80} defaultValue={dish?.spice ?? "To be confirmed"} />
      </label>
      <label>
        Photo (optional)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPhoto(file);
          }}
        />
      </label>
      {shown && (
        <div className="staff-photo dish-preview">
          <DishPhoto
            sizes="200px"
            item={{
              id: "preview",
              name: "The photo customers will see",
              description: "",
              category,
              price: null,
              dietary: "",
              spice: "",
              ...shown,
            }}
          />
          <button type="button" className="text-link" onClick={() => setPhoto("remove")}>
            Remove photo
          </button>
        </div>
      )}
      <label className="staff-check">
        <input name="available" type="checkbox" defaultChecked={dish?.is_available ?? true} />
        Available to order
      </label>
      {save.isError && (
        <p role="alert" className="error-text">
          {SAVE_FAILED}
        </p>
      )}
      <button className="btn" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save dish"}
      </button>
    </form>
  );
}
