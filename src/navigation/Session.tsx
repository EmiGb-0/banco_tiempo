import { createContext, useContext, useState, type ReactNode } from 'react';

export type Role = 'user' | 'admin';
type RouteData = Readonly<Record<string, unknown>>;

interface SessionValue {
    role: Role | null;
    login: (role: Role) => void;
    saveRouteData: (data: RouteData) => string;
    getRouteData: (key: string) => RouteData | undefined;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
    const [role, login] = useState<Role | null>(null);
    const [routeData] = useState(() => new Map<string, RouteData>());

    function saveRouteData(data: RouteData) {
        const key = String(routeData.size + 1);
        routeData.set(key, data);
        return key;
    }

    return (
        <SessionContext.Provider value={{ role, login, saveRouteData, getRouteData: key => routeData.get(key) }}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const session = useContext(SessionContext);
    if (!session) throw new Error('SessionProvider is required');
    return session;
}
