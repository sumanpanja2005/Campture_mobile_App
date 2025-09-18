"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type CaptureButtonColor = 'default' | 'accent' | 'secondary';

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resolution: string;
  onResolutionChange: (resolution: string) => void;
  captureButtonColor: CaptureButtonColor;
  onCaptureButtonColorChange: (color: CaptureButtonColor) => void;
}

const resolutions = [
    { value: '640x480', label: 'SD 480p' },
    { value: '1280x720', label: 'HD 720p' },
    { value: '1920x1080', label: 'Full HD 1080p' },
    { value: '3840x2160', label: '4K' },
];

export function SettingsPanel({
  open,
  onOpenChange,
  resolution,
  onResolutionChange,
  captureButtonColor,
  onCaptureButtonColorChange,
}: SettingsPanelProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>
            Customize your capture experience.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 py-6">
          <div className="grid gap-3">
            <Label htmlFor="resolution">Video Resolution</Label>
            <Select value={resolution} onValueChange={onResolutionChange}>
              <SelectTrigger id="resolution" className="w-full">
                <SelectValue placeholder="Select resolution" />
              </SelectTrigger>
              <SelectContent>
                {resolutions.map(r => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-3">
            <Label>Capture Button Color</Label>
            <RadioGroup value={captureButtonColor} onValueChange={(value) => onCaptureButtonColorChange(value as CaptureButtonColor)} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="default" id="color-default" />
                <Label htmlFor="color-default" className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-primary"></div>
                  <span>Default</span>
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="accent" id="color-accent" />
                <Label htmlFor="color-accent" className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-accent"></div>
                  <span>Accent</span>
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="secondary" id="color-secondary" />
                <Label htmlFor="color-secondary" className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-secondary"></div>
                    <span>Secondary</span>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
