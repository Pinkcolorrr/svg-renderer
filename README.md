# svg-renderer

3D-движок, который рисует обычными SVG-элементами `<path>`: без WebGL, canvas и сторонних библиотек.

![Меч, нарисованный движком](docs/sword.svg)

Картинка выше — кадр, сохранённый самим движком. Это вектор: он остаётся чётким при любом масштабе и открывается в графических редакторах.

## Что умеет

- загружать модели OBJ с цветами из MTL;
- освещать сцену направленным и рассеянным светом;
- рисовать грани в правильном порядке, даже когда длинные треугольники перекрывают мелкие;
- сохранять кадр в файл `.svg`, в том числе без браузера;
- управлять камерой мышью и клавиатурой.

## Запуск

Нужен [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Демо с улицей откроется на http://localhost:5173, меч — на http://localhost:5173/?scene=sword.

| Команда          | Что делает                                |
| ---------------- | ----------------------------------------- |
| `bun run dev`    | запускает демо                            |
| `bun run build`  | проверяет типы и собирает демо            |
| `bun test`       | запускает тесты                           |
| `bun run lint`   | проверяет код                             |
| `bun run deploy` | собирает демо и публикует на GitHub Pages |

## Устройство

```
packages/engine   – движок: математика, камера, сцена, свет, рендер, загрузка моделей
apps/demo         – приложение: улица с домами и сцена с мечом
```

Движок не опубликован в npm. Приложение внутри репозитория подключает его через `"@svg-renderer/engine": "workspace:*"`.

## Пример

```ts
import {
  AmbientLight,
  Camera,
  DirectionLight,
  fitCameraToMesh,
  Object3,
  Renderer,
  Scene,
  Vector4,
} from "@svg-renderer/engine";

const { innerWidth: width, innerHeight: height } = window;
const renderer = new Renderer(document.body, width, height);
const camera = new Camera(50, width / height, 0.1, 1000);
const scene = new Scene();

// Файл .mtl загрузится сам, если он указан в модели.
const mesh = await new Object3("models/sword.obj").getMesh();
scene.add(mesh);
scene.add(new DirectionLight(new Vector4(-1, -1, 1), 0.8));
scene.add(new AmbientLight(0.35));

// Если модель лежит на боку, её можно поставить вертикально до начала вращения.
mesh.bakeRotation(-90, 0, 0);
fitCameraToMesh(camera, mesh);

renderer.setAnimationLoop((time) => {
  mesh.transforms.rotation.y = time * 0.02;
  renderer.render(scene, camera);
});
```

### Сохранить кадр в файл

`buildFrame` и `getSvgText` не обращаются к странице, поэтому работают и в скрипте:

```ts
import {
  buildFrame,
  Camera,
  DirectionLight,
  getSvgText,
  Mesh,
  Scene,
  Vector4,
} from "@svg-renderer/engine";

const pyramid = new Mesh({
  vertices: [
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 0, y: -1, z: -1 },
    { x: 0, y: 1, z: 0 },
  ],
  indices: [
    [0, 1, 3],
    [1, 2, 3],
    [2, 0, 3],
    [2, 1, 0],
  ],
  material: { color: [1, 0.6, 0.1] },
});

const scene = new Scene();
scene.add(pyramid);
scene.add(new DirectionLight(new Vector4(-1, -1, -1)));

const camera = new Camera(50, 1, 0.1, 100);
camera.setPosition(4, 1.5, 1.5);

await Bun.write(
  "pyramid.svg",
  getSvgText(buildFrame(scene, camera, 400, 400), { background: "white" }),
);
```

### Управление камерой

```ts
const controller = new CameraController(camera, { speed: 15, minHeight: 1.7 });
// Снимает все обработчики со страницы.
controller.dispose();
```

Перетаскивание и стрелки поворачивают камеру на месте. W и S или колесо двигают её вперёд и назад по направлению взгляда, A и D — вбок, E и Q — вверх и вниз. Скорость, пределы наклона и наименьшая высота задаются в настройках, мышь и клавиатуру можно отключить по отдельности.

### Внешний вид

- `material: { color, opacity }` — цвет, который меняется от освещения. Без источников света он показывается как есть.
- `styles.fill` — ровная заливка любым цветом CSS. Она заменяет материалы и не зависит от света.
- `styles.stroke` и `styles["stroke-width"]` — обводка граней. По умолчанию у материалов она совпадает с заливкой и закрывает щели между гранями.

Грань видна с той стороны, откуда её вершины идут против часовой стрелки. Чтобы видеть обе, передайте `bothSides: true`.

## Ограничения

- Грани, которые пересекают друг друга, не разрезаются: в месте пересечения порядок может быть неверным.
- Меши сортируются между собой по центрам, поэтому пересекающиеся меши тоже могут перекрываться неправильно.
- Текстуры и сглаженное освещение не поддерживаются.
