//background renderer

import Frame, { type GameState, type MapProps, type WorldScene } from "../Frame";
import { WorkerMovementController } from "../Movement";
import type { WorkerMessage } from "./status";

const RGBA_CHANNEL = 4;
const SENSITIVITY = 0.002;
const SPEED = 0.05;

class GameWorker {
    height = 800;
    width = 600;
    private buffer: SharedArrayBuffer | null = null;
    private canvas: OffscreenCanvas | null = null;
    private ctx: OffscreenCanvasRenderingContext2D | null = null;
    private pixels: Uint8ClampedArray | null = null;

    private state: GameState = {
        camera: {
            pos: {
                x: 0,
                y: 0
            }
        },
        angle: 0.0,
        fov: 90
    };

    private map: MapProps | null = null;
    movementController = new WorkerMovementController();

    workerMessage(e: MessageEvent<WorkerMessage>) {
        const { msg: type, payload } = e.data;

        switch (type) {
            case "resize":
                this.width = payload.width;
                this.height = payload.height;
                this.reapplyDimensions();
                break;

            case "render":
                if (this.ctx) {
                    if (this.map !== null) {
                        this.movementController.applyMovement(this.state, this.map);

                        renderState(payload.ts, this.ctx, { ...this.state, ...this.map })
                        const image = this.ctx.getImageData(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
                        if (this.pixels) {
                            this.pixels.set(image.data);
                            sendWorkerMessage({
                                msg: "frame",
                                payload: {}
                            })
                        }
                    } else throw new Error("map is null")
                } else console.error("no ctx")
                break;

            case "map":
                {
                    this.map = e.data.payload;
                    console.log("received map", this.map);
                    this.state.camera.pos = e.data.payload.playerOrigin;
                }
                break;

            case "keydown":
            case "keyup":
                this.movementController.processMovementUpdate(e.data);
                break;

            case "camera":
                this.state.angle = (this.state.angle + e.data.payload * SENSITIVITY / (2 * Math.PI) + 1) % 1;
            break;
        }
    }

    private reapplyDimensions() {
        console.log("reapplying dimensions");
        if (this.width !== null && this.height !== null) {
            this.canvas = new OffscreenCanvas(this.width, this.height);
            this.ctx = this.canvas.getContext("2d");
            this.buffer = new SharedArrayBuffer(this.width * this.height * RGBA_CHANNEL);
            this.pixels = new Uint8ClampedArray(this.buffer);

            sendWorkerMessage({
                msg: "memory",
                payload: {
                    sab: this.buffer
                }
            })
        } else throw new Error("null dimensions")
    }
}

function bufferLoaded(buffer: SharedArrayBuffer | null): buffer is SharedArrayBuffer {
    return buffer !== null
}

const game = new GameWorker();

onmessage = (e: MessageEvent<WorkerMessage>) => {
    //console.log("worker", e.data);
    game.workerMessage(e);
}

function sendWorkerMessage(msg: WorkerMessage) {
    self.postMessage(msg);
}

function renderState(
    ts: number,
    ctx: OffscreenCanvasRenderingContext2D,
    state: WorldScene
) {
    Frame(state, ctx, ts)
}