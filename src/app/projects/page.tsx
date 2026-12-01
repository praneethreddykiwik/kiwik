"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { PageIntro, primaryButton, textLink } from "@/components/layout/page-intro";
import { CASE_NOTES, hostOf, projectState, realText } from "@/data/case-notes";
import { FEATURED_COPY } from "@/data/home-content";
import { optimizedImage } from "@/lib/media";
import { cn } from "@/lib/utils";
import { useProjects } from "@/stores/projects-store";
import { useSiteCMS } from "@/stores/site-cms-store";
import type { Project } from "@/types";

/** Below this, a search box is more to read than the list itself. */
const SEARCH_FROM = 9;

export default function ProjectsPage() {
  const projects = useProjects();
  const cms = useSiteCMS();
  const [search, setSearch] = useState("");

  // Projects are authored in the studio and stored as free-form JSON, so every
  // field is treated as optional.
  const all = useMemo(
    () =>
      (Array.isArray(projects) ? projects.filter(Boolean) : [])
        // Order comes from useProjects: highlighted first, coming soon last.
        .filter((p) => (p as { visible?: boolean }).visible !== false),
    [projects]
  );
  const q = search.trim().toLowerCase();
  const shown = q ? all.filter((p) => `${p.name || ""} ${p.tagline || ""}`.toLowerCase().includes(q)) : all;
  const live = all.filter((p) => projectState(p) === "Live").length;
  const soon = all.filter((p) => p.comingSoon).length;
  const copy = cms.projectsPage || FEATURED_COPY;

  return (
    <div className="pb-16">
      <PageIntro
        title={copy.title || FEATURED_COPY.title}
        lead={copy.description || FEATURED_COPY.description}
        points={live > 0 ? [`${live} live, with links to visit`, `${all.length - live - soon} in progress`, `${soon} coming soon`].filter((t) => !t.startsWith("0 ")) : undefined}
      />

      {all.length >= SEARCH_FROM && (
        <div className="relative mx-auto mb-10 max-w-[1400px] px-4 sm:px-6 md:px-8">
          <Search className="absolute left-9 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary md:left-12" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search projects by name"
            placeholder="Search projects by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md rounded-full border border-text-primary/15 bg-transparent py-3 pl-11 pr-5 text-base text-text-primary placeholder:text-text-secondary focus:border-[#008080] focus:outline-none"
          />
        </div>
      )}

      {shown.length === 0 ? (
        <p className="mx-auto max-w-[1400px] px-4 py-16 text-lg text-text-secondary sm:px-6 md:px-8">
          {q ? "No project has that name." : "Our projects will appear here soon."}
        </p>
      ) : (
        <ul className="mx-auto max-w-[1400px] space-y-20 px-4 sm:px-6 md:space-y-28 md:px-8">
          {shown.map((p, i) => <ProjectRow key={p.id || p.slug} project={p} flip={i % 2 === 1} first={i === 0} />)}
        </ul>
      )}
    </div>
  );
}

function ProjectRow({ project, flip, first }: { project: Project; flip: boolean; first: boolean }) {
  const note = CASE_NOTES[project.slug];
  const state = projectState(project);
  const href = `/projects/${project.slug}`;
  return (
    <li className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <Link href={href} tabIndex={-1} aria-hidden="true" className={cn("group relative block overflow-hidden rounded-[28px] border bg-bg-secondary lg:col-span-7", project.highlighted ? "border-[#008080]/50 ring-2 ring-[#008080]/35 shadow-[0_24px_60px_-24px_rgba(0,128,128,0.55)]" : "border-text-primary/10", flip && "lg:order-2")}>
        {project.comingSoon && <ComingSoonTag className="absolute left-4 top-4 z-10" />}
        {project.coverImage ? (
          <img
            src={optimizedImage(project.coverImage, 1200)}
            onError={(e) => {
              if (e.currentTarget.getAttribute("src") !== project.coverImage) e.currentTarget.src = project.coverImage;
            }}
            alt=""
            loading={first ? "eager" : "lazy"}
            className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
          />
        ) : (
          <span className="flex aspect-[16/10] items-center justify-center bg-[linear-gradient(135deg,#232b62,#033a35)] p-8 text-center text-4xl font-serif font-bold text-white">{project.name}</span>
        )}
      </Link>
      <div className="lg:col-span-5">
        {project.comingSoon ? (
          <ComingSoonTag />
        ) : (
          <p className="flex flex-wrap items-center gap-3">
            {project.highlighted && (
              <span className="rounded-full bg-[#008080] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-white">Featured</span>
            )}
            <span className={cn("text-base font-semibold", state === "Live" ? "text-[#007a78] dark:text-[#4fc3bd]" : "text-text-secondary")}>{state}</span>
          </p>
        )}
        <h2 className="mt-1 text-4xl sm:text-5xl font-serif font-bold tracking-tight text-text-primary">{project.name}</h2>
        {note ? (
          <dl className="mt-6 space-y-5">
            <Fact term="Who it is for">{note.who}</Fact>
            <Fact term="The problem">{note.problem}</Fact>
            <Fact term="What we built">{note.built}</Fact>
          </dl>
        ) : (
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">{realText(project.description) || project.tagline}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={href} className={primaryButton}>
            See {project.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {project.liveUrl && state === "Live" && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={cn(textLink, "inline-flex items-center gap-1")}>
              Visit {hostOf(project.liveUrl)} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

/** A clear, unmissable label for work that has not launched yet. */
function ComingSoonTag({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-md", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
      Coming soon
    </span>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-bold text-text-primary">{term}</dt>
      <dd className="mt-1 text-base sm:text-lg leading-relaxed text-text-secondary text-pretty">{children}</dd>
    </div>
  );
}
