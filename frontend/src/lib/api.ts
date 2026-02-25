import { apiClient } from "@/lib/api-client";
import type { Course, CoursePayload, Lesson, LessonPayload, Purchase, User } from "@/types";

export async function fetchCourses() {
  const response = await apiClient.get<Course[]>("/courses");
  return response.data;
}

export async function fetchCourseById(courseId: string) {
  const response = await apiClient.get<Course & { lessons: Lesson[] }>(`/courses/${courseId}`);
  return response.data;
}

export async function createCourse(payload: CoursePayload) {
  const response = await apiClient.post<Course>("/courses", payload);
  return response.data;
}

export async function updateCourse(courseId: string, payload: Partial<CoursePayload>) {
  const response = await apiClient.patch<Course>(`/courses/${courseId}`, payload);
  return response.data;
}

export async function deleteCourse(courseId: string) {
  await apiClient.delete(`/courses/${courseId}`);
}

export async function createLesson(payload: LessonPayload) {
  const response = await apiClient.post<Lesson>("/lessons", payload);
  return response.data;
}

export async function purchaseCourse(courseId: string) {
  const response = await apiClient.post<Purchase>("/purchases", { courseId });
  return response.data;
}

export async function fetchPurchases(userId: string) {
  const response = await apiClient.get<Purchase[]>(`/users/${userId}/purchases`);
  return response.data;
}

export async function fetchMe() {
  const response = await apiClient.get<User>("/me");
  return response.data;
}
