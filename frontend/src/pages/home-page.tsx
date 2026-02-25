import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Sparkles, GraduationCap, BookCheck, ShieldCheck } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { PageReveal } from "@/components/motion/page-reveal";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { fetchCourses } from "@/lib/api";

const featureItems = [
  {
    icon: GraduationCap,
    title: "Student-first learning",
    text: "Buy once and revisit your courses anytime.",
  },
  {
    icon: BookCheck,
    title: "Instructor toolkit",
    text: "Create, update, and structure lessons quickly.",
  },
  {
    icon: ShieldCheck,
    title: "Secure authentication",
    text: "Role-based flow from login to dashboard.",
  },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: fetchCourses,
  });

  return (
    <PageReveal>
      <section className="hero-grid relative overflow-hidden rounded-3xl border border-border/60 bg-card/60 p-8 md:p-12">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="max-w-2xl space-y-6"
        >
          <Badge className="bg-accent text-accent-foreground">
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            Production-ready learning marketplace
          </Badge>

          <SectionHeading
            title="Build your skills with focused, practical courses"
            description="CourseNest connects instructors and students through a clean buying and learning experience powered by your backend APIs."
          />

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/courses">Explore courses</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={isAuthenticated ? "/dashboard" : "/signup"}>
                {isAuthenticated ? "Open dashboard" : "Start free"}
              </Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.12 }}
          className="mt-8 grid gap-4 sm:grid-cols-3"
        >
          {featureItems.map((item) => (
            <div key={item.title} className="rounded-xl border border-border/70 bg-background/80 p-4">
              <item.icon className="mb-3 h-5 w-5 text-primary" />
              <h3 className="font-heading text-base font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="mt-12 space-y-5">
        <SectionHeading
          eyebrow="Featured"
          title="Popular courses"
          description="Browse the latest content from instructors on your platform."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="rounded-xl border border-border/60 bg-card p-5">
                  <Skeleton className="mb-3 h-5 w-2/3" />
                  <Skeleton className="mb-2 h-4 w-full" />
                  <Skeleton className="mb-2 h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            : courses?.slice(0, 3).map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      </section>
    </PageReveal>
  );
}
