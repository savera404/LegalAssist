export const roleToModelFormat = (role: "lawyer" | "client"): "Lawyer" | "Client" => {
  return role === "lawyer" ? "Lawyer" : "Client";
};
