import { useState, useEffect, useRef } from "react";
import { Search, Loader2, MapPin, X } from "lucide-react";
import { search_streets } from "../../api/searchApi.js";

export default function SearchBar({
  onLocationSelect,
  setMarkerPosition,
  isSidebarOpen = true,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const isSelectionRef = useRef(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (isSelectionRef.current) {
      isSelectionRef.current = false;
      return;
    }

    if (searchTerm.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await search_streets(searchTerm);

        if (data && data.length > 0) {
          setResults(data);
          setShowDropdown(true);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error("Erreur réseau:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 700);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Fermer la liste si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectAddress = (address) => {
    isSelectionRef.current = true;

    setSearchTerm(address.fullName);
    setShowDropdown(false);

    // Renvoie les coordonnées au parent
    if (onLocationSelect && address.coordinates) {
      onLocationSelect({
        lat: address.coordinates.lat,
        lng: address.coordinates.lon,
      });
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
    setResults([]);
    setShowDropdown(false);
    setMarkerPosition(null);
  };

  return (
    <div
      className={`absolute top-4 z-1000 w-80 transition-all duration-300 ${
        isSidebarOpen ? "right-[480px]" : "right-[80px]"
      }`}
      ref={searchContainerRef}
    >
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {isLoading ? (
            <Loader2 size={18} className="text-blue-500 animate-spin" />
          ) : (
            <Search size={18} className="text-gray-400" />
          )}
        </div>

        <input
          type="text"
          placeholder="Rechercher une adresse..."
          className="pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all bg-white shadow-sm text-sm"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (e.target.value.length > 1) setShowDropdown(true);
          }}
          onFocus={() => {
            if (results.length > 0) setShowDropdown(true);
          }}
        />

        {searchTerm && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden max-h-60 overflow-y-auto">
          <ul>
            {results.map((item, index) => (
              <li
                key={index}
                onClick={() => handleSelectAddress(item)}
                className="flex items-start gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
              >
                <MapPin size={18} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {item.fullName}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showDropdown &&
        searchTerm.length > 2 &&
        results.length === 0 &&
        !isLoading && (
          <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-xl border border-gray-100 p-4 text-center text-sm text-gray-500">
            Aucune adresse trouvée
          </div>
        )}
    </div>
  );
}
