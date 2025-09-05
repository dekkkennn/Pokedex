import React, { useState, useEffect, useRef, useCallback } from "react";
import PokemonCard from "./PokemonCard";
import { Skeleton } from "./ui/skeleton";

interface Pokemon {
  id: number;
  name: string;
  sprites: {
    other: {
      "official-artwork": {
        front_default: string;
      };
    };
  };
  types: {
    type: {
      name: string;
    };
  }[];
}

interface PokemonGridProps {
  searchTerm?: string;
  limit?: number;
  onSelectPokemon?: (pokemon: Pokemon) => void;
}

const PokemonGrid = ({
  searchTerm = "",
  limit = 20,
  onSelectPokemon,
}: PokemonGridProps) => {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  const fetchPokemon = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // If searching, fetch all pokemon and filter
      if (searchTerm) {
        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=1000`,
        );
        const data = await response.json();

        const filteredResults = data.results
          .filter(
            (p: { name: string }) =>
              p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              p.url.split("/")[6] === searchTerm,
          )
          .slice(0, 20); // Limit results for performance

        const detailedPokemon = await Promise.all(
          filteredResults.map(async (p: { url: string }) => {
            const res = await fetch(p.url);
            return await res.json();
          }),
        );

        setPokemon(detailedPokemon);
        setHasMore(false); // Disable infinite scroll during search
      } else {
        // Normal pagination
        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`,
        );
        const data = await response.json();

        const detailedPokemon = await Promise.all(
          data.results.map(async (p: { url: string }) => {
            const res = await fetch(p.url);
            return await res.json();
          }),
        );

        setPokemon((prev) =>
          offset === 0 ? detailedPokemon : [...prev, ...detailedPokemon],
        );
        setHasMore(data.next !== null);
      }
    } catch (err) {
      setError("Failed to fetch Pokémon data. Please try again later.");
      console.error("Error fetching Pokémon:", err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, offset, limit]);

  useEffect(() => {
    // Reset offset when search term changes
    setOffset(0);
    setPokemon([]);
    fetchPokemon();
  }, [searchTerm, fetchPokemon]);

  useEffect(() => {
    // Intersection Observer for infinite scrolling
    if (loading || !hasMore) return;

    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        setOffset((prevOffset) => prevOffset + limit);
      }
    });

    if (loadingRef.current) {
      observer.current.observe(loadingRef.current);
    }

    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, [loading, hasMore, limit]);

  // Load more when offset changes (except on initial load)
  useEffect(() => {
    if (offset > 0) {
      fetchPokemon();
    }
  }, [offset, fetchPokemon]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-background">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => fetchPokemon()}
          className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-background p-4">
      {pokemon.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-lg text-muted-foreground">
            No Pokémon found. Try a different search term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {pokemon.map((poke) => (
            <PokemonCard
              key={poke.id}
              pokemon={poke}
              onClick={() => onSelectPokemon?.(poke)}
            />
          ))}

          {/* Loading skeletons */}
          {loading &&
            Array.from({ length: 5 }).map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className="rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden h-[320px]"
              >
                <div className="p-4 flex flex-col items-center">
                  <Skeleton className="h-40 w-40 rounded-md mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Infinite scroll trigger */}
      {!searchTerm && hasMore && (
        <div
          ref={loadingRef}
          className="h-20 flex items-center justify-center mt-4"
        >
          {loading && (
            <p className="text-muted-foreground">Loading more Pokémon...</p>
          )}
        </div>
      )}
    </div>
  );
};

export default PokemonGrid;
