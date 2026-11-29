import { useEffect, useRef, useState } from 'react'
import './App.css'
import { TraceCanvas } from './Canvas'
import { MapTiles } from './Frame'

function App() {
  const world = useRef({
    mapHeight: 5,
    mapWidth: 5,
    map: [
      MapTiles.Wall, MapTiles.Wall, MapTiles.Wall, MapTiles.Wall, MapTiles.Wall,
      MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall,
      MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall,
      MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall,
      MapTiles.Wall, MapTiles.Wall, MapTiles.Wall, MapTiles.Wall, MapTiles.Wall,
    ],
    camera: {
      pos: {
        x: 2,
        y: 2,
      },

      // rotation 0.0..1.0
      angle: 0.25,

      fov: 65,
    }
  });

  return (
    <>
      <TraceCanvas world={world.current} />
    </>
  )
}

export default App
