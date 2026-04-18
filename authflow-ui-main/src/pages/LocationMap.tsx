import { FormEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Navigation, Loader2 } from "lucide-react";

interface LocationPoint {
  lat: number;
  lon: number;
  label: string;
}

const DEFAULT_LOCATION: LocationPoint = {
  lat: 28.6139,
  lon: 77.2090,
  label: "New Delhi",
};

const LocationMap = () => {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState<LocationPoint>(DEFAULT_LOCATION);

  const googleEmbedUrl = `https://www.google.com/maps?q=${location.lat},${location.lon}&z=14&output=embed`;

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setError("Please enter a location");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(trimmedQuery)}`
      );

      if (!response.ok) {
        throw new Error("Unable to search location");
      }

      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("No location found for your search");
      }

      const result = data[0];
      setLocation({
        lat: Number(result.lat),
        lon: Number(result.lon),
        label: result.display_name || trimmedQuery,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser");
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          label: "My Current Location",
        });
        setIsLoading(false);
      },
      () => {
        setError("Could not access your current location");
        setIsLoading(false);
      }
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-secondary/20 px-4 py-8">
      <div className="container mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Location Map</h1>
          <p className="mt-2 text-muted-foreground">
            Search a location or use current location and view it on the map.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Find Location
            </CardTitle>
            <CardDescription>
              Uses free geocoding API (OpenStreetMap Nominatim) and renders map view.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="flex gap-2" onSubmit={handleSearch}>
              <div className="flex-1 space-y-2">
                <Label htmlFor="locationQuery">Location</Label>
                <Input
                  id="locationQuery"
                  placeholder="Example: Bangalore, India"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
                </Button>
              </div>
            </form>

            <Button type="button" variant="outline" onClick={handleUseCurrentLocation} disabled={isLoading} className="gap-2">
              <Navigation className="h-4 w-4" />
              Use My Current Location
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Selected Location</CardTitle>
            <CardDescription>{location.label}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              Latitude: {location.lat.toFixed(6)} | Longitude: {location.lon.toFixed(6)}
            </div>
            <div className="overflow-hidden rounded-lg border">
              <iframe
                title="Location Map"
                src={googleEmbedUrl}
                className="h-[420px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LocationMap;
