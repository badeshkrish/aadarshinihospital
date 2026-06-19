import Link from "next/link";
import { FlaskConical, Download, Shield, Clock } from "lucide-react";

export default function LabReportsDownloadSection() {
  return (
    <section className="py-16 bg-gradient-to-br from-blue-50 to-white">
      <div className="site-container">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-100 text-secondary px-3 py-1 rounded-full text-sm font-medium mb-4">
              <FlaskConical className="w-4 h-4" />
              Laboratory Services
            </div>
            <h2 className="section-title">Lab Reports Download</h2>
            <p className="section-subtitle mb-6">
              Access your completed lab reports securely from the Patient Portal.
              Download reports anytime after your tests are processed.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                { icon: Shield, text: "Secure patient login required" },
                { icon: Download, text: "Download reports as printable files" },
                { icon: Clock, text: "Available after report completion" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  {item.text}
                </li>
              ))}
            </ul>
            <Link href="/portal" className="btn-primary">
              <Download className="w-4 h-4" />
              Access Patient Portal
            </Link>
          </div>

          <div className="card bg-white border-blue-100">
            <h3 className="font-bold text-lg mb-4">How to download your report</h3>
            <ol className="space-y-4 text-sm text-muted">
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  1
                </span>
                <span>Login to the Patient Portal with your Patient ID and password.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  2
                </span>
                <span>Open the <strong className="text-foreground">Lab Reports</strong> tab.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  3
                </span>
                <span>Click <strong className="text-foreground">Download Report</strong> on any completed test.</span>
              </li>
            </ol>
            <p className="text-xs text-muted mt-6 bg-slate-50 rounded-lg p-3">
              Demo login: Patient ID <strong>AH001</strong> / Password <strong>demo123</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
