
"use client"

import * as React from "react"
import { format, subDays, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, startOfToday, endOfToday, isSameDay } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"
import { enUS, ms } from 'date-fns/locale';

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose
} from "@/components/ui/drawer"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useLanguage } from "@/hooks/use-language"

interface DateRangePickerProps {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
  className?: string;
}

export function DateRangePicker({
  date,
  setDate,
  className,
}: DateRangePickerProps) {
  const { t, language } = useLanguage();
  const [isPickerOpen, setPickerOpen] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [activePreset, setActivePreset] = React.useState<string | undefined>(undefined);


  const presets = [
    { value: "today", label: t('datePresets.today') },
    { value: "yesterday", label: t('datePresets.yesterday') },
    { value: "weekly", label: t('datePresets.last7Days') },
    { value: "monthly", label: t('datePresets.thisMonth') },
    { value: "yearly", label: t('datePresets.thisYear') },
  ];

  const handlePresetChange = (value: string) => {
    const now = new Date();
    let newDate: DateRange | undefined;
    setActivePreset(value);

    switch (value) {
      case "today":
        newDate = { from: startOfToday(), to: endOfToday() };
        break;
      case "yesterday":
        const yesterday = subDays(now, 1);
        newDate = { from: startOfDay(yesterday), to: endOfDay(yesterday) };
        break;
      case "weekly":
        newDate = { from: subDays(now, 6), to: now };
        break;
      case "monthly":
        newDate = { from: startOfMonth(now), to: endOfMonth(now) };
        break;
      case "yearly":
        newDate = { from: startOfYear(now), to: endOfYear(now) };
        break;
    }
    setDate(newDate);
  };
  
  const getButtonText = () => {
    const locale = language === 'ms' ? ms : enUS;
    if (date?.from) {
      if (date.to) {
        if (isSameDay(date.from, date.to)) {
          return format(date.from, "d MMM, yyyy", { locale });
        }
        return `${format(date.from, "d MMM, yyyy", { locale })} - ${format(date.to, "d MMM, yyyy", { locale })}`;
      }
      return format(date.from, "d MMM, yyyy", { locale });
    }
    return t('datePresets.selectDateRange');
  };

  const handleDateSelect = (selectedDate: DateRange | undefined) => {
    setDate(selectedDate);
    setActivePreset(undefined); // Reset preset when custom date is selected
  }
  
  const PickerContent = (
     <div className="flex flex-col">
       <div className="p-3 border-b">
         <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
            <CarouselContent className="-ml-2">
                {presets.map(preset => (
                    <CarouselItem key={preset.value} className="pl-2 basis-auto">
                        <Button
                            variant={activePreset === preset.value ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => handlePresetChange(preset.value)}
                            className="px-3"
                            >
                            {preset.label}
                        </Button>
                    </CarouselItem>
                ))}
            </CarouselContent>
         </Carousel>
        </div>
       <div className="flex flex-col">
        <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleDateSelect}
            numberOfMonths={isDesktop ? 2 : 1}
            disabled={{ after: new Date() }}
        />
       </div>
     </div>
  );

  const DesktopPicker = (
    <Popover open={isPickerOpen} onOpenChange={setPickerOpen}>
      <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full sm:w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {getButtonText()}
          </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
            {PickerContent}
            <div className="p-3 border-t flex justify-end">
                <Button size="sm" onClick={() => setPickerOpen(false)}>{t('common.done')}</Button>
            </div>
      </PopoverContent>
    </Popover>
  );

  const MobilePicker = (
    <Drawer open={isPickerOpen} onOpenChange={setPickerOpen}>
      <DrawerTrigger asChild>
        <Button
          id="date-mobile"
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {getButtonText()}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>{t('datePresets.selectDateRange')}</DrawerTitle>
          <DrawerDescription>
            {t('datePresets.dialogDescription')}
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4 pt-0">
          {PickerContent}
        </div>
        <DrawerFooter className="pt-2">
            <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => {
                  setDate(undefined);
                  setActivePreset(undefined);
                }}>{t('common.reset')}</Button>
                 <DrawerClose asChild>
                    <Button>{t('common.done')}</Button>
                </DrawerClose>
            </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );

  return isDesktop ? DesktopPicker : MobilePicker;
}
