import { Icon } from "./Icons";

export default function StatCards({ stats }) {
  return (
    <section className="stats">
      <article className="stat">
        <div>
          <h3>TOTAL CAMERAS</h3>
          <div className="num">{stats.totalCameras}</div>
          <p>Statewide network</p>
          <div className="delta up">+2 this month</div>
        </div>
        <div className="icon-bubble blue">
          <Icon name="cam" />
        </div>
      </article>
      <article className="stat">
        <div>
          <h3>ONLINE</h3>
          <div className="num" style={{ color: "var(--green)" }}>
            {stats.online}
          </div>
          <p>{stats.uptime}% uptime</p>
          <div className="delta">{stats.offline} offline</div>
        </div>
        <div className="icon-bubble green" />
      </article>
      <article className="stat alert">
        <div>
          <h3>ACTIVE ALERTS</h3>
          <div className="num">{stats.alerts}</div>
          <p>Requires attention</p>
          <div className="delta">
            Critical: {stats.critical} · High: {stats.high}
          </div>
        </div>
        <div className="icon-bubble red">
          <Icon name="alert" />
        </div>
      </article>
      <article className="stat ai">
        <div>
          <h3>AI EVENTS TODAY</h3>
          <div className="num">{stats.aiEvents}</div>
          <p>Last 24 hours</p>
          <div className="delta up">+{stats.aiDelta} vs yesterday</div>
        </div>
        <div className="icon-bubble teal">
          <Icon name="bot" />
        </div>
      </article>
    </section>
  );
}
