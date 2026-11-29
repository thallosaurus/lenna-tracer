const degreesToRads = (deg: number) => (deg * Math.PI) / 180.0;
const radsToDegrees = (rad: number) => (rad * 180.0) / Math.PI;

export enum MapTiles {
    Void = 0,
    Wall = 1
}

export type WorldScene = {
    mapWidth: number,
    mapHeight: number,
    map: MapTiles[],
    camera: CameraProperties
}

type Direction = {
    x: number,
    y: number
}

type Position = {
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

export const Frame = (scene: WorldScene, ctx: CanvasRenderingContext2D, ts: number) => {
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

const MiniMap = (scene: WorldScene, ctx: CanvasRenderingContext2D) => {
    //    ctx.fillStyle = "green";
    //ctx.fillRect(0, 0, 20, 20);

    const pixelDim = { x: 10, y: 10 };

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
    const angle_ = scene.camera.angle * 2 * Math.PI;
    //console.log(angle_);
    //debugger;
    ctx.beginPath();
    ctx.strokeStyle = "black";

    ctx.moveTo(middle.x, middle.y);
    ctx.lineTo(middle.x - (middle.x * Math.cos(angle_)), middle.y - (middle.y * Math.sin(angle_)));
    ctx.stroke();

    //MARK: - Scan Range
    const p1 = (angle_ - degreesToRads(scene.camera.fov / 2));
    const p2 = (angle_ + degreesToRads(scene.camera.fov / 2));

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

    /*ctx.beginPath();
    ctx.arc(middle.x, middle.y, Math.sqrt(pixelDim.x ** 2 + pixelDim.y ** 2), p2, p2)
    ctx.fillStyle = "purple";
    ctx.fill();*/

    //MARK: - Rays

    const { fov, angle } = scene.camera;
    const walls = [];
    const rayCount = 9;

    for (let i = 0; i < rayCount; i++) {
        const halfFov = degreesToRads(fov / 2);
        const angle_ = (angle * 2 * Math.PI) - halfFov
            + (i / (rayCount - 1)) * (2 * halfFov);

        const d = {
            x: Math.cos(angle_),
            y: Math.sin(angle_)
        }

        //const r = Ray(5, scene.camera.pos, d);
        const hits = intersect(5, d, scene.camera.pos, { x: 0, y: 0 })!
        //.filter((t: number) => { return t >= 0 })
        //.sort((a: number, b: number) => a - b)

        if (!hits) {
            console.log("Miss!");
            continue;
        } else {
            const firstHit = hits[0];

            if (firstHit) {
                const point = Ray(firstHit, scene.camera.pos, d)
                //console.log(point);
                ctx.fillStyle = "purple"
                ctx.fillRect(point.x, point.y, 2, 2)
                //const i = Math.floor(point.y) * scene.mapWidth + Math.floor(point.x);

                //const tile = scene.map[i];

                /*if (tile === MapTiles.Wall) {
                    walls.push({
                        x: point.x,
                        y: point.y
                    });
                }*/
            }
        }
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

const Background = (scene: WorldScene, ctx: CanvasRenderingContext2D, ts: number) => {
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const h = shootRays(scene);
    console.log(h);
}

const intersect = (radius: number, d: Direction, pos: Position, center: Position): [t1: number, t2: number] | null => {
    const [a, b, c] = [
        (d.x ** 2) + (d.y ** 2),
        2 * (
            d.x * (
                pos.x - center.x
            )
            + d.y * (
                pos.y - center.y
            )
        ),
        ((pos.x - center.x) ** 2 + (pos.y - center.y) ** 2) - (radius ** 2)
    ];

    const D = (b ** 2) - 4 * a * c;

    if (D < 0) {
        return null;
    }

    return [
        (-b - Math.sqrt(D)) / (2 * a),
        (-b + Math.sqrt(D)) / (2 * a)
    ]
}

const Ray = (t: number, pos: Position, dir: Direction): Position => {
    return {
        x: (pos.x + (t * dir.x)),
        y: (pos.y + (t * dir.y))
    }
}

const shootRays = (scene: WorldScene) => {
    const { fov, angle } = scene.camera;

    const walls = [];

    const rayCount = 9;
    for (let i = 0; i < rayCount; i++) {
        const halfFov = degreesToRads(fov / 2);
        const angle_ = (angle * 2 * Math.PI) - halfFov
            + (i / (rayCount - 1)) * (2 * halfFov);

        const d = {
            x: Math.cos(angle_),
            y: Math.sin(angle_)
        }

        //const r = Ray(5, scene.camera.pos, d);
        const result = intersect(5, d, scene.camera.pos, { x: 0, y: 0 })!
        //.filter((t: number) => { return t >= 0 })
        //.sort((a: number, b: number) => a - b)

        if (result === null) continue;
        const hits = result
            .filter((t: number) => { return t >= 0 })
            .sort((a: number, b: number) => a - b)

        if (!hits) {
            console.log("Miss!");
            continue;
        } else {
            const firstHit = hits[0];

            if (firstHit !== undefined) {
                const point = Ray(firstHit, scene.camera.pos, d)
                //console.log(point);
                const i = Math.floor(point.y) * scene.mapWidth + Math.floor(point.x);
                const tile = scene.map[i];

                if (tile === MapTiles.Wall) {
                    walls.push({
                        x: point.x,
                        y: point.y
                    });
                }
            }
        }
    }
    return walls;
    /*     return [
            ...new Map(walls.map(point => [`${point.x},${point.y}`, point])).values()
        ]; */
}
