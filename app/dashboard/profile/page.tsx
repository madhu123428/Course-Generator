import { auth, currentUser } from "@clerk/nextjs/server";
import { getUserByUsername } from "@/app/actions/user";
import { getUserCourses } from "@/app/actions/course";
import ProfileClient from "@/components/ProfileClient";

export default async function ProfilePage() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const clerkUser = await currentUser();
  const name = clerkUser?.username || clerkUser?.emailAddresses[0]?.emailAddress.split("@")[0] || "User";
  
  // Fetch DB user profile and user courses concurrently on the server
  const [profile, userCourses] = await Promise.all([
    getUserByUsername(name),
    getUserCourses(userId)
  ]);

  const joinedDate = clerkUser?.createdAt 
    ? new Date(clerkUser.createdAt).toLocaleDateString()
    : "Recently";

  return (
    <ProfileClient
      clerkUser={{
        username: name,
        email: clerkUser?.emailAddresses[0]?.emailAddress || "",
        joinedDate,
        firstName: clerkUser?.firstName || "",
        lastName: clerkUser?.lastName || "",
        imageUrl: clerkUser?.imageUrl || "",
      }}
      profile={profile}
      courses={userCourses as any}
    />
  );
}
