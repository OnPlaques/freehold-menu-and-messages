import { useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Navigation, Phone } from "lucide-react";
import { Eyebrow } from "@/components/cafe";
import { ConfirmDialog, type Question } from "@/components/confirm-dialog";
import { supabase } from "@/integrations/supabase/client";
import { orderSteps, placeLinks, riderQuery } from "@/lib/admin-data";
import { SAVE_FAILED } from "@/lib/staff-data";

const route = getRouteApi("/_authenticated/rider");

export function RiderPage() {
  const { user } = route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(riderQuery(user.id));
  const [status, setStatus] = useState("");
  const [question, setQuestion] = useState<Question | null>(null);
  const finish = useMutation({
    mutationFn: ({ id }: { id: string; number: number }) => orderSteps.finish(id),
    onSuccess: (_, { number }) => setStatus(`Order ${number} is delivered. Thank you.`),
    onError: (error) =>
      setStatus(
        error.message === "order changed"
          ? "That order is no longer yours. Please ask the cafe."
          : SAVE_FAILED,
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["rider"] }),
  });
  async function signOut() {
    await queryClient.cancelQueries({ queryKey: ["rider"] });
    queryClient.removeQueries({ queryKey: ["rider"] });
    await supabase.auth.signOut();
    navigate({ to: "/rider-login", replace: true });
  }
  return (
    <div className="container staff rider">
      <div className="staff-head">
        <div>
          <Eyebrow>{data ? data.name : "Freehold riders"}</Eyebrow>
          <h1>My deliveries</h1>
        </div>
        <button className="btn btn-outline" onClick={signOut}>
          <LogOut size={18} aria-hidden="true" /> Log out
        </button>
      </div>
      {isError && (
        <p className="notice" role="alert">
          Not updating right now. Please check your connection.
        </p>
      )}
      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
      {data === undefined && !isError && <p role="status">Loading your deliveries…</p>}
      {data === null && (
        <p className="notice">
          {user.email} is not set up as a rider. Ask the cafe to add this email, then open this page
          again.
        </p>
      )}
      {data?.deliveries.length === 0 && (
        <p className="staff-empty">No deliveries right now. New ones appear here by themselves.</p>
      )}
      {data && data.deliveries.length > 0 && (
        <ul className="staff-list">
          {data.deliveries.map((o) => {
            const links = placeLinks(o);
            return (
              <li key={o.id} className="staff-row order-card">
                <div>
                  <h2>Order {o.order_number}</h2>
                  <p>
                    <strong>{o.customer_name}</strong>
                    <br />
                    {[o.address, o.area].filter(Boolean).join(", ") || "Shared location"}
                    {o.distance_km !== null && ` · about ${o.distance_km} km`}
                    <br />
                    <a
                      className="text-link"
                      href={links.map}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {links.exact ? "See location" : "Find address"}
                    </a>
                  </p>
                  <ul className="order-lines">
                    {o.order_items.map((i) => (
                      <li key={i.id}>
                        {i.quantity} × {i.name}
                      </li>
                    ))}
                  </ul>
                  {o.instructions && <p>Note: {o.instructions}</p>}
                  <p>Already paid.</p>
                </div>
                <div className="staff-actions">
                  <a
                    className="btn"
                    href={links.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation size={18} aria-hidden="true" /> Directions
                  </a>
                  <a className="btn btn-outline" href={`tel:${o.customer_phone}`}>
                    <Phone size={18} aria-hidden="true" /> Call
                  </a>
                  <button
                    className="btn btn-outline"
                    disabled={finish.isPending}
                    onClick={() =>
                      setQuestion({
                        title: `Order ${o.order_number} delivered?`,
                        text: `${o.customer_name} has the food. The order then leaves your list.`,
                        yes: "Yes, delivered",
                        act: () => finish.mutate({ id: o.id, number: o.order_number }),
                      })
                    }
                  >
                    Mark delivered
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog question={question} onClose={() => setQuestion(null)} />
    </div>
  );
}
