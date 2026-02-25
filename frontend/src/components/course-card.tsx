import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  showInstructorBadge?: boolean;
  action?: ReactNode;
}

export function CourseCard({ course, showInstructorBadge = false, action }: CourseCardProps) {
  return (
    <Card className="h-full transition-transform duration-200 hover:-translate-y-1">
      <CardHeader>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge>{formatCurrency(course.price)}</Badge>
          {showInstructorBadge ? <Badge variant="outline">Instructor mode</Badge> : null}
        </div>
        <CardTitle className="line-clamp-2">{course.title}</CardTitle>
        <CardDescription className="line-clamp-3 min-h-[60px]">
          {course.description || "No description yet."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 className="h-3.5 w-3.5" />
          Updated {formatDate(course.updatedAt)}
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/courses/${course.id}`}>
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        {action}
      </CardFooter>
    </Card>
  );
}
