function smooth(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// 写真内の注視点を画面の指定位置に合わせ、端が見切れても余白が出ない範囲に収める。
function crop(
  width: number,
  height: number,
  aspect: number,
  zoom: number,
  focus: [number, number],
  position: [number, number],
) {
  const w = Math.max(width, height * aspect) * zoom + 2;
  const h = w / aspect;
  const x = Math.min(0, Math.max(width - w, width * position[0] - w * focus[0]));
  const y = Math.min(0, Math.max(height - h, height * position[1] - h * focus[1]));
  return {
    transform: `translate3d(${x}px, ${y}px, 0) scale(${w / width})`,
    focusX: (x + w * focus[0]) / width,
  };
}

export function heroMotion(
  width: number,
  height: number,
  progress: number,
  paused: boolean,
  portrait = width <= height,
) {
  const slide = paused ? Number(progress > 0.51) : smooth((progress - 0.22) / 0.595);
  const fade = paused ? slide : smooth((progress - 0.175) / 0.17);
  const pan = paused ? 0 : 0.84 * smooth(progress / 0.65);
  const arrival = paused ? 1 : 0.87 * smooth((progress - 0.26) / 0.82);

  const people = crop(
    width,
    height,
    1576 / 2364,
    portrait ? 1.05 + 0.046 * pan : 1.247 + 0.024 * pan,
    [0.671, 0.414],
    portrait ? [0.688 - 0.146 * pan, 0.39] : [0.703 - 0.095 * pan, 0.408],
  );
  const future = crop(
    width,
    height,
    portrait ? 941 / 1672 : 1672 / 940,
    1 + (portrait ? 0.086 : 0.106) * (0.64 - 0.49 * arrival),
    [0.702, 0.494],
    portrait ? [0.715 - 0.037 * arrival, 0.48] : [0.723 - 0.039 * arrival, 0.484],
  );

  // 境界よりもゆっくり写真を送り、切り替えの中央で両方の人物を残す。
  const outgoing = slide * Math.max(0.13, Math.min(0.92, (people.focusX - 0.25) * 2));
  const incoming = (1 - slide) * Math.max(0.09, Math.min(0.94, (0.75 - future.focusX) * 2));
  return {
    slide,
    fade,
    people: people.transform,
    future: future.transform,
    outgoing: `${-100 * outgoing}%`,
    incoming: `${100 * incoming}%`,
    mask: `inset(0 0 0 ${100 * (1 - slide - incoming)}%)`,
  };
}
