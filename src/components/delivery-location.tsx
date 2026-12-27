import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { MapPin } from "lucide-react";
import {
  deliveryAreas,
  deliveryFee,
  deliveryLocationUrl,
  distanceFromCafeKm,
  type DeliveryDetails,
} from "../../content/delivery";

export function DeliveryLocation({
  details,
  onChange,
}: {
  details: DeliveryDetails;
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
  const fee = km === null ? null : deliveryFee(km);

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
    <div className="delivery-location form-stack">
      <p className="dietary">
        We deliver around Nakuru, as far as Mogotio and Gilgil. Share your location or enter your
        area and address. The cafe confirms coverage and fees.
      </p>
      <button type="button" className="btn btn-outline" disabled={locating} onClick={shareLocation}>
        <MapPin size={18} /> {locating ? "Getting your location…" : "Share my location"}
      </button>
      <p className="dietary">
        Your browser will ask permission. Your location is included only when you send the order to
        WhatsApp.
      </p>
      {details.location && (
        <div className="delivery-location-result" role="status">
          <span>Location added to your order.</span>
          {km !== null && (
            <span>
              About {km.toFixed(1)} km from the cafe (straight line).
              {fee !== null && ` Estimated delivery fee: KSh ${fee}.`}
            </span>
          )}
          <a href={deliveryLocationUrl(details.location)} target="_blank" rel="noreferrer">
            Check location on map
          </a>
          <button
            type="button"
            className="text-link"
            onClick={() => onChange({ ...details, location: null })}
          >
            Remove location
          </button>
        </div>
      )}
      {locationError && (
        <p className="error-text" role="alert">
          {locationError}
        </p>
      )}
      <label>
        Delivery area
        <input
          name="area"
          autoComplete="off"
          placeholder="Type an area, e.g. London"
          value={details.area}
          required={!details.location}
          onChange={(e) => {
            onChange({ ...details, area: e.target.value });
            setSearching(true);
          }}
          onFocus={() => setSearching(true)}
        />
      </label>
      {searching && (
        <div className="delivery-area-results" role="region" aria-label="Matching delivery areas">
          {matches.length ? (
            matches.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => {
                  onChange({ ...details, area });
                  setSearching(false);
                }}
              >
                {area}
              </button>
            ))
          ) : (
            <p className="dietary">
              No listed area matches. You can still enter your address; the cafe will confirm it.
            </p>
          )}
          <button type="button" className="text-link" onClick={() => setSearching(false)}>
            Close suggestions
          </button>
        </div>
      )}
      <label>
        Delivery address
        <input
          name="address"
          placeholder="Building, street or nearby landmark"
          autoComplete="street-address"
          required={!details.location}
          value={details.address}
          onChange={(e) => onChange({ ...details, address: e.target.value })}
        />
      </label>
    </div>
  );
}
