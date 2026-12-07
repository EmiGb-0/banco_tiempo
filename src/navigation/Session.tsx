import { createContext, useContext, useState, type ReactNode } from 'react';

export type Role = 'user' | 'admin';
type RouteData = Readonly<Record<string, unknown>>;
type UserRecord = Readonly<Record<string, unknown>> | null;

interface SessionValue {
    role: Role | null;
    currentUser: UserRecord;
    login: (role: Role, user?: UserRecord) => void;
    setCurrentUser: (user: UserRecord) => void;
    logout: () => void;
    saveRouteData: (data: RouteData) => string;
    getRouteData: (key: string) => RouteData | undefined;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role | null>(null);
    const [currentUser, setCurrentUser] = useState<UserRecord>(null);
    const [routeData] = useState(() => new Map<string, RouteData>());

    function login(nextRole: Role, user: UserRecord = null) {
        setCurrentUser(user);
        setRole(nextRole);
    }

    function logout() {
        setCurrentUser(null);
        setRole(null);
    }

    function saveRouteData(data: RouteData) {
        const key = String(routeData.size + 1);
        routeData.set(key, data);
        return key;
    }

    return (
        <SessionContext.Provider
            value={{
                role,
                currentUser,
                login,
                setCurrentUser,
                logout,
                saveRouteData,
                getRouteData: key => routeData.get(key),
            }}
        >
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const session = useContext(SessionContext);
    if (!session) throw new Error('SessionProvider is required');
    return session;
}
