import passcodeRoutes from "./routes/passcodeRoutes.js";
import pendingRoutes from "./routes/pendingRoutes.js";

export default (app) => {
  app.use("/api/super-admin/passcodes", passcodeRoutes);
  app.use("/api/super-admin/pending-approvals", pendingRoutes);
};
