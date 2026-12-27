import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { LocateFixed, X } from "lucide-react";
import {
  deliveryAreas,
  deliveryFee,
  deliveryLocationUrl,
  distanceFromCafeKm,
  type DeliveryDetails,
  type DeliveryRates,
} from "../../content/delivery";

export function DeliveryLocation({
  details,
  rates,
  onChange,
}: {
  details: DeliveryDetails;
  rates: DeliveryRates;
  onChange: Dispatch<SetStateAction<DeliveryDetails>>;
}) {
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current += 1;
    },
    [],
  );
  const matches = deliveryAreas.filter((area) =>
    area.toLowerCase().includes(details.area.trim().toLowerCase()),
  );

  const km = details.location ? distanceFromCafeKm(details.location) : null;
  const fee = km === null ? null : deliveryFee(km, rates);

  function shareLocation() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError(
        "Location sharing is unavailable in this browser. Type your area and address instead.",
      );
      return;
    }
    const current = ++request.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request.current !== current) return;
        setLocating(false);
        onChange((latest) => ({
          ...latest,
          location: { latitude: coords.latitude, longitude: coords.longitude },
        }));
      },
      (error) => {
        if (request.current !== current) return;
        setLocating(false);
        setLocationError(
          error.code === 1
            ? "Location permission was declined. Allow location in your browser settings, or type your area and address."
            : "We could not get your location. Try again, or type your area and address.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  return (
    <div className="delivery-location">
      <div className="delivery-head">
        <h3>Deliver to</h3>
        <button type="button" className="delivery-gps" disabled={locating} onClick={shareLocation}>
          <LocateFixed size={14} aria-hidden="true" />
          {locating ? "Locating…" : "Use my location"}
        </button>
      </div>
      {details.location && km !== null && (
        <div className="delivery-pin" role="status">
          <span>
            Location added · about {km.toFixed(1)} km
            {fee !== null && ` · fee about KSh ${fee}`}
          </span>
          <a href={deliveryLocationUrl(details.location)} target="_blank" rel="noreferrer">
            View map
          </a>
          <button
            type="button"
            aria-label="Remove location"
            onClick={() => onChange({ ...details, location: null })}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
      {locationError && (
        <p className="error-text" role="alert">
          {locationError}
        </p>
      )}
      <label>
        Area
        <input
          name="area"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="next"
          maxLength={80}
          placeholder="Start typing, e.g. London"
          value={details.area}
          required={!details.location}
          onChange={(e) => {
            onChange({ ...details, area: e.target.value });
            setSearching(true);
          }}
          onFocus={() => setSearching(true)}
          onKeyDown={(e) => {
            // Enter picks the area; it must not send the order.
            if (e.key !== "Enter") return;
            e.preventDefault();
            setSearching(false);
            e.currentTarget.form?.querySelector<HTMLInputElement>('[name="address"]')?.focus();
          }}
        />
      </label>
      {searching && matches.length > 0 && (
        <div className="delivery-areas" role="group" aria-label="Suggested areas">
          {matches.map((area) => (
            <button
              key={area}
              type="button"
              aria-pressed={details.area === area}
              onClick={() => {
                onChange({ ...details, area });
                setSearching(false);
              }}
            >
              {area}
            </button>
          ))}
        </div>
      )}
      <label>
        Street, building or landmark
        <input
          name="address"
          maxLength={200}
          placeholder="e.g. opposite the stage"
          autoComplete="street-address"
          required={!details.location}
          value={details.address}
          onChange={(e) => onChange({ ...details, address: e.target.value })}
        />
      </label>
      <p className="delivery-note">
        Around Nakuru, as far as Mogotio and Gilgil.{" "}
        {rates.baseFee === null || rates.perKm === null
          ? "The cafe will confirm the delivery fee."
          : "Use your location to see the fee now; otherwise the cafe will confirm it."}
      </p>
    </div>
  );
}
