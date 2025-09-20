"use client";

import ParentView from "@/components/parent-view";
import ChildView from "@/components/child-view";
import { useCurrentUser } from "@/hooks/use-current-user";
import { users as allUsers } from "@/lib/data";

export default function DashboardPage() {
  const { currentUser } = useCurrentUser();
  
  if (!currentUser) return null;

  if (currentUser.isParent) {
    const children = allUsers.filter(
      (user) => user.parentEmail === currentUser.email
    );
    return <ParentView parent={currentUser} childrenData={children} />;
  } else {
    return <ChildView child={currentUser} />;
  }
}
