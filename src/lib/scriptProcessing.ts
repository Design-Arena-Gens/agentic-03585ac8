type DialogueLine = {
  speaker: string;
  content: string;
};

type SceneClip = {
  id: string;
  description: string;
  firstFramePrompt: string;
  lastFramePrompt: string;
  videoPrompt: string;
};

export type SceneBreakdown = {
  id: string;
  title: string;
  screenplay: string[];
  dialogue: DialogueLine[];
  clips: SceneClip[];
};

export type ScriptBreakdown = {
  scenes: SceneBreakdown[];
};

type RawScene = {
  title: string;
  lines: string[];
};

const SCENE_HEADER_PATTERN =
  /^(?:scene\s+\d+[^\w]?[\w\s'-]*|act\s+\d+[^\w]?[\w\s'-]*|(?:int|ext)\.[^a-z]*)$/i;

const DIALOGUE_PATTERN = /^([A-Z][A-Z0-9\s.'-]+):\s*(.*)$/;

const PIXAR_BASE_STYLE =
  "Pixar style 3D animation, cinematic lighting, volumetric fog, physically based rendering, 35mm lens, color graded";

export const SAMPLE_SCRIPT = `Scene 1 - Rooftop Sunset
Sunset light bathes the city skyline. MAYA (12), a curious robotics prodigy, calibrates a palm-sized drone while her best friend ARLO (11) watches in awe.

MAYA: Hold it steady! This new stabilizer should catch the gold flare.
ARLO: It feels alive. Like it's breathing the sunset.

The drone hums and projects a playful holographic trail that loops around them. A gust of wind knocks ARLO off balance. The drone auto-corrects, sparks flying.

MAYA: See? Adaptive thrusters. Nothing shakes it now.
ARLO (laughing): Except... whatever that is.

Thunder rumbles even though the sky is clear. A distant shimmer ripples above the skyline.

Scene 2 - Workshop Interior
They race down into Maya's basement workshop. Mechanical limbs hang from the ceiling, and monitors bloom with diagnostics.

ARLO: Do you think it's another skyquake?
MAYA: If it is, we need a new flight path. Pull up the weather anomalies.

Scene 3 - Alleyway Chase
The kids sprint through the neon alley, the drone scouting ahead. Steam bursts from vents. A translucent creature slips through walls, leaving crackling trails.`;

export function parseScript(script: string): ScriptBreakdown {
  const normalized = script.replace(/\r\n?/g, "\n").trim();

  if (!normalized) {
    return { scenes: [] };
  }

  const scenes = extractScenes(normalized);

  return {
    scenes: scenes.map((scene, index) => buildScene(scene, index)),
  };
}

function extractScenes(script: string): RawScene[] {
  const lines = script.split("\n");
  const scenes: RawScene[] = [];

  let currentScene: RawScene | null = null;
  for (const originalLine of lines) {
    const line = originalLine.trimEnd();
    const headerMatch = line.trim().match(SCENE_HEADER_PATTERN);

    if (headerMatch) {
      if (currentScene) {
        scenes.push({
          title: normalizeSceneTitle(currentScene.title),
          lines: trimSceneLines(currentScene.lines),
        });
      }

      currentScene = {
        title: line.trim(),
        lines: [],
      };
      continue;
    }

    if (!currentScene) {
      currentScene = {
        title: `Scene ${scenes.length + 1}`,
        lines: [],
      };
    }

    currentScene.lines.push(line);
  }

  if (currentScene) {
    scenes.push({
      title: normalizeSceneTitle(currentScene.title),
      lines: trimSceneLines(currentScene.lines),
    });
  }

  if (scenes.length === 0) {
    return [
      {
        title: "Scene 1",
        lines: trimSceneLines(lines),
      },
    ];
  }

  return scenes.map((scene, index) => ({
    ...scene,
    title: scene.title || `Scene ${index + 1}`,
  }));
}

function trimSceneLines(lines: string[]): string[] {
  const trimmed = [...lines];

  while (trimmed.length && !trimmed[0].trim()) {
    trimmed.shift();
  }

  while (trimmed.length && !trimmed[trimmed.length - 1].trim()) {
    trimmed.pop();
  }

  return trimmed;
}

function normalizeSceneTitle(title: string): string {
  const clean = title.trim();
  if (!clean) {
    return "";
  }

  const lower = clean.toLowerCase();
  if (lower.startsWith("scene")) {
    return clean
      .replace(/\s+/g, " ")
      .replace(/\bscene\b/i, "Scene")
      .trim();
  }

  return clean
    .split(" ")
    .map((token) => token[0]?.toUpperCase() + token.slice(1).toLowerCase())
    .join(" ")
    .trim();
}

function buildScene(scene: RawScene, index: number): SceneBreakdown {
  const screenplayLines: string[] = [];
  const dialogueLines: DialogueLine[] = [];

  scene.lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      return;
    }

    const dialogueMatch = trimmed.match(DIALOGUE_PATTERN);
    if (dialogueMatch) {
      dialogueLines.push({
        speaker: tidySpeaker(dialogueMatch[1]),
        content: dialogueMatch[2] || "",
      });
    } else {
      screenplayLines.push(trimmed);
    }
  });

  const combinedSceneText = scene.lines.join(" ").replace(/\s+/g, " ").trim();

  return {
    id: `scene-${index + 1}`,
    title: scene.title || `Scene ${index + 1}`,
    screenplay: screenplayLines,
    dialogue: dialogueLines,
    clips: index === 0 ? buildSequentialClips(combinedSceneText) : [],
  };
}

function tidySpeaker(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((token) => {
      if (token.toUpperCase() === token) {
        return token[0] + token.slice(1).toLowerCase();
      }
      return token;
    })
    .join(" ");
}

function buildSequentialClips(sceneText: string): SceneClip[] {
  if (!sceneText) {
    return [];
  }

  const sentences = splitIntoSentences(sceneText);
  if (!sentences.length) {
    return [];
  }

  const maxClips = 6;
  const clipSentences = sentences.slice(0, maxClips);

  return clipSentences.map((sentence, index) => {
    const description = sentence.trim();
    const base = `${PIXAR_BASE_STYLE}, ${description}`;

    return {
      id: `scene-1-clip-${index + 1}`,
      description,
      firstFramePrompt: `${PIXAR_BASE_STYLE}, opening frame, establish the moment when ${stripPeriod(
        description,
      )}`,
      lastFramePrompt: `${PIXAR_BASE_STYLE}, final frame, resolve the action as ${stripPeriod(
        description,
      )}`,
      videoPrompt: `${base}, 5 second Pixar short, smooth cinematic camera, natural character motion, fluid cloth simulation`,
    };
  });
}

function splitIntoSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const sentences = cleaned.match(/[^.!?]+[.!?]?/g);

  if (!sentences) {
    return cleaned ? [cleaned] : [];
  }

  return sentences.map((sentence) => sentence.trim()).filter(Boolean);
}

function stripPeriod(text: string): string {
  return text.replace(/\.$/, "");
}
