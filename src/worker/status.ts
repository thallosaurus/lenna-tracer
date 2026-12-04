import type { MapProps } from "../Frame";

type MessageType = "memory" | "resize" | "frame" | "render";

export type Message<T, P> = {
    msg: T,
    payload: P
}

export type WorkerMessage = MemoryMessage | ResizeMessage | RenderNextFrame | FrameMessage | LoadMap | KeyDownEvent | KeyUpEvent | CameraUpdate;

type MemoryMessage = Message<"memory", {
    sab: SharedArrayBuffer,
    //width: number,
    //height: number,
}>;

type ResizeMessage = Message<"resize", {
    width: number,
    height: number
}>;

type FrameMessage = Message<"frame", {}>;

type RenderNextFrame = Message<"render", { ts: number }>;

type LoadMap = Message<"map", MapProps>;

export type KeyDownEvent = Message<"keydown", string>;
export type KeyUpEvent = Message<"keyup", string>;
export type CameraUpdate = Message <"camera", number>;