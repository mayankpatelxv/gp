export default function LiveFeeds({ feeds, now }) {
  const ts = now.toLocaleTimeString("en-GB", { hour12: false });
  return (
    <section>
      <div className="feeds-h">
        <span>Live Feeds — AI Monitoring Active ({feeds.length} of 47 shown)</span>
        <span className="chip">ANPR + PERSON + VEHICLE</span>
      </div>
      <div className="feeds">
        {feeds.map((f) => (
          <article key={f.id} className={`feed ${f.status === "alert" ? "alert" : ""}`}>
            <div className="feed-top">
              <span className={`live ${f.status === "alert" ? "" : "ok"}`}>
                {f.status === "alert" ? "LIVE · ALERT" : "LIVE"}
              </span>
              <span>{f.id}</span>
              <span>{ts}</span>
            </div>
            <div className={`scene ${f.scene}`}>
              <div className="road" />
              {f.detections.map((d, i) => (
                <div
                  key={i}
                  className={`bbox ${d.color}`}
                  style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, height: `${d.h}%` }}
                >
                  <span>{d.type}</span>
                </div>
              ))}
              <div className="scan" />
            </div>
            <div className="feed-loc">
              {f.title}
              {f.status === "alert" && <span className="alert-tag">ALERT ACTIVE</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
