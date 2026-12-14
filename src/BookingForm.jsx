import {useEffect, useState} from 'react';
import DateInput from './DateInput.jsx';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(prefill ? {roomId: prefill.roomId, date: prefill.date} : {}),
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {
        setIsError(true);
        setMessage('Không thể tải danh sách phòng họp');
      });
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      roomId: prefill.roomId || prev.roomId,
      date: prefill.date || prev.date,
    }));
    setMessage('');
    setIsError(false);
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Đặt phòng thất bại');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Đặt phòng</h1>
      <form className="booking-card" onSubmit={submit}>
        <label className="form-field">
          <span className="form-label">Phòng</span>
          <select className="form-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span className="form-label">Nội dung</span>
          <input className="form-control" placeholder="Nhập nội dung cuộc họp" {...field('title')} />
        </label>
        <div className="form-field">
          <label className="form-label" htmlFor="booking-date">
            Ngày
          </label>
          <DateInput
            id="booking-date"
            className="form-control-date"
            value={form.date}
            ariaLabel="Ngày"
            onChange={(date) => setForm({...form, date})}
          />
        </div>
        <div className="form-row">
          <label className="form-field">
            <span className="form-label">Từ</span>
            <input className="form-control" type="time" {...field('startTime')} />
          </label>
          <label className="form-field">
            <span className="form-label">Đến</span>
            <input className="form-control" type="time" {...field('endTime')} />
          </label>
        </div>
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>
        {message && (
          <p className={`form-message ${isError ? 'form-message-error' : 'form-message-success'}`} role="status">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
