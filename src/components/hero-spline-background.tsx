import Spline from "@splinetool/react-spline/next";

const SCENE_URL = "https://prod.spline.design/1SkdX68e7e-FttW8/scene.splinecode";

export function HeroSplineBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <Spline scene={SCENE_URL} className="h-full w-full opacity-80" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent via-background/60 to-background" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
    </div>
  );
}
