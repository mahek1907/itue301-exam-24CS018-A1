# MediSlot Backend API

Express, MongoDB and Mongoose REST API for the MediSlot appointment booking app.

## Setup

```bash
cd backend
npm install
npm run dev
```

Configure `MONGODB_URI` (or `MONGO_URI`) and `JWT_SECRET` in the existing `.env` file. The API listens on port 5000 by default; health check: `GET http://localhost:5000/api/v1/health`.

Seed or update the three sample doctors (including one unavailable doctor) without creating duplicates:

```bash
npm run seed:doctor
```

Seeding creates three doctor login accounts and links each account to its doctor profile. On a fresh database the emails are `doctor.sharma@medislot.test`, `doctor.patel@medislot.test`, and `doctor.iyer@medislot.test`; the default password for newly created demo accounts is `Doctor@123`. Set `SEED_DOCTOR_PASSWORD` before seeding to set/rotate seeded accounts' passwords. `SEED_DOCTOR_EMAIL` can override the first account email. Existing linked account emails and passwords are preserved unless explicitly overridden. Passwords are hashed and never printed; do not use demo credentials in production.

## Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public; creates a patient only |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/doctors` | Public; cached for 60 seconds |
| GET | `/api/v1/doctors/me` | Doctor; returns the logged-in doctor's profile |
| PATCH | `/api/v1/doctors/me/availability` | Doctor; saves own availability and invalidates the doctor-list cache |
| PATCH | `/api/v1/doctors/:id` | Doctor; legacy own-profile update only |
| POST | `/api/v1/appointments` | Patient |
| GET | `/api/v1/appointments/my` | Patient |
| GET | `/api/v1/appointments/doctor` | Doctor; own appointments, patient details, and summary |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient; owner only |
| PATCH | `/api/v1/appointments/:id/status` | Doctor |

Protected routes require `Authorization: Bearer <token>`. JWTs expire after one hour. Public registration ignores any client-supplied role.

The doctor account is linked to the doctor profile by `Doctor.userId`; doctor appointments and availability are scoped to that linked profile. Legacy doctor accounts can be linked by the seed script without deleting existing patient or appointment records.

## Appointment rules

Appointment requests require `doctorId`, a future/current `date` formatted `YYYY-MM-DD`, and one of the eight 30-minute slots from `09:00` through `12:30`. `visitType` is `in-person` or `video` and defaults to `in-person`. Dates are stored at midnight UTC. The server calculates the fee from the doctor's consultation fee; video visits retain the existing 20% discount. A database index prevents simultaneous active bookings of the same doctor/date/slot, while cancelled appointments release the slot.

Status transitions are `booked` → `checked-in` → `in-consultation` → `completed`. Only the patient who owns a `booked` appointment can cancel it.

## Doctor-list cache response-time evidence

Run three cache misses and three cache hits in Postman; record each response time and calculate the averages. Toggle a doctor's availability between runs to verify invalidation. Do not enter estimates in this table.

| Request group | Request 1 | Request 2 | Request 3 | Average |
|---|---:|---:|---:|---:|
| `X-Cache: MISS` | TBD (Postman) | TBD (Postman) | TBD (Postman) | TBD |
| `X-Cache: HIT` | TBD (Postman) | TBD (Postman) | TBD (Postman) | TBD |

A cache HIT is expected to be faster because it avoids the MongoDB query, but confirm that against the actual Postman timings before drawing a conclusion.

## Event-driven reminders

After an appointment is saved, the API emits `appointment-booked` and returns without waiting for the simulated two-second SMS reminder. The reminder listener logs timestamped start and completion messages in the server console.

## Scaling to three backend instances

- Per-process `node-cache` gives each instance a different cache, so reads can be stale or inconsistent; use shared Redis for cached doctor lists and invalidation.
- An in-process `EventEmitter` reaches only listeners on the instance that handled the booking, and events are lost on process failure; use a durable distributed broker such as RabbitMQ or Kafka.
- Two instances can both pass a read-before-write slot check; protect booking atomically with the partial unique index on doctor/date/time slot (or a transaction/locking strategy).
- Redis and a message broker move shared state and work outside individual processes, supporting stateless instances behind the load balancer.

## Middleware and errors

- `requestLogger` logs method, path, status, and response time on the response `finish` event.
- `authGuard` verifies Bearer JWTs; `authorize` enforces roles.
- `validateAppointment` rejects invalid appointment input before database access.
- `errorHandlers` return JSON for unknown routes and map Mongoose validation, duplicate-key, and cast errors without returning stack traces.
