import { getCourseById } from "@/app/actions/course";
import { notFound } from "next/navigation";
import CourseLayoutClient from "@/components/CourseLayoutClient";

export default async function CourseLayoutPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = await getCourseById(courseId);

  if (!course) {
    notFound();
  }

  return <CourseLayoutClient course={course as any} />;
}
