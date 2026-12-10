<div className="saved-plans-section">
    <h2>My Saved Plans</h2>

    {savedPlansLoading ? (
        <p>Loading saved plans...</p>
    ) : savedPlans.length === 0 ? (
        <p>You haven't saved any study plans yet.</p>
    ) : (
        <div className="saved-plans-list">
            {savedPlans.map((savedPlan) => (
                <div className="saved-plan-card" key={savedPlan.id}>

                    <div className="saved-plan-info">
                        <div className="saved-plan-title">
                            <h3>{savedPlan.plan_title}</h3>
                            <span>Saved Study Plan</span>
                        </div>

                        <p>Subjects: {savedPlan.subjects}</p>

                        <p>
                            Deadline: {savedPlan.deadline || "Not set"}
                        </p>

                        <p>
                            Created: {new Date(
                                savedPlan.created_at
                            ).toLocaleString()}
                        </p>
                    </div>

                    <div className="saved-plan-actions">
                        <button
                            type="button"
                            onClick={() => handleOpenSavedPlan(savedPlan)}
                        >
                            Open Plan
                        </button>

                        <button
                            type="button"
                            className="delete-plan-btn"
                            onClick={() => handleDeleteSavedPlan(savedPlan.id)}
                        >
                            Delete Plan
                        </button>
                    </div>

                </div>
            ))}
        </div>
    )}
</div>