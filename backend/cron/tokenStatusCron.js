import cron from "node-cron";
import ICOProject from "../models/ICOProject.js";

export const startTokenStatusCron = () => {
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      const projects = await ICOProject.find({
        stages: { $exists: true, $ne: [] }
      });

      for (const project of projects) {
        const stages = project.stages.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );

        let status = "UPCOMING";

        if (now > stages[stages.length - 1].endDate) {
          status = "ENDED";
        } else if (
          stages.some(
            s => now >= s.startDate && now <= s.endDate
          )
        ) {
          status = "LIVE";
        }

        if (project.status !== status) {
          project.status = status;
          await project.save();
        }
      }

      console.log("✔ ICO status cron executed");
    } catch (err) {
      console.error("❌ ICO cron error", err);
    }
  });
};
