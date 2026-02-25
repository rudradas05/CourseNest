import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { PageReveal } from "@/components/motion/page-reveal";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { fetchCourses } from "@/lib/api";

export function CoursesPage() {
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState("");
  const [priceFilter, setPriceFilter] = useState<"all" | "budget" | "premium">("all");

  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: fetchCourses,
  });

  const filteredCourses = useMemo(() => {
    if (!courses) {
      return [];
    }

    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchValue.toLowerCase()) ||
        (course.description ?? "").toLowerCase().includes(searchValue.toLowerCase());

      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "budget" && course.price <= 99) ||
        (priceFilter === "premium" && course.price > 99);

      return matchesSearch && matchesPrice;
    });
  }, [courses, priceFilter, searchValue]);

  return (
    <PageReveal>
      <section className="space-y-8">
        <SectionHeading
          eyebrow="Catalog"
          title="Discover courses"
          description="Search and filter your course inventory in real time."
        />

        <div className="grid gap-3 rounded-xl border border-border/70 bg-card/80 p-4 md:grid-cols-[1fr_200px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by course title or description"
              className="pl-9"
            />
          </div>

          <Select value={priceFilter} onValueChange={(value) => setPriceFilter(value as typeof priceFilter)}>
            <SelectTrigger>
              <SelectValue placeholder="Price" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All prices</SelectItem>
              <SelectItem value="budget">Budget ($99 and below)</SelectItem>
              <SelectItem value="premium">Premium (above $99)</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center justify-start md:justify-end">
            <Badge variant="outline">{filteredCourses.length} results</Badge>
          </div>
        </div>

        {user?.role === "INSTRUCTOR" ? (
          <div className="rounded-lg border border-accent bg-accent/40 px-4 py-2 text-sm text-accent-foreground">
            You are logged in as instructor. Open Dashboard to create or manage courses.
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-xl border border-border/60 bg-card p-5">
                  <Skeleton className="mb-3 h-5 w-2/3" />
                  <Skeleton className="mb-2 h-4 w-full" />
                  <Skeleton className="mb-2 h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            : filteredCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: index * 0.03 }}
                >
                  <CourseCard course={course} />
                </motion.div>
              ))}
        </div>

        {!isLoading && filteredCourses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/60 p-10 text-center text-muted-foreground">
            No courses match your current filters.
          </div>
        ) : null}
      </section>
    </PageReveal>
  );
}
