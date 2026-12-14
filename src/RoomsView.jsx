import {useEffect, useState} from 'react';
import DateInput from './DateInput.jsx';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((res) => {
        if (!res.ok) throw new Error('Lỗi tải phòng');
        return res.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(date)}`).then((res) => {
        if (!res.ok) throw new Error('Lỗi tải lịch');
        return res.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (cancelled) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch(() => {
        if (!cancelled) setError('Không thể tải thông tin phòng họp');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>
      <div className="filter-bar">
        <DateInput
          id="rooms-date"
          prefix="Ngày"
          value={date}
          ariaLabel="Ngày xem phòng họp"
          onChange={setDate}
        />
      </div>

      {error && (
        <p className="state-message state-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách phòng...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => Number(booking.roomId) === Number(room.id));
            return (
              <article key={room.id} className="info-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="card-slots">
                  {roomBookings.length > 0 ? (
                    roomBookings.map((booking) => (
                      <p key={booking.id} className="slot-line">
                        {booking.startTime}–{booking.endTime} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="slot-line">Còn trống cả ngày</p>
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
