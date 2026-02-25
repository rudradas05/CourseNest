export type Role = "STUDENT" | "INSTRUCTOR";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  courseId: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  price: number;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
  lessons?: Lesson[];
}

export interface Purchase {
  id: string;
  userId: string;
  courseId: string;
  createdAt: string;
  course: Course;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload extends LoginPayload {
  name: string;
  role: Role;
}

export interface CoursePayload {
  title: string;
  description?: string;
  price: number;
}

export interface LessonPayload {
  title: string;
  content: string;
  courseId: string;
}
