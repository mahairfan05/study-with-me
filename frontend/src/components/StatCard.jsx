import './StatCard.css';
const StatCard = ({ title, value, icon, color, subtitle }) => {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span style={{ color: color }}>{icon}</span>
      </div>

      <h2>{value}</h2>

      <p className="stat-title">{title}</p>

      <p className="stat-subtitle">{subtitle}</p>
    </div>
  );
};

export default StatCard;