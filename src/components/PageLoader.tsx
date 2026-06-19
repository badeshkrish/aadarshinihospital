import HospitalLogo from "@/components/HospitalLogo";
import HospitalBrandName from "@/components/HospitalBrandName";

export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading">
      <div className="page-loader-inner">
        <div className="page-loader-ring">
          <HospitalLogo size={56} />
        </div>
        <HospitalBrandName size="md" className="page-loader-text block" />
        <div className="page-loader-dots">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
