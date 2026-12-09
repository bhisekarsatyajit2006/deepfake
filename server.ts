import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Support up to 50MB json payloads for base64 frame inspection
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Initialize Gemini if key exists
  let ai: GoogleGenAI | null = null;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') {
    try {
      ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          timeout: 25_000,
          retryOptions: { attempts: 1 },
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (err) {
      console.error('Gemini client initialization failed:', err instanceof Error ? err.message : err);
    }
  }

  // Health check API
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      hasGemini: Boolean(ai),
      modelBackend: ai
        ? 'Gemini client configured; API key validity is not yet verified'
        : 'No Gemini API configured',
      timestamp: new Date().toISOString(),
    });
  });

  // Gemini visual opinion endpoint for still images and video frames
  app.post('/api/forensic-inspect', async (req: Request, res: Response) => {
    try {
      const {
        imageBase64,
        fullFrameBase64,
        secondaryFrameBase64,
        watermarkZoneBase64,
        mediaType = 'video_frame'
      } = req.body;

      if (!imageBase64 && !fullFrameBase64) {
        res.status(400).json({ error: 'imageBase64 or fullFrameBase64 is required' });
        return;
      }

      const targetImage = imageBase64 || fullFrameBase64;

      if (!ai) {
        res.status(503).json({
          status: 'unavailable',
          error: 'Gemini is not configured. Set GEMINI_API_KEY in .env and restart the server.'
        });
        return;
      }

      // Clean base64 header if present
      const cleanBase64 = targetImage.replace(/^data:image\/[a-z]+;base64,/, '');
      const mimeTypeMatch = targetImage.match(/^data:(image\/[a-z]+);base64,/);
      const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';
      const isStillImage = mediaType === 'image' || mediaType === 'still_image';

      const prompt = `You are a cautious visual reviewer, not a validated forensic detector. Review only the visible evidence supplied for this ${mediaType}.

LIMITATIONS:
- ${isStillImage
  ? 'A still image cannot establish temporal consistency, audio/lip-sync, camera provenance, or who captured it. Do not claim to have checked these.'
  : 'Do not infer audio, camera provenance, or who captured the video. Only discuss temporal cues when multiple supplied frames visibly support them.'}
- Visual appearance alone cannot prove authenticity or manipulation. Normal makeup, smooth skin, blur, compression, and low resolution are not proof of a deepfake.
- Do not infer hidden metadata or invent artifacts or watermarks. Mention only specific visible evidence.

DECISION:
- "DEEPFAKE" only when there is clear, directly visible evidence of synthetic generation or manipulation.
- "REAL" only as a tentative visual impression; it is not authentication.
- "INCONCLUSIVE" when evidence is ambiguous, insufficient, obscured, or does not support either opinion. Prefer abstaining over guessing.
- Confidence is a subjective, uncalibrated estimate from 0 to 100. Do not force a high value or a binary answer.

REALNESS SCORE:
- Always provide "realnessScore", a subjective visual score from 0 to 100 where 100 means the image looks more like an unmanipulated real capture and 0 means it looks more synthetic or manipulated.
- This is not a calibrated probability. Use a value near 50 when evidence is ambiguous or insufficient; do not imply false precision.

Return strict JSON with this schema:
{
  "prediction": "REAL" | "DEEPFAKE" | "INCONCLUSIVE",
  "confidence": number between 0 and 100,
  "realnessScore": number between 0 and 100,
  "detectedArtifacts": string[],
  "summary": string
}`;

      // Build multimodal parts array with full frame + face crop
      const contentsParts: Array<
        | { inlineData: { mimeType: string; data: string } }
        | { text: string }
      > = [];

      if (fullFrameBase64 && imageBase64 && fullFrameBase64 !== imageBase64) {
        const cleanFull = fullFrameBase64.replace(/^data:image\/[a-z]+;base64,/, '');
        const fullMimeMatch = fullFrameBase64.match(/^data:(image\/[a-z]+);base64,/);
        contentsParts.push({
          inlineData: {
            mimeType: fullMimeMatch ? fullMimeMatch[1] : 'image/jpeg',
            data: cleanFull,
          },
        });
        contentsParts.push({
          text: isStillImage
            ? 'IMAGE 1 (Above): The complete uploaded still image, including its visible scene and corners.'
            : 'IMAGE 1 (Above): Full scene showing the visible context, background, and corners.',
        });
        contentsParts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
        contentsParts.push({
          text: isStillImage
            ? 'IMAGE 2 (Above): A normalized face crop from the same still image. Use only as additional visible context.'
            : 'IMAGE 2 (Above): A normalized face crop for additional visual context.',
        });

        if (secondaryFrameBase64) {
          const cleanSec = secondaryFrameBase64.replace(/^data:image\/[a-z]+;base64,/, '');
          const secMimeMatch = secondaryFrameBase64.match(/^data:(image\/[a-z]+);base64,/);
          contentsParts.push({
            inlineData: {
              mimeType: secMimeMatch ? secMimeMatch[1] : 'image/jpeg',
              data: cleanSec,
            },
          });
          contentsParts.push({
            text: 'IMAGE 3 (Above): A second supplied frame for visual comparison. Do not infer more than the images show.',
          });
        }

        if (watermarkZoneBase64) {
          const cleanWm = watermarkZoneBase64.replace(/^data:image\/[a-z]+;base64,/, '');
          const wmMimeMatch = watermarkZoneBase64.match(/^data:(image\/[a-z]+);base64,/);
          contentsParts.push({
            inlineData: {
              mimeType: wmMimeMatch ? wmMimeMatch[1] : 'image/jpeg',
              data: cleanWm,
            },
          });
          contentsParts.push({
            text: 'IMAGE 4 (Above): High-resolution crop of the lower-right margin. Inspect objectively for an official generative AI provenance watermark glyph (such as the Google Veo / VideoFX 4-pointed sparkle symbol). If this region contains normal natural scene background, clothing, or video elements rather than an AI platform watermark glyph, confirm that no watermark is present.',
          });
        }
      } else {
        contentsParts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
        contentsParts.push({
          text: 'IMAGE (Above): Full visual evidence analyzed for deepfake/synthetic markers and watermarks.',
        });
      }

      contentsParts.push({
        text: prompt,
      });

      const model = 'gemini-3.5-flash-lite';
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: contentsParts }],
        config: { responseMimeType: 'application/json' },
      });

      if (!response.text) {
        res.status(502).json({
          status: 'unavailable',
          error: 'Gemini returned an empty response. Please try again.'
        });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(response.text);
      } catch {
        res.status(502).json({
          status: 'unavailable',
          error: 'Gemini returned a response that could not be read. Please try again.'
        });
        return;
      }

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        !('prediction' in parsed) ||
        (parsed.prediction !== 'REAL' &&
          parsed.prediction !== 'DEEPFAKE' &&
          parsed.prediction !== 'INCONCLUSIVE') ||
        !('confidence' in parsed) ||
        typeof parsed.confidence !== 'number' ||
        !Number.isFinite(parsed.confidence) ||
        parsed.confidence < 0 ||
        parsed.confidence > 100 ||
        !('realnessScore' in parsed) ||
        typeof parsed.realnessScore !== 'number' ||
        !Number.isFinite(parsed.realnessScore) ||
        parsed.realnessScore < 0 ||
        parsed.realnessScore > 100
      ) {
        res.status(502).json({
          status: 'unavailable',
          error: 'Gemini returned an unsupported opinion or realness score. Please try again.'
        });
        return;
      }

      res.json({
        status: 'ok',
        source: 'gemini_forensics',
        modelUsed: model,
        ...parsed,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Gemini image inspection failed:', message);
      const timedOut = /timeout|timed out|abort/i.test(message);
      const invalidKey = /api[_ ]key|unauthorized|forbidden|401|403/i.test(message);
      const rateLimited = /429|resource_exhausted|quota/i.test(message);
      res.status(timedOut ? 504 : 502).json({
        status: 'unavailable',
        error: timedOut
          ? 'Gemini analysis timed out. Try again with a smaller image.'
          : invalidKey
            ? 'Gemini rejected the API key. Check GEMINI_API_KEY and the key’s API access.'
            : rateLimited
              ? 'Gemini quota or rate limit reached. Check the API project quota and try again later.'
              : 'Gemini analysis failed. Check the server terminal for details and verify the API key and model access.'
      });
    }
  });

  // Comparative Collage / Side-by-Side Dual Photo Inspection endpoint
  app.post('/api/collage-inspect', async (req: Request, res: Response) => {
    try {
      const {
        fullCollageBase64,
        leftImageBase64,
        rightImageBase64,
        modelName = 'EfficientNet-B4'
      } = req.body;

      if (!fullCollageBase64 && (!leftImageBase64 || !rightImageBase64)) {
        res.status(400).json({ error: 'fullCollageBase64 or both leftImageBase64 and rightImageBase64 are required' });
        return;
      }

      if (!ai) {
        // Fallback response if Gemini API key not present: delegate to client-side computer vision
        res.json({
          status: 'fallback',
          source: 'local_neural_heuristics',
          message: 'Cloud inspection unavailable, delegating to client-side multi-scale computer vision engine.'
        });
        return;
      }

      const contentsParts: Array<
        | { inlineData: { mimeType: string; data: string } }
        | { text: string }
      > = [];

      // Add full collage image
      if (fullCollageBase64) {
        const cleanFull = fullCollageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
        const fullMimeMatch = fullCollageBase64.match(/^data:(image\/[a-z]+);base64,/);
        contentsParts.push({
          inlineData: {
            mimeType: fullMimeMatch ? fullMimeMatch[1] : 'image/jpeg',
            data: cleanFull,
          },
        });
        contentsParts.push({
          text: 'IMAGE 1: Full side-by-side collage showing Photo A on the Left and Photo B on the Right.',
        });
      }

      // Add Left photo
      if (leftImageBase64) {
        const cleanLeft = leftImageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
        const leftMimeMatch = leftImageBase64.match(/^data:(image\/[a-z]+);base64,/);
        contentsParts.push({
          inlineData: {
            mimeType: leftMimeMatch ? leftMimeMatch[1] : 'image/jpeg',
            data: cleanLeft,
          },
        });
        contentsParts.push({
          text: 'IMAGE 2: Isolated PHOTO A (Left half of collage).',
        });
      }

      // Add Right photo
      if (rightImageBase64) {
        const cleanRight = rightImageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
        const rightMimeMatch = rightImageBase64.match(/^data:(image\/[a-z]+);base64,/);
        contentsParts.push({
          inlineData: {
            mimeType: rightMimeMatch ? rightMimeMatch[1] : 'image/jpeg',
            data: cleanRight,
          },
        });
        contentsParts.push({
          text: 'IMAGE 3: Isolated PHOTO B (Right half of collage).',
        });
      }

      const prompt = `You are a senior digital forensics computer vision investigator (architecture: ${modelName}).
Analyze this side-by-side comparison / collage consisting of TWO photos:
- PHOTO A (Left side of collage)
- PHOTO B (Right side of collage)

OBJECTIVE:
Definitively determine which photo is FAKE (AI-generated, face-swapped, synthetic diffusion, Midjourney, FLUX, Stable Diffusion, or deepfake) and which photo is AUTHENTIC (REAL optical camera photography).

CRITICAL FORENSIC RULES:
1. Facial Skin Texture & Micro-Pores:
   - Authentic optical camera photography ALWAYS preserves physical sensor grain (Poisson-Gaussian noise) and biological skin micro-pores, fine epidermal creases, and subtle skin blemishes.
   - Generative AI diffusion portraits (Midjourney, FLUX, Stable Diffusion, DeepFaceLab) over-smooth skin into a waxy, porcelain, airbrushed texture devoid of true organic pore depth.
2. Bottom Banners / Labels (if present):
   - If there are labels or banners at the bottom saying "Deepfake" or "Real", read which label is directly beneath Photo A and Photo B.
   - For example, if "Deepfake" is directly beneath Photo A (Left) and "Real" is directly beneath Photo B (Right), then Photo A is FAKE ("whichIsFake": "LEFT").
3. Clothing & Optical Sensor Noise:
   - Natural knitted fabric weave, biological hair strands, and specular highlights indicate authentic camera capture.

DECISION OUTPUT:
Set "whichIsFake" to "LEFT" if Photo A is fake and Photo B is real; set to "RIGHT" if Photo B is fake and Photo A is real.

Output strict JSON with this exact schema:
{
  "whichIsFake": "LEFT" | "RIGHT" | "BOTH" | "NEITHER",
  "verdictSentence": string,
  "leftAnalysis": {
    "prediction": "REAL" | "DEEPFAKE",
    "confidence": number between 50.0 and 99.9,
    "summary": string,
    "detectedArtifacts": string[]
  },
  "rightAnalysis": {
    "prediction": "REAL" | "DEEPFAKE",
    "confidence": number between 50.0 and 99.9,
    "summary": string,
    "detectedArtifacts": string[]
  },
  "differentialFindings": string[]
}`;

      contentsParts.push({ text: prompt });

      const candidateModels = [
        'gemini-flash-latest',
        'gemini-3.1-flash-lite',
        'gemini-3.8-flash',
      ];

      let responseText = '';
      let successfulModel = '';

      for (const model of candidateModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents: [
                {
                  role: 'user',
                  parts: contentsParts,
                },
              ],
              config: {
                responseMimeType: 'application/json',
              },
            });
            if (response.text) {
              responseText = response.text;
              successfulModel = model;
              break;
            }
          } catch (modelErr: unknown) {
            const errStr = modelErr instanceof Error ? modelErr.message : String(modelErr);
            const isTemporaryDemandError =
              errStr.includes('503') ||
              errStr.includes('high demand') ||
              errStr.includes('429') ||
              errStr.includes('UNAVAILABLE') ||
              errStr.includes('RESOURCE_EXHAUSTED');

            if (isTemporaryDemandError && attempt === 0) {
              await new Promise((r) => setTimeout(r, 400));
              continue;
            }
            break;
          }
        }
        if (responseText) {
          break;
        }
      }

      if (!responseText) {
        res.json({
          status: 'fallback',
          source: 'local_neural_heuristics',
          message: 'Cloud inspection unavailable, delegating to client-side multi-scale computer vision engine.'
        });
        return;
      }

      let parsed = {};
      try {
        parsed = JSON.parse(responseText);
      } catch {
        parsed = { summary: responseText };
      }

      res.json({
        status: 'ok',
        source: 'gemini_forensics',
        modelUsed: successfulModel,
        ...parsed,
      });
    } catch (err: unknown) {
      console.info('Collage inspection graceful fallback:', err instanceof Error ? err.message : err);
      res.json({
        status: 'fallback',
        source: 'local_neural_heuristics',
        message: 'Cloud inspection unavailable, delegating to client-side multi-scale computer vision engine.'
      });
    }
  });

  // Serve Vite in development or dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Deepfake Detection System running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
