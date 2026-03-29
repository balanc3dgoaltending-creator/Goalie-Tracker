import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import GoalieJournal from "./GoalieJournal";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoalieJournal />
  </StrictMode>
);
