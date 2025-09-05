import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import PokemonGrid from "./PokemonGrid";
import PokemonDetail from "./PokemonDetail";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    // Search functionality will be handled by the PokemonGrid component
  };

  const handlePokemonSelect = (pokemon) => {
    setSelectedPokemon(pokemon);
    setIsDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <h1 className="text-3xl font-bold text-red-500">Pokédex</h1>
            <form onSubmit={handleSearch} className="w-full md:w-1/2">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search by name or number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10"
                />
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <Button
                  type="submit"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 px-3"
                >
                  Search
                </Button>
              </div>
            </form>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!isDetailOpen ? (
          <PokemonGrid
            searchTerm={searchTerm}
            onSelectPokemon={handlePokemonSelect}
          />
        ) : (
          <div>
            <Button
              variant="outline"
              onClick={handleCloseDetail}
              className="mb-6"
            >
              ← Back to List
            </Button>
            {selectedPokemon && <PokemonDetail pokemon={selectedPokemon} />}
          </div>
        )}
      </main>

      <footer className="bg-white dark:bg-gray-800 py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-gray-500 dark:text-gray-400">
          <p>Powered by PokéAPI</p>
        </div>
      </footer>
    </div>
  );
}
