import { SCENE_KEYS } from "../../Scene_Keys";
import { HealthBar } from "../components/hud/healthBar";
import { Scene, Data } from 'phaser';
import { getRegistry, REGISTRY_KEYS } from "../../events/registry";
import { Marker } from "../components/hud/Marker";




export class HUD extends Scene {
  constructor() {
    super(SCENE_KEYS.HUD);
  }

  private markers: { id: string, mark: Marker }[];


  create() {
    new HealthBar(this, 5, 5, REGISTRY_KEYS.PLAYER_HP, 0x20f032);
    new HealthBar(this, this.scale.width - (this.scale.width / 5 + 24), 5, REGISTRY_KEYS.BOSS_HP, 0xf02233);

    let objectives = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
    this.markers = [];

    if (objectives !== undefined) {
      Object.keys(objectives).forEach((key) => {
        this.markers.push({ id: key, mark: new Marker(this, objectives[key].x, objectives[key].y) });
      })
    }

    this.registry.events.on(`${Data.Events.CHANGE_DATA_KEY}${REGISTRY_KEYS.OBJECIVES}`, () => {
      let obj = getRegistry(this, REGISTRY_KEYS.OBJECIVES);
      if (obj == undefined) return;
      let keys = Object.keys(obj);
      let keep = this.markers.map((mar) => mar.id).filter((id) => keys.includes(id));
      let toRemove = this.markers.map((mark) => mark.id).filter((id) => !keys.includes(id));
      let toAdd = keys.filter((id) => !this.markers.map((mark) => mark.id).includes(id));

      toAdd.forEach((key) => {
        this.markers.push({ id: key, mark: new Marker(this, obj[key].x, obj[key].y) });
      });

      toRemove.forEach(key => {

      })

      this.markers.forEach((mark, index) => {
        if (toRemove.includes(mark.id)) {
          mark.mark.destroy();
          this.markers.splice(index, 1);
        }
      })

    })
  }

  update(time: number, delta: number): void {
    let gameScene = this.scene.get(SCENE_KEYS.MAIN_SCENE);
    let cam = gameScene.cameras.main;
    console.log(cam.worldView.x, cam.worldView.y, cam.width, cam.height);
    this.markers.forEach((marker) => {
      marker.mark.update(cam.worldView.x, cam.worldView.y, cam.width, cam.height);

    })
  }

}
