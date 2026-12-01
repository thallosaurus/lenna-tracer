//background renderer

import Frame, { type MapProps, type ViewProps, type WorldScene } from "../Frame";
import type { WorkerMessage } from "./status";

let buffer: SharedArrayBuffer | null = null,
    width: number = 0,
    height: number = 0,
    canvas: OffscreenCanvas | null = null,
    ctx: OffscreenCanvasRenderingContext2D | null = null,
    pixels: Uint8ClampedArray | null = null;

let scene: MapProps | null = null;
let view: ViewProps | null = null;

function bufferLoaded(buffer: SharedArrayBuffer | null): buffer is SharedArrayBuffer {
    return buffer !== null
}

onmessage = (e: MessageEvent<WorkerMessage>) => {
    //console.log("worker", e.data);

    const { msg, payload } = e.data;

    switch (msg) {
        case "memory":
            {
                const { sab, width: w, height: h } = e.data.payload;
                buffer = sab;
                width = w;
                height = h;
                canvas = new OffscreenCanvas(w, h);
                ctx = canvas.getContext("2d");
                pixels = new Uint8ClampedArray(buffer);

                if (!bufferLoaded(buffer)) {
                    console.log("buffer not loaded")
                }
            }
            break;
        case "map":
            scene = e.data.payload.map;
            break;
        case "view":
            view = e.data.payload.view
            break;
        case "resize":
            if (canvas) {
                canvas.width = payload.width,
                    canvas.height = payload.height
            }
            break;
        case "render":
            {

                if (ctx) {
                    render(payload.ts, ctx, width, height)
                    const image = ctx.getImageData(0, 0, width, height);
                    if (pixels) {
                        pixels.set(image.data);
                        sendWorkerMessage({
                            msg: "frame",
                            payload: {}
                        })
                    }
                } else console.error("no ctx")
            }
            break;
        case "frame":
            break
    }
}

function sendWorkerMessage(msg: WorkerMessage) {
    self.postMessage(msg);
}

function render(ts: number, ctx: OffscreenCanvasRenderingContext2D, w: number, h: number) {
    ctx.clearRect(
        0,
        0,
        w,
        h
    )

    if (scene && view) {
        Frame(
            {
                ...scene,
                ...view
            },
            ctx,
            ts
        );
    }
}