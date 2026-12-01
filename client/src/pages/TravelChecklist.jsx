import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/TravelChecklist.css";

function TravelChecklist() {
  const [plans, setPlans] = useState([]);
  const [checklists, setChecklists] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [checklist, setChecklist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

  // Fetch travel plans and existing checklists
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [plansResponse, checklistResponse] = await Promise.all([
        API.get("/travel-plans", getConfig()),
        API.get("/travel-checklists", getConfig())
      ]);

      const fetchedPlans = plansResponse.data.plans || [];
      const fetchedChecklists =
        checklistResponse.data.checklists || [];

      setPlans(fetchedPlans);
      setChecklists(fetchedChecklists);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load travel checklists."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Select a travel plan
  const handlePlanChange = (planId) => {
    setSelectedPlan(planId);
    setMessage("");
    setError("");

    const existingChecklist = checklists.find(
      (item) => {
        const planIdFromChecklist =
          item.travelPlan?._id || item.travelPlan;

        return String(planIdFromChecklist) === String(planId);
      }
    );

    setChecklist(existingChecklist || null);
  };

  // Create a new checklist
  const createChecklist = async () => {
    if (!selectedPlan) {
      setError("Please select a travel plan first.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await API.post(
        "/travel-checklists",
        { travelPlanId: selectedPlan },
        getConfig()
      );

      const newChecklist = response.data.checklist;

      setChecklist(newChecklist);

      setChecklists((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === newChecklist._id
        );

        return alreadyExists
          ? previous.map((item) =>
              item._id === newChecklist._id
                ? newChecklist
                : item
            )
          : [...previous, newChecklist];
      });

      setMessage("Safety checklist is ready!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create checklist."
      );
    }
  };

  // Update checklist item
  const toggleItem = async (itemId, currentStatus) => {
    try {
      setError("");
      setMessage("");

      const response = await API.patch(
        "/travel-checklists/update-item",
        {
          checklistId: checklist._id,
          itemId,
          isCompleted: !currentStatus
        },
        getConfig()
      );

      const updatedChecklist = response.data.checklist;

      setChecklist(updatedChecklist);

      setChecklists((previous) =>
        previous.map((item) =>
          item._id === updatedChecklist._id
            ? updatedChecklist
            : item
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update checklist item."
      );
    }
  };

  const completedItems =
    checklist?.items?.filter((item) => item.isCompleted).length || 0;

  const totalItems = checklist?.items?.length || 0;

  const progress =
    totalItems > 0
      ? Math.round((completedItems / totalItems) * 100)
      : 0;

  if (loading) {
    return (
      <div className="checklist-loading">
        Loading Safety Checklist...
      </div>
    );
  }

  return (
    <div className="travel-checklist-page">

      <div className="checklist-header">
        <h1>Destination Safety Checklist</h1>
        <p>
          Prepare for a safer journey by completing these important
          travel safety tasks.
        </p>
      </div>

      <div className="checklist-container">

        <div className="checklist-selection">
          <label>Select Your Travel Plan</label>

          <select
            value={selectedPlan}
            onChange={(e) => handlePlanChange(e.target.value)}
          >
            <option value="">Choose a travel plan</option>

            {plans.map((plan) => (
              <option key={plan._id} value={plan._id}>
                {plan.destinationCity}, {plan.destinationCountry}
              </option>
            ))}
          </select>

          {plans.length === 0 && (
            <p className="checklist-empty">
              You haven't created any travel plans yet.
              Please create a travel plan first.
            </p>
          )}

          {selectedPlan && !checklist && (
            <button
              className="create-checklist-btn"
              onClick={createChecklist}
            >
              Generate Safety Checklist
            </button>
          )}
        </div>

        {message && (
          <div className="checklist-success">
            {message}
          </div>
        )}

        {error && (
          <div className="checklist-error">
            {error}
          </div>
        )}

        {checklist && (
          <div className="checklist-content">

            <div className="checklist-progress">
              <div className="progress-heading">
                <h2>Your Safety Progress</h2>
                <span>{progress}% Completed</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p>
                {completedItems} of {totalItems} tasks completed
              </p>
            </div>

            <div className="checklist-items">
              {checklist.items.map((item, index) => (
                <label
                  key={item._id}
                  className={`checklist-item ${
                    item.isCompleted ? "completed" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.isCompleted}
                    onChange={() =>
                      toggleItem(item._id, item.isCompleted)
                    }
                  />

                  <span className="checklist-number">
                    {index + 1}.
                  </span>

                  <span className="checklist-title">
                    {item.title}
                  </span>

                  <span className="checklist-status">
                    {item.isCompleted ? "Completed" : "Pending"}
                  </span>
                </label>
              ))}
            </div>

            {progress === 100 && (
              <div className="checklist-complete">
                🎉 Congratulations! You've completed all your
                travel safety tasks.
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default TravelChecklist;