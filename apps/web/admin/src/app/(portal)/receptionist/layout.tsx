import React from "react";
import { redirect } from "next/navigation";
import { getStaffSession } from "@brightnest/shared/staff-auth";

export default async function ReceptionistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession(["admin", "receptionist"]);
  if (!session) {
    redirect("/login");
  }

  return <>{children}</>;
}
