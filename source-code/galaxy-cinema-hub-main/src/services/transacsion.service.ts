import {
    apiClient,
    ApiResponse,
} from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-config";

export interface TransactionDetailResponse {
    id: string;
    booking_code: string;
    user_id: number;
    showtime_id: number;
    status: "Pending" | "Paid" | "Cancelled" | "Refunded";
    total_price: number;
    created_at: string;

    // Showtime details
    movie_id: number;
    movie_title: string;
    movie_poster?: string;
    movie_duration: number;
    movie_age_rating?: string;
    showtime_date: string;
    showtime_start_time: string;
    cinema_name: string;
    hall_name: string;

    // Seats
    seats: Array<{
        id: number;
        seat_code: string;
        row_number: string;
        seat_number: number;
        seat_type: string;
        price: number;
    }>;

    // Concessions (optional)
    concessions?: Array<{
        id: number;
        name: string;
        quantity: number;
        price: number;
        subtotal: number;
    }>;

    // Payment info
    payment_method?: string;
    payment_status?: string;
}

export interface PaymentRequest {
    booking_id: number;
}

export interface SepayPaymentInfo {
    mode: string;
    is_test_mode: boolean;
    gateway: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    bin: string;
    amount: number;
    content: string;
    qr_data: string;
    transaction_code: string;
}

export class TransactionService {
    static async getTransactionDetails(bookingId: string): Promise<ApiResponse<TransactionDetailResponse>> {
        return apiClient.get<TransactionDetailResponse>(API_ENDPOINTS.TRANSACTIONS.BY_BOOKING(bookingId));
    }

    static async momoPayment(
        data: PaymentRequest
    ): Promise<ApiResponse<{ pay_url?: string; qr_code_url?: string }>> {
        return apiClient.post<{ pay_url?: string; qr_code_url?: string }>(
            API_ENDPOINTS.TRANSACTIONS.MOMO,
            data
        );
    }

    static async vnpayPayment(data: PaymentRequest): Promise<ApiResponse<{ pay_url: string; sandbox_mode?: boolean }>> {
        return apiClient.post<{ pay_url: string; sandbox_mode?: boolean }>(API_ENDPOINTS.TRANSACTIONS.VNPAY, data);
    }

    static async simulateVNPay(
        bookingId: number,
        outcome: "success" | "failed",
    ): Promise<ApiResponse<{ booking_id: number; status: "Success" | "Failed"; simulated: boolean }>> {
        return apiClient.post(API_ENDPOINTS.TRANSACTIONS.VNPAY_SIMULATE, {
            booking_id: bookingId,
            outcome,
        });
    }

    static async visaPayment(data: PaymentRequest): Promise<ApiResponse<{ pay_url: string }>> {
        return apiClient.post<{ pay_url: string }>(API_ENDPOINTS.TRANSACTIONS.VISA, data);
    }

    static async sepayPayment(
        data: PaymentRequest
    ): Promise<ApiResponse<{ sepay: SepayPaymentInfo; sandbox_mode?: boolean; sepay_configured?: boolean }>> {
        return apiClient.post<{ sepay: SepayPaymentInfo; sandbox_mode?: boolean; sepay_configured?: boolean }>(
            API_ENDPOINTS.TRANSACTIONS.SEPAY,
            data
        );
    }

    static async simulateSepay(
        bookingId: number,
        outcome: "success" | "failed",
    ): Promise<ApiResponse<{ booking_id: number; status: "Success" | "Failed"; simulated: boolean }>> {
        return apiClient.post(API_ENDPOINTS.TRANSACTIONS.SEPAY_SIMULATE, {
            booking_id: bookingId,
            outcome,
        });
    }
}
