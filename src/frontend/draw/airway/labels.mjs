import { default as selectCanvasLabelSize } from "../label-size.mjs";

function setAirwayLabelFont(context) {
  context.font = `${selectCanvasLabelSize(context, 10)}px Consolas, "Courier New", monospace`;
}
export default setAirwayLabelFont;
