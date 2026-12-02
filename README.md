# EventHive API

RESTful backend API for event management and ticket booking built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL**.

- **Live Deployment URL:** `https://event-hive-drab.vercel.app/`
- **Interview Video:** `https://drive.google.com/file/d/147cmDXwCq6riSwk7laMWH3AVE4zSaM97/view?usp=drive_link`

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express
- **Language:** TypeScript
- **Database:** PostgreSQL (`pg`)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt` password hashing, Role-Based Access Control (`attendee`, `organizer`)

---

## Features

- **Authentication & Authorization:** JWT-based authentication (`Authorization: Bearer <token>` or `Authorization: <token>`) with `attendee` and `organizer` roles.
- **Events Management:** Create events, search events (`?search=`), get event details with joined organizer info, update events with dynamic parameterized SQL and seat recalculation against confirmed bookings, and delete events without confirmed bookings.
- **Ticket Booking & Cancellation:** Atomic PostgreSQL transactions (`BEGIN` / `FOR UPDATE` / `COMMIT` / `ROLLBACK`) for booking seats, listing user bookings, and cancelling bookings with seat restoration.

---

## Project Structure

| Path | Description |
| :--- | :--- |
| `src/config/db.ts` | PostgreSQL connection pool configuration (`pg`) |
| `src/config/index.ts` | Centralized and validated environment variable loader |
| `src/config/initDB.ts` | Quries for creating tables in database |
| `src/middleware/auth.middleware.ts` | JWT token verification and `req.user` attachment |
| `src/middleware/error.middleware.ts` | Custom `AppError` class and global Express error handler |
| `src/middleware/role.middleware.ts` | Role-based access guard (`attendee`, `organizer`) |
| `src/modules/auth/` | User registration and login (`routes`, `controller`, `services`, `repository`, `interface`) |
| `src/modules/events/` | Event CRUD, search, organizer join, and seat/ownership rules (`routes`, `controller`, `services`, `repository`, `interface`) |
| `src/modules/bookings/` | Transactional ticket booking, booking history, and cancellation (`routes`, `controller`, `services`, `repository`, `interface`) |
| `src/types/express.d.ts` | Global TypeScript augmentation adding `user` to Express `Request` |
| `src/utils/idValidator.ts` | Positive integer validation helper for IDs and numeric inputs |
| `src/utils/jwtHelpers.ts` | Sign access token, extract token and jwt payload |
| `src/utils/passwordHelpers.ts` | Password hashing and hash comparison utilities |
| `src/app.ts` | Express app setup, global middlewares, and `/api/v1` route mounting |
| `src/server.ts` | Server entry point listening on configured `PORT` |
---

##  Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/bhupotikumar/event-hive.git
cd event-hive
npm install
```

### 2. Configure Environment Variables
```
Create a .env in root and copy .env.example to .env and update the values for your local or production environment
```

### 3. Prepare PostgreSQL Database
```
Create a PostgreSQL database matching DATABASE_URL and run the SQL schema to create the users, events, and bookings tables:
```

### 4. Run the Application
```
// Development mode
npm run dev
```
```
//Build TypeScript and run production server
npm run build
npm start
```
---

## API Endpoints

### Authentication Module

#### 1. User Registration
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:** `role` is optional and defaults to `attendee`.
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
#### 2. User Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
---

### Events Module

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** `organizer` role only.
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
#### 4. Get All Events (With Optional Search Query)
- **Endpoint:** `GET /api/v1/events` (or `GET /api/v1/events?search=TypeScript`)
- **Access:** Public

#### 5. Get Single Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public

#### 6. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.
- **Request Body:**
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```

#### 7. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
---

### Bookings Module

#### 8. Book Event Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```

#### 9. Get User Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)


#### 10. Cancel Booking
- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
---