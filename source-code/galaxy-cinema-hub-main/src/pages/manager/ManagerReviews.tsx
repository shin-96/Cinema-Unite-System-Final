import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  Trash2,
  CheckCircle,
  XCircle,
  Flag,
  MessageSquare,
  RefreshCw,
  ThumbsUp,
  Film,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { useAuth } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalTable,
  InternalTableHeader,
  InternalTableRow,
  InternalTableCell,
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
  created_at: string;
  status: "Approved" | "Pending" | "Rejected" | "Reported";
  helpful_count?: number;
}

const getInitials = (name: string, email: string) => {
  const src = name || email || "?";
  return src
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const ManagerReviews: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRating, setFilterRating] = useState("all");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterRating !== "all") params.append("rating", filterRating);

      const response = await apiCall<{
        success: boolean;
        data: { reviews: Review[] };
      }>(
        `${API_ENDPOINTS.REVIEWS}${params.toString() ? `?${params.toString()}` : ""}`,
      );

      if (response.success && response.data) {
        setReviews(response.data.reviews || []);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({
        title: "❌ Lỗi",
        description: "Không thể tải danh sách đánh giá",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterRating, toast]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const filteredReviews = reviews.filter((review) => {
    const displayName = review.full_name || review.email;
    const matchesSearch =
      (review.movie_title?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      filterStatus === "all" ||
      review.status.toLowerCase() === filterStatus.toLowerCase();
    const matchesRating =
      filterRating === "all" || review.rating.toString() === filterRating;
    return matchesSearch && matchesStatus && matchesRating;
  });

  const handleUpdateStatus = async (reviewId: number, status: "Approved" | "Rejected") => {
    try {
      setActionLoadingId(reviewId);
      const endpoint =
        status === "Approved"
          ? API_ENDPOINTS.REVIEW_APPROVE(reviewId)
          : API_ENDPOINTS.REVIEW_REJECT(reviewId);
      const res = await apiCall<{ success: boolean; message?: string }>(
        endpoint,
        { method: "PUT" },
      );
      if (res.success) {
        toast({
          title: "Thành công",
          description: `Đã cập nhật trạng thái thành "${status === "Approved" ? "Đã duyệt" : "Từ chối"}"`,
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

  const handleDelete = async (id: number, movieTitle: string) => {
    if (!confirm("Bạn có chắc muốn xóa đánh giá này khỏi hệ thống?")) return;
    try {
      setActionLoadingId(id);
      await apiCall(API_ENDPOINTS.REVIEW_DETAIL(id), { method: "DELETE" });
      await fetchReviews();
      toast({
        title: "✅ Đã xóa đánh giá",
        description: `Đã xóa đánh giá cho phim "${movieTitle}"`,
      });
    } catch {
      toast({
        title: "❌ Lỗi",
        description: "Không thể xóa đánh giá",
        variant: "destructive",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "w-3.5 h-3.5",
            star <= rating
              ? "fill-[#F8C45A] text-[#F8C45A]"
              : "text-[#2B3C56]",
          )}
        />
      ))}
    </div>
  );

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString("vi-VN");

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6 text-[#F6F8FC]">
      {/* Header */}
      <InternalPageHeader
        badge="PHẢN HỒI KHÁCH HÀNG"
        title="Quản Lý Đánh Giá Phim"
        subtitle="Kiểm duyệt bình luận, đánh giá sao và giải quyết phản hồi từ khán giả"
        actions={
          <button
            onClick={() => void fetchReviews()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#152238] hover:bg-[#1A2941] text-[#B2BED0] hover:text-[#F6F8FC] border border-[#2B3C56] text-xs font-semibold transition-all shadow-sm"
          >
            <RefreshCw
              className={cn(
                "w-3.5 h-3.5 text-[#FF9A45]",
                loading && "animate-spin",
              )}
            />
            <span>Làm mới phản hồi</span>
          </button>
        }
      />

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng Đánh Giá"
          value={`${reviews.length} lượt`}
          subtext="Toàn bộ cụm rạp"
          icon={<MessageSquare className="w-5 h-5 text-[#64A5FF]" />}
        />

        <InternalStatCard
          label="Chờ Duyệt"
          value={`${reviews.filter((r) => r.status === "Pending").length} mục`}
          subtext="Cần xử lý kiểm duyệt"
          icon={<Sparkles className="w-5 h-5 text-[#F8C45A]" />}
        />

        <InternalStatCard
          label="Điểm Trung Bình"
          value={`${avgRating} ⭐`}
          subtext="Chất lượng phim rạp"
          icon={<Star className="w-5 h-5 text-[#FF9A45]" />}
        />

        <InternalStatCard
          label="Bị Báo Cáo"
          value={`${reviews.filter((r) => r.status === "Reported").length} mục`}
          subtext="Nội dung vi phạm"
          icon={<Flag className="w-5 h-5 text-[#FF7084]" />}
        />
      </div>

      {/* Filter toolbar */}
      <InternalPanel className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <input
            placeholder="Tìm theo nội dung, người dùng, phim..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-3.5 pr-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45]"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-9 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] w-full sm:w-40 [&>option]:bg-[#101B2D]"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="approved">Đã duyệt</option>
          <option value="pending">Chờ duyệt</option>
          <option value="rejected">Từ chối</option>
          <option value="reported">Báo cáo</option>
        </select>

        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="h-9 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] w-full sm:w-36 [&>option]:bg-[#101B2D]"
        >
          <option value="all">Tất cả số sao</option>
          <option value="5">⭐⭐⭐⭐⭐ (5 sao)</option>
          <option value="4">⭐⭐⭐⭐ (4 sao)</option>
          <option value="3">⭐⭐⭐ (3 sao)</option>
          <option value="2">⭐⭐ (2 sao)</option>
          <option value="1">⭐ (1 sao)</option>
        </select>

        {(searchQuery || filterStatus !== "all" || filterRating !== "all") && (
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterStatus("all");
              setFilterRating("all");
            }}
            className="px-3 h-9 rounded-xl text-xs text-[#8795AA] hover:text-[#FF9A45] hover:bg-[#152238] transition-colors border border-transparent hover:border-[#2B3C56]"
          >
            Đặt lại
          </button>
        )}
      </InternalPanel>

      {/* Reviews Table */}
      <InternalPanel className="p-0 overflow-hidden">
        <InternalTable>
          <InternalTableHeader
            columns={[
              { label: "Người Dùng", className: "w-44" },
              { label: "Phim", className: "w-40" },
              { label: "Đánh Giá", className: "w-28" },
              { label: "Nội Dung Nhận Xét" },
              { label: "Hữu Ích", align: "center", className: "w-24" },
              { label: "Trạng Thái", align: "center", className: "w-32" },
              { label: "Thời Gian", className: "w-36" },
              { label: "Thao Tác", align: "right", className: "w-28" },
            ]}
          />
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-16 text-[#8795AA]">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#FF9A45] mb-2" />
                  Đang tải đánh giá từ khán giả...
                </td>
              </tr>
            ) : filteredReviews.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-16 text-[#8795AA]">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-[#2B3C56]" />
                  Không có đánh giá nào phù hợp
                </td>
              </tr>
            ) : (
              filteredReviews.map((review) => {
                const displayName = review.full_name || review.email;
                return (
                  <InternalTableRow key={review.id}>
                    <InternalTableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#FF9A45]/15 border border-[#FF9A45]/30 flex items-center justify-center font-bold text-xs text-[#FF9A45] shrink-0">
                          {review.avatar ? (
                            <img
                              src={review.avatar}
                              alt={displayName}
                              className="w-full h-full rounded-lg object-cover"
                            />
                          ) : (
                            getInitials(review.full_name || "", review.email)
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[#F6F8FC] truncate max-w-[130px] text-xs">
                            {displayName}
                          </div>
                          <div className="text-[10px] font-mono text-[#8795AA] truncate max-w-[130px]">
                            {review.email}
                          </div>
                        </div>
                      </div>
                    </InternalTableCell>

                    <InternalTableCell className="font-semibold text-[#F6F8FC] text-xs">
                      <div className="flex items-center gap-1.5 truncate max-w-[150px]">
                        <Film className="w-3.5 h-3.5 text-[#FF9A45] shrink-0" />
                        <span className="truncate">{review.movie_title}</span>
                      </div>
                    </InternalTableCell>

                    <InternalTableCell>
                      {renderStars(review.rating)}
                    </InternalTableCell>

                    <InternalTableCell>
                      <p className="text-xs text-[#B2BED0] line-clamp-2 max-w-md leading-relaxed">
                        "{review.comment}"
                      </p>
                    </InternalTableCell>

                    <InternalTableCell align="center">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono text-[#8795AA] bg-[#152238] px-2 py-0.5 rounded-md border border-[#2B3C56]">
                        <ThumbsUp className="w-3 h-3 text-[#45D99A]" />
                        {review.helpful_count || 0}
                      </span>
                    </InternalTableCell>

                    <InternalTableCell align="center">
                      <InternalStatusBadge
                        status={
                          review.status === "Approved"
                            ? "approved"
                            : review.status === "Pending"
                              ? "pending"
                              : "rejected"
                        }
                        label={
                          review.status === "Approved"
                            ? "Đã duyệt"
                            : review.status === "Pending"
                              ? "Chờ duyệt"
                              : review.status === "Rejected"
                                ? "Từ chối"
                                : "Báo cáo"
                        }
                      />
                    </InternalTableCell>

                    <InternalTableCell className="text-[11px] font-mono text-[#8795AA] whitespace-nowrap">
                      {formatDateTime(review.created_at)}
                    </InternalTableCell>

                    <InternalTableCell align="right">
                      <div className="flex items-center justify-end gap-1.5">
                        {review.status !== "Approved" && (
                          <button
                            onClick={() => handleUpdateStatus(review.id, "Approved")}
                            disabled={actionLoadingId === review.id}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#45D99A]/15 hover:bg-[#45D99A]/25 text-[#45D99A] border border-[#45D99A]/30 transition-all cursor-pointer"
                            title="Duyệt bài đánh giá"
                            aria-label="Duyệt bài đánh giá"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {review.status !== "Rejected" && (
                          <button
                            onClick={() => handleUpdateStatus(review.id, "Rejected")}
                            disabled={actionLoadingId === review.id}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#FF7084]/15 hover:bg-[#FF7084]/25 text-[#FF7084] border border-[#FF7084]/30 transition-all cursor-pointer"
                            title="Từ chối đánh giá"
                            aria-label="Từ chối đánh giá"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleDelete(review.id, review.movie_title || "")
                          }
                          disabled={actionLoadingId === review.id}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#FF7084]/20 text-[#8795AA] hover:text-[#FF7084] border border-[#2B3C56] hover:border-[#FF7084]/30 transition-all cursor-pointer"
                          title="Xóa bình luận này"
                          aria-label="Xóa bình luận"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </InternalTableCell>
                  </InternalTableRow>
                );
              })
            )}
          </tbody>
        </InternalTable>
      </InternalPanel>
    </div>
  );
};

export default ManagerReviews;
