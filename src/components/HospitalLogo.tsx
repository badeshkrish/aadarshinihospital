import Image from "next/image";

interface HospitalLogoProps {
  size?: number;
  className?: string;
}

export default function HospitalLogo({ size = 48, className = "" }: HospitalLogoProps) {
  return (
    <Image
      src="/images/hospital-logo.png"
      alt="Aadarshini Hospital Logo"
      width={size}
      height={size}
      className={`rounded-full object-contain shrink-0 ${className}`}
      priority
    />
  );
}
