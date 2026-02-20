"use client";

import { useState } from "react";
import { artInstituteApiClient, type ArtworkSearchResult } from "@/lib/api";

interface ArtworkSearchProps {
  onSelect: (artworkId: number) => void;
  onCancel?: () => void;
  onClose?: () => void;
}

export default function ArtworkSearch({ onSelect, onCancel, onClose }: ArtworkSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<ArtworkSearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [iiifUrl, setIiifUrl] = useState("https://www.artic.edu/iiif/2");

  const handleCancel = () => {
    if (onCancel) onCancel();
    if (onClose) onClose();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    setError(null);
    setResults([]);

    try {
      const response = await artInstituteApiClient.search(searchQuery, 12);
      setResults(response.data);
      setIiifUrl(response.config.iiif_url);
      
      if (response.data.length === 0) {
        setError("No artworks found. Try a different search term.");
      }
    } catch (err) {
      setError("Failed to search artworks. Please try again.");
      console.error("Search error:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Search Art Institute Collection
        </h3>
        <button
          onClick={handleCancel}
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

      <div className="space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search by title, artist, or keyword..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
          <button
            onClick={handleSearch}
            disabled={searching || !searchQuery.trim()}
            className="px-6 py-2 bg-gray-900 text-white font-medium rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </div>

        {error && (
          <div className="rounded-md bg-yellow-50 p-3 border border-yellow-200">
            <p className="text-sm text-yellow-800">{error}</p>
          </div>
        )}

        {results.length > 0 && (
          <div>
            <p className="text-sm text-gray-600 mb-3">
              Found {results.length} artworks. Click to add to your project.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {results.map((artwork) => (
                <div
                  key={artwork.id}
                  onClick={() => onSelect(artwork.id)}
                  className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex gap-3">
                    {artwork.image_id && (
                      <div className="shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={artInstituteApiClient.buildImageUrl(
                            artwork.image_id,
                            iiifUrl
                          )}
                          alt={artwork.title}
                          className="w-24 h-24 object-cover rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                        {artwork.title}
                      </h4>
                      {artwork.artist_display && (
                        <p className="text-xs text-gray-600 mb-1 line-clamp-1">
                          {artwork.artist_display.split("\n")[0]}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="font-mono bg-gray-100 px-2 py-0.5 rounded">
                          ID: {artwork.id}
                        </span>
                        {artwork.date_display && (
                          <span>{artwork.date_display}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!searching && results.length === 0 && !error && (
          <div className="text-center py-8 text-gray-500">
            <svg
              className="w-12 h-12 mx-auto mb-3 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <p className="text-sm">
              Search for artworks by title, artist, or keyword
            </p>
            <p className="text-xs mt-1">
              Try: Monet, Starry Night, Picasso
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-start gap-2 text-xs text-gray-500">
          <svg className="w-4 h-4 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            <p className="font-medium text-gray-700">Search Tips:</p>
            <ul className="mt-1 space-y-0.5">
              <li>• Search by artist name: Van Gogh, Monet, Picasso</li>
              <li>• Search by artwork title: Starry Night, Water Lilies</li>
              <li>• Search by keyword: landscape, portrait, impressionism</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
