import type { MapProps, Position, ViewProps, WorldScene } from "../Frame";

type MessageType = "memory" | "resize" | "frame" | "render";

export type Message<T, P> = {
    msg: T,
    payload: P
}

export type WorkerMessage = MemoryMessage | ResizeMessage | RenderNextFrame | FrameMessage | LoadMap | ViewUpdate;

type MemoryMessage = Message<"memory", {
    sab: SharedArrayBuffer,
    width: number,
    height: number,
}>;

type ResizeMessage = Message<"resize", {
    width: number,
    height: number
}>;

type FrameMessage = Message<"frame", {}>;

type RenderNextFrame = Message<"render", { ts: number }>;

type LoadMap = Message<"map", { map: MapProps }>;

type ViewUpdate = Message<"view", { view: ViewProps }>;