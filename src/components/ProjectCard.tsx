"use client";

import Link from "next/link";
import { Github, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

interface ProjectCardProps {
  name: string;
  desc: string;
  tech: string[];
  git?: string[];
  deploy?: string;
}

export default function ProjectCard({
  name,
  desc,
  tech,
  git,
  deploy,
}: ProjectCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="border border-terminal-border rounded-sm p-4 hover:bg-terminal-surface transition-colors duration-200"
    >
      <div className="flex items-start justify-between gap-4 mb-2">
        <h3 className="font-mono font-semibold text-sm text-retro/90">{name}</h3>
        <div className="flex gap-3 shrink-0">
          {git?.map((gitUrl) => (
            <Link
              key={gitUrl}
              href={gitUrl}
              aria-label={`${name} on GitHub`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 -m-1.5 text-terminal-muted hover:text-retro transition-colors"
            >
              <Github className="w-4 h-4" />
            </Link>
          ))}
          {deploy && (
            <Link
              href={deploy}
              aria-label={`${name} live site`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 -m-1.5 text-terminal-muted hover:text-retro transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
      <p className="text-sm font-sans text-terminal-comment mb-3 leading-relaxed">
        <span className="font-mono">{"// "}</span>{desc}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {tech.map((t) => (
          <span
            key={t}
            className="border border-terminal-border text-xs font-mono text-retro/60 px-1.5 py-0.5 rounded-sm"
          >
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
