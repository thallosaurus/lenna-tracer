const degreesToRads = (deg: number) => (deg * Math.PI) / 180.0;
const radsToDegrees = (rad: number) => (rad * 180.0) / Math.PI;

export type MapProps = {
    mapHeight: number,
    mapWidth: number,
    map: MapTiles[],
    playerOrigin: Position
}

export type GameState = {
    camera: {
        pos: {
            x: number,
            y: number,
        },
    },
    angle: number,
    fov: number,
    renderDistance?: number
}

export enum MapTiles {
    Void = 0,
    Wall = 1
}

/*export type WorldScene = {
    mapWidth: number,
    mapHeight: number,
    map: MapTiles[],
    camera: CameraProperties
}*/

export type WorldScene = GameState & MapProps;

type Direction = {
    x: number,
    y: number
}

export type Position = {
    x: number,
    y: number
}

type CameraProperties = {
    pos: Position,

    // angle in 0.0..1.0
    angle: number,

    //fov in degrees
    fov: number
}

type RenderingContext2d = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export default (scene: WorldScene, ctx: RenderingContext2d, ts: number) => {
    Background(scene, ctx, ts);
    MiniMap(scene, ctx);
}

const MiniMapColor = (tile: MapTiles) => {
    switch (tile) {
        case MapTiles.Void:
            return "white";
        case MapTiles.Wall:
            return "green";
    }
}

const MiniMap = (scene: WorldScene, ctx: RenderingContext2d) => {
    //    ctx.fillStyle = "green";
    //ctx.fillRect(0, 0, 20, 20);

    const pixelDim = { x: 5, y: 5 };

    //MARK: - Map
    for (let y = 0; y < scene.mapHeight; y++) {
        for (let x = 0; x < scene.mapWidth; x++) {
            const i = y * scene.mapWidth + x;

            const tile = scene.map[i];
            ctx.fillStyle = MiniMapColor(tile);

            ctx.fillRect((x * pixelDim.x), (y * pixelDim.y), pixelDim.x, pixelDim.y);
        }
    }

    const middle = {
        x: (pixelDim.x * scene.camera.pos.x) + pixelDim.x / 2,
        y: (pixelDim.y * scene.camera.pos.y) + pixelDim.y / 2,
    };

    //MARK: - Ray
    const angle_ = scene.angle * 2 * Math.PI;

    const dir = {
        x: Math.sin(angle_),
        y: -Math.cos(angle_)
    };

    ctx.beginPath();
    ctx.strokeStyle = "black";

    ctx.moveTo(middle.x, middle.y);
    ctx.lineTo(
        middle.x + dir.x * 30,
        middle.y + dir.y * 30
    );
    ctx.stroke();

    //MARK: - Scan Range
    const p1 = (angle_ - degreesToRads(scene.fov / 2)) + Math.PI / 2;
    const p2 = (angle_ + degreesToRads(scene.fov / 2)) + Math.PI / 2;

    ctx.beginPath();
    ctx.strokeStyle = "yellow";
    ctx.moveTo(middle.x, middle.y);
    ctx.lineTo(middle.x - (middle.x * Math.cos(p1)), middle.y - (middle.y * Math.sin(p1)));
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = "yellow";
    ctx.moveTo(middle.x, middle.y);
    ctx.lineTo(middle.x - (middle.x * Math.cos(p2)), middle.y - (middle.y * Math.sin(p2)));
    ctx.stroke();

    //MARK: - Rays

    const walls = shootRays(scene);

    for (const hit of walls) {
        if (hit !== null) {

            ctx.fillStyle = "purple";

            ctx.fillRect(
                hit.x * pixelDim.x - 1,
                hit.y * pixelDim.y - 1,
                1,
                1
            );
        } else continue;
    }

    //MARK: - Camera Dot
    ctx.beginPath();
    ctx.arc(
        middle.x,
        middle.y,
        Math.sqrt(pixelDim.x ** 2 + pixelDim.y ** 2) / 4,
        0,
        2 * Math.PI
    );

    ctx.fillStyle = "blue";
    ctx.fill();
}

const intensityToMono = (a: number) => {
    const shade = Math.round(Math.max(0, Math.min(1, a)) * 255);

    return `rgb(${shade}, ${shade}, ${shade})`;
}

const Background = (scene: WorldScene, ctx: RenderingContext2d, ts: number) => {
    ctx.fillStyle = "lightblue";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height / 2);

    ctx.fillStyle = "lightgrey";
    ctx.fillRect(0, ctx.canvas.height / 2, ctx.canvas.width, ctx.canvas.height / 2);

    const horizon = ctx.canvas.height / 2;
    const focalLength =
        (ctx.canvas.width / 2) /
        Math.tan(degreesToRads(scene.fov / 2));

    const h = shootRays(scene, ctx.canvas.width);
    for (let i = 0; i < h.length; i++) {
        const rr = h[i];
        if (rr === null) continue;

        const wallHeight = Math.min(
            ctx.canvas.height * 2,
            focalLength / Math.max(rr.distance, 0.001)
        );

        const width = ctx.canvas.width / h.length;

        ctx.fillStyle = intensityToMono(1 - Math.min(rr.distance / 3, 1));
        ctx.fillRect(
            i * width,
            horizon - wallHeight / 2,
            width + 1,
            wallHeight
        );
    }
}

export const shootRays = (scene: WorldScene, count: number | null = null, distance = scene.mapWidth + scene.mapHeight) => {
    const { fov, angle } = scene;

    const walls: (RayHit | null)[] = [];
    const rayCount = count ?? fov;

    for (let i = 0; i < rayCount; i++) {
        const halfFov = degreesToRads(fov / 2);

        const rayAngle =
            (angle * 2 * Math.PI)
            - halfFov
            + (i / (rayCount - 1)) * (2 * halfFov);

        const direction = {
            x: Math.sin(rayAngle),
            y: -Math.cos(rayAngle)
        };

        const hit = castRay(
            scene,
            {
                x: scene.camera.pos.x + 0.5,
                y: scene.camera.pos.y + 0.5
            },
            direction,
            distance
        );


        if (hit !== null) {
            const correctedDistance = hit.distance * Math.cos(rayAngle - angle * 2 * Math.PI);
            walls.push({
                ...hit,
                distance: correctedDistance
            });
        } else {
            walls.push(null)
        }
    }

    return walls;
};

// AI Slop ahead - I was too tired for anything ok

type RayHit = {
    x: number;
    y: number;
    distance: number;
    tileX: number;
    tileY: number;
    mapIndex: number;
    side: "x" | "y";
};

const castRay = (
    scene: WorldScene,
    origin: Position,
    direction: Direction,
    maxSteps: number
): RayHit | null => {

    // Startposition im Grid
    let mapX = Math.floor(origin.x);
    let mapY = Math.floor(origin.y);

    // Prüfen, ob die Kamera innerhalb der Map steht
    if (
        mapX < 0 || mapX >= scene.mapWidth ||
        mapY < 0 || mapY >= scene.mapHeight
    ) {
        return null;
    }

    // Schrittweite: +1 oder -1
    const stepX = direction.x < 0 ? -1 : 1;
    const stepY = direction.y < 0 ? -1 : 1;

    // Distanz bis zur nächsten Grid-Grenze
    const deltaDistX = direction.x === 0
        ? Infinity
        : Math.abs(1 / direction.x);

    const deltaDistY = direction.y === 0
        ? Infinity
        : Math.abs(1 / direction.y);

    // Distanz von der Kamera bis zur ersten Grid-Grenze
    let sideDistX = direction.x < 0
        ? (origin.x - mapX) * deltaDistX
        : (mapX + 1 - origin.x) * deltaDistX;

    let sideDistY = direction.y < 0
        ? (origin.y - mapY) * deltaDistY
        : (mapY + 1 - origin.y) * deltaDistY;

    // Maximal mögliche Anzahl an durchquerten Kacheln
//    const maxSteps = scene.mapWidth + scene.mapHeight;

    for (let i = 0; i < maxSteps; i++) {
        let distance: number;
        let side: "x" | "y";

        // Welche Grid-Grenze erreichen wir zuerst?
        if (sideDistX < sideDistY) {

            distance = sideDistX;
            sideDistX += deltaDistX;
            mapX += stepX;
            side = "x";
        } else {
            distance = sideDistY;
            sideDistY += deltaDistY;
            mapY += stepY;
            side = "y";
        }

        // Sind wir außerhalb der Map?
        if (
            mapX < 0 || mapX >= scene.mapWidth ||
            mapY < 0 || mapY >= scene.mapHeight
        ) {
            return null;
        }

        // Aktuelle Kachel überprüfen
        const index = mapY * scene.mapWidth + mapX;
        const tile = scene.map[index];

        if (tile === MapTiles.Wall) {
            return {
                x: origin.x + distance * direction.x,
                y: origin.y + distance * direction.y,
                distance,
                tileX: mapX,
                tileY: mapY,
                mapIndex: index,
                side
            };
        }
    }

    return null;
};
