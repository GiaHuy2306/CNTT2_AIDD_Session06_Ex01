import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    const owner = url.searchParams.get('owner');

    if (date) {
      const rows = db
        .prepare(
          `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
                  b.start_time AS startTime, b.end_time AS endTime, b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           WHERE b.date = ? AND b.status != 'cancelled'
           ORDER BY b.start_time ASC`,
        )
        .all(date);
      return send(response, 200, rows);
    }

    if (owner) {
      const rows = db
        .prepare(
          `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
                  b.start_time AS startTime, b.end_time AS endTime, b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           WHERE b.owner = ?
           ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
        )
        .all(owner);
      return send(response, 200, rows);
    }

    const rows = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title, b.date,
                b.start_time AS startTime, b.end_time AS endTime, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all();
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = body;
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const numericRoomId = Number(roomId);

    if (!numericRoomId || !cleanOwner || !cleanTitle || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 400, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?",
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime, 'booked');
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
