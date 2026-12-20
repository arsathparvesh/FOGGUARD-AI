
import React, { useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  Car,
  CloudFog,
  Lightbulb,
  Eye,
  Route,
  HeartPulse,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle,
  Info,
} from "lucide-react";

import "../../styles/SafetyTips.css";

const tipsData = [
  {
    id: 1,
    title: "Reduce Speed in Fog",
    description:
      "Drive at a speed suitable for the available visibility. Avoid sudden acceleration or braking.",
    category: "Driving",
    icon: Car,
    priority: "High",
  },
  {
    id: 2,
    title: "Maintain Safe Distance",
    description:
      "Keep enough distance from the vehicle ahead so you have time to respond safely.",
    category: "Driving",
    icon: Route,
    priority: "High",
  },
  {
    id: 3,
    title: "Use Appropriate Lights",
    description:
      "Use your vehicle's low-beam headlights when visibility is poor. Avoid high beams in dense fog.",
    category: "Driving",
    icon: Lightbulb,
    priority: "High",
  },
  {
    id: 4,
    title: "Check Weather Conditions",
    description:
      "Review reliable weather forecasts and official advisories before travelling.",
    category: "Weather",
    icon: CloudFog,
    priority: "Medium",
  },
  {
    id: 5,
    title: "Stay Alert",
    description:
      "Pay attention to road signs, other road users and changing weather conditions.",
    category: "Awareness",
    icon: Eye,
    priority: "Medium",
  },
  {
    id: 6,
    title: "Plan Your Route",
    description:
      "Check your route before departure and consider delaying non-essential travel during severe conditions.",
    category: "Travel",
    icon: Route,
    priority: "Medium",
  },
  {
    id: 7,
    title: "Keep Emergency Contacts",
    description:
      "Keep important emergency contacts accessible and make sure your phone has sufficient battery.",
    category: "Emergency",
    icon: HeartPulse,
    priority: "High",
  },
  {
    id: 8,
    title: "Avoid Sudden Stops",
    description:
      "Avoid stopping unexpectedly on the road. If you must stop, move to a safe location away from traffic.",
    category: "Driving",
    icon: AlertTriangle,
    priority: "High",
  },
  {
    id: 9,
    title: "Check Vehicle Condition",
    description:
      "Before travelling, check that your lights, brakes, tyres and windscreen wipers are working properly.",
    category: "Travel",
    icon: CheckCircle,
    priority: "Medium",
  },
];

function SafetyTips() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [savedTips, setSavedTips] = useState([]);

  const categories = [
    "All",
    "Driving",
    "Weather",
    "Awareness",
    "Travel",
    "Emergency",
  ];

  const filteredTips = useMemo(() => {
    return tipsData.filter((tip) => {
      const matchesCategory =
        category === "All" || tip.category === category;

      const searchText = search.toLowerCase();

      const matchesSearch =
        tip.title.toLowerCase().includes(searchText) ||
        tip.description.toLowerCase().includes(searchText) ||
        tip.category.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const toggleSave = (id) => {
    setSavedTips((previous) =>
      previous.includes(id)
        ? previous.filter((tipId) => tipId !== id)
        : [...previous, id]
    );
  };

  return (
    <div className="safety-page">

      {/* HEADER */}
      <header className="safety-header">
        <div>
          <p className="safety-eyebrow">
            FOGGUARD AI / SAFETY CENTER
          </p>

          <h1>Safety Tips & Guidelines</h1>

          <p>
            Simple precautions to help you stay aware
            and make safer travel decisions in foggy weather.
          </p>
        </div>

        <div className="safety-header-icon">
          <ShieldCheck size={32} />
        </div>
      </header>

      {/* HERO NOTICE */}
      <section className="safety-hero">
        <div className="safety-hero-icon">
          <CloudFog size={34} />
        </div>

        <div>
          <h2>Stay Alert. Stay Safe.</h2>
          <p>
            Poor visibility can make travel difficult.
            Always follow official weather and road safety
            instructions.
          </p>
        </div>
      </section>

      {/* SUMMARY */}
      <section className="safety-stats">

        <article className="safety-stat-card">
          <ShieldCheck size={24} />
          <div>
            <h3>{tipsData.length}</h3>
            <p>Total Safety Tips</p>
          </div>
        </article>

        <article className="safety-stat-card">
          <BookmarkCheck size={24} />
          <div>
            <h3>{savedTips.length}</h3>
            <p>Saved Tips</p>
          </div>
        </article>

        <article className="safety-stat-card">
          <AlertTriangle size={24} />
          <div>
            <h3>
              {tipsData.filter(
                (tip) => tip.priority === "High"
              ).length}
            </h3>
            <p>High Priority Tips</p>
          </div>
        </article>

      </section>

      {/* SEARCH */}
      <section className="safety-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search safety tips..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      {/* FILTERS */}
      <section className="safety-filters">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </section>

      {/* TIPS GRID */}
      <section className="safety-tips-grid">

        {filteredTips.length > 0 ? (
          filteredTips.map((tip) => {
            const Icon = tip.icon;
            const isSaved = savedTips.includes(tip.id);

            return (
              <article className="safety-tip-card" key={tip.id}>

                <div className="safety-tip-top">
                  <div className="safety-tip-icon">
                    <Icon size={24} />
                  </div>

                  <button
                    type="button"
                    className={`safety-save-btn ${
                      isSaved ? "saved" : ""
                    }`}
                    onClick={() => toggleSave(tip.id)}
                    title={isSaved ? "Remove saved tip" : "Save tip"}
                  >
                    {isSaved ? (
                      <BookmarkCheck size={20} />
                    ) : (
                      <Bookmark size={20} />
                    )}
                  </button>
                </div>

                <div className="safety-tip-labels">
                  <span>{tip.category}</span>

                  <span
                    className={`safety-priority ${
                      tip.priority.toLowerCase()
                    }`}
                  >
                    {tip.priority} Priority
                  </span>
                </div>

                <h3>{tip.title}</h3>

                <p>{tip.description}</p>

                <div className="safety-tip-bottom">
                  <ShieldCheck size={16} />
                  <span>Safety Guidance</span>
                </div>

              </article>
            );
          })
        ) : (
          <div className="safety-empty">
            <Search size={35} />
            <h3>No tips found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

      </section>

      {/* IMPORTANT NOTICE */}
      <section className="safety-important">
        <Info size={21} />
        <div>
          <h3>Important Safety Notice</h3>
          <p>
            These tips provide general awareness and are not
            a substitute for official emergency instructions.
            If authorities advise against travel, follow their
            guidance.
          </p>
        </div>
      </section>

    </div>
  );
}

export default SafetyTips;
