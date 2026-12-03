import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tripsApi, type Trip } from "../api/trips";
import { daysBetween, todayIsoDate, trackEvent } from "../analytics/pendo";
import { TripList } from "../components/TripList";

/** The signed-in user's trips. */
export function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    tripsApi
      .list()
      .then(setTrips)
      .catch((e: Error) => setError(e.message));
  }, []);

  const removeTrip = async (trip: Trip) => {
    try {
      setError(null);
      await tripsApi.remove(trip.id);
      setTrips((current) => current.filter((t) => t.id !== trip.id));
      // The trip is deleted. The Remove click fires even when the delete fails.
      trackEvent("trip_removed", {
        tripId: trip.id,
        destination: trip.destination,
        startDate: trip.startDate,
        daysUntilStart: daysBetween(todayIsoDate(), trip.startDate),
        travelers: trip.travelers,
        remainingTripCount: trips.filter((t) => t.id !== trip.id).length,
      });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <section aria-labelledby="trips-heading">
      <div className="section-header">
        <h2 id="trips-heading">Your trips</h2>
        <Link className="button" to="/trips/new">
          Plan a trip
        </Link>
      </div>
      <TripList trips={trips} onRemove={removeTrip} />
      {error && <p className="error">{error}</p>}
    </section>
  );
}
