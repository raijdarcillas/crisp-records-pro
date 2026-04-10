import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TimelineOption, TimelineState, TIMELINE_LABELS } from "@/hooks/useTimelineFilter";

const OPTIONS: TimelineOption[] = ["daily", "weekly", "monthly", "quarterly", "annual", "custom"];

interface Props {
  timeline: TimelineState;
  setTimeline: (t: TimelineState) => void;
}

const TimelineSelector = ({ timeline, setTimeline }: Props) => {
  const [showCustom, setShowCustom] = useState(false);
  const [tempStart, setTempStart] = useState<Date | undefined>(timeline.customStart);
  const [tempEnd, setTempEnd] = useState<Date | undefined>(timeline.customEnd);

  const handleSelect = (option: TimelineOption) => {
    if (option === "custom") {
      setShowCustom(true);
      return;
    }
    setShowCustom(false);
    setTimeline({ option, customStart: undefined, customEnd: undefined });
  };

  const applyCustom = () => {
    if (tempStart && tempEnd) {
      setTimeline({ option: "custom", customStart: tempStart, customEnd: tempEnd });
    }
  };

  return (
    <div className="space-y-3">
      {/* Chip row */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {OPTIONS.map((opt) => (
          <button
            key={opt}
            onClick={() => handleSelect(opt)}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-xs font-bold tracking-wide transition-colors",
              timeline.option === opt
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground"
            )}
          >
            {TIMELINE_LABELS[opt]}
          </button>
        ))}
      </div>

      {/* Custom date pickers */}
      {(showCustom || timeline.option === "custom") && (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-secondary p-4">
          <div className="flex-1 min-w-[130px]">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Start Date</p>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left text-xs font-semibold">
                  <CalendarDays className="mr-2 h-3.5 w-3.5" />
                  {tempStart ? format(tempStart, "MMM d, yyyy") : "Pick date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={tempStart}
                  onSelect={setTempStart}
                  disabled={(d) => d > new Date()}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex-1 min-w-[130px]">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">End Date</p>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left text-xs font-semibold">
                  <CalendarDays className="mr-2 h-3.5 w-3.5" />
                  {tempEnd ? format(tempEnd, "MMM d, yyyy") : "Pick date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={tempEnd}
                  onSelect={setTempEnd}
                  disabled={(d) => d > new Date() || (tempStart ? d < tempStart : false)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button
            size="sm"
            onClick={applyCustom}
            disabled={!tempStart || !tempEnd}
            className="rounded-full px-5 text-xs font-bold"
          >
            Apply
          </Button>
        </div>
      )}
    </div>
  );
};

export default TimelineSelector;
