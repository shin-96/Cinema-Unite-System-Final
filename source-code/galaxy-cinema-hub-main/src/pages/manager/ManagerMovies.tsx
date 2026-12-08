import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  Search,
  Edit,
  Eye,
  Loader2,
  Film,
  Calendar,
  Clock,
  Star,
  Trash2,
  FileUp,
  Upload,
  RefreshCw,
  X,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import * as XLSX from "xlsx";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CinematicImage } from "@/components/cinematic/CinematicImage";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface Genre {
  id: number;
  name: string;
}

interface Movie {
  id: number;
  title: string;
  duration: number;
  age_rating: string;
  origin: string;
  poster_url: string | null;
  trailer_url: string | null;
  description: string | null;
  release_date: string;
  status: string;
  director?: string | null;
  cast?: string | null;
  genres?: Genre[] | string;
  genre_ids?: string;
  rating?: number;
}

const emptyForm = {
  title: "",
  duration: "",
  age_rating: "P",
  origin: "Vietnam",
  poster_url: "",
  trailer_url: "",
  description: "",
  release_date: "",
  status: "Coming Soon",
  director: "",
  cast: "",
  genre_ids: [] as number[],
};

const ManagerMovies: React.FC = () => {
  const { toast } = useToast();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [formData, setFormData] = useState({ ...emptyForm });

  // File upload & import state
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);

  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { movies: Movie[] };
      }>(API_ENDPOINTS.MOVIES);
      if (response.success && response.data?.movies) {
        setMovies(response.data.movies);
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tải danh sách phim",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchGenres = useCallback(async () => {
    try {
      const response = await apiCall<{
        success: boolean;
        data: { genres: Genre[] };
      }>(API_ENDPOINTS.GENRES);
      if (response.success && response.data?.genres) {
        setGenres(response.data.genres);
      }
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchMovies();
    fetchGenres();
  }, [fetchMovies, fetchGenres]);

  // Filters
  const filteredMovies = movies.filter((m) => {
    const matchSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Age rating badges
  const getAgeRatingColor = (rating: string) => {
    const map: Record<string, string> = {
      P: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
      K: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
      T13: "bg-amber-500/15 border-amber-500/30 text-amber-400",
      T16: "bg-orange-500/15 border-orange-500/30 text-orange-400",
      T18: "bg-rose-500/15 border-rose-500/30 text-rose-400",
      C: "bg-slate-700/40 border-slate-600 text-slate-300",
    };
    return map[rating] || "bg-slate-700/40 border-slate-600 text-slate-300";
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Now Showing":
        return <InternalStatusBadge status="success" label="Đang chiếu" dot />;
      case "Coming Soon":
        return <InternalStatusBadge status="info" label="Sắp chiếu" dot />;
      case "Ended":
        return <InternalStatusBadge status="neutral" label="Đã kết thúc" />;
      default:
        return <InternalStatusBadge status="neutral" label={status} />;
    }
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setPosterFile(null);
  };

  const isHttpUrl = (value: string): boolean => /^https?:\/\//i.test(value.trim());

  const uploadPosterFile = async (file: File, movieId: number): Promise<string | null> => {
    if (!file || !movieId || movieId <= 0) return null;
    try {
      setUploadingPoster(true);
      const fd = new FormData();
      fd.append("poster", file);
      const response = await fetch(API_ENDPOINTS.MOVIE_UPLOAD_POSTER(movieId), {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: fd,
      });
      const result = await response.json();
      if (result.success && result.data?.poster_url) {
        let url = result.data.poster_url;
        if (url.startsWith("/")) url = url.substring(1);
        return url;
      }
      throw new Error(result.message || "Upload failed");
    } catch (error) {
      toast({
        title: "Lỗi upload poster",
        description: error instanceof Error ? error.message : "Không thể upload ảnh",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingPoster(false);
    }
  };

  const uploadPosterFromUrl = async (imageUrl: string, movieId: number): Promise<string | null> => {
    if (!movieId || movieId <= 0) return null;
    try {
      setUploadingPoster(true);
      const response = await fetch(API_ENDPOINTS.MOVIE_UPLOAD_POSTER_FROM_URL(movieId), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ image_url: imageUrl }),
      });
      const result = await response.json();
      if (result.success && result.data?.poster_url) {
        let url = result.data.poster_url;
        if (url.startsWith("/")) url = url.substring(1);
        return url;
      }
      throw new Error(result.message || "Upload poster từ URL thất bại");
    } catch (error) {
      toast({
        title: "Lỗi upload poster URL",
        description: error instanceof Error ? error.message : "Không thể upload ảnh từ URL",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleDelete = async (movieId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa phim này khỏi kho dữ liệu rạp?")) return;
    try {
      setLoading(true);
      await apiCall(API_ENDPOINTS.MOVIE_DETAIL(movieId), { method: "DELETE" });
      toast({
        title: "✅ Đã xóa phim",
        description: "Phim đã được xóa khỏi hệ thống",
      });
      await fetchMovies();
    } catch (error: unknown) {
      toast({
        title: "❌ Lỗi",
        description: error instanceof Error ? error.message : "Không thể xóa phim",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setImporting(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[];

      const mappedData = jsonData.map((row) => ({
        title: row["Tên phim"] || "",
        duration: row["Thời lượng (phút)"] || 0,
        age_rating: row["Phân loại (P/K/T13/T16/T18/C)"] || "P",
        origin: row["Nguồn gốc (Vietnam/International)"] === "International" ? "International" : "Vietnam",
        status: row["Trạng thái (Now Showing/Coming Soon/Ended)"] || "Coming Soon",
        director: row["Đạo diễn"] || "",
        cast: row["Diễn viên"] || "",
        release_date: row["Ngày phát hành (YYYY-MM-DD)"] || "",
        description: row["Tóm tắt phim"] || "",
        trailer_url: row["Link Trailer (URL)"] || "",
        poster_url: row["Link Poster (URL)"] || "",
      }));

      const response = await apiCall<{
        success: boolean;
        data: { message: string; success_count: number; errors: string[] };
      }>(`${API_ENDPOINTS.MOVIES}/import`, {
        method: "POST",
        body: JSON.stringify(mappedData),
      });

      if (response.success) {
        toast({
          title: "✅ Import thành công",
          description: response.data?.message || `Đã import ${response.data?.success_count || 0} phim`,
        });
        await fetchMovies();
      }
    } catch (error: unknown) {
      toast({
        title: "❌ Lỗi import",
        description: error instanceof Error ? error.message : "Không thể đọc file excel",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleViewDetail = async (movie: Movie) => {
    try {
      const res = await apiCall<{ success: boolean; data: { movie: Movie } }>(
        API_ENDPOINTS.MOVIE_DETAIL(movie.id)
      );
      if (res.success && res.data?.movie) {
        setSelectedMovie(res.data.movie);
      } else {
        setSelectedMovie(movie);
      }
    } catch {
      setSelectedMovie(movie);
    }
    setShowDetailModal(true);
  };

  const handleEdit = async (movie: Movie) => {
    try {
      const res = await apiCall<{ success: boolean; data: { movie: Movie } }>(
        API_ENDPOINTS.MOVIE_DETAIL(movie.id)
      );
      const full = res.success && res.data?.movie ? res.data.movie : movie;

      let genreIds: number[] = [];
      if (Array.isArray(full.genres)) {
        genreIds = full.genres.map((g: Genre) => g.id);
      } else if (typeof full.genre_ids === "string" && full.genre_ids) {
        genreIds = full.genre_ids
          .split(",")
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id));
      }

      setSelectedMovie(full);
      setFormData({
        title: full.title || "",
        duration: full.duration ? String(full.duration) : "",
        age_rating: full.age_rating || "P",
        origin: full.origin || "Vietnam",
        poster_url: full.poster_url || "",
        trailer_url: full.trailer_url || "",
        description: full.description || "",
        release_date: full.release_date ? full.release_date.substring(0, 10) : "",
        status: full.status || "Coming Soon",
        director: full.director || "",
        cast: full.cast || "",
        genre_ids: genreIds,
      });
      setPosterFile(null);
      setShowEditModal(true);
    } catch {
      setSelectedMovie(movie);
      setShowEditModal(true);
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      toast({ title: "Thiếu thông tin", description: "Tên phim không được để trống", variant: "destructive" });
      return false;
    }
    if (!formData.duration || Number(formData.duration) <= 0) {
      toast({ title: "Thiếu thông tin", description: "Thời lượng phim phải lớn hơn 0", variant: "destructive" });
      return false;
    }
    if (!formData.release_date) {
      toast({ title: "Thiếu thông tin", description: "Vui lòng chọn ngày phát hành", variant: "destructive" });
      return false;
    }
    return true;
  };

  const buildPayload = () => ({
    title: formData.title.trim(),
    duration: Number(formData.duration),
    age_rating: formData.age_rating,
    origin: formData.origin,
    poster_url: formData.poster_url.trim() || null,
    trailer_url: formData.trailer_url.trim() || null,
    description: formData.description.trim() || null,
    release_date: formData.release_date,
    status: formData.status,
    director: formData.director.trim() || null,
    cast: formData.cast.trim() || null,
    genre_ids: formData.genre_ids,
  });

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const payload: Record<string, unknown> = buildPayload();
      const shouldUploadPosterUrl = !posterFile && isHttpUrl(formData.poster_url || "");
      if (posterFile || shouldUploadPosterUrl) {
        payload.poster_url = null;
      }

      const createResponse = await apiCall<{
        success: boolean;
        data?: { movie?: Movie };
      }>(API_ENDPOINTS.MOVIES, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const createdMovieId = createResponse.data?.movie?.id;
      if (posterFile && createdMovieId) {
        await uploadPosterFile(posterFile, Number(createdMovieId));
      } else if (shouldUploadPosterUrl && createdMovieId) {
        await uploadPosterFromUrl(formData.poster_url, Number(createdMovieId));
      }

      toast({ title: "✅ Thành công", description: "Phim đã được thêm vào hệ thống" });
      setShowAddModal(false);
      resetForm();
      await fetchMovies();
    } catch (error: unknown) {
      toast({
        title: "❌ Lỗi",
        description: error instanceof Error ? error.message : "Không thể thêm phim",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedMovie || !validateForm()) return;
    try {
      setLoading(true);
      let posterUrl = formData.poster_url;
      if (posterFile) {
        posterUrl = (await uploadPosterFile(posterFile, selectedMovie.id)) || posterUrl;
      } else if (posterUrl && isHttpUrl(posterUrl)) {
        const uploaded = await uploadPosterFromUrl(posterUrl, selectedMovie.id);
        if (uploaded) posterUrl = uploaded;
      }

      const payload = {
        ...buildPayload(),
        poster_url: posterUrl || null,
      };

      await apiCall(API_ENDPOINTS.MOVIE_DETAIL(selectedMovie.id), {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      toast({ title: "✅ Thành công", description: "Phim đã được cập nhật thành công" });
      setShowEditModal(false);
      setSelectedMovie(null);
      resetForm();
      await fetchMovies();
    } catch (error: unknown) {
      toast({
        title: "❌ Lỗi",
        description: error instanceof Error ? error.message : "Không thể cập nhật phim",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Shared Movie Form Component
  const MovieFormFields = () => (
    <div className="grid gap-4 py-2">
      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Tên phim <span className="text-ops-accent-orange">*</span>
        </label>
        <input
          placeholder="VD: Mai, Dune: Hành Tinh Cát..."
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
            Thời lượng (phút) <span className="text-ops-accent-orange">*</span>
          </label>
          <input
            type="number"
            placeholder="120"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange font-mono transition-colors"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
            Phân loại tuổi <span className="text-ops-accent-orange">*</span>
          </label>
          <select
            value={formData.age_rating}
            onChange={(e) => setFormData({ ...formData, age_rating: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors [&>option]:bg-ops-surface-dark"
          >
            <option value="P">P - Phổ biến mọi độ tuổi</option>
            <option value="K">K - Dưới 13 tuổi có người kèm</option>
            <option value="T13">T13 - Khán giả từ 13 tuổi</option>
            <option value="T16">T16 - Khán giả từ 16 tuổi</option>
            <option value="T18">T18 - Khán giả từ 18 tuổi</option>
            <option value="C">C - Cấm phổ biến</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
            Nguồn gốc <span className="text-ops-accent-orange">*</span>
          </label>
          <select
            value={formData.origin}
            onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors [&>option]:bg-ops-surface-dark"
          >
            <option value="Vietnam">🇻🇳 Việt Nam</option>
            <option value="International">🌍 Quốc Tế</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
            Trạng thái phát hành <span className="text-ops-accent-orange">*</span>
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors [&>option]:bg-ops-surface-dark"
          >
            <option value="Coming Soon">Sắp chiếu (Coming Soon)</option>
            <option value="Now Showing">Đang chiếu (Now Showing)</option>
            <option value="Ended">Đã kết thúc (Ended)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Ngày phát hành <span className="text-ops-accent-orange">*</span>
        </label>
        <input
          type="date"
          value={formData.release_date}
          onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
          className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Đạo diễn
        </label>
        <input
          placeholder="Trần Anh Hùng, Christopher Nolan..."
          value={formData.director}
          onChange={(e) => setFormData({ ...formData, director: e.target.value })}
          className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Diễn viên chính (cách nhau bởi dấu phẩy)
        </label>
        <textarea
          placeholder="Trấn Thành, Tuấn Trần, Phương Anh Đào..."
          rows={2}
          value={formData.cast}
          onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
          className="w-full p-3 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange resize-none transition-colors"
        />
      </div>

      {/* Poster Upload & URL */}
      <div className="space-y-2">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted block">
          Poster phim
        </label>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={posterInputRef}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setPosterFile(file);
              setFormData({ ...formData, poster_url: URL.createObjectURL(file) });
            }
          }}
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => posterInputRef.current?.click()}
            className="flex-1 h-10 px-4 rounded-xl border border-ops-border-subtle bg-ops-surface hover:bg-ops-surface-hover text-ops-text-secondary hover:text-ops-text-primary text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4 text-ops-accent-orange" />
            {posterFile ? posterFile.name : "Tải ảnh từ máy tính..."}
          </button>
        </div>

        <div className="space-y-1">
          <input
            placeholder="Hoặc dán URL poster online (https://...)"
            value={posterFile ? "" : formData.poster_url}
            disabled={!!posterFile}
            onChange={(e) => setFormData({ ...formData, poster_url: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-xs focus:outline-none focus:border-ops-accent-orange disabled:opacity-40 transition-colors"
          />
        </div>

        {(formData.poster_url || posterFile) && (
          <div className="w-24 h-36 rounded-xl overflow-hidden border border-ops-border-subtle bg-ops-surface-dark shadow-lg mt-2">
            <img
              src={posterFile ? URL.createObjectURL(posterFile) : getImageUrl(formData.poster_url)}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Link Trailer (YouTube / MP4)
        </label>
        <input
          placeholder="https://www.youtube.com/watch?v=..."
          value={formData.trailer_url}
          onChange={(e) => setFormData({ ...formData, trailer_url: e.target.value })}
          className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange font-mono transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted">
          Tóm tắt nội dung
        </label>
        <textarea
          placeholder="Nội dung tóm tắt cốt truyện phim..."
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full p-3 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm focus:outline-none focus:border-ops-accent-orange resize-none transition-colors"
        />
      </div>

      {genres.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase tracking-wider text-ops-text-muted block">
            Thể loại phim
          </label>
          <div className="flex flex-wrap gap-1.5">
            {genres.map((genre) => {
              const isChecked = formData.genre_ids.includes(genre.id);
              return (
                <button
                  type="button"
                  key={genre.id}
                  onClick={() => {
                    const ids = isChecked
                      ? formData.genre_ids.filter((id) => id !== genre.id)
                      : [...formData.genre_ids, genre.id];
                    setFormData({ ...formData, genre_ids: ids });
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border cursor-pointer",
                    isChecked
                      ? "bg-ops-accent-orange/15 border-ops-accent-orange/40 text-ops-accent-orange"
                      : "bg-ops-surface-dark border-ops-border-subtle text-ops-text-muted hover:text-ops-text-primary hover:border-ops-border-strong"
                  )}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <InternalPageHeader
        badge="Catalog Management"
        title="Kho Phim Chiếu"
        description="Quản trị danh mục phim, trailer, phân loại độ tuổi và trạng thái phát hành rạp"
        actions={
          <div className="flex items-center gap-3 flex-wrap">
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-ops-border-subtle bg-ops-surface hover:bg-ops-surface-hover text-ops-text-secondary hover:text-ops-text-primary font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {importing ? <Loader2 className="w-4 h-4 animate-spin text-ops-accent-teal" /> : <FileUp className="w-4 h-4 text-ops-accent-teal" />}
              <span>Nhập Excel</span>
            </button>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-xs hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-orange-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Phim Mới</span>
            </button>
          </div>
        }
      />

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng phim trong kho"
          value={movies.length}
          icon={Film}
          accent="brand"
        />
        <InternalStatCard
          label="Đang chiếu rạp"
          value={movies.filter((m) => m.status === "Now Showing").length}
          icon={Sparkles}
          accent="success"
        />
        <InternalStatCard
          label="Sắp phát hành"
          value={movies.filter((m) => m.status === "Coming Soon").length}
          icon={Clock}
          accent="info"
        />
        <InternalStatCard
          label="Đã kết thúc"
          value={movies.filter((m) => m.status === "Ended").length}
          icon={Calendar}
          accent="neutral"
        />
      </div>

      {/* Filter toolbar */}
      <InternalPanel>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ops-text-muted" />
            <input
              placeholder="Tìm kiếm phim theo tiêu đề..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm placeholder:text-ops-text-muted focus:outline-none focus:border-ops-accent-orange transition-colors"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-secondary text-sm focus:outline-none focus:border-ops-accent-orange w-full sm:w-48 transition-colors [&>option]:bg-ops-surface-dark"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="Now Showing">Đang chiếu</option>
            <option value="Coming Soon">Sắp chiếu</option>
            <option value="Ended">Đã kết thúc</option>
          </select>

          {(searchQuery || statusFilter !== "all") && (
            <button
              onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
              className="px-3.5 h-10 rounded-xl text-xs text-ops-text-muted hover:text-ops-accent-orange hover:bg-ops-surface-hover transition-colors border border-transparent hover:border-ops-border-subtle cursor-pointer"
            >
              Đặt lại
            </button>
          )}

          <button
            onClick={() => void fetchMovies()}
            className="ml-auto flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-ops-surface hover:bg-ops-surface-hover text-ops-text-secondary hover:text-ops-text-primary text-xs font-medium transition-all border border-ops-border-subtle cursor-pointer"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-ops-accent-orange", loading && "animate-spin")} />
            <span>Làm mới</span>
          </button>
        </div>
      </InternalPanel>

      {/* Movies Table */}
      <InternalPanel flush>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-ops-border-subtle bg-ops-surface-card/60 text-ops-text-muted text-xs uppercase font-mono tracking-wider">
                <th className="py-3 px-4 w-20">Poster</th>
                <th className="py-3 px-4">Tên Phim</th>
                <th className="py-3 px-3 text-center">Phân Loại</th>
                <th className="py-3 px-3 text-center">Thời Lượng</th>
                <th className="py-3 px-3 text-center">Trạng Thái</th>
                <th className="py-3 px-4 text-center">Ngày Phát Hành</th>
                <th className="py-3 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ops-border-subtle text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-ops-text-muted">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-ops-accent-orange mb-2" />
                    Đang tải danh sách phim...
                  </td>
                </tr>
              ) : filteredMovies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-ops-text-muted">
                    <Film className="w-10 h-10 mx-auto mb-2 text-ops-border-strong opacity-40" />
                    Không tìm thấy phim phù hợp
                  </td>
                </tr>
              ) : (
                filteredMovies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-ops-surface-hover/50 transition-colors group">
                    <td className="py-3 px-4">
                      <div className="w-12 h-16 rounded-lg overflow-hidden border border-ops-border-subtle bg-ops-surface-dark shadow-md">
                        <CinematicImage
                          src={getImageUrl(movie.poster_url) || ""}
                          alt={movie.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ops-text-primary group-hover:text-ops-accent-orange transition-colors">
                        {movie.title}
                      </div>
                      <div className="text-xs text-ops-text-muted font-mono mt-0.5">
                        {movie.origin === "Vietnam" ? "🇻🇳 Việt Nam" : "🌍 Quốc Tế"}
                        {movie.director && ` · ĐD: ${movie.director}`}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border", getAgeRatingColor(movie.age_rating))}>
                        {movie.age_rating}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-ops-text-secondary text-xs">
                      {movie.duration} phút
                    </td>
                    <td className="py-3 px-3 text-center">
                      {renderStatusBadge(movie.status)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-ops-text-muted text-xs">
                      {new Date(movie.release_date).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleViewDetail(movie)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-ops-surface hover:bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary border border-ops-border-subtle transition-all cursor-pointer"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-3.5 h-3.5 text-ops-accent-blue" />
                        </button>
                        <button
                          onClick={() => handleEdit(movie)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-ops-surface hover:bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary border border-ops-border-subtle transition-all cursor-pointer"
                          title="Chỉnh sửa thông tin"
                        >
                          <Edit className="w-3.5 h-3.5 text-ops-accent-orange" />
                        </button>
                        <button
                          onClick={() => handleDelete(movie.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 transition-all cursor-pointer"
                          title="Xóa phim"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </InternalPanel>

      {/* ── Add Movie Dialog ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4">
          <div className="bg-ops-surface border border-ops-border-subtle rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-ops-border-subtle pb-4">
              <div>
                <h3 className="text-lg font-bold text-ops-text-primary">Thêm Phim Mới</h3>
                <p className="text-xs text-ops-text-muted mt-0.5">Khai báo thông tin phim nhập rạp</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <MovieFormFields />

            <div className="border-t border-ops-border-subtle pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 h-10 rounded-xl border border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary hover:bg-ops-surface-hover text-xs font-semibold transition-all cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleCreate}
                disabled={loading || uploadingPoster}
                className="flex-1 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-xs hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading || uploadingPoster ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                <span>{uploadingPoster ? "Đang upload..." : "Thêm Phim Vào Kho"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Movie Dialog ── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4">
          <div className="bg-ops-surface border border-ops-border-subtle rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-ops-border-subtle pb-4">
              <div>
                <h3 className="text-lg font-bold text-ops-text-primary">Chỉnh Sửa Phim</h3>
                <p className="text-xs text-ops-text-muted mt-0.5 truncate max-w-[280px]">
                  {selectedMovie?.title}
                </p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <MovieFormFields />

            <div className="border-t border-ops-border-subtle pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex-1 h-10 rounded-xl border border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary hover:bg-ops-surface-hover text-xs font-semibold transition-all cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleUpdate}
                disabled={loading || uploadingPoster}
                className="flex-1 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-xs hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading || uploadingPoster ? <Loader2 className="w-4 h-4 animate-spin" /> : <Edit className="w-4 h-4" />}
                <span>{uploadingPoster ? "Đang upload..." : "Lưu Thay Đổi"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {showDetailModal && selectedMovie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4">
          <div className="bg-ops-surface border border-ops-border-subtle rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-ops-border-subtle pb-4">
              <h3 className="text-lg font-bold text-ops-text-primary flex items-center gap-2">
                <Film className="w-5 h-5 text-ops-accent-orange" />
                Hồ Sơ Chi Tiết Phim
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Poster frame */}
              <div className="flex justify-center">
                <div className="w-36 h-52 rounded-xl overflow-hidden border border-ops-border-subtle bg-ops-surface-dark shadow-2xl">
                  <CinematicImage
                    src={getImageUrl(selectedMovie.poster_url) || ""}
                    alt={selectedMovie.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="text-center">
                <h2 className="text-xl font-bold text-ops-text-primary">{selectedMovie.title}</h2>
                <div className="flex justify-center items-center gap-2 mt-2">
                  <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border", getAgeRatingColor(selectedMovie.age_rating))}>
                    {selectedMovie.age_rating}
                  </span>
                  {renderStatusBadge(selectedMovie.status)}
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-ops-surface-dark border border-ops-border-subtle text-ops-text-secondary">
                    {selectedMovie.origin === "Vietnam" ? "Việt Nam" : "Quốc Tế"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border border-ops-border-subtle bg-ops-surface-dark text-xs font-mono">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-ops-accent-orange" />
                  <span className="text-ops-text-secondary">{selectedMovie.duration} phút</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-ops-accent-teal" />
                  <span className="text-ops-text-secondary">{new Date(selectedMovie.release_date).toLocaleDateString("vi-VN")}</span>
                </div>
                {selectedMovie.rating != null && (
                  <div className="flex items-center gap-2 col-span-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="text-amber-400 font-bold">{selectedMovie.rating} / 10 điểm</span>
                  </div>
                )}
              </div>

              {selectedMovie.director && (
                <div className="space-y-1 text-xs">
                  <span className="text-ops-text-muted uppercase font-mono tracking-wider">Đạo diễn</span>
                  <p className="font-semibold text-ops-text-primary">{selectedMovie.director}</p>
                </div>
              )}

              {selectedMovie.cast && (
                <div className="space-y-1 text-xs">
                  <span className="text-ops-text-muted uppercase font-mono tracking-wider">Diễn viên</span>
                  <p className="text-ops-text-secondary">{selectedMovie.cast}</p>
                </div>
              )}

              {Array.isArray(selectedMovie.genres) && selectedMovie.genres.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="text-ops-text-muted uppercase font-mono tracking-wider">Thể loại</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedMovie.genres.map((g: Genre) => (
                      <span key={g.id} className="px-2.5 py-0.5 rounded-lg bg-ops-surface-dark border border-ops-border-subtle text-ops-text-secondary">
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedMovie.description && (
                <div className="space-y-1 text-xs">
                  <span className="text-ops-text-muted uppercase font-mono tracking-wider">Nội dung tóm tắt</span>
                  <p className="text-ops-text-secondary text-xs leading-relaxed whitespace-pre-line bg-ops-surface-dark p-3 rounded-xl border border-ops-border-subtle">
                    {selectedMovie.description}
                  </p>
                </div>
              )}

              {selectedMovie.trailer_url && (
                <div className="space-y-1 text-xs">
                  <span className="text-ops-text-muted uppercase font-mono tracking-wider">Trailer URL</span>
                  <a
                    href={selectedMovie.trailer_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-ops-accent-orange hover:underline truncate"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{selectedMovie.trailer_url}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-ops-border-subtle pt-4 flex gap-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="flex-1 h-10 rounded-xl border border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary hover:bg-ops-surface-hover text-xs font-semibold transition-all cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  void handleEdit(selectedMovie);
                }}
                className="flex-1 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold text-xs hover:brightness-110 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Edit className="w-4 h-4" />
                <span>Chỉnh sửa phim</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerMovies;
