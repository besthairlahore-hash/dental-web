import React from "react";
import { redirect } from "next/navigation";
import { getStaffSession } from "@brightnest/shared/staff-auth";

export default async function DentistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession(["admin", "dentist"]);
  if (!session) {
    redirect("/login");
  }

  return <>{children}</>;
}
