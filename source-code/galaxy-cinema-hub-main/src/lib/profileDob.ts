export function profileDobError(value: string, today = new Date()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Vui lòng nhập ngày sinh hợp lệ";
  const [year, month, day] = value.split("-").map(Number);
  const birth = new Date(year, month - 1, day);
  if (birth.getFullYear() !== year || birth.getMonth() !== month - 1 || birth.getDate() !== day) return "Ngày sinh không hợp lệ";
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age--;
  if (birth > today) return "Ngày sinh không được ở tương lai";
  if (age < 13) return "Bạn phải đủ 13 tuổi để sử dụng tài khoản";
  if (age > 100) return "Ngày sinh không hợp lệ (tuổi tối đa 100)";
  return null;
}

export function latestProfileDob(today = new Date()): string {
  return `${today.getFullYear() - 13}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}
