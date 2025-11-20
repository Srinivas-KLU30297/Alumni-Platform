import EventCard from './EventCard';

export default function EventList({ events, onEventClick }) {
  return (
    <div className="space-y-6">
      {events.map((event, index) => (
        <EventCard
          key={event.id}
          event={event}
          onClick={() => onEventClick(event)}
        />
      ))}
    </div>
  );
}
