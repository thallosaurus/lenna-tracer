import {
    createContext,
    useContext,
    useState,
    type ReactNode
} from "react";

export type MenuType = "mapEditor" | "settings" | "help" | null;

interface UIContextType {
    activeMenu: MenuType;
    showMenu: (menu: MenuType) => void;
    hideMenu: () => void;
}

const UIContext = createContext<UIContextType | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
    const [activeMenu, setActiveMenu] = useState<MenuType>(null);

    const showMenu = (menu: MenuType) => setActiveMenu(menu);
    const hideMenu = () => setActiveMenu(null);

    return (
        <UIContext.Provider value={{
            activeMenu,
            showMenu,
            hideMenu
        }}>
            {children}
        </UIContext.Provider>
    );
}

export function useUI() {
    const context = useContext(UIContext);

    if (!context) {
        throw new Error("useUI must be used inside UIProvider");
    }

    return context;
}
