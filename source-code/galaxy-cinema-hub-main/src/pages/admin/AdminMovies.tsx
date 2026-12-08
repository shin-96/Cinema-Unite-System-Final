import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Flag,
  Loader2,
  Upload,
  X,
  FileUp,
  Download,
  Tag,
  Film,
  Sparkles,
  Globe2,
  Calendar,
  Clock,
} from "lucide-react";
import * as XLSX from "xlsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { normalizeTrailerUrl, TRAILER_URL_ERROR } from "@/lib/trailer";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  InternalPageHeader,
  InternalTableAction,
  InternalBadge,
  normalizeAgeRating,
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

const AdminMovies: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Form states for Add/Edit
  const [formData, setFormData] = useState({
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
  });

  // File upload state
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Genre management state
  const [genreLoading, setGenreLoading] = useState(false);
  const [showAddGenreModal, setShowAddGenreModal] = useState(false);
  const [showEditGenreModal, setShowEditGenreModal] = useState(false);
  const [editingGenre, setEditingGenre] = useState<
    (Genre & { movie_count?: number }) | null
  >(null);
  const [genreFormData, setGenreFormData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    fetchMovies();
    fetchGenres();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { movies: Movie[] };
      }>(API_ENDPOINTS.MOVIES, {
        method: "GET",
      });
      if (response.success && response.data && response.data.movies) {
        setMovies(response.data.movies);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể tải danh sách phim";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchGenres = async () => {
    try {
      const response = await apiCall<{
        success: boolean;
        data: { genres: (Genre & { movie_count?: number })[] };
      }>(API_ENDPOINTS.GENRES, {
        method: "GET",
      });
      if (response.success && response.data && response.data.genres) {
        setGenres(response.data.genres);
      }
    } catch (error: unknown) {
      console.error("Error fetching genres:", error);
    }
  };

  const handleCreateGenre = async () => {
    if (!genreFormData.name.trim()) {
      toast({
        title: "Lỗi",
        description: "Tên thể loại không được để trống",
        variant: "destructive",
      });
      return;
    }
    try {
      setGenreLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { message: string };
      }>(API_ENDPOINTS.GENRES, {
        method: "POST",
        body: JSON.stringify(genreFormData),
      });
      if (response.success) {
        toast({ title: "Thành công", description: "Thêm thể loại thành công" });
        setShowAddGenreModal(false);
        setGenreFormData({ name: "", description: "" });
        fetchGenres();
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi",
        description:
          error instanceof Error ? error.message : "Không thể thêm thể loại",
        variant: "destructive",
      });
    } finally {
      setGenreLoading(false);
    }
  };

  const handleUpdateGenre = async () => {
    if (!editingGenre || !genreFormData.name.trim()) {
      toast({
        title: "Lỗi",
        description: "Tên thể loại không được để trống",
        variant: "destructive",
      });
      return;
    }
    try {
      setGenreLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { message: string };
      }>(`${API_ENDPOINTS.GENRES}/${editingGenre.id}`, {
        method: "PUT",
        body: JSON.stringify(genreFormData),
      });
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Cập nhật thể loại thành công",
        });
        setShowEditGenreModal(false);
        setEditingGenre(null);
        setGenreFormData({ name: "", description: "" });
        fetchGenres();
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi",
        description:
          error instanceof Error ? error.message : "Không thể cập nhật",
        variant: "destructive",
      });
    } finally {
      setGenreLoading(false);
    }
  };

  const handleDeleteGenre = async (
    genre: Genre & { movie_count?: number },
  ) => {
    if ((genre.movie_count ?? 0) > 0) {
      toast({
        title: "Không thể xóa",
        description: `Thể loại "${genre.name}" đang được gắn với ${genre.movie_count} phim. Hãy gỡ thể loại khỏi các phim trước.`,
        variant: "destructive",
      });
      return;
    }
    if (
      !confirm(
        `Xóa thể loại "${genre.name}"? Thao tác này không thể hoàn tác.`,
      )
    )
      return;
    try {
      setGenreLoading(true);
      const response = await apiCall<{ success: boolean }>(
        `${API_ENDPOINTS.GENRES}/${genre.id}`,
        { method: "DELETE" },
      );
      if (response.success) {
        toast({
          title: "Thành công",
          description: `Đã xóa thể loại "${genre.name}"`,
        });
        fetchGenres();
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi",
        description:
          error instanceof Error ? error.message : "Không thể xóa",
        variant: "destructive",
      });
    } finally {
      setGenreLoading(false);
    }
  };

  const filteredMovies = movies.filter((m) =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getAgeRatingClass = (rating: string) => {
    const classes: Record<string, string> = {
      P: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      K: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
      T13: "bg-amber-500/15 text-amber-400 border-amber-500/30",
      T16: "bg-orange-500/15 text-orange-400 border-orange-500/30",
      T18: "bg-rose-500/15 text-rose-400 border-rose-500/30",
      C: "bg-white/10 text-white/50 border-white/20",
    };
    return classes[rating] || "bg-white/10 text-white/50 border-white/20";
  };

  const handleEdit = async (movie: Movie) => {
    try {
      setSelectedMovie(movie);

      const detailResponse = await apiCall<{
        success: boolean;
        data: { movie: Movie };
      }>(API_ENDPOINTS.MOVIE_DETAIL(movie.id));

      let genreIds: number[] = [];
      if (detailResponse.success && detailResponse.data?.movie) {
        const fullMovie = detailResponse.data.movie;
        if (Array.isArray(fullMovie.genres)) {
          genreIds = fullMovie.genres.map((g: Genre) => g.id);
        } else if (
          typeof fullMovie.genre_ids === "string" &&
          fullMovie.genre_ids
        ) {
          genreIds = fullMovie.genre_ids
            .split(",")
            .map((id) => parseInt(id.trim()))
            .filter((id) => !isNaN(id));
        }
      }

      const fullMovieData =
        detailResponse.success && detailResponse.data?.movie
          ? detailResponse.data.movie
          : movie;

      setFormData({
        title: fullMovieData.title,
        duration: fullMovieData.duration.toString(),
        age_rating: fullMovieData.age_rating,
        origin: fullMovieData.origin,
        poster_url: fullMovieData.poster_url || "",
        trailer_url: fullMovieData.trailer_url || "",
        description: fullMovieData.description || "",
        release_date: fullMovieData.release_date,
        status: fullMovieData.status,
        director: fullMovieData.director || "",
        cast: fullMovieData.cast || "",
        genre_ids: genreIds,
      });

      setPosterFile(null);
      setShowEditModal(true);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể tải thông tin phim";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (movieId: number) => {
    if (!confirm("Bạn có chắc muốn xóa phim này?")) return;

    try {
      setLoading(true);
      await apiCall(API_ENDPOINTS.MOVIE_DETAIL(movieId), {
        method: "DELETE",
      });

      toast({
        title: "Đã xóa phim",
        description: "Phim đã được xóa khỏi hệ thống",
      });

      await fetchMovies();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể xóa phim";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isHttpUrl = (value: string): boolean =>
    /^https?:\/\//i.test(value.trim());

  const uploadPosterFile = async (
    file: File,
    movieId: number,
  ): Promise<string | null> => {
    if (!file) return null;
    if (!movieId || movieId <= 0) {
      throw new Error("ID phim không hợp lệ để upload poster");
    }

    try {
      setUploadingPoster(true);
      const formDataUpload = new FormData();
      formDataUpload.append("poster", file);

      const response = await fetch(
        API_ENDPOINTS.MOVIE_UPLOAD_POSTER(movieId),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formDataUpload,
        },
      );

      const result = await response.json();
      if (result.success && result.data?.poster_url) {
        let posterUrl = result.data.poster_url;
        if (posterUrl.startsWith("/")) {
          posterUrl = posterUrl.substring(1);
        }
        return posterUrl;
      } else {
        throw new Error(result.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Lỗi upload poster",
        description:
          error instanceof Error ? error.message : "Không thể upload ảnh",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingPoster(false);
    }
  };

  const uploadPosterFromUrl = async (
    imageUrl: string,
    movieId: number,
  ): Promise<string | null> => {
    if (!movieId || movieId <= 0) {
      throw new Error("ID phim không hợp lệ để upload poster từ URL");
    }

    try {
      setUploadingPoster(true);
      const response = await fetch(
        API_ENDPOINTS.MOVIE_UPLOAD_POSTER_FROM_URL(movieId),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ image_url: imageUrl }),
        },
      );

      const result = await response.json();
      if (result.success && result.data?.poster_url) {
        let posterUrl = result.data.poster_url;
        if (posterUrl.startsWith("/")) {
          posterUrl = posterUrl.substring(1);
        }
        return posterUrl;
      }

      throw new Error(result.message || "Upload poster từ URL thất bại");
    } catch (error) {
      toast({
        title: "Lỗi upload poster URL",
        description:
          error instanceof Error ? error.message : "Không thể upload ảnh từ URL",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleCreate = async () => {
    try {
      if (formData.trailer_url.trim() && !normalizeTrailerUrl(formData.trailer_url)) {
        toast({ title: "Link trailer không hợp lệ", description: TRAILER_URL_ERROR, variant: "destructive" });
        return;
      }
      const director = formData.director.trim();
      const cast = formData.cast.trim();

      if (!formData.title || !formData.duration || !formData.release_date) {
        toast({
          title: "Lỗi",
          description: "Vui lòng điền đầy đủ thông tin bắt buộc",
          variant: "destructive",
        });
        return;
      }

      if (!director || !cast) {
        toast({
          title: "Thiếu thông tin bắt buộc",
          description:
            "Vui lòng nhập đầy đủ Đạo diễn và Diễn viên trước khi thêm phim",
          variant: "destructive",
        });
        return;
      }

      const duration = parseInt(formData.duration);
      if (isNaN(duration) || duration <= 0) {
        toast({
          title: "Lỗi",
          description: "Thời lượng phải là số dương",
          variant: "destructive",
        });
        return;
      }

      setLoading(true);
      const shouldUploadPosterUrl =
        !posterFile && isHttpUrl(formData.poster_url || "");

      const posterUrl = shouldUploadPosterUrl
        ? null
        : posterFile
          ? null
          : formData.poster_url || null;

      const payload = {
        title: formData.title,
        duration: duration,
        age_rating: formData.age_rating,
        origin: formData.origin,
        poster_url: posterUrl || null,
        trailer_url: normalizeTrailerUrl(formData.trailer_url),
        description: formData.description || null,
        release_date: formData.release_date,
        status: formData.status,
        director,
        cast,
        genre_ids: formData.genre_ids,
      };

      const createResponse = await apiCall<{
        success: boolean;
        data?: { movie?: Movie };
      }>(API_ENDPOINTS.MOVIES, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const createdMovieId = createResponse.data?.movie?.id;

      if (posterFile) {
        if (!createdMovieId || Number(createdMovieId) <= 0) {
          throw new Error(
            "Không lấy được ID phim sau khi tạo để upload poster",
          );
        }
        await uploadPosterFile(posterFile, Number(createdMovieId));
      } else if (shouldUploadPosterUrl) {
        if (!createdMovieId || Number(createdMovieId) <= 0) {
          throw new Error(
            "Không lấy được ID phim sau khi tạo để upload poster từ URL",
          );
        }
        await uploadPosterFromUrl(formData.poster_url, Number(createdMovieId));
      }

      toast({
        title: "Thành công",
        description: "Phim đã được thêm vào hệ thống",
      });

      setShowAddModal(false);
      resetForm();
      await fetchMovies();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể thêm phim";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedMovie) return;

    try {
      if (formData.trailer_url.trim() && !normalizeTrailerUrl(formData.trailer_url)) {
        toast({ title: "Link trailer không hợp lệ", description: TRAILER_URL_ERROR, variant: "destructive" });
        return;
      }
      const director = formData.director.trim();
      const cast = formData.cast.trim();

      if (!formData.title || !formData.duration || !formData.release_date) {
        toast({
          title: "Lỗi",
          description: "Vui lòng điền đầy đủ thông tin bắt buộc",
          variant: "destructive",
        });
        return;
      }

      if (!director || !cast) {
        toast({
          title: "Thiếu thông tin bắt buộc",
          description:
            "Vui lòng nhập đầy đủ Đạo diễn và Diễn viên trước khi cập nhật phim",
          variant: "destructive",
        });
        return;
      }

      const duration = parseInt(formData.duration);
      if (isNaN(duration) || duration <= 0) {
        toast({
          title: "Lỗi",
          description: "Thời lượng phải là số dương",
          variant: "destructive",
        });
        return;
      }

      setLoading(true);

      let posterUrl = formData.poster_url;
      if (posterFile) {
        posterUrl = await uploadPosterFile(posterFile, selectedMovie.id);
      } else if (posterUrl && isHttpUrl(posterUrl)) {
        const uploadedPosterUrl = await uploadPosterFromUrl(
          posterUrl,
          selectedMovie.id,
        );
        if (uploadedPosterUrl) {
          posterUrl = uploadedPosterUrl;
        }
      }

      const payload = {
        title: formData.title,
        duration: duration,
        age_rating: formData.age_rating,
        origin: formData.origin,
        poster_url: posterUrl || null,
        trailer_url: normalizeTrailerUrl(formData.trailer_url),
        description: formData.description || null,
        release_date: formData.release_date,
        status: formData.status,
        director,
        cast,
        genre_ids: formData.genre_ids,
      };

      await apiCall(API_ENDPOINTS.MOVIE_DETAIL(selectedMovie.id), {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      toast({
        title: "Thành công",
        description: "Phim đã được cập nhật",
      });

      setShowEditModal(false);
      setSelectedMovie(null);
      resetForm();
      await fetchMovies();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể cập nhật phim";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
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
      genre_ids: [],
    });
    setPosterFile(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      const mappedData = jsonData.map((row: any) => ({
        title: row["Tên phim"] || "",
        duration: row["Thời lượng (phút)"] || 0,
        age_rating: row["Phân loại (P/K/T13/T16/T18/C)"] || "P",
        origin:
          row["Nguồn gốc (Vietnam/International)"] === "International"
            ? "International"
            : "Vietnam",
        status:
          row["Trạng thái (Now Showing/Coming Soon/Ended)"] || "Coming Soon",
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
          title: "Import thành công",
          description:
            response.data?.message ||
            `Đã import thành công ${response.data?.success_count || 0} phim`,
        });
        await fetchMovies();
      }
    } catch (error: any) {
      toast({
        title: "Lỗi import",
        description: error.message || "Không thể đọc file excel",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="p-6 space-y-6 text-[#F4F7FB] min-h-screen">
      {/* Page Header */}
      <InternalPageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#132033] border border-[#FF9B3F]/30 text-[#FF9B3F] text-[12px] font-semibold uppercase tracking-wider">
            <Film className="w-3.5 h-3.5" />
            Movie Catalog Archive
          </span>
        }
        title="Kho Phim Chiếu"
        subtitle="Danh mục phim điện ảnh, phân loại độ tuổi và cấp phát thể loại toàn hệ thống"
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />

            <Button
              variant="outline"
              className="border-[#22324A] bg-[#132033] hover:bg-[#18283F] text-[#F4F7FB] rounded-xl h-11 px-4 text-[14px] font-semibold gap-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
            >
              {importing ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#FF9B3F]" />
              ) : (
                <FileUp className="w-4 h-4 text-[#5EA1FF]" />
              )}
              Nhập Excel
            </Button>

            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
              <DialogTrigger asChild>
                <Button
                  className="bg-[#FF9B3F] hover:bg-[#FFB357] text-[#09111C] font-bold rounded-xl h-11 px-5 text-[15px] shadow-lg shadow-orange-500/20 gap-2"
                  onClick={openAddModal}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Thêm Phim Mới
                </Button>
              </DialogTrigger>

              <DialogContent className="bg-[#101A2B] border border-[#22324A] text-[#F4F7FB] sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                    <Film className="w-5 h-5 text-[#FF6A1A]" />
                    Thêm Phim Mới Vào Kho
                  </DialogTitle>

                <DialogDescription className="text-xs text-white/50">
                  Nhập thông tin phim để phát hành trên toàn bộ cụm rạp
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">Tên phim *</Label>
                  <Input
                    placeholder="VD: Mai, Dune: Part Two, Spider-Man..."
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-white/70">Thời lượng (phút) *</Label>
                    <Input
                      type="number"
                      placeholder="120"
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({ ...formData, duration: e.target.value })
                      }
                      className="bg-black/50 border-white/10 text-white rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-white/70">Phân loại độ tuổi *</Label>
                    <Select
                      value={formData.age_rating}
                      onValueChange={(value) =>
                        setFormData({ ...formData, age_rating: value })
                      }
                    >
                      <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                        <SelectValue placeholder="Chọn phân loại" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                        <SelectItem value="P">P - Phổ biến mọi lứa tuổi</SelectItem>
                        <SelectItem value="K">K - Trẻ em dưới 13 tuổi</SelectItem>
                        <SelectItem value="T13">T13 - Khán giả từ 13 tuổi</SelectItem>
                        <SelectItem value="T16">T16 - Khán giả từ 16 tuổi</SelectItem>
                        <SelectItem value="T18">T18 - Khán giả từ 18 tuổi</SelectItem>
                        <SelectItem value="C">C - Cấm phổ biến</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-white/70">Nguồn gốc *</Label>
                    <Select
                      value={formData.origin}
                      onValueChange={(value) =>
                        setFormData({ ...formData, origin: value })
                      }
                    >
                      <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                        <SelectValue placeholder="Chọn nguồn gốc" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                        <SelectItem value="Vietnam">🇻🇳 Việt Nam</SelectItem>
                        <SelectItem value="International">🌍 Quốc Tế</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-white/70">Trạng thái phát hành *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value })
                      }
                    >
                      <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                        <SelectItem value="Coming Soon">Sắp chiếu</SelectItem>
                        <SelectItem value="Now Showing">Đang chiếu</SelectItem>
                        <SelectItem value="Ended">Đã kết thúc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">Ngày khởi chiếu *</Label>
                  <Input
                    type="date"
                    value={formData.release_date}
                    onChange={(e) =>
                      setFormData({ ...formData, release_date: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">Đạo diễn *</Label>
                  <Input
                    placeholder="Trần Anh Hùng, Christopher Nolan..."
                    value={formData.director}
                    onChange={(e) =>
                      setFormData({ ...formData, director: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">Diễn viên (cách nhau bởi dấu phẩy) *</Label>
                  <Textarea
                    placeholder="Trấn Thành, Tuấn Trần, Uyển Ân..."
                    rows={2}
                    value={formData.cast}
                    onChange={(e) =>
                      setFormData({ ...formData, cast: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                {/* Poster upload */}
                <div className="space-y-2">
                  <Label className="text-xs text-white/70">Poster phim</Label>
                  {posterFile && (
                    <div className="flex items-center gap-2 p-2.5 bg-white/5 border border-white/10 rounded-xl">
                      <Upload className="w-4 h-4 text-[#FF6A1A]" />
                      <span className="text-xs text-white/80 font-mono truncate">{posterFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setPosterFile(null)}
                        className="ml-auto text-rose-400 hover:text-rose-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setPosterFile(file);
                        setFormData({ ...formData, poster_url: "" });
                      }
                    }}
                    className="bg-black/50 border-white/10 text-white rounded-xl cursor-pointer"
                  />
                  <p className="text-[11px] text-white/40">Hỗ trợ PNG, JPG, WebP. Tối đa 5MB</p>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">URL Trailer (Youtube)</Label>
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={formData.trailer_url}
                    onChange={(e) =>
                      setFormData({ ...formData, trailer_url: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-white/70">Tóm tắt nội dung</Label>
                  <Textarea
                    placeholder="Mô tả nội dung phim..."
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="bg-black/50 border-white/10 text-white rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-white/70">Thể loại</Label>
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-auto p-2 bg-black/40 rounded-xl border border-white/10">
                    {genres.map((genre) => {
                      const checked = formData.genre_ids.includes(genre.id);
                      return (
                        <button
                          key={genre.id}
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              genre_ids: checked
                                ? formData.genre_ids.filter((id) => id !== genre.id)
                                : [...formData.genre_ids, genre.id],
                            });
                          }}
                          className={cn(
                            "px-2.5 py-1 rounded-lg border text-xs transition-all",
                            checked
                              ? "bg-[#FF6A1A]/20 border-[#FF6A1A] text-white shadow-sm"
                              : "bg-white/[0.02] border-white/10 text-white/50 hover:border-white/20 hover:text-white"
                          )}
                        >
                          {genre.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  disabled={loading}
                  className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl"
                >
                  Hủy
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={loading}
                  className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Tạo Phim Mới
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      }
    />

      {/* Tabs Switcher: Phim & Thể Loại */}
      <Tabs defaultValue="movies" className="space-y-5">
        <TabsList className="bg-[#0D1624] border border-[#22324A] p-1.5 rounded-2xl">
          <TabsTrigger
            value="movies"
            className="data-[state=active]:bg-[#1D2436] data-[state=active]:text-[#FF9B3F] data-[state=active]:border-[#FF9B3F]/30 rounded-xl text-[14px] font-semibold px-5 py-2.5 transition-all"
          >
            <Film className="w-4 h-4 mr-2 text-[#FF9B3F]" />
            Danh Sách Phim ({movies.length})
          </TabsTrigger>
          <TabsTrigger
            value="genres"
            className="data-[state=active]:bg-[#1D2436] data-[state=active]:text-[#FF9B3F] data-[state=active]:border-[#FF9B3F]/30 rounded-xl text-[14px] font-semibold px-5 py-2.5 transition-all text-[#A9B4C7]"
          >
            <Tag className="w-4 h-4 mr-2" />
            Quản Lý Thể Loại ({genres.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Movies List */}
        <TabsContent value="movies" className="space-y-4">
          {/* Search Bar - 56px height */}
          <div className="p-3 rounded-2xl bg-[#101A2B] border border-[#22324A] shadow-md">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7F8CA3]" />
              <Input
                placeholder="Tìm kiếm phim theo tên, diễn viên, đạo diễn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-14 pl-12 pr-4 bg-[#0F1929] border-[#263750] text-[15px] font-normal text-[#F4F7FB] placeholder:text-[#7F8CA3] rounded-xl focus:ring-2 focus:ring-[#FF9B3F]/25 focus:border-[#FF9B3F]"
              />
            </div>
          </div>

          {/* Movies Ledger Table */}
          <Card className="bg-[#101A2B] border border-[#22324A] rounded-2xl shadow-xl overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-[#22324A] bg-[#0D1624] hover:bg-transparent">
                      <TableHead className="w-[90px] text-[13px] uppercase font-semibold text-[#7F8CA3] pl-6">Poster</TableHead>
                      <TableHead className="text-[13px] uppercase font-semibold text-[#7F8CA3]">Tên Phim</TableHead>
                      <TableHead className="w-[130px] text-[13px] uppercase font-semibold text-[#7F8CA3]">Thời Lượng</TableHead>
                      <TableHead className="w-[110px] text-[13px] uppercase font-semibold text-[#7F8CA3]">Phân Loại</TableHead>
                      <TableHead className="w-[130px] text-[13px] uppercase font-semibold text-[#7F8CA3]">Nguồn Gốc</TableHead>
                      <TableHead className="w-[130px] text-[13px] uppercase font-semibold text-[#7F8CA3]">Trạng Thái</TableHead>
                      <TableHead className="w-[160px] text-[13px] uppercase font-semibold text-[#7F8CA3] text-right pr-6">Thao Tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-16 text-[#7F8CA3]">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#FF9B3F]" />
                          <p className="text-xs">Đang tải danh mục phim...</p>
                        </TableCell>
                      </TableRow>
                    ) : filteredMovies.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-16 text-[#7F8CA3]">
                          Không tìm thấy phim nào khớp với từ khóa.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMovies.map((movie) => (
                        <TableRow key={movie.id} className="border-b border-[#22324A] hover:bg-[#18283F] transition-colors">
                          <TableCell className="pl-6 py-3.5">
                            <div className="w-12 h-16 rounded-lg overflow-hidden border border-[#22324A] bg-[#09111C] shrink-0 shadow-md">
                              <img
                                src={
                                  getImageUrl(movie.poster_url) ||
                                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150'%3E%3Crect fill='%23111' width='100' height='150'/%3E%3Ctext fill='%23555' font-size='10' x='50%25' y='50%25' text-anchor='middle'%3ENo Poster%3C/text%3E%3C/svg%3E"
                                }
                                alt={movie.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src =
                                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150'%3E%3Crect fill='%23111' width='100' height='150'/%3E%3Ctext fill='%23555' font-size='10' x='50%25' y='50%25' text-anchor='middle'%3ENo Poster%3C/text%3E%3C/svg%3E";
                                }}
                              />
                            </div>
                          </TableCell>

                          <TableCell>
                            <div>
                              <p className="font-semibold text-[#F4F7FB] text-[16px] hover:text-[#FF9B3F] transition-colors">
                                {movie.title}
                              </p>
                              <p className="text-[13px] text-[#A9B4C7] line-clamp-1 mt-0.5">
                                {typeof movie.genres === "string"
                                  ? movie.genres || "Chưa có thể loại"
                                  : Array.isArray(movie.genres)
                                    ? movie.genres.map((g: Genre) => g.name).join(", ")
                                    : "Chưa có thể loại"}
                              </p>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-1.5 text-[13px] font-mono text-[#A9B4C7]">
                              <Clock className="w-3.5 h-3.5 text-[#7F8CA3]" />
                              <span>{movie.duration} phút</span>
                            </div>
                          </TableCell>

                          <TableCell>
                            <InternalBadge variant={normalizeAgeRating(movie.age_rating)}>
                              {movie.age_rating}
                            </InternalBadge>
                          </TableCell>

                          <TableCell>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border",
                                movie.origin === "Vietnam"
                                  ? "border-[#FF6B81]/40 bg-[#FF6B81]/15 text-[#FF6B81]"
                                  : "border-[#5EA1FF]/40 bg-[#5EA1FF]/15 text-[#5EA1FF]"
                              )}
                            >
                              {movie.origin === "Vietnam" ? (
                                <Flag className="w-3 h-3 mr-0.5" />
                              ) : (
                                <Globe2 className="w-3 h-3 mr-0.5" />
                              )}
                              {movie.origin === "Vietnam" ? "Việt Nam" : "Quốc Tế"}
                            </span>
                          </TableCell>

                          <TableCell>
                            <InternalBadge
                              variant={
                                movie.status === "Now Showing"
                                  ? "now_showing"
                                  : movie.status === "Coming Soon"
                                    ? "coming_soon"
                                    : "ended"
                              }
                            >
                              {movie.status === "Now Showing"
                                ? "Đang chiếu"
                                : movie.status === "Coming Soon"
                                  ? "Sắp chiếu"
                                  : "Đã kết thúc"}
                            </InternalBadge>
                          </TableCell>

                          <TableCell className="text-right pr-6">
                            <div className="flex items-center justify-end gap-2">
                              <InternalTableAction
                                icon={Eye}
                                actionType="view"
                                title="Xem chi tiết"
                                onClick={() => navigate(`/admin/movies/${movie.id}`)}
                              />

                              <InternalTableAction
                                icon={Edit}
                                actionType="edit"
                                title="Chỉnh sửa"
                                onClick={() => handleEdit(movie)}
                              />

                              <InternalTableAction
                                icon={Trash2}
                                actionType="delete"
                                title="Xóa phim"
                                onClick={() => handleDelete(movie.id)}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Genres Management */}
        <TabsContent value="genres" className="space-y-4">
          <Card className="bg-[#101A2B] border border-[#22324A] rounded-2xl shadow-xl overflow-hidden">
            <CardHeader className="p-5 border-b border-[#22324A] flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#FF9B3F]" />
                <CardTitle className="text-[18px] font-bold text-[#F4F7FB]">Danh Mục Thể Loại Điện Ảnh</CardTitle>
              </div>
              <Button
                size="sm"
                className="bg-[#FF9B3F] hover:bg-[#FFB357] text-[#09111C] font-bold rounded-xl text-xs h-10 px-4 gap-2"
                onClick={() => {
                  setGenreFormData({ name: "", description: "" });
                  setShowAddGenreModal(true);
                }}
              >
                <Plus className="w-4 h-4 stroke-[2.5]" /> Thêm Thể Loại
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-[#22324A] bg-[#0D1624] hover:bg-transparent">
                    <TableHead className="w-[70px] text-[13px] uppercase font-semibold text-[#7F8CA3] pl-6">#</TableHead>
                    <TableHead className="text-[13px] uppercase font-semibold text-[#7F8CA3]">Tên Thể Loại</TableHead>
                    <TableHead className="w-[160px] text-[13px] uppercase font-semibold text-[#7F8CA3] text-center">Số Phim Thuộc Về</TableHead>
                    <TableHead className="w-[140px] text-[13px] uppercase font-semibold text-[#7F8CA3] text-right pr-6">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {genreLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-[#7F8CA3]">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#FF9B3F]" />
                      </TableCell>
                    </TableRow>
                  ) : genres.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-[#7F8CA3]">
                        Chưa có thể loại nào trong cơ sở dữ liệu
                      </TableCell>
                    </TableRow>
                  ) : (
                    (genres as (Genre & { movie_count?: number })[]).map((genre, idx) => (
                      <TableRow key={genre.id} className="border-b border-[#22324A] hover:bg-[#18283F] transition-colors">
                        <TableCell className="pl-6 text-[#A9B4C7] font-mono text-xs">{idx + 1}</TableCell>
                        <TableCell className="font-semibold text-[#F4F7FB] text-[15px]">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-[#FF9B3F]" />
                            {genre.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FF9B3F]/15 text-[#FF9B3F] border border-[#FF9B3F]/30">
                            {genre.movie_count ?? 0} phim
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-2">
                            <InternalTableAction
                              icon={Edit}
                              actionType="edit"
                              title="Chỉnh sửa thể loại"
                              onClick={() => {
                                setEditingGenre(genre);
                                setGenreFormData({
                                  name: genre.name,
                                  description: (genre as any).description ?? "",
                                });
                                setShowEditGenreModal(true);
                              }}
                            />
                            <InternalTableAction
                              icon={Trash2}
                              actionType="delete"
                              title="Xóa thể loại"
                              onClick={() => handleDeleteGenre(genre)}
                              disabled={(genre.movie_count ?? 0) > 0}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>

          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Movie Dialog */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="bg-[#0A101D] border border-white/10 text-white sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
              <Edit className="w-5 h-5 text-amber-400" />
              Chỉnh Sửa Thông Tin Phim
            </DialogTitle>
            <DialogDescription className="text-xs text-white/50">
              Cập nhật dữ liệu phim {selectedMovie?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Tên phim *</Label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/70">Thời lượng (phút) *</Label>
                <Input
                  type="number"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  className="bg-black/50 border-white/10 text-white rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/70">Phân loại *</Label>
                <Select
                  value={formData.age_rating}
                  onValueChange={(value) =>
                    setFormData({ ...formData, age_rating: value })
                  }
                >
                  <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                    <SelectItem value="P">P - Phổ biến</SelectItem>
                    <SelectItem value="K">K - Trẻ em</SelectItem>
                    <SelectItem value="T13">T13 - Từ 13 tuổi</SelectItem>
                    <SelectItem value="T16">T16 - Từ 16 tuổi</SelectItem>
                    <SelectItem value="T18">T18 - Từ 18 tuổi</SelectItem>
                    <SelectItem value="C">C - Cấm</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/70">Nguồn gốc *</Label>
                <Select
                  value={formData.origin}
                  onValueChange={(value) =>
                    setFormData({ ...formData, origin: value })
                  }
                >
                  <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                    <SelectItem value="Vietnam">🇻🇳 Việt Nam</SelectItem>
                    <SelectItem value="International">🌍 Quốc Tế</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/70">Trạng thái *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger className="bg-black/50 border-white/10 text-white rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0D1525] border-white/10 text-white">
                    <SelectItem value="Coming Soon">Sắp chiếu</SelectItem>
                    <SelectItem value="Now Showing">Đang chiếu</SelectItem>
                    <SelectItem value="Ended">Đã kết thúc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Ngày phát hành *</Label>
              <Input
                type="date"
                value={formData.release_date}
                onChange={(e) =>
                  setFormData({ ...formData, release_date: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Đạo diễn</Label>
              <Input
                value={formData.director}
                onChange={(e) =>
                  setFormData({ ...formData, director: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Diễn viên</Label>
              <Textarea
                rows={2}
                value={formData.cast}
                onChange={(e) =>
                  setFormData({ ...formData, cast: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-white/70">Poster phim</Label>
              {formData.poster_url && !posterFile && (
                <div className="relative inline-block">
                  <img
                    src={getImageUrl(formData.poster_url)}
                    alt="Preview"
                    className="w-24 h-36 object-cover rounded-xl border border-white/20"
                    onError={(e) => {
                      e.currentTarget.src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect fill='%23111' width='200' height='300'/%3E%3Ctext fill='%23555' font-size='14' x='50%25' y='50%25' text-anchor='middle'%3ENo Image%3C/text%3E%3C/svg%3E";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, poster_url: "" })}
                    className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-1 hover:bg-rose-600 shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              {posterFile && (
                <div className="flex items-center gap-2 p-2.5 bg-white/5 border border-white/10 rounded-xl">
                  <Upload className="w-4 h-4 text-[#FF6A1A]" />
                  <span className="text-xs text-white/80 font-mono truncate">{posterFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setPosterFile(null)}
                    className="ml-auto text-rose-400 hover:text-rose-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <Input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPosterFile(file);
                    setFormData({ ...formData, poster_url: "" });
                  }
                }}
                className="bg-black/50 border-white/10 text-white rounded-xl cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">URL Trailer</Label>
              <Input
                value={formData.trailer_url}
                onChange={(e) =>
                  setFormData({ ...formData, trailer_url: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Mô tả</Label>
              <Textarea
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-white/70">Thể loại</Label>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-auto p-2 bg-black/40 rounded-xl border border-white/10">
                {genres.map((genre) => {
                  const checked = formData.genre_ids.includes(genre.id);
                  return (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          genre_ids: checked
                            ? formData.genre_ids.filter((id) => id !== genre.id)
                            : [...formData.genre_ids, genre.id],
                        });
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-lg border text-xs transition-all",
                        checked
                          ? "bg-[#FF6A1A]/20 border-[#FF6A1A] text-white shadow-sm"
                          : "bg-white/[0.02] border-white/10 text-white/50 hover:border-white/20 hover:text-white"
                      )}
                    >
                      {genre.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowEditModal(false)}
              disabled={loading}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl"
            >
              Hủy
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={loading}
              className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Lưu Thay Đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Add Genre */}
      <Dialog open={showAddGenreModal} onOpenChange={setShowAddGenreModal}>
        <DialogContent className="bg-[#0A101D] border border-white/10 text-white sm:max-w-sm rounded-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#FF6A1A]" />
              Thêm Thể Loại Mới
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Tên thể loại *</Label>
              <Input
                placeholder="VD: Hành động, Viễn tưởng..."
                value={genreFormData.name}
                onChange={(e) =>
                  setGenreFormData({ ...genreFormData, name: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleCreateGenre()}
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Mô tả (tùy chọn)</Label>
              <Input
                placeholder="Mô tả ngắn..."
                value={genreFormData.description}
                onChange={(e) =>
                  setGenreFormData({
                    ...genreFormData,
                    description: e.target.value,
                  })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowAddGenreModal(false)}
              disabled={genreLoading}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl"
            >
              Hủy
            </Button>
            <Button
              onClick={handleCreateGenre}
              disabled={genreLoading}
              className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white rounded-xl font-bold"
            >
              {genreLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Thêm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Edit Genre */}
      <Dialog open={showEditGenreModal} onOpenChange={setShowEditGenreModal}>
        <DialogContent className="bg-[#0A101D] border border-white/10 text-white sm:max-w-sm rounded-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Edit className="w-4 h-4 text-amber-400" />
              Sửa Thể Loại
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Tên thể loại *</Label>
              <Input
                value={genreFormData.name}
                onChange={(e) =>
                  setGenreFormData({ ...genreFormData, name: e.target.value })
                }
                onKeyDown={(e) => e.key === "Enter" && handleUpdateGenre()}
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-white/70">Mô tả (tùy chọn)</Label>
              <Input
                value={genreFormData.description}
                onChange={(e) =>
                  setGenreFormData({
                    ...genreFormData,
                    description: e.target.value,
                  })
                }
                className="bg-black/50 border-white/10 text-white rounded-xl"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowEditGenreModal(false)}
              disabled={genreLoading}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl"
            >
              Hủy
            </Button>
            <Button
              onClick={handleUpdateGenre}
              disabled={genreLoading}
              className="bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl"
            >
              {genreLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Lưu Thay Đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminMovies;
