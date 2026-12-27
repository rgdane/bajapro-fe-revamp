import TeacherLevelList from "@/features/teacher-course/components/TeacherLevelList";
import ReportPageContainer from "@/features/student-course/components/ReportPageContainer";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return (
    <ReportPageContainer>
      <TeacherLevelList courseId={Number(courseId)} />
    </ReportPageContainer>
  );
}
