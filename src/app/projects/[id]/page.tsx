"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { projectsApi, placesApi } from "@/lib/api";
import type { Project, Place } from "@/types";
import { formatDate, getErrorMessage } from "@/lib/utils";
import ArtworkSearch from "@/components/ArtworkSearch";

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params?.id as string;
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Add place - using search
  const [showSearch, setShowSearch] = useState(false);
  const [addingPlace, setAddingPlace] = useState(false);

  // Update place
  const [updatingPlaceId, setUpdatingPlaceId] = useState<number | null>(null);

  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await projectsApi.getById(parseInt(projectId));
      setProject(data);
    } catch (err) {
      setError("Failed to load project details.");
      console.error("Error fetching project:", err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleSelectArtwork = async (artworkId: number) => {
    if (!projectId) return;

    setActionError(null);
    setActionSuccess(null);
    setAddingPlace(true);
    setShowSearch(false);

    try {
      await placesApi.add(parseInt(projectId), {
        external_id: artworkId,
      });
      setActionSuccess("Place added successfully!");
      await fetchProject();

      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setActionError(errorMessage);
    } finally {
      setAddingPlace(false);
    }
  };

  const handleToggleVisited = async (placeId: number, currentStatus: boolean) => {
    if (!projectId) return;
    
    setActionError(null);
    setUpdatingPlaceId(placeId);

    try {
      await placesApi.update(parseInt(projectId), placeId, {
        is_visited: !currentStatus,
      });
      await fetchProject();
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setActionError(errorMessage);
    } finally {
      setUpdatingPlaceId(null);
    }
  };

  const handleUpdateNotes = async (placeId: number, notes: string) => {
    if (!projectId) return;
    
    setActionError(null);
    setUpdatingPlaceId(placeId);

    try {
      await placesApi.update(parseInt(projectId), placeId, { notes });
      await fetchProject();
      setActionSuccess("Notes updated!");
      setTimeout(() => setActionSuccess(null), 2000);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setActionError(errorMessage);
    } finally {
      setUpdatingPlaceId(null);
    }
  };

  const handleDeleteProject = async () => {
    if (!projectId) return;
    
    const hasVisitedPlaces = project?.places.some((p) => p.is_visited);
    
    if (hasVisitedPlaces) {
      setActionError(
        "Cannot delete this project because it contains visited places. Please unmark all places as visited first."
      );
      return;
    }

    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await projectsApi.delete(parseInt(projectId));
      router.push("/");
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setActionError(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gray-900 border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-600">Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-red-600 mb-4">{error || "Project not found"}</p>
          <button
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const statusBadge =
    project.status === "completed" ? (
      <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
        Completed
      </span>
    ) : (
      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
        Active
      </span>
    );

  const visitedCount = project.places.filter((p) => p.is_visited).length;
  const canAddMore = project.places.length < 10;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.push("/")}
            className="mb-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M15 19l-7-7 7-7"></path>
            </svg>
            Back to Projects
          </button>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-semibold text-gray-900">
                  {project.name}
                </h1>
                {statusBadge}
              </div>
              {project.description && (
                <p className="text-gray-600 mt-2">{project.description}</p>
              )}
              <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
                <div>
                  <span className="font-medium">Start Date:</span>{" "}
                  {formatDate(project.start_date)}
                </div>
                <div>
                  <span className="font-medium">Places:</span> {project.places.length} / 10
                </div>
                <div>
                  <span className="font-medium">Visited:</span> {visitedCount} /{" "}
                  {project.places.length}
                </div>
              </div>
            </div>
            <button
              onClick={handleDeleteProject}
              className="px-4 py-2 text-sm font-medium text-red-700 hover:text-red-900 hover:bg-red-50 rounded-md border border-red-300 hover:border-red-400 transition-colors"
            >
              Delete Project
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {actionError && (
          <div className="mb-6 rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex">
              <div className="shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{actionError}</p>
              </div>
              <button
                onClick={() => setActionError(null)}
                className="ml-auto shrink-0 text-red-500 hover:text-red-700"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {actionSuccess && (
          <div className="mb-6 rounded-md bg-green-50 p-4 border border-green-200">
            <p className="text-sm text-green-800">{actionSuccess}</p>
          </div>
        )}

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Places</h2>
            {canAddMore && !showSearch && (
              <button
                onClick={() => setShowSearch(true)}
                disabled={addingPlace}
                className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingPlace ? "Adding..." : "Search & Add Place"}
              </button>
            )}
          </div>

          {showSearch && (
            <ArtworkSearch
              onSelect={handleSelectArtwork}
              onCancel={() => {
                setShowSearch(false);
                setActionError(null);
              }}
            />
          )}

          {project.places.length === 0 ? (
            <div className="text-center py-12 border border-gray-200 rounded-lg bg-white">
              <p className="text-gray-500 text-sm">
                No places yet. Search and add your first place above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {project.places.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  onToggleVisited={handleToggleVisited}
                  onUpdateNotes={handleUpdateNotes}
                  updating={updatingPlaceId === place.id}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function PlaceCard({
  place,
  onToggleVisited,
  onUpdateNotes,
  updating,
}: {
  place: Place;
  onToggleVisited: (placeId: number, currentStatus: boolean) => void;
  onUpdateNotes: (placeId: number, notes: string) => void;
  updating: boolean;
}) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(place.notes || "");

  const handleSaveNotes = () => {
    onUpdateNotes(place.id, notesValue);
    setEditingNotes(false);
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex gap-6">
        {place.image_url && (
          <div className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={place.image_url}
              alt={place.title}
              className="w-48 h-48 object-cover rounded-lg"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {place.title}
              </h3>
              {place.artist_display && (
                <p className="text-sm text-gray-600 whitespace-pre-line">
                  {place.artist_display}
                </p>
              )}
            </div>
            <button
              onClick={() => onToggleVisited(place.id, place.is_visited)}
              disabled={updating}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                place.is_visited
                  ? "bg-green-50 text-green-700 border border-green-300 hover:bg-green-100"
                  : "bg-gray-50 text-gray-700 border border-gray-300 hover:bg-gray-100"
              }`}
            >
              {place.is_visited ? (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Visited
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" strokeWidth="2" />
                  </svg>
                  Mark as Visited
                </>
              )}
            </button>
          </div>

          <div className="text-xs text-gray-500 mb-4">
            External ID: {place.external_id}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Notes
              </label>
              {!editingNotes && (
                <button
                  onClick={() => setEditingNotes(true)}
                  className="text-sm text-gray-600 hover:text-gray-900"
                >
                  Edit
                </button>
              )}
            </div>

            {editingNotes ? (
              <div>
                <textarea
                  value={notesValue}
                  onChange={(e) => setNotesValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-gray-900"
                  rows={3}
                  placeholder="Add your notes about this place..."
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleSaveNotes}
                    disabled={updating}
                    className="px-3 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingNotes(false);
                      setNotesValue(place.notes || "");
                    }}
                    className="px-3 py-1.5 bg-white text-gray-700 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-600 bg-gray-50 rounded-md p-3 min-h-20">
                {place.notes || (
                  <span className="text-gray-400 italic">No notes yet</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
