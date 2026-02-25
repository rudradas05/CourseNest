import { useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CheckCircle2, CirclePlay, LockKeyhole, Plus } from "lucide-react";
import { PageReveal } from "@/components/motion/page-reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { createLesson, fetchCourseById, fetchPurchases, purchaseCourse } from "@/lib/api";
import { getErrorMessage } from "@/lib/error";
import { formatCurrency } from "@/lib/utils";

export function CourseDetailsPage() {
  const { courseId = "" } = useParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");

  const courseQuery = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => fetchCourseById(courseId),
    enabled: Boolean(courseId),
  });

  const purchasesQuery = useQuery({
    queryKey: ["purchases", user?.id],
    queryFn: () => fetchPurchases(user!.id),
    enabled: Boolean(user?.id && user.role === "STUDENT"),
  });

  const alreadyPurchased = useMemo(() => {
    if (!purchasesQuery.data || !courseId) {
      return false;
    }
    return purchasesQuery.data.some((purchase) => purchase.courseId === courseId);
  }, [courseId, purchasesQuery.data]);

  const purchaseMutation = useMutation({
    mutationFn: () => purchaseCourse(courseId),
    onSuccess: () => {
      toast.success("Course purchased successfully");
      void queryClient.invalidateQueries({ queryKey: ["purchases", user?.id] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to purchase this course"));
    },
  });

  const lessonMutation = useMutation({
    mutationFn: () =>
      createLesson({
        title: lessonTitle,
        content: lessonContent,
        courseId,
      }),
    onSuccess: () => {
      toast.success("Lesson added");
      setLessonTitle("");
      setLessonContent("");
      void queryClient.invalidateQueries({ queryKey: ["course", courseId] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to create lesson"));
    },
  });

  const course = courseQuery.data;
  const canManageLessons =
    Boolean(user) && user?.role === "INSTRUCTOR" && user.id === course?.instructorId;

  const handleLessonSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    lessonMutation.mutate();
  };

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-2/5" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (courseQuery.isError || !course) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course unavailable</CardTitle>
          <CardDescription>
            {getErrorMessage(courseQuery.error, "This course could not be loaded.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to="/courses">Back to courses</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <PageReveal>
      <section className="space-y-8">
        <div className="rounded-2xl border border-border/70 bg-card/80 p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              <Badge>{formatCurrency(course.price)}</Badge>
              <h1 className="font-heading text-3xl font-bold tracking-tight">{course.title}</h1>
              <p className="text-muted-foreground">
                {course.description || "No description provided yet."}
              </p>
            </div>

            <div className="w-full max-w-xs rounded-xl border border-border bg-background/80 p-4">
              <p className="font-heading text-lg font-semibold">Course access</p>
              {user?.role === "STUDENT" ? (
                <div className="mt-3 space-y-2">
                  {alreadyPurchased ? (
                    <div className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
                      <CheckCircle2 className="h-4 w-4" />
                      Purchased
                    </div>
                  ) : (
                    <Button
                      onClick={() => purchaseMutation.mutate()}
                      disabled={!isAuthenticated || purchaseMutation.isPending}
                      className="w-full"
                    >
                      {purchaseMutation.isPending ? <Spinner className="mr-2" /> : null}
                      Buy now
                    </Button>
                  )}
                  {!isAuthenticated ? (
                    <p className="text-xs text-muted-foreground">Login as student to purchase.</p>
                  ) : null}
                </div>
              ) : (
                <div className="mt-3 inline-flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm text-secondary-foreground">
                  <LockKeyhole className="h-4 w-4" />
                  Instructor view
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold">Lessons</h2>

            {course.lessons?.length ? (
              <div className="grid gap-3">
                {course.lessons.map((lesson, index) => (
                  <motion.article
                    key={lesson.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                    className="rounded-xl border border-border/70 bg-card p-4"
                  >
                    <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                      <CirclePlay className="h-3.5 w-3.5" />
                      Lesson {index + 1}
                    </p>
                    <h3 className="font-heading text-lg font-semibold">{lesson.title}</h3>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                      {lesson.content}
                    </p>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-muted-foreground">
                No lessons added yet.
              </div>
            )}
          </div>

          {canManageLessons ? (
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Add a lesson</CardTitle>
                <CardDescription>This course belongs to you. Publish new content here.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLessonSubmit} className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="lesson-title">Lesson title</Label>
                    <Input
                      id="lesson-title"
                      required
                      value={lessonTitle}
                      onChange={(event) => setLessonTitle(event.target.value)}
                      placeholder="Introduction to the module"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lesson-content">Lesson content</Label>
                    <Textarea
                      id="lesson-content"
                      required
                      value={lessonContent}
                      onChange={(event) => setLessonContent(event.target.value)}
                      placeholder="Write detailed content for this lesson"
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={lessonMutation.isPending}>
                    {lessonMutation.isPending ? <Spinner className="mr-2" /> : <Plus className="h-4 w-4" />}
                    Publish lesson
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>
    </PageReveal>
  );
}
