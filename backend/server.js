import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiPlannerRoutes from "./routes/aiPlanner.js";
import aiStudyPartnerRoutes from "./routes/aiStudyPartner.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Study With Me API is running!");
});

app.use("/api/ai-planner", aiPlannerRoutes);
app.use("/api/ai-study-partner", aiStudyPartnerRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});