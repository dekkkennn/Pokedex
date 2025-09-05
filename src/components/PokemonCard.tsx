import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PokemonType {
  type: {
    name: string;
  };
}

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

interface PokemonCardProps {
  pokemon: Pokemon;
  onClick?: () => void;
}

// Type color mapping
const typeColors: Record<string, string> = {
  normal: "bg-gray-300",
  fire: "bg-orange-400",
  water: "bg-blue-400",
  electric: "bg-yellow-300",
  grass: "bg-green-400",
  ice: "bg-blue-200",
  fighting: "bg-red-500",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-indigo-300",
  psychic: "bg-pink-400",
  bug: "bg-lime-500",
  rock: "bg-stone-500",
  ghost: "bg-purple-700",
  dragon: "bg-indigo-600",
  dark: "bg-gray-700",
  steel: "bg-slate-400",
  fairy: "bg-pink-300",
};

// Type text color mapping
const typeTextColors: Record<string, string> = {
  normal: "text-gray-800",
  fire: "text-white",
  water: "text-white",
  electric: "text-gray-800",
  grass: "text-white",
  ice: "text-gray-800",
  fighting: "text-white",
  poison: "text-white",
  ground: "text-white",
  flying: "text-gray-800",
  psychic: "text-white",
  bug: "text-white",
  rock: "text-white",
  ghost: "text-white",
  dragon: "text-white",
  dark: "text-white",
  steel: "text-white",
  fairy: "text-gray-800",
};

const PokemonCard = ({
  pokemon = {
    id: 1,
    name: "bulbasaur",
    sprites: {
      other: {
        "official-artwork": {
          front_default:
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
        },
      },
    },
    types: [{ type: { name: "grass" } }, { type: { name: "poison" } }],
  },
  onClick,
}: PokemonCardProps) => {
  // Handle case where pokemon might be undefined
  if (!pokemon) {
    return null;
  }

  const { id, name, sprites, types = [] } = pokemon;
  const image = sprites?.other?.["official-artwork"]?.front_default;

  // Get primary type for card background styling
  const primaryType = types.length > 0 ? types[0].type.name : "normal";
  const cardBgClass = `bg-${primaryType}-50`;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer bg-white",
        "hover:scale-105",
      )}
      onClick={onClick}
    >
      <div className={cn("p-4 flex flex-col items-center", cardBgClass)}>
        <div className="relative w-full pt-[100%] bg-gray-100 rounded-md overflow-hidden mb-4">
          <img
            src={
              image ||
              "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png"
            }
            alt={name}
            className="absolute inset-0 w-full h-full object-contain p-2"
            loading="lazy"
          />
        </div>

        <div className="w-full text-center">
          <p className="text-gray-500 text-sm mb-1">
            #{(id || 0).toString().padStart(3, "0")}
          </p>
          <h3 className="font-semibold text-lg capitalize mb-2">
            {name || "Unknown"}
          </h3>

          <div className="flex flex-wrap gap-2 justify-center">
            {types.map((typeInfo, index) => (
              <Badge
                key={index}
                className={cn(
                  "px-3 py-1 rounded-full",
                  typeColors[typeInfo.type.name] || "bg-gray-300",
                  typeTextColors[typeInfo.type.name] || "text-gray-800",
                )}
              >
                {typeInfo.type.name}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PokemonCard;
