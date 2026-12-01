import { useState, type RefObject } from "react";
import { MapTiles, type MapProps } from "./Frame";

export function MapEditor({ scene, apply }: { scene: MapProps, apply: (scene: MapProps) => void }) {
    return (
        <dialog open={false}>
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