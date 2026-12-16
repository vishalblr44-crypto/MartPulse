import { motion, useScroll, useTransform } from "framer-motion";
import "./AstraBackground.css";

export default function AstraBackground() {
  const { scrollYProgress } = useScroll();

  const coreScale = useTransform(scrollYProgress, [0, 0.25], [0.8, 1.4]);
  const coreOpacity = useTransform(
    scrollYProgress,
    [0, 0.06, 0.23, 0.31],
    [0.45, 1, 1, 0],
  );
  const orbitRotate = useTransform(scrollYProgress, [0.25, 0.5], [0, 360]);
  const orbitTilt = useTransform(scrollYProgress, [0.25, 0.5, 0.75], [65, 25, 80]);
  const orbitOpacity = useTransform(
    scrollYProgress,
    [0.2, 0.3, 0.7, 0.78, 1],
    [0, 0.85, 0.85, 0.55, 0.35],
  );
  const streamY = useTransform(scrollYProgress, [0.48, 0.75], ["100%", "-120%"]);
  const streamOpacity = useTransform(
    scrollYProgress,
    [0.47, 0.54, 0.7, 0.77],
    [0, 1, 1, 0],
  );
  const horizonOpacity = useTransform(scrollYProgress, [0.7, 0.82, 1], [0, 0.85, 1]);
  const particlesOpacity = useTransform(scrollYProgress, [0.74, 0.84, 1], [0, 0.55, 0.9]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: "#090605" }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(92,30,12,0.42),transparent_68%)]" />
      <div className="astra-stars opacity-70" />

      <motion.div
        className="astra-pulse absolute left-1/2 top-[42%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,190,110,0.78)_0%,rgba(244,81,36,0.42)_35%,rgba(150,28,12,0.16)_62%,transparent_74%)] shadow-[0_0_100px_rgba(244,81,36,0.3)]"
        style={{ scale: coreScale, opacity: coreOpacity }}
      />
      <motion.div
        className="absolute left-1/2 top-[42%] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff1d0] shadow-[0_0_28px_12px_rgba(255,106,49,0.7)]"
        style={{ scale: coreScale, opacity: coreOpacity }}
      />

      <motion.div
        className="absolute left-1/2 top-1/2 flex aspect-square w-full max-w-[900px] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
        style={{
          perspective: 1200,
          rotateZ: orbitRotate,
          rotateX: orbitTilt,
          opacity: orbitOpacity,
        }}
      >
        <div className="astra-grid" />
        <div className="astra-orbit" />
        <div className="astra-orbit" />
        <div className="astra-orbit" />
      </motion.div>

      <motion.div
        className="absolute inset-0 overflow-hidden"
        style={{ y: streamY, opacity: streamOpacity }}
      >
        <div className="astra-streak" />
        <div className="astra-streak" />
        <div className="astra-streak" />
        <div className="astra-streak" />
        <div className="astra-streak" />
      </motion.div>

      <motion.div className="absolute inset-0" style={{ opacity: horizonOpacity }}>
        <div className="astra-horizon" />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ opacity: particlesOpacity }}>
        <div className="astra-particles" />
      </motion.div>
    </motion.div>
  );
}
