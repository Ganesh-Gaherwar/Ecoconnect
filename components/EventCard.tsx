import Avatar from "./Avatar";
import Link from "next/link";
import { fmt, isLive, isToday } from "../lib/events";
import EventActions from "./EventActions";

type E = {
  id: string;
  title: string;
  type: string;
  starts_at: string;
  ends_at: string | null;
  place: string;
  capacity: number;
  bring: string | null;
  cancelled: boolean;
};

export default function EventCard({
  e,
  joined,
  ngo,
}: {
  e: E;
  joined: number;
  ngo?: { id: string; name: string; logo_url?: string | null } | null;
}) {
  const live = isLive(e);
  const today = live && !e.cancelled && isToday(e.starts_at);
  const when = fmt(e.starts_at);
  return (
    <div className="mb-3 rounded-xl border p-4">
      {ngo && (
        <Link href={`/ngos/${ngo.id}`} className="mb-3 flex items-center gap-3">
          <Avatar name={ngo.name} url={ngo.logo_url} />
          <b className="hover:underline">
            {ngo.name} <span className="text-green-700">✔</span>
          </b>
        </Link>
      )}
            <h3 className="text-lg font-semibold">
        <Link href={`/events/${e.id}`} className="hover:underline">
          {e.title}
        </Link>
      </h3>
      <div className="mt-1 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-gray-200 px-2 py-0.5 text-gray-800">{e.type}</span>
        {today && (
          <span className="rounded-full bg-amber-600 px-2 py-0.5 text-white">Happening today</span>
        )}
        {e.cancelled && (
          <span className="rounded-full bg-red-700 px-2 py-0.5 text-white">Cancelled</span>
        )}
        {!e.cancelled && !live && (
          <span className="rounded-full bg-gray-200 px-2 py-0.5 text-gray-800">✔ Completed</span>
        )}
      </div>
      <p className="mt-2 text-sm">
        📅 {when}
        <br />
        📍 {e.place}
        {e.bring && (
          <>
            <br />
            🎒 Bring: {e.bring}
          </>
        )}
      </p>
      <p className="mt-2 text-sm text-gray-600">
        {!live && !e.cancelled
          ? `${joined} volunteers took part`
          : `${joined} of ${e.capacity} spots filled`}
      </p>
      {live && !e.cancelled ? (
        <EventActions
          eventId={e.id}
          title={e.title}
          when={when}
          place={e.place}
          full={joined >= e.capacity}
        />
      ) : (
        <button disabled className="mt-3 rounded border px-4 py-2 opacity-60">
          {e.cancelled ? "Event cancelled" : "Event completed"}
        </button>
      )}
    </div>
  );
}