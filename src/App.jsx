import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const TABS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [bookingPrefill, setBookingPrefill] = useState(null);

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId, date, timestamp: Date.now()});
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="top-nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
        {activeTab === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
