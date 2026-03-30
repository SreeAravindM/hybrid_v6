import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { DateRange } from "react-day-picker";

interface DateRangePickerProps {
  dateFrom: Date;
  dateTo: Date;
  onDateFromChange: (date: Date) => void;
  onDateToChange: (date: Date) => void;
  className?: string;
}

export function DateRangePicker({ dateFrom, dateTo, onDateFromChange, onDateToChange, className }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const range: DateRange = { from: dateFrom, to: dateTo };

  const handleSelect = (r: DateRange | undefined) => {
    if (r?.from) onDateFromChange(r.from);
    if (r?.to) {
      onDateToChange(r.to);
      setOpen(false);
    }
  };

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1.5 font-normal border-cloud-border px-2.5 justify-start"
          >
            <CalendarIcon className="h-3 w-3 text-muted-foreground shrink-0" />
            <span>
              {format(dateFrom, "MMM dd, yyyy")} – {format(dateTo, "MMM dd, yyyy")}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={range}
            onSelect={handleSelect}
            initialFocus
            numberOfMonths={2}
            className={cn("p-3 pointer-events-auto")}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
