import { MapTiles, type MapProps } from "./Frame";
import { useUI } from "./context";

export function MapEditor({ scene, apply }: { scene: MapProps, apply: (scene: MapProps) => void }) {
    const { activeMenu, hideMenu } = useUI();
    return (
        <dialog open={activeMenu === "mapEditor"}>
            <div className="matrix">
                {Array.from({ length: scene.mapHeight }, (_, y) => (
                    <div className="row" key={y}>
                        {Array.from({ length: scene.mapWidth }, (_, x) => (
                            <input
                                key={x}
                                type="checkbox"
                                checked={scene.map[y * scene.mapWidth + x] === MapTiles.Wall}
                                onChange={(e) => {
                                    const index = y * scene.mapWidth + x;
                                    const map = [...scene.map];

                                    map[index] = e.target.checked
                                        ? MapTiles.Wall
                                        : MapTiles.Void;

                                    apply({ ...scene, map });
                                }}
                            />
                        ))}
                    </div>
                ))}
            </div>
            <h1>I am a dialog</h1>
        </dialog>
    )
}