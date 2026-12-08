import React, { useState, useEffect } from "react";
import {
  Search,
  Star,
  Trash2,
  CheckCircle,
  XCircle,
  Flag,
  Loader2,
  MessageSquare,
  ThumbsUp,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface Review {
  id: number;
  movie_id: number;
  movie_title: string;
  user_id: number;
  email: string;
  full_name: string | null;
  avatar: string | null;
  rating: number;
  comment: string;
  status: "Approved" | "Pending" | "Rejected" | "Reported";
  helpful_count: number;
  created_at: string;
}

const AdminReviews: React.FC = () => {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterRating, setFilterRating] = useState<string>("all");
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await apiCall<{
        success: boolean;
        data: { reviews: any[] };
      }>(API_ENDPOINTS.REVIEWS);

      if (res.success && res.data?.reviews) {
        const mapped = res.data.reviews.map((r: any) => ({
          id: r.id,
          movie_id: r.movie_id,
          movie_title: r.movie_title || "Phim không xác định",
          user_id: r.user_id,
          email: r.email || r.user_email || "user@example.com",
          full_name: r.full_name || r.user_name || null,
          avatar: r.avatar || null,
          rating: Number(r.rating) || 5,
          comment: r.comment || "",
          status: (r.status || "Approved") as Review["status"],
          helpful_count: Number(r.helpful_count) || 0,
          created_at: r.created_at || new Date().toISOString(),
        }));
        setReviews(mapped);
      }
    } catch {
      toast({
        title: "Lỗi tải dữ liệu",
        description: "Không thể lấy danh sách đánh giá từ máy chủ",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (reviewId: number, status: string) => {
    try {
      setActionLoadingId(reviewId);
      const endpoint =
        status === "Approved"
          ? API_ENDPOINTS.REVIEW_APPROVE(reviewId)
          : status === "Rejected"
            ? API_ENDPOINTS.REVIEW_REJECT(reviewId)
            : API_ENDPOINTS.REVIEW_MODERATE(reviewId);
      const method = status === "Approved" || status === "Rejected" ? "PUT" : "PATCH";

      const res = await apiCall<{ success: boolean; message?: string }>(
        endpoint,
        {
          method,
          body: JSON.stringify({ status }),
        },
      );

      if (res.success) {
        toast({
          title: "Thành công",
          description: `Đã cập nhật trạng thái thành "${status}"`,
        });
        await fetchReviews();
      }
    } catch {
      toast({
        title: "Lỗi kiểm duyệt",
        description: "Không thể thay đổi trạng thái nhận xét này",
        variant: "destructive",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?")) return;

    try {
      setActionLoadingId(reviewId);
      const res = await apiCall<{ success: boolean; message?: string }>(
        API_ENDPOINTS.REVIEW_MODERATE(reviewId),
        {
          method: "DELETE",
        },
      );

      if (res.success) {
        toast({
          title: "Đã xóa",
          description: "Nhận xét đã được xóa khỏi hệ thống",
        });
        await fetchReviews();
      }
    } catch {
      toast({
        title: "Lỗi xóa đánh giá",
        description: "Không thể xóa nhận xét này",
        variant: "destructive",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    const matchSearch =
      r.movie_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.full_name &&
        r.full_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus =
      filterStatus === "all" ||
      r.status.toLowerCase() === filterStatus.toLowerCase();

    const matchRating =
      filterRating === "all" || r.rating === Number(filterRating);

    return matchSearch && matchStatus && matchRating;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <InternalStatusBadge status="success" label="Đã phê duyệt" dot />;
      case "Pending":
        return <InternalStatusBadge status="warning" label="Chờ kiểm duyệt" dot />;
      case "Rejected":
        return <InternalStatusBadge status="danger" label="Đã từ chối" />;
      case "Reported":
        return <InternalStatusBadge status="danger" label="Bị báo cáo" dot />;
      default:
        return <InternalStatusBadge status="neutral" label={status} />;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= rating
                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
                : "text-slate-700 fill-slate-800"
            }`}
          />
        ))}
        <span className="text-xs font-bold text-amber-300 ml-1.5 font-mono">
          {rating}.0
        </span>
      </div>
    );
  };

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("vi-VN");
  };

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : "0.0";

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center min-h-[400px] text-ops-text-muted space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-ops-accent-orange" />
        <p className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Đang tải danh sách đánh giá...
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto text-ops-text-primary">
      {/* Header */}
      <InternalPageHeader
        badge="Reputation & Sentiment OS"
        title="Kiểm Duyệt & Quản Lý Đánh Giá"
        description="Duyệt nhận xét phim, phản hồi trải nghiệm khán giả và xử lý báo cáo vi phạm nội dung"
      />

      {/* Stats Bento Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InternalStatCard
          label="Tổng Đánh Giá"
          value={reviews.length}
          subtext="Phản hồi từ khán giả toàn hệ thống"
          icon={MessageSquare}
          accent="brand"
        />
        <InternalStatCard
          label="Chờ Kiểm Duyệt"
          value={reviews.filter((r) => r.status === "Pending").length}
          subtext="Bình luận cần Admin duyệt"
          icon={Star}
          accent="warning"
        />
        <InternalStatCard
          label="Điểm Trung Bình"
          value={`${avgRating} / 5.0`}
          subtext="Chỉ số hài lòng khách hàng (CSAT)"
          icon={Star}
          accent="info"
        />
        <InternalStatCard
          label="Báo Cáo Vi Phạm"
          value={reviews.filter((r) => r.status === "Reported").length}
          subtext="Đánh giá bị khán giả gắn cờ"
          icon={Flag}
          accent="danger"
        />
      </div>

      {/* Filters & Table */}
      <InternalPanel flush>
        <div className="p-4 border-b border-ops-border-subtle">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-ops-text-primary flex items-center gap-2">
                <Filter className="w-4 h-4 text-ops-accent-orange" />
                Danh Sách Đánh Giá & Kiểm Duyệt
              </h2>
              <p className="text-xs text-ops-text-muted mt-0.5">
                Hiển thị {filteredReviews.length} trên tổng số {reviews.length} đánh giá
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ops-text-muted" />
                <Input
                  placeholder="Tìm phim, người dùng, nội dung..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-10 bg-ops-surface-dark border-ops-border-subtle text-ops-text-primary placeholder:text-ops-text-muted focus:border-ops-accent-orange text-xs"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-36 h-10 bg-ops-surface-dark border-ops-border-subtle text-ops-text-secondary text-xs">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent className="bg-ops-surface-dark border-ops-border-subtle text-ops-text-primary text-xs">
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="approved">Đã phê duyệt</SelectItem>
                  <SelectItem value="pending">Chờ duyệt</SelectItem>
                  <SelectItem value="rejected">Đã từ chối</SelectItem>
                  <SelectItem value="reported">Bị báo cáo</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger className="w-full sm:w-32 h-10 bg-ops-surface-dark border-ops-border-subtle text-ops-text-secondary text-xs">
                  <SelectValue placeholder="Đánh giá sao" />
                </SelectTrigger>
                <SelectContent className="bg-ops-surface-dark border-ops-border-subtle text-ops-text-primary text-xs">
                  <SelectItem value="all">Tất cả sao</SelectItem>
                  <SelectItem value="5">⭐⭐⭐⭐⭐ (5 sao)</SelectItem>
                  <SelectItem value="4">⭐⭐⭐⭐ (4 sao)</SelectItem>
                  <SelectItem value="3">⭐⭐⭐ (3 sao)</SelectItem>
                  <SelectItem value="2">⭐⭐ (2 sao)</SelectItem>
                  <SelectItem value="1">⭐ (1 sao)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-ops-border-subtle bg-ops-surface-card/60 hover:bg-transparent">
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold py-3.5 pl-5">
                  Người Dùng
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Phim
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Xếp Hạng
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold min-w-[240px]">
                  Nội Dung Nhận Xét
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold text-center">
                  Hữu Ích
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Trạng Thái
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Thời Gian
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold text-right pr-5">
                  Thao Tác
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReviews.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center text-ops-text-muted py-16"
                  >
                    <MessageSquare className="w-10 h-10 mx-auto text-ops-border-strong opacity-40 mb-2" />
                    Không tìm thấy đánh giá nào phù hợp với bộ lọc
                  </TableCell>
                </TableRow>
              ) : (
                filteredReviews.map((review) => {
                  const displayName = review.full_name || review.email;
                  return (
                    <TableRow
                      key={review.id}
                      className="border-b border-ops-border-subtle hover:bg-ops-surface-hover/50 transition-colors"
                    >
                      <TableCell className="pl-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 border border-ops-border-subtle">
                            <AvatarImage src={review.avatar || undefined} />
                            <AvatarFallback className="bg-ops-accent-orange/20 text-ops-accent-orange font-bold text-xs">
                              {displayName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="font-semibold text-ops-text-primary text-sm block">
                              {displayName}
                            </span>
                            <span className="text-xs text-ops-text-muted block truncate max-w-[160px] font-mono">
                              {review.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold text-ops-text-primary text-sm">
                        {review.movie_title || "Phim không xác định"}
                      </TableCell>
                      <TableCell>{renderStars(review.rating)}</TableCell>
                      <TableCell>
                        <p className="text-xs text-ops-text-secondary line-clamp-2 max-w-md leading-relaxed">
                          "{review.comment}"
                        </p>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono text-ops-text-secondary bg-ops-surface-dark px-2 py-0.5 rounded-md border border-ops-border-subtle">
                          <ThumbsUp className="w-3 h-3 text-ops-accent-teal" />
                          {review.helpful_count || 0}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(review.status)}</TableCell>
                      <TableCell className="text-xs font-mono text-ops-text-muted">
                        {formatDateTime(review.created_at)}
                      </TableCell>
                      <TableCell className="text-right pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {review.status !== "Approved" && (
                            <button
                              onClick={() => handleUpdateStatus(review.id, "Approved")}
                              disabled={actionLoadingId === review.id}
                              className="w-8 h-8 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 inline-flex items-center justify-center transition-all cursor-pointer"
                              title="Duyệt bài viết"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {review.status !== "Rejected" && (
                            <button
                              onClick={() => handleUpdateStatus(review.id, "Rejected")}
                              disabled={actionLoadingId === review.id}
                              className="w-8 h-8 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 border border-amber-500/20 inline-flex items-center justify-center transition-all cursor-pointer"
                              title="Từ chối bài viết"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteReview(review.id)}
                            disabled={actionLoadingId === review.id}
                            className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 inline-flex items-center justify-center transition-all cursor-pointer"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </InternalPanel>
    </div>
  );
};

export default AdminReviews;
