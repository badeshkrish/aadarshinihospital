interface WelcomeRunningBarProps {
  hospitalName?: string;
  compact?: boolean;
}

export default function WelcomeRunningBar({
  hospitalName = "Aadarshini Hospital",
  compact = false,
}: WelcomeRunningBarProps) {
  const text = `Welcome to ${hospitalName}`;
  const items = Array.from({ length: 8 }, (_, index) => (
    <span key={index} className="welcome-running-item">
      {text}
      <span className="welcome-running-star" aria-hidden="true">
        ★
      </span>
    </span>
  ));

  return (
    <div
      className={`welcome-running-bar${compact ? " welcome-running-bar--compact" : ""}`}
      aria-label={text}
    >
      <div className="welcome-running-track">{items}</div>
    </div>
  );
}
