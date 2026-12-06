export interface Service {
  service_id: string;
  category: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  is_negotiable: boolean;
  city: string;
  image_urls: string[] | null;
  business_name: string;
  average_rating: number;
  review_count: number;
}

export interface Recommendation extends Service {
  match_score: number;
  breakdown: {
    budget: number;
    location: number;
    rating: number;
    text: number;
  };
  within_budget: boolean;
  distance_km: number | null;
  reasons: string[];
}

export type EventType = "wedding" | "birthday" | "corporate" | "other";

export interface EventSummary {
  event_id: string;
  title: string;
  event_type: string;
  event_date: string;
  city: string;
  guest_count: number;
  total_budget: string;
  created_at?: string;
}

// GET /events adds spending, booking and checklist totals
export interface EventListItem extends EventSummary {
  spent: number;
  pending_bookings: number;
  confirmed_bookings: number;
  tasks_total: number;
  tasks_done: number;
}

export interface Task {
  task_id: string;
  event_id: string;
  title: string;
  due_date: string | null; // YYYY-MM-DD
  done: boolean;
  created_at: string;
}

export interface UpcomingTask {
  task_id: string;
  title: string;
  due_date: string | null;
  done: boolean;
  event_id: string;
  event_title: string;
  event_type: string;
  event_date: string;
}

export interface BudgetLine {
  booking_id: string;
  category: string;
  title: string;
  amount: string;
  status: string;
}

export interface ManualItem {
  item_id: string;
  category: string;
  amount: string;
  note: string | null;
}

export interface Budget {
  totalBudget: number;
  allocated: number;
  remainingBalance: number;
  pendingTotal: number;
  overBudget: boolean;
  confirmedBookings: BudgetLine[];
  pendingBookings: BudgetLine[];
  manualItems: ManualItem[];
}

export interface BookingSummary {
  booking_id: string;
  status: string;
  service_id: string;
  event_id: string;
}
export interface BookingDetail {
  booking_id: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  message: string | null;
  booking_date: string;
  agreed_price: number | null;
  event_id: string;
  event_title: string;
  event_type: string;
  event_date: string;
  event_city: string;
  guest_count: number;
  planner_name: string;
  service_id: string;
  service_title: string;
  category: string;
  price: number;
  business_name: string;
}

export interface Review {
  review_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_name: string;
}

export interface MyReview {
  service_id: string;
  rating: number;
  comment: string | null;
}

export interface NotificationItem {
  notification_id: string;
  type: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}