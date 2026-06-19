import {
  Ambulance,
  Stethoscope,
  Pill,
  FlaskConical,
  Baby,
  Heart,
  Bone,
  Ear,
  Sparkles,
  Smile,
  Activity,
  ClipboardList,
  HeartPulse,
  Building2,
  Calendar,
  Phone,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  ambulance: Ambulance,
  stethoscope: Stethoscope,
  pill: Pill,
  flask: FlaskConical,
  baby: Baby,
  heart: Heart,
  bone: Bone,
  ear: Ear,
  sparkles: Sparkles,
  smile: Smile,
  activity: Activity,
  clipboard: ClipboardList,
  "heart-pulse": HeartPulse,
  building: Building2,
  calendar: Calendar,
  phone: Phone,
};

interface IconProps {
  name: string;
  className?: string;
}

export default function Icon({ name, className = "w-6 h-6" }: IconProps) {
  const IconComponent = iconMap[name] || Stethoscope;
  return <IconComponent className={className} />;
}
