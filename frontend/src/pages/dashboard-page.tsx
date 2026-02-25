import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { PageReveal } from "@/components/motion/page-reveal";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  createCourse,
  deleteCourse,
  fetchCourses,
  fetchPurchases,
  updateCourse,
} from "@/lib/api";
import { getErrorMessage } from "@/lib/error";
import { formatCurrency } from "@/lib/utils";
import type { Course } from "@/types";

interface CourseFormState {
  title: string;
  description: string;
  price: string;
}

const initialForm: CourseFormState = {
  title: "",
  description: "",
  price: "",
};

export function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [createForm, setCreateForm] = useState<CourseFormState>(initialForm);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editForm, setEditForm] = useState<CourseFormState>(initialForm);

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: fetchCourses,
  });

  const purchasesQuery = useQuery({
    queryKey: ["purchases", user?.id],
    queryFn: () => fetchPurchases(user!.id),
    enabled: Boolean(user?.id && user.role === "STUDENT"),
  });

  const myCourses = useMemo(
    () => coursesQuery.data?.filter((course) => course.instructorId === user?.id) ?? [],
    [coursesQuery.data, user?.id],
  );

  const createMutation = useMutation({
    mutationFn: () =>
      createCourse({
        title: createForm.title,
        description: createForm.description || undefined,
        price: Number(createForm.price),
      }),
    onSuccess: () => {
      toast.success("Course created");
      setCreateForm(initialForm);
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to create course"));
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editingCourse) {
        throw new Error("No course selected");
      }

      return updateCourse(editingCourse.id, {
        title: editForm.title,
        description: editForm.description || undefined,
        price: Number(editForm.price),
      });
    },
    onSuccess: () => {
      toast.success("Course updated");
      setEditingCourse(null);
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to update course"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      toast.success("Course deleted");
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to delete course"));
    },
  });

  const openEditDialog = (course: Course) => {
    setEditingCourse(course);
    setEditForm({
      title: course.title,
      description: course.description ?? "",
      price: String(course.price),
    });
  };

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate();
  };

  const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateMutation.mutate();
  };

  const handleDelete = (courseId: string) => {
    const confirmed = window.confirm("Delete this course permanently?");
    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(courseId);
  };

  if (!user) {
    return null;
  }

  return (
    <PageReveal>
      <section className="space-y-8">
        <SectionHeading
          eyebrow="Dashboard"
          title={`Welcome back, ${user.name.split(" ")[0]}`}
          description={
            user.role === "INSTRUCTOR"
              ? "Manage your courses, publish updates, and track your catalog."
              : "Review your purchases and continue learning."
          }
        />

        {user.role === "INSTRUCTOR" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total courses</CardDescription>
                  <CardTitle className="text-2xl">{myCourses.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Published value</CardDescription>
                  <CardTitle className="text-2xl">
                    {formatCurrency(myCourses.reduce((sum, course) => sum + course.price, 0))}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Actions</CardDescription>
                  <CardTitle className="text-lg">Create new content</CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Create a new course</CardTitle>
                <CardDescription>
                  This calls `POST /courses` with your instructor account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateSubmit} className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="create-title">Title</Label>
                    <Input
                      id="create-title"
                      value={createForm.title}
                      onChange={(event) =>
                        setCreateForm((prev) => ({ ...prev, title: event.target.value }))
                      }
                      placeholder="Master React with TypeScript"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="create-price">Price (integer)</Label>
                    <Input
                      id="create-price"
                      type="number"
                      min={1}
                      step={1}
                      value={createForm.price}
                      onChange={(event) =>
                        setCreateForm((prev) => ({ ...prev, price: event.target.value }))
                      }
                      placeholder="129"
                      required
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="create-description">Description</Label>
                    <Textarea
                      id="create-description"
                      value={createForm.description}
                      onChange={(event) =>
                        setCreateForm((prev) => ({ ...prev, description: event.target.value }))
                      }
                      placeholder="Explain what learners will achieve"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? <Spinner className="mr-2" /> : <Plus className="h-4 w-4" />}
                      Create course
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl font-semibold">Your courses</h2>
                <Badge variant="outline">{myCourses.length}</Badge>
              </div>

              {coursesQuery.isLoading ? (
                <Card>
                  <CardContent className="p-6 text-sm text-muted-foreground">Loading courses...</CardContent>
                </Card>
              ) : myCourses.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    No courses yet. Create your first course above.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {myCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      showInstructorBadge
                      action={
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/courses/${course.id}`}>Add lessons</Link>
                          </Button>
                          <Dialog
                            open={editingCourse?.id === course.id}
                            onOpenChange={(open) => {
                              if (!open) {
                                setEditingCourse(null);
                                return;
                              }
                              openEditDialog(course);
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button variant="outline" size="icon" onClick={() => openEditDialog(course)}>
                                <Edit3 className="h-4 w-4" />
                                <span className="sr-only">Edit course</span>
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit course</DialogTitle>
                                <DialogDescription>Update the fields and save changes.</DialogDescription>
                              </DialogHeader>

                              <form id="edit-course-form" onSubmit={handleEditSubmit} className="space-y-3">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-title">Title</Label>
                                  <Input
                                    id="edit-title"
                                    required
                                    value={editForm.title}
                                    onChange={(event) =>
                                      setEditForm((prev) => ({ ...prev, title: event.target.value }))
                                    }
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="edit-price">Price</Label>
                                  <Input
                                    id="edit-price"
                                    type="number"
                                    min={1}
                                    step={1}
                                    required
                                    value={editForm.price}
                                    onChange={(event) =>
                                      setEditForm((prev) => ({ ...prev, price: event.target.value }))
                                    }
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="edit-description">Description</Label>
                                  <Textarea
                                    id="edit-description"
                                    value={editForm.description}
                                    onChange={(event) =>
                                      setEditForm((prev) => ({ ...prev, description: event.target.value }))
                                    }
                                  />
                                </div>
                              </form>

                              <DialogFooter>
                                <Button form="edit-course-form" type="submit" disabled={updateMutation.isPending}>
                                  {updateMutation.isPending ? <Spinner className="mr-2" /> : null}
                                  Save changes
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant="destructive"
                            size="icon"
                            disabled={deleteMutation.isPending}
                            onClick={() => handleDelete(course.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete course</span>
                          </Button>
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold">Purchased courses</h2>
            {purchasesQuery.isLoading ? (
              <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">Loading purchases...</CardContent>
              </Card>
            ) : purchasesQuery.data && purchasesQuery.data.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {purchasesQuery.data.map((purchase) => (
                  <CourseCard key={purchase.id} course={purchase.course} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="space-y-3 p-6 text-sm">
                  <p className="text-muted-foreground">You have not purchased any course yet.</p>
                  <Button asChild>
                    <Link to="/courses">Browse courses</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </section>
    </PageReveal>
  );
}
