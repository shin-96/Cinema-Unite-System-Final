/**
 * API Configuration
 */

// Base API URL
// Accept both:
// - VITE_API_URL=http://localhost:8000
// - VITE_API_URL=http://localhost:8000/api
const rawApiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
export const API_BASE_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },

  // Settings
  SETTINGS: "/settings",

  // Tickets
  TICKETS: {
    GET_BY_CODE: (code: string) => `/tickets/code/${code}`,
    GET_BY_BOOKING: (bookingId: string) => `/tickets/booking/${bookingId}`,
    SCAN_HISTORY: "/tickets/scan-history",
    CHECK: "/tickets/check",
    APPROVE_ENTRY: "/tickets/approve-entry",
    MARK_AS_USED: (id: string) => `/tickets/${id}/use`,
    REFUND: (id: string) => `/tickets/${id}/refund`,
    SEND_EMAIL: (id: string) => `/tickets/${id}/send-email`,
  },

  // Concessions
  CONCESSIONS: {
    LIST: "/concessions",
    AVAILABLE: "/concessions/available",
    DETAIL: (id: string) => `/concessions/${id}`,
    CREATE: "/concessions",
    UPDATE: (id: string) => `/concessions/${id}`,
    DELETE: (id: string) => `/concessions/${id}`,
  },

  // Movies
  MOVIES: {
    ALL: "/movies",
    LIST: "/movies",
    BY_ID: (id: string | number) => `/movies/${id}`,
    DETAIL: (id: string | number) => `/movies/${id}`,
    SHOWTIMES: (id: string | number) => `/movies/${id}/showtimes`,
    REVIEWS: (id: string | number) => `/movies/${id}/reviews`,
  },

  // Cinemas
  CINEMAS: {
    ALL: "/cinemas",
    LIST: "/cinemas",
    BY_ID: (id: string | number) => `/cinemas/${id}`,
    DETAIL: (id: string | number) => `/cinemas/${id}`,
    HALLS: (id: string | number) => `/cinemas/${id}/halls`,
    SHOWTIMES: (id: string | number) => `/cinemas/${id}/showtimes`,
  },

  // Bookings
  BOOKINGS: {
    LIST: "/bookings",
    DETAIL: (id: string | number) => `/bookings/${id}`,
    CREATE: "/bookings",
    UPDATE: (id: string | number) => `/bookings/${id}`,
    CONFIRM: (id: string | number) => `/bookings/${id}/confirm`,
    CANCEL: (id: string | number) => `/bookings/${id}/cancel`,
    USER_BOOKINGS: (userId: string | number) => `/bookings/user/${userId}`,
    SHOWTIME_BOOKINGS: (showtimeId: string | number) =>
      `/bookings/showtime/${showtimeId}`,
    USER_AND_SHOWTIME_BOOKING: (userId: string | number, showtimeId: string | number) =>
      `/bookings/user/showtime/${userId}/${showtimeId}`,
  },

  // Customers (POS - Khách Vãng Lai)
  CUSTOMERS: {
    LOOKUP_OR_CREATE: "/customers/lookup-or-create",
    BY_PHONE: (phone: string) => `/customers/by-phone?phone=${phone}`,
    DETAIL: (id: string | number) => `/customers/${id}`,
    BOOKING_HISTORY: (id: string | number) => `/customers/${id}/bookings`,
    STATS: "/customers/stats",
  },

  // Transactions
  TRANSACTIONS: {
    CREATE: "/transactions",
    MOMO: "/transactions/momo",
    VNPAY: "/transactions/vnpay",
    VNPAY_SIMULATE: "/transactions/vnpay/simulate",
    SEPAY: "/transactions/sepay",
    SEPAY_SIMULATE: "/transactions/sepay/simulate",
    VISA: "/transactions/visa",
    MOMO_VERIFY: "/transactions/momo/verify",
    VNPAY_VERIFY: "/transactions/vnpay/verify",
    BY_BOOKING: (bookingId: string | number) => `/transactions/booking/${bookingId}`,
    USER_HISTORY: (userId: string | number) => `/transactions/user/${userId}`,
  },

  // Showtimes
  SHOWTIMES: {
    ALL: "/showtimes",
    LIST: "/showtimes",
    BY_ID: (id: string | number) => `/showtimes/${id}`,
    DETAIL: (id: string | number) => `/showtimes/${id}`,
    SEATS: (id: string | number) => `/showtimes/${id}/seats`,
    SEAT_MAP: (id: string | number) => `/showtimes/${id}/seats`,
  },
};

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: "YOUR_AUTH_TOKEN_HERE",
  USER: "galaxy_cinema_user",
  BOOKING_STATE: "galaxy_cinema_booking",
};
