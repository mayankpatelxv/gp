export default function Footer({ services }) {
  return (
    <footer className="footer">
      <div>Gujarat SecureVision v4.2.1 | SCRB — State Crime Records Bureau</div>
      <div className="svc">
        {services.map((s) => (
          <span key={s.name}>
            <i className={`dot ${s.tone}`} />
            {s.name}: {s.state}
          </span>
        ))}
      </div>
      <div>Powered by Gujarat Police IT Cell | Secure Channel Encrypted</div>
    </footer>
  );
}
