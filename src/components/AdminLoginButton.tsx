import Link from "next/link";

interface AdminLoginButtonProps {
  className?: string;
}

export default function AdminLoginButton({ className = "" }: AdminLoginButtonProps) {
  return (
    <Link
      href="/admin"
      className={`text-green-400 hover:text-green-300 transition-colors text-sm font-medium ${className}`}
    >
      Admin Login
    </Link>
  );
}
