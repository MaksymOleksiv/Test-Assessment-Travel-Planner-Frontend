"use client";

import { useEffect, useState } from "react";
import { projectsApi } from "@/lib/api";
import type { Project } from "@/types";
import AddProjectForm from "@/components/AddProjectForm";
import ProjectList from "@/components/ProjectList";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectsApi.getAll();
      setProjects(data);
    } catch (err) {
      setError("Failed to load projects. Please check your backend connection.");
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-semibold text-gray-900">
            Travel Planner
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your travel projects and places to visit
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <section>
            <AddProjectForm onProjectAdded={fetchProjects} />
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Your Projects
              </h2>
              {!loading && projects.length > 0 && (
                <button
                  onClick={fetchProjects}
                  className="text-sm text-gray-600 hover:text-gray-900 font-medium"
                >
                  Refresh
                </button>
              )}
            </div>

            {loading && (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gray-900 border-r-transparent"></div>
                <p className="mt-2 text-sm text-gray-600">Loading projects...</p>
              </div>
            )}

            {error && (
              <div className="rounded-md bg-red-50 p-4 border border-red-200">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {!loading && !error && (
              <ProjectList
                projects={projects}
                onProjectsChange={fetchProjects}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
