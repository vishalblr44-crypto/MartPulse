import "./VolcanoScene.css";

export default function VolcanoScene({ isActive, onToggle }) {
  return (
    <div className={`volcano-scene ${isActive ? "is-erupting" : "is-dormant"}`}>
      <div className="volcano-atmosphere" aria-hidden="true" />
      <div className="volcano-smoke" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="volcano-mountain" aria-hidden="true">
        <span className="volcano-lava-flow volcano-lava-flow-left" />
        <span className="volcano-lava-flow volcano-lava-flow-right" />
        <span className="volcano-ridge" />
      </div>
      <div className="volcano-embers" aria-hidden="true" />
      <button
        type="button"
        onClick={onToggle}
        className="volcano-trigger"
        aria-pressed={isActive}
        aria-label={isActive ? "Put the volcano to sleep" : "Activate the volcano"}
        title={isActive ? "Put the volcano to sleep" : "Activate the volcano"}
      />
    </div>
  );
}
