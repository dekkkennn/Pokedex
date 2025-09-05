import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Heart,
  BarChart3,
  Dumbbell,
  Zap,
  Shield,
  Gauge,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

interface PokemonDetailProps {
  pokemonId?: number;
  onBack?: () => void;
}

interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: {
    type: {
      name: string;
    };
  }[];
  sprites: {
    other: {
      "official-artwork": {
        front_default: string;
      };
    };
  };
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  abilities: {
    ability: {
      name: string;
    };
    is_hidden: boolean;
  }[];
}

interface EvolutionChain {
  species: {
    name: string;
    url: string;
  };
  evolves_to: EvolutionChain[];
}

const typeColors: Record<string, string> = {
  normal: "bg-gray-400",
  fire: "bg-orange-500",
  water: "bg-blue-500",
  electric: "bg-yellow-400",
  grass: "bg-green-500",
  ice: "bg-blue-300",
  fighting: "bg-red-700",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-indigo-300",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-yellow-700",
  ghost: "bg-purple-700",
  dragon: "bg-indigo-700",
  dark: "bg-gray-700",
  steel: "bg-gray-500",
  fairy: "bg-pink-300",
};

const PokemonDetail: React.FC<PokemonDetailProps> = ({
  pokemonId = 1,
  onBack = () => {},
}) => {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [evolutionChain, setEvolutionChain] = useState<EvolutionChain | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPokemonData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch basic pokemon data
        const pokemonResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${pokemonId}`,
        );
        if (!pokemonResponse.ok)
          throw new Error("Failed to fetch Pokemon data");
        const pokemonData = await pokemonResponse.json();
        setPokemon(pokemonData);

        // Fetch species data to get evolution chain URL
        const speciesResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`,
        );
        if (!speciesResponse.ok)
          throw new Error("Failed to fetch species data");
        const speciesData = await speciesResponse.json();

        // Fetch evolution chain
        const evolutionResponse = await fetch(speciesData.evolution_chain.url);
        if (!evolutionResponse.ok)
          throw new Error("Failed to fetch evolution data");
        const evolutionData = await evolutionResponse.json();
        setEvolutionChain(evolutionData.chain);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPokemonData();
  }, [pokemonId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full bg-background p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading Pokémon data...</p>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-background p-6">
        <div className="text-center">
          <p className="text-destructive text-lg">
            Error: {error || "Failed to load Pokémon"}
          </p>
          <Button onClick={onBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  const mainType = pokemon.types[0]?.type.name || "normal";
  const typeColor = typeColors[mainType] || "bg-gray-400";

  const formatStatName = (name: string): string => {
    switch (name) {
      case "hp":
        return "HP";
      case "attack":
        return "Attack";
      case "defense":
        return "Defense";
      case "special-attack":
        return "Sp. Atk";
      case "special-defense":
        return "Sp. Def";
      case "speed":
        return "Speed";
      default:
        return name.charAt(0).toUpperCase() + name.slice(1);
    }
  };

  const getStatIcon = (name: string) => {
    switch (name) {
      case "hp":
        return <Heart className="h-4 w-4" />;
      case "attack":
        return <Dumbbell className="h-4 w-4" />;
      case "defense":
        return <Shield className="h-4 w-4" />;
      case "special-attack":
        return <Zap className="h-4 w-4" />;
      case "special-defense":
        return <Shield className="h-4 w-4" />;
      case "speed":
        return <Gauge className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const renderEvolutionChain = (chain: EvolutionChain | null) => {
    if (!chain) return null;

    const extractIdFromUrl = (url: string) => {
      const parts = url.split("/");
      return parts[parts.length - 2];
    };

    const renderEvolution = (evolution: EvolutionChain) => {
      const id = extractIdFromUrl(evolution.species.url);
      return (
        <div
          key={evolution.species.name}
          className="flex flex-col items-center"
        >
          <div
            className="cursor-pointer hover:scale-105 transition-transform"
            onClick={() => onPokemonSelect(parseInt(id))}
          >
            <img
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`}
              alt={evolution.species.name}
              className="w-24 h-24 object-contain"
            />
            <p className="text-center capitalize mt-1">
              {evolution.species.name}
            </p>
            <p className="text-center text-xs text-muted-foreground">
              #{id.padStart(3, "0")}
            </p>
          </div>

          {evolution.evolves_to.length > 0 && (
            <div className="my-2 text-center">
              <div className="h-6 border-l-2 border-muted mx-auto"></div>
              <div className="text-xs text-muted-foreground">Evolves to</div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-4">
            {evolution.evolves_to.map((evo) => renderEvolution(evo))}
          </div>
        </div>
      );
    };

    return renderEvolution(chain);
  };

  const onPokemonSelect = (id: number) => {
    // This would be handled by the parent component in a real implementation
    console.log(`Selected Pokemon ID: ${id}`);
    // For demo purposes, we'll just reload the current component with the new ID
    if (id !== pokemonId) {
      setPokemon(null);
      setLoading(true);
      setTimeout(() => {
        window.location.href = `#pokemon/${id}`;
        window.location.reload();
      }, 300);
    }
  };

  return (
    <div className="container mx-auto p-4 bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pokemon Image and Basic Info */}
        <Card className={`col-span-1 border-t-4 ${typeColor} shadow-lg`}>
          <CardHeader className="text-center">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                #{pokemon.id.toString().padStart(3, "0")}
              </span>
              <div className="flex gap-1">
                {pokemon.types.map((type) => (
                  <Badge
                    key={type.type.name}
                    className={`${typeColors[type.type.name] || "bg-gray-400"} text-white`}
                  >
                    {type.type.name}
                  </Badge>
                ))}
              </div>
            </div>
            <CardTitle className="text-2xl capitalize">
              {pokemon.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="bg-gray-100 rounded-full w-48 h-48 flex items-center justify-center mb-4">
              <img
                src={pokemon.sprites.other["official-artwork"].front_default}
                alt={pokemon.name}
                className="w-40 h-40 object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Height</p>
                <p className="font-medium">
                  {(pokemon.height / 10).toFixed(1)}m
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="font-medium">
                  {(pokemon.weight / 10).toFixed(1)}kg
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pokemon Stats and Abilities */}
        <Card className="col-span-1 lg:col-span-2 shadow-lg">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="stats">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="stats">Stats</TabsTrigger>
                <TabsTrigger value="abilities">Abilities</TabsTrigger>
                <TabsTrigger value="evolution">Evolution</TabsTrigger>
              </TabsList>

              <TabsContent value="stats" className="space-y-4 mt-4">
                {pokemon.stats.map((stat) => (
                  <div key={stat.stat.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {getStatIcon(stat.stat.name)}
                        <span className="ml-2 text-sm font-medium">
                          {formatStatName(stat.stat.name)}
                        </span>
                      </div>
                      <span className="text-sm">{stat.base_stat}</span>
                    </div>
                    <Progress
                      value={(stat.base_stat / 255) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="abilities" className="mt-4">
                <div className="space-y-4">
                  {pokemon.abilities.map((ability) => (
                    <div
                      key={ability.ability.name}
                      className="p-3 border rounded-md"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium capitalize">
                          {ability.ability.name.replace("-", " ")}
                        </h4>
                        {ability.is_hidden && (
                          <Badge variant="outline">Hidden Ability</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="evolution" className="mt-4">
                <div className="flex justify-center">
                  {renderEvolutionChain(evolutionChain)}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PokemonDetail;
