import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface VndPriceInputProps {
  id: string;
  value: number;
  onValueChange: (value: number) => void;
  className?: string;
}

export function VndPriceInput({ id, value, onValueChange, className }: VndPriceInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const formatted = value > 0 ? Number(value).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) : "";

  useLayoutEffect(() => {
    if (pendingCaret.current !== null && inputRef.current) {
      inputRef.current.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  });

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={formatted}
          placeholder="Ví dụ: 75.000"
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            const raw = event.target.value;
            const digits = raw.replace(/\D/g, "");
            // DECIMAL(10,2) supports up to eight integer digits.
            if (digits.length > 8) return;
            const next = Number(digits);
            const digitsBeforeCaret = raw.slice(0, event.target.selectionStart ?? raw.length).replace(/\D/g, "").length;
            const nextFormatted = next > 0 ? next.toLocaleString("vi-VN") : "";
            let caret = 0;
            let count = 0;
            while (caret < nextFormatted.length && count < digitsBeforeCaret) {
              if (/\d/.test(nextFormatted[caret])) count++;
              caret++;
            }
            pendingCaret.current = caret;
            onValueChange(next);
          }}
          className={cn(className, "pr-16 text-lg font-semibold tabular-nums md:text-lg")}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[#667085]">VNĐ</span>
      </div>
      <p id={`${id}-hint`} className="text-xs text-[#667085]">Nhập số tiền, ví dụ 75000 sẽ hiển thị 75.000 VNĐ.</p>
    </div>
  );
}
