import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

export async function loadAssetPack(scene, onStatus = () => {}) {
  const loader = new GLTFLoader();

  try {
    onStatus("Загрузка каталога моделей...");

    const response = await fetch("./assets.json");

    if (!response.ok) {
      throw new Error("Не удалось открыть assets.json");
    }

    const data = await response.json();
    const assets = data.assets || [];

    for (const asset of assets) {
      if (!asset.enabled) continue;

      try {
        onStatus("Загрузка модели: " + asset.id);

        const gltf = await new Promise((resolve, reject) => {
          loader.load(
            "./" + asset.file.replace(/^\/+/, ""),
            resolve,
            undefined,
            reject
          );
        });

        const model = gltf.scene;

        model.position.set(...(asset.position || [0, 0, 0]));
        model.rotation.set(...(asset.rotation || [0, 0, 0]));
        model.scale.set(...(asset.scale || [1, 1, 1]));

        scene.add(model);

        console.log("Модель загружена:", asset.id);
      } catch (error) {
        console.warn("Не удалось загрузить модель:", asset.id, error);
      }
    }

    onStatus("Загрузка моделей завершена");
  } catch (error) {
    console.warn("Asset Pack:", error);
    onStatus("Игра работает без дополнительных моделей");
  }
}
