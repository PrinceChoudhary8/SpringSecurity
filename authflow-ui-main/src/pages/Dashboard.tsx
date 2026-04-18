import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Loader2, AlertCircle, RefreshCw, Users, Mail } from "lucide-react";

interface RegisteredUser {
  fullName: string;
  email: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";

const Dashboard = () => {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchedUser, setSearchedUser] = useState<RegisteredUser | null>(null);
  const [searchError, setSearchError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { user, logout, getUserByEmail } = useAuth();
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "GET",
        credentials: "include",
      });

      if (response.status === 401 || response.status === 403) {
        await logout();
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data: RegisteredUser[] = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while fetching data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSearchByEmail = async (e: FormEvent) => {
    e.preventDefault();
    setSearchError("");
    setSearchedUser(null);

    if (!searchEmail.trim()) {
      setSearchError("Please enter an email");
      return;
    }

    setIsSearching(true);
    try {
      const foundUser = await getUserByEmail(searchEmail.trim());
      setSearchedUser({ fullName: foundUser.name, email: foundUser.email });
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "Unable to fetch user");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-secondary/20 px-4 py-8">
      <div className="container mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name || "User"}!</h1>
          <p className="mt-2 text-muted-foreground">You are authenticated with a server-side session.</p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Registered Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Session Auth</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">Active</div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Find User By Email</CardTitle>
              <CardDescription>Search for a registered user using their email address.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleSearchByEmail} className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter user email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  disabled={isSearching}
                />
                <Button type="submit" disabled={isSearching}>
                  {isSearching ? "Searching..." : "Search"}
                </Button>
              </form>

              {searchError && (
                <Alert variant="destructive">
                  <AlertDescription>{searchError}</AlertDescription>
                </Alert>
              )}

              {searchedUser && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{searchedUser.fullName}</CardTitle>
                    <CardDescription>{searchedUser.email}</CardDescription>
                  </CardHeader>
                </Card>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Users from Backend</h2>
            <Button variant="outline" size="sm" onClick={fetchUsers} disabled={isLoading} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading users...</p>
              </div>
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : users.length === 0 ? (
            <Card className="border-dashed border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <h3 className="text-lg font-medium text-foreground">No users found</h3>
                <p className="mt-1 text-center text-muted-foreground">Register a user first, then refresh.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {users.map((registeredUser) => (
                <Card key={registeredUser.email} className="border-border/50 transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{registeredUser.fullName}</CardTitle>
                    <CardDescription>{registeredUser.email}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
