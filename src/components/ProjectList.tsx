"use client";

import { useState } from "react";
import Link from "next/link";
import type { Project } from "@/types";
import { projectsApi } from "@/lib/api";
import { formatDate, getErrorMessage } from "@/lib/utils";

interface ProjectListProps {
  projects: Project[];
  onProjectsChange: () => void;
}

export default function ProjectList({
  projects,
  onProjectsChange,
}: ProjectListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }

    setError(null);
    setDeletingId(id);

    try {
      await projectsApi.delete(id);
      onProjectsChange();
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "completed") {
      return (
        <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
          Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
        Active
      </span>
    );
  };

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-sm">
          No projects yet. Create your first travel project above.
        </p>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4 border border-red-200">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        {projects.map((project) => (
          <div
            key={project.id}
            className="border border-gray-200 rounded-lg p-6 bg-white hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Link href={`/projects/${project.id}`}>
                    <h3 className="text-lg font-semibold text-gray-900 hover:text-gray-700 cursor-pointer">
                      {project.name}
                    </h3>
                  </Link>
                  {getStatusBadge(project.status)}
                </div>

                {project.description && (
                  <p className="text-sm text-gray-600 mb-3">
                    {project.description}
                  </p>
                )}

                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <div>
                    <span className="font-medium">Start Date:</span>{" "}
                    {formatDate(project.start_date)}
                  </div>
                  <div>
                    <span className="font-medium">Places:</span>{" "}
                    {project.places.length} / 10
                  </div>
                  <div>
                    <span className="font-medium">Visited:</span>{" "}
                    {project.places.filter((p) => p.is_visited).length} /{" "}
                    {project.places.length}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/projects/${project.id}`}>
                  <button className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md border border-gray-300 hover:border-gray-400 transition-colors">
                    View Details
                  </button>
                </Link>
                <button
                  onClick={() => handleDelete(project.id)}
                  disabled={deletingId === project.id}
                  className="px-3 py-1.5 text-sm font-medium text-red-700 hover:text-red-900 hover:bg-red-50 rounded-md border border-red-300 hover:border-red-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deletingId === project.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>

            {project.places.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Places:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {project.places.map((place) => (
                    <div
                      key={place.id}
                      className="flex items-start gap-2 text-sm"
                    >
                      <div className="shrink-0 mt-0.5">
                        {place.is_visited ? (
                          <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path d="M5 13l4 4L19 7"></path>
                            </svg>
                          </div>
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-gray-300"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 truncate">{place.title}</p>
                        {place.artist_display && (
                          <p className="text-gray-500 text-xs truncate">
                            {place.artist_display.split("\n")[0]}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
