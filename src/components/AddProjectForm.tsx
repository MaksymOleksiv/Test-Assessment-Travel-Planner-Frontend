"use client";

import { useState, FormEvent } from "react";
import { projectsApi, artInstituteApiClient } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import type { CreateProjectRequest } from "@/types";
import ArtworkSearch from "./ArtworkSearch";

interface SelectedArtwork {
  id: number;
  title: string;
  artist: string;
  image_id: string | null;
}

interface AddProjectFormProps {
  onProjectAdded: () => void;
}

export default function AddProjectForm({ onProjectAdded }: AddProjectFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showArtworkSearch, setShowArtworkSearch] = useState(false);

  const [formData, setFormData] = useState<CreateProjectRequest>({
    name: "",
    description: "",
    start_date: "",
    place_external_ids: [],
  });

  const [selectedArtworkIds, setSelectedArtworkIds] = useState<number[]>([]);
  const [selectedArtworks, setSelectedArtworks] = useState<SelectedArtwork[]>([]);
  const [iiifUrl, setIiifUrl] = useState("https://www.artic.edu/iiif/2");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const requestData: CreateProjectRequest = {
        name: formData.name.trim(),
        ...(formData.description?.trim() && {
          description: formData.description.trim(),
        }),
        ...(formData.start_date && { start_date: formData.start_date }),
        ...(selectedArtworkIds.length > 0 && { place_external_ids: selectedArtworkIds }),
      };

      await projectsApi.create(requestData);

      setSuccess(true);
      setFormData({ name: "", description: "", start_date: "" });
      setSelectedArtworkIds([]);
      setSelectedArtworks([]);
      
      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        onProjectAdded();
      }, 1500);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectArtwork = async (artworkId: number) => {
    if (selectedArtworkIds.length >= 10) {
      setError("Maximum 10 places allowed per project");
      return;
    }
    
    if (selectedArtworkIds.includes(artworkId)) {
      setError("This artwork is already added to the project");
      return;
    }
    
    try {
      const artwork = await artInstituteApiClient.getById(artworkId);
      const newArtwork: SelectedArtwork = {
        id: artwork.data.id,
        title: artwork.data.title,
        artist: artwork.data.artist_display || "Unknown Artist",
        image_id: artwork.data.image_id,
      };
      
      setSelectedArtworkIds([...selectedArtworkIds, artworkId]);
      setSelectedArtworks([...selectedArtworks, newArtwork]);
      setIiifUrl(artwork.config.iiif_url);
      setShowArtworkSearch(false);
      setError(null);
    } catch (err) {
      setError("Failed to load artwork details. Please try again.");
      console.error("Error loading artwork:", err);
    }
  };

  const removeArtwork = (artworkId: number) => {
    setSelectedArtworkIds(selectedArtworkIds.filter(id => id !== artworkId));
    setSelectedArtworks(selectedArtworks.filter(art => art.id !== artworkId));
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full px-4 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
      >
        Create New Project
      </button>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Create New Project
        </h2>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4 border border-red-200">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-md bg-green-50 p-4 border border-green-200">
          <p className="text-sm text-green-800">
            Project created successfully!
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            required
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-gray-900 placeholder:text-gray-400"
            placeholder="e.g., Chicago Art Tour"
            maxLength={255}
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-gray-900 placeholder:text-gray-400"
            placeholder="Describe your travel project..."
            rows={3}
          />
        </div>

        <div>
          <label
            htmlFor="start_date"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Start Date
          </label>
          <input
            type="date"
            id="start_date"
            value={formData.start_date}
            onChange={(e) =>
              setFormData({ ...formData, start_date: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-gray-900"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Places (Artworks from Art Institute)
            </label>
            <button
              type="button"
              onClick={() => setShowArtworkSearch(true)}
              disabled={selectedArtworkIds.length >= 10}
              className="text-sm text-gray-900 hover:text-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              + Search & Add Artwork
            </button>
          </div>
          
          {showArtworkSearch && (
            <div className="mb-4">
              <ArtworkSearch
                onSelect={handleSelectArtwork}
                onClose={() => setShowArtworkSearch(false)}
              />
            </div>
          )}
          
          {selectedArtworkIds.length > 0 && (
            <div className="space-y-2 mb-2">
              <p className="text-xs text-gray-500">
                Selected artworks ({selectedArtworkIds.length}/10):
              </p>
              <div className="space-y-2">
                {selectedArtworks.map((artwork) => (
                  <div key={artwork.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-md">
                    {artwork.image_id && (
                      <div className="shrink-0 w-16 h-16 bg-gray-200 rounded overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={artInstituteApiClient.buildImageUrl(artwork.image_id, iiifUrl)}
                          alt={artwork.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {artwork.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {artwork.artist}
                      </p>
                      <p className="text-xs text-gray-400">
                        ID: {artwork.id}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeArtwork(artwork.id)}
                      className="shrink-0 text-sm text-red-600 hover:text-red-800 px-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-2">
            Search artworks from Art Institute of Chicago (max 10 places)
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-gray-900 text-white font-medium rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Project"}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="px-4 py-2.5 bg-white text-gray-700 font-medium rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
