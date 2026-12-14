import {useEffect, useState} from 'react';
import {formatDateVi} from './utils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = () => {
    setLoading(true);
    setError('');
    fetch('/api/bookings?owner=Nam')
      .then((res) => {
        if (!res.ok) throw new Error('Lỗi tải lịch');
        return res.json();
      })
      .then(setBookings)
      .catch(() => setError('Không thể tải danh sách lịch đã đặt'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!confirmTarget) return;
    const targetId = confirmTarget.id;
    setCancellingId(targetId);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${targetId}/cancel`, {method: 'PATCH'});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể hủy lịch');
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === targetId ? {...item, status: 'cancelled'} : item)),
      );
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message || 'Không thể hủy lịch');
      setConfirmTarget(null);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {error && (
        <p className="state-message state-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải lịch của bạn...</p>
      ) : bookings.length === 0 ? (
        <p className="state-message">Bạn chưa có lịch đặt nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="info-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVi(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="card-status-row">
                  <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setConfirmTarget(booking)}
                      disabled={cancellingId === booking.id}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-dialog-title">
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmTarget.title}</strong> ({confirmTarget.roomName},{' '}
              {formatDateVi(confirmTarget.date)} · {confirmTarget.startTime}–{confirmTarget.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmTarget(null)}
                disabled={cancellingId !== null}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirmCancel}
                disabled={cancellingId !== null}
              >
                {cancellingId !== null ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
