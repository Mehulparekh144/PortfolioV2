import {
  AmazonwebservicesPlainWordmark,
  ApachekafkaOriginal,
  DockerPlain,
  FigmaPlain,
  GitPlain,
  GoPlain,
  GraphqlPlain,
  JavaPlain,
  JenkinsPlain,
  JunitPlain,
  KubernetesPlain,
  NextjsPlain,
  NodejsPlain,
  PostgresqlPlain,
  PythonPlain,
  RedisPlain,
  SpringOriginal,
  SwiftPlain,
  TerraformPlain,
  TypescriptPlain,
  VitestPlain,
} from "devicons-react";
import { AnimatedSection } from "@/components/AnimatedSection";

// SQL and Hack have no logo in devicons.
const logos: Record<string, typeof JavaPlain> = {
  Java: JavaPlain,
  TypeScript: TypescriptPlain,
  Go: GoPlain,
  Python: PythonPlain,
  Swift: SwiftPlain,
  "Spring Boot": SpringOriginal,
  "Next.js": NextjsPlain,
  "Node.js": NodejsPlain,
  GraphQL: GraphqlPlain,
  PostgreSQL: PostgresqlPlain,
  Redis: RedisPlain,
  Kafka: ApachekafkaOriginal,
  Docker: DockerPlain,
  Kubernetes: KubernetesPlain,
  AWS: AmazonwebservicesPlainWordmark,
  Git: GitPlain,
  Figma: FigmaPlain,
  JUnit: JunitPlain,
  Vitest: VitestPlain,
  Terraform: TerraformPlain,
  Jenkins: JenkinsPlain,
};

const skills = [
  {
    label: "//languages",
    items: ["Java", "TypeScript", "Go", "Python", "SQL", "Hack", "Swift"],
  },
  {
    label: "//backend & infra",
    items: ["Spring Boot", "Next.js", "Node.js", "GraphQL", "PostgreSQL", "Redis", "Kafka", "Docker", "Kubernetes", "AWS"],
  },
  {
    label: "//tools & testing",
    items: ["Git", "Figma", "JUnit", "Vitest", "Terraform", "Jenkins"],
  },
];

export default function SkillsSection() {
  return (
    <section className="space-y-4">
      <div className="section-divider" />
      <p className="comment-label text-xs">{"//skills"}</p>
      <AnimatedSection>
        <div className="space-y-3">
          {skills.map((group) => (
            <div key={group.label} className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-2 md:gap-6">
              <p className="text-xs font-mono text-terminal-comment">{group.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const Logo = logos[item];
                  return (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 border border-terminal-border text-xs font-mono text-retro/70 px-2 py-1 rounded-sm"
                    >
                      {Logo && (
                        <Logo size={14} aria-hidden="true" className="shrink-0 [&_*]:fill-current" />
                      )}
                      {item}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </AnimatedSection>
    </section>
  );
}
